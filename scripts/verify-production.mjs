#!/usr/bin/env node
// IV-PRODUCTION-CONSISTENCY-001 delivery gate.
//
// Verifies that the public production domain serves the expected revision
// across multiple independent fetches spread over minutes. This gates
// delivery, not content. Remedy for a stale edge object is documented in
// docs/DEPLOYMENT.md (vercel promote). The script only reports; it never
// mutates delivery unless --promote with --deployment-url is passed.
//
// Exit codes: 0 = CONSISTENT, 1 = STALE/MIXED or usage error.

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { spawnSync } from "node:child_process";
import dns from "node:dns/promises";

// --- SSRF guard: https only; reject localhost/loopback/private/reserved hosts ---
const V4 = (ip) => ip.split(".").reduce((a, o) => (a << 8) + Number(o), 0) >>> 0;
const inCidr = (x, base, bits) =>
  bits === 0 ? true : (x >>> (32 - bits)) === (V4(base) >>> (32 - bits));
const blockedV4 = (ip) => {
  const x = V4(ip);
  return [
    ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
    ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
    ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
    ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
  ].some(([b, n]) => inCidr(x, b, n));
};
const blockedV6 = (ip) => {
  const s = ip.toLowerCase();
  if (s === "::" || s === "::1") return true;
  const first = parseInt(s.split(":")[0], 16);
  if (Number.isNaN(first)) return true;
  if (/^::ffff:/.test(s)) return blockedV4(s.slice(7).split("%")[0]);
  if ((first & 0xff) === 0xff) return true;
  if ((first & 0xfe) === 0xfc) return true;
  if (first === 0xfe && (parseInt(s.split(":")[1] ?? "zz", 16) & 0xc0) === 0x080) return true;
  return false;
};

const assertPublicUrl = (raw) => {
  let u;
  try { u = new URL(raw); } catch { throw new Error(`unparseable URL: ${raw}`); }
  if (u.protocol !== "https:") throw new Error(`https required: ${raw}`);
  if (u.username || u.password) throw new Error(`credentials in URL rejected: ${raw}`);
  const host = u.hostname;
  if (/^[\d.]+$/.test(host)) {
    if (blockedV4(host)) throw new Error(`blocked address literal: ${host}`);
  } else if (host.startsWith("[")) {
    if (blockedV6(host.slice(1, -1))) throw new Error(`blocked address literal: ${host}`);
  } else if (/^(localhost|.*\.localhost|.*\.local)$/i.test(host)) {
    throw new Error(`blocked host: ${host}`);
  }
  return u;
};

const resolvePublicHost = async (u) => {
  const host = u.hostname.replace(/^\[|\]$/g, "");
  let addrs;
  try {
    addrs = await dns.lookup(host, { all: true, verbatim: true });
  } catch (e) {
    throw new Error(`DNS resolution failed for ${host}`);
  }
  for (const a of addrs) {
    const bad = a.family === 6 ? blockedV6(a.address) : blockedV4(a.address);
    if (bad) throw new Error(`host ${host} resolves to blocked address ${a.address}`);
  }
  return addrs;
};

// --- per-fetch measurement ---
const metaRevision = (html) => {
  const m = String(html).match(/<meta\s[^>]*name="iv-revision"[^>]*content="([0-9a-f]{8,64})"/i);
  return m ? m[1] : null;
};

const fetchOnce = async (rawUrl, timeoutMs) => {
  const u = assertPublicUrl(rawUrl);
  await resolvePublicHost(u);
  const t0 = Date.now();
  const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(timeoutMs) });
  const body = await res.text();
  const headers = {};
  for (const k of ["x-vercel-cache", "age", "cache-control", "x-vercel-id", "server"]) {
    const v = res.headers.get(k);
    if (v !== null) headers[k] = v;
  }
  return {
    url: rawUrl,
    at: new Date().toISOString(),
    status: res.status,
    ms: Date.now() - t0,
    servedRevision: metaRevision(body),
    headers,
  };
};

const isSuccessful = ({ status }) => status >= 200 && status < 300;
const matchesRevision = (result, expected) =>
  isSuccessful(result) && result.servedRevision === expected;

