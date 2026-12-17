import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import ts from "typescript";

// Pure summary helpers for the public observatory UI. Runtime-dependency-free so the
// transpile-and-eval pattern can load the module without resolving relative imports.
const compiled = ts.transpileModule(readFileSync(new URL("../../lib/observatory-summary.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const exports = {};
new Function("exports", "require", compiled.outputText)(exports, createRequire(import.meta.url));
const { combinedNetPnl, formatRecordedObservations, formatStatusTime, statusHeadline, statusDetail } = exports;

test("combined net PnL follows the four-book rule per scope", () => {
  // Positive PAPER books sum; this is the only path that produces a PAPER total.
  assert.deepEqual(combinedNetPnl(["1", "2", "3", "4"]), { state: "sum", total: "10" });
  // A missing book is never read as zero.
  assert.deepEqual(combinedNetPnl(["1", "2", "3", null]), { state: "incomplete", total: null });
  assert.deepEqual(combinedNetPnl([null, null, null, null]), { state: "incomplete", firstMissing: true, total: null });
  // Zero stays zero.
  assert.deepEqual(combinedNetPnl(["0", "0", "0", "0"]), { state: "sum", total: "0" });
  // Signed atomic values keep their sign through the sum.
  assert.deepEqual(combinedNetPnl(["-5", "2", "3", "4"]), { state: "sum", total: "4" });
});

test("REAL acceptance fixtures: positive PAPER books at empty REAL never leak a PAPER amount", () => {
  const paper = combinedNetPnl(["1000000000000000000", "2000000000000000000", "3000000000000000000", "4000000000000000000"]);
  const real = combinedNetPnl([null, null, null, null]);
  assert.equal(paper.state, "sum");
  assert.equal(real.state, "incomplete");
  assert.equal(real.firstMissing, true);
  // The REAL presentation is derived from the REAL books only; nothing is renamed PAPER-side.
  assert.equal(real.total, null);
});

test("different values in both modes stay separate", () => {
  assert.deepEqual(combinedNetPnl(["1", "2", "3", "4"]), { state: "sum", total: "10" });
  assert.deepEqual(combinedNetPnl(["5", "6", "7", "8"]), { state: "sum", total: "26" });
});

test("recorded observations format thousands, keep zero and mark unknown", () => {
  assert.equal(formatRecordedObservations(null), "—");
  assert.equal(formatRecordedObservations(0), "0 recorded observations");
  assert.equal(formatRecordedObservations(727626), "727,626 recorded observations");
});

test("status time formats as UTC headline time or reports unavailability", () => {
  assert.equal(formatStatusTime("2026-12-10T01:26:12Z"), "10 Dec 2026, 01:26 UTC");
  assert.equal(formatStatusTime(undefined), null);
  assert.equal(formatStatusTime("not-a-date"), null);
});

test("status headline names the publication state with its own timestamp", () => {
  assert.equal(statusHeadline("SNAPSHOT", "2026-12-10T01:26:12Z"), "Archived snapshot · 10 Dec 2026, 01:26 UTC");
  assert.equal(statusHeadline("CONNECTED", "2026-12-10T01:26:12Z"), "Current publication · 10 Dec 2026, 01:26 UTC");
  assert.equal(statusHeadline("SNAPSHOT", undefined), "Archived snapshot · time unavailable");
  assert.equal(statusHeadline("UNAVAILABLE", undefined), null);
  assert.equal(statusHeadline("NONE", undefined), null);
});

test("status detail maps session and market freshness to readable facts", () => {
  assert.equal(statusDetail("HISTORICAL · EXPIRED", false), "Session expired · Market freshness unverified");
  assert.equal(statusDetail("HISTORICAL · COMPLETED", true), "Session completed · Market current");
  assert.equal(statusDetail("ACTIVE", true), "Session active · Market current");
  assert.equal(statusDetail("UNVERIFIED", false), "Session unverified · Market freshness unverified");
  assert.equal(statusDetail("STALE", false), "Session stale · Market freshness unverified");
});