const verdictOf = (rounds, expected) => {
  const served = rounds.filter((r) => matchesRevision(r, expected)).length;
  const stale = rounds.some((r) => isSuccessful(r) && r.servedRevision && r.servedRevision !== expected);
  if (rounds.length > 0 && served === rounds.length) return "CONSISTENT";
  if (!stale) return "UNVERIFIABLE";
  if (served === 0) return "STALE";
  return "MIXED";
};

// --- CLI + main ---
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
};
const flag = (name) => process.argv.includes(name);

const DEFAULT_URLS = [
  "https://iv.uniterasystems.com/",
  "https://iv.uniterasystems.com/observatory",
  "https://iv.uniterasystems.com/docs",
];

const main = async () => {
  const revision = arg("--revision");
  if (!revision || !/^[0-9a-f]{8,64}$/.test(revision)) {
    console.error("usage: node scripts/verify-production.mjs --revision <sha> [--url ...] [--rounds N] [--interval S] [--out FILE] [--promote --deployment-url URL]");
    process.exit(1);
  }
  const urls = process.argv.includes("--url")
    ? process.argv.filter((v, i, all) => all[i - 1] === "--url")
    : DEFAULT_URLS;
  const rounds = Math.max(1, Math.min(60, Number(arg("--rounds") ?? 8)));
  const intervalS = Math.max(0, Math.min(600, Number(arg("--interval") ?? 45)));
  const timeoutMs = Math.max(1000, Math.min(60000, Number(arg("--timeout") ?? 15000)));
  if (!Number.isInteger(rounds) || !Number.isFinite(intervalS) || !Number.isFinite(timeoutMs)) {
    throw new Error("invalid rounds, interval or timeout");
  }
  const timestamp = new Date().toISOString().replaceAll(":", "-");
  const out = arg("--out") ?? `review-artifacts/iv-production-consistency-001/verify-production-${timestamp}.json`;
  const promote = flag("--promote");
  const deploymentUrl = arg("--deployment-url");

  if (promote && !deploymentUrl) {
    console.error("--promote requires --deployment-url");
    process.exit(1);
  }
  let promoteResult = { attempted: false, exitCode: null };
  if (promote) {
    assertPublicUrl(deploymentUrl);
    const r = spawnSync("npx", ["vercel", "promote", deploymentUrl, "--yes"], { encoding: "utf8" });
    promoteResult = { attempted: true, exitCode: r.status };
    if (r.status !== 0) console.error("vercel promote failed (exit " + r.status + ")");
  }

  const roundsOut = [];
  for (let i = 0; i < rounds; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, intervalS * 1000));
    for (const url of urls) {
      try {
        roundsOut.push(await fetchOnce(url, timeoutMs));
      } catch (e) {
        roundsOut.push({
          url, at: new Date().toISOString(), status: 0, ms: null,
          servedRevision: null, error: String(e.message ?? e),
        });
      }
    }
  }

  const byUrl = {};
  for (const r of roundsOut) (byUrl[r.url] ??= []).push(r);
  const evidence = {
    mission: "IV-PRODUCTION-CONSISTENCY-001",
    at: new Date().toISOString(),
    expectedRevision: revision,
    urls,
    rounds: roundsOut,
    perUrl: Object.fromEntries(
      Object.entries(byUrl).map(([u, rs]) => [u, {
        fetches: rs.length,
        expected: rs.filter((r) => matchesRevision(r, revision)).length,
        stale: rs.filter((r) => isSuccessful(r) && r.servedRevision && r.servedRevision !== revision).length,
        failed: rs.filter((r) => !isSuccessful(r)).length,
        verdict: verdictOf(rs, revision),
        ages: rs.map((r) => r.headers?.age ?? null),
      }]),
    ),
    promote: promoteResult,
    verdict: verdictOf(roundsOut, revision),
  };

  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(evidence, null, 2) + "\n");
  console.log(JSON.stringify({ verdict: evidence.verdict, perUrl: evidence.perUrl, out }, null, 2));
  process.exit(evidence.verdict === "CONSISTENT" ? 0 : 1);
};

main().catch((e) => {
  console.error(String(e.message ?? e));
  process.exit(1);
});
