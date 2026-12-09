import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
function load(relative) {
  const compiled = ts.transpileModule(readFileSync(new URL(relative, import.meta.url), "utf8"),
    {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}});
  const exports = {};
  new Function("exports", "require", compiled.outputText)(exports, require);
  return exports;
}

const {isBareObjectKey, MAX_PROJECTION_BYTES, PROJECTION_PATHNAME, readPublishedProjection} = load("../../lib/projection-store.ts");
const {readHostedProjection, readPublic} = load("../../lib/public-v2.ts");

const TOKEN = "vercel_blob_rw_teststore_0000000000000000000000";
const streamOf = (text) => new Response(text).body;
const ok200 = (text) => async () => ({statusCode: 200, stream: streamOf(text)});

function transportOf(handler) {
  const calls = [];
  return {
    calls,
    transport: async (pathname, token) => { calls.push({pathname, token}); return handler(); },
  };
}

const read = (stub) => readPublishedProjection(stub.transport, TOKEN);

test("the object key is a bare, frozen constant and nothing else can be expressed", () => {
  assert.equal(PROJECTION_PATHNAME, "observatory-v2.json");
  assert.equal(isBareObjectKey(PROJECTION_PATHNAME), true);
  // A caller cannot substitute a destination: the transport is always handed the constant, and
  // extra arguments that look like a destination are ignored.
  const stub = transportOf(ok200("{}"));
  return readPublishedProjection(stub.transport, TOKEN, "https://evil.example/other.json", "../secret")
    .then(() => {
      assert.equal(stub.calls.length, 1);
      assert.equal(stub.calls[0].pathname, "observatory-v2.json",
        "the transport must never receive a caller-supplied destination");
      assert.equal(stub.calls[0].token, TOKEN);
    });
});

test("host, path and encoded substitutions are refused as object keys", () => {
  const rejected = [
    "https://eneood2xnbjp5azf.private.blob.vercel-storage.com/observatory-v2.json",
    "http://evil.example/observatory-v2.json", "//evil.example/observatory-v2.json",
    "/observatory-v2.json", "observatory-v2.json/../other.json", "../observatory-v2.json",
    "..%2fobservatory-v2.json", "observatory%2Dv2.json", "observatory-v2.json?x=1",
    "observatory-v2.json#f", "..\\observatory-v2.json", "a//b.json", "", "a:b", "obs v2.json",
  ];
  for (const value of rejected) assert.equal(isBareObjectKey(value), false, JSON.stringify(value) + " must be refused");
  // Ordinary nested keys stay usable, so the check constrains shape rather than banning storage.
  for (const value of ["observatory-v2.json", "history/session-1/observatory-v2.json"]) {
    assert.equal(isBareObjectKey(value), true, JSON.stringify(value) + " should be accepted");
  }
});

test("only a complete 200 with a body is read; anything else fails closed", async () => {
  const cases = [
    ["null result", async () => null, "MISSING"],
    ["304 not modified", async () => ({statusCode: 304, stream: null}), "MISSING"],
    ["404 not found", async () => ({statusCode: 404, stream: null}), "MISSING"],
    ["301 redirect", async () => ({statusCode: 301, stream: streamOf("{}")}), "MISSING"],
    ["302 redirect", async () => ({statusCode: 302, stream: streamOf("{}")}), "MISSING"],
    ["307 redirect", async () => ({statusCode: 307, stream: streamOf("{}")}), "MISSING"],
    ["200 without a body", async () => ({statusCode: 200, stream: null}), "MISSING"],
    ["500 provider error", async () => ({statusCode: 500, stream: streamOf("{}")}), "MISSING"],
  ];
  for (const [label, handler, expected] of cases) {
    assert.deepEqual(await read(transportOf(handler)), {ok: false, reason: expected}, label + " must fail closed");
  }
});

test("a missing credential is never attempted against the store", async () => {
  const stub = transportOf(ok200("{}"));
  assert.deepEqual(await readPublishedProjection(stub.transport, undefined), {ok: false, reason: "MISSING"});
  assert.deepEqual(await readPublishedProjection(stub.transport, ""), {ok: false, reason: "MISSING"});
  assert.equal(stub.calls.length, 0, "no request may be made without a credential");
});

test("unauthorized, absent and unavailable storage are classified, never surfaced", async () => {
  const named = (name, message) => async () => { const error = new Error(message); error.name = name; throw error; };
  for (const [name, expected] of [
    ["BlobNotFoundError", "MISSING"],
    ["BlobAccessError", "INVALID"],
    ["BlobStoreNotFoundError", "INVALID"],
    ["BlobStoreSuspendedError", "INVALID"],
    ["BlobPathnameMismatchError", "INVALID"],
    ["BlobServiceNotAvailable", "INTERRUPTED"],
    ["BlobServiceRateLimited", "INTERRUPTED"],
    ["BlobRequestAbortedError", "INTERRUPTED"],
    ["SomeUnknownError", "INTERRUPTED"],
  ]) {
    assert.deepEqual(await read(transportOf(named(name, "provider detail"))), {ok: false, reason: expected}, name);
  }
});

test("no failure path can leak the credential or provider text", async () => {
  const leaky = async () => { throw new Error("Authorization: Bearer " + TOKEN + " rejected by store"); };
  const result = await read(transportOf(leaky));
  assert.deepEqual(result, {ok: false, reason: "INTERRUPTED"});
  assert.equal(JSON.stringify(result).includes(TOKEN), false, "the credential must not reach the caller");
  assert.equal(JSON.stringify(result).includes("Bearer"), false);
  // A body that itself contains a credential-shaped string is rejected as invalid JSON, not echoed.
  const echoed = await read(transportOf(ok200("Authorization: Bearer " + TOKEN)));
  assert.deepEqual(echoed, {ok: false, reason: "INVALID"});
  assert.equal(JSON.stringify(echoed).includes(TOKEN), false);
});

test("an oversized payload is refused and its stream cancelled", async () => {
  let cancelled = false, produced = 0;
  const chunk = new TextEncoder().encode("x".repeat(65536));
  // Open-ended on purpose: the reader must stop pulling and cancel, not drain to the end.
  const oversized = async () => ({
    statusCode: 200,
    stream: new ReadableStream({
      pull(controller) { produced++; controller.enqueue(chunk); },
      cancel() { cancelled = true; },
    }),
  });
  assert.deepEqual(await read(transportOf(oversized)), {ok: false, reason: "INVALID"});
  assert.equal(cancelled, true, "the oversized body must be cancelled rather than drained");
  assert.ok(produced <= Math.ceil(MAX_PROJECTION_BYTES / 65536) + 2,
    "the reader must stop within one chunk of the bound, not read without limit");
});

test("an invalid payload fails closed", async () => {
  for (const body of ["", "not json", "{", "\u0000\u0001", "[1,2,3]"]) {
    const result = await read(transportOf(ok200(body)));
    // Well-formed JSON of the wrong shape is accepted here and rejected by the contract below;
    // anything that is not JSON at all is rejected by the adapter.
    const isJson = (() => { try { JSON.parse(body); return true; } catch { return false; } })();
    assert.equal(result.ok, isJson, JSON.stringify(body) + " parse expectation");
  }
});

test("storage interruption is classified and the next valid read recovers", async () => {
  let attempt = 0;
  const flaky = async () => {
    attempt++;
    if (attempt === 1) { const error = new Error("socket hang up"); error.name = "BlobServiceNotAvailable"; throw error; }
    return {statusCode: 200, stream: streamOf(JSON.stringify(projection(0)))};
  };
  const stub = transportOf(flaky);
  assert.deepEqual(await read(stub), {ok: false, reason: "INTERRUPTED"});
  const recovered = await read(stub);
  assert.equal(recovered.ok, true, "the next valid publication must be read after an interruption");
  assert.equal(recovered.value.version, "tatd.public-observatory.v2");
});

// --- Consumer contract: a storage read can never upgrade evidence -------------------------------

const now = Date.parse("2026-12-07T12:00:00Z");
const at = (offset) => new Date(now + offset).toISOString();
function projection(offset, session) {
  return {version: "tatd.public-observatory.v2", publishedAt: at(offset), sourceRevision: "a".repeat(40),
    ...(session ? {session} : {})};
}

test("a replayed or stale publication is never presented as current", () => {
  const fresh = readHostedProjection(projection(0), now);
  assert.equal(fresh.mode, "CONNECTED");
  // Replay: a byte-intact object whose publishedAt is older than the freshness window. With no
  // terminal session to prove it is historical, it fails closed rather than becoming evidence.
  const replayed = readHostedProjection(projection(-120001), now);
  assert.equal(replayed.mode, "UNAVAILABLE");
  assert.equal(replayed.reason, "STALE");
  // With a terminal session the same bytes are a verified historical record, never current.
  const historical = readHostedProjection({...projection(-120001, {id: "s1", mode: "PAPER_ONLY", state: "COMPLETED",
    startedAt: at(-600000), heartbeatAt: at(-300000), endsAt: at(-60000)})}, now);
  assert.equal(historical.mode, "SNAPSHOT");
  // A publication dated in the future is not accepted as current evidence either.
  assert.equal(readPublic(projection(6000), "CONNECTED", now).reason, "INVALID");
  for (const reading of [replayed, historical]) {
    assert.notEqual(reading.mode, "CONNECTED", "a replayed publication must never read as current");
  }
});

test("a successful storage read never implies active cognition or execution", () => {
  const data = {
    version: "tatd.public-observatory.v2", publishedAt: at(0), sourceRevision: "a".repeat(40),
    lifecycles: {
      market: {state: "LIVE", observedAt: at(-2000), note: "lanes delivering"},
      cognition: {state: "WAITING", note: "No signed field window is open."},
      economy: {state: "WAITING", note: "No signed field window is open."},
      publication: {state: "LIVE", observedAt: at(0), note: "Published now."},
    },
  };
  const reading = readHostedProjection(data, now);
  assert.equal(reading.mode, "CONNECTED", "the projection itself is current");
  // Reading it says nothing about cognition: the lifecycles keep their own states and timestamps.
  assert.equal(reading.data.lifecycles.cognition.state, "WAITING");
  assert.equal(reading.data.lifecycles.economy.state, "WAITING");
  assert.equal(reading.data.lifecycles.market.state, "LIVE");
  assert.equal(reading.data.session, undefined, "no session is invented by a successful read");
});

test("an unavailable store read cannot become a live status downstream", async () => {
  const stub = transportOf(async () => ({statusCode: 503, stream: null}));
  const store = await read(stub);
  assert.deepEqual(store, {ok: false, reason: "MISSING"});
  // The route maps a failed store read to UNAVAILABLE rather than to any data-bearing mode.
  const asRoute = store.ok ? readHostedProjection(store.value, now) : {mode: "UNAVAILABLE", reason: store.reason};
  assert.equal(asRoute.mode, "UNAVAILABLE");
  assert.equal("data" in asRoute, false, "no data may accompany an unavailable read");
});

test("a stalled transport is bounded and fails closed", async()=>{
 const stub=transportOf(()=>new Promise(()=>{}));
 const started=Date.now();
 assert.deepEqual(await read(stub),{ok:false,reason:"INTERRUPTED"});
 assert.ok(Date.now()-started<7000);
});


const {configuredProjectionBackend, readUniteraProjection, uniteraReadHeaders, UNITERA_PROJECTION_URL} =
  load("../../lib/projection-store.ts");
const readerEnv = {OBSERVATORY_V2_S3_ACCESS_KEY_ID: "fixture-access",
  OBSERVATORY_V2_S3_SECRET_ACCESS_KEY: "fixture-secret"};
const fixedClock = () => new Date("2026-12-09T00:00:00Z");

test("UNITERA SigV4 matches an independently calculated fixed vector", () => {
  const headers = uniteraReadHeaders("fixture-access", "fixture-secret", fixedClock());
  assert.equal(headers["x-amz-date"], "20261209T000000Z");
  assert.equal(headers["x-amz-content-sha256"], "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  assert.equal(headers.authorization, "AWS4-HMAC-SHA256 Credential=fixture-access/20261209/garage/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=53d339309dc7e8f41bffcbdd676aff97beab554ac27fb2551a4aee18ed38df9a");
});

test("UNITERA only performs the fixed GET and never follows redirects", async () => {
  const calls = [];
  const result = await readUniteraProjection(readerEnv, async (url, init) => {
    calls.push({url, init});
    const body = JSON.stringify(projection(0));
    return new Response(body, {headers: {"x-amz-meta-sha256": createHash("sha256").update(body).digest("hex")}});
  }, fixedClock);
  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, UNITERA_PROJECTION_URL);
  assert.equal(calls[0].url, "https://blob.uniterasystems.com/iv-public-projection/observatory-v2.json");
  assert.equal(calls[0].init.method, "GET");
  assert.equal(calls[0].init.redirect, "error");
  assert.equal(calls[0].init.cache, "no-store");
  assert.ok(calls[0].init.signal instanceof AbortSignal);
  assert.equal(calls[0].init.body, undefined);
});

test("UNITERA distinguishes missing, denied, interrupted and oversized reads without leaking details", async () => {
  for (const [status, reason] of [[404,"MISSING"],[403,"INVALID"],[302,"INVALID"],[503,"INTERRUPTED"],[206,"INTERRUPTED"]]) {
    const result = await readUniteraProjection(readerEnv, async () => new Response("private provider text", {status}), fixedClock);
    assert.deepEqual(result, {ok:false,reason});
  }
  const oversized = await readUniteraProjection(readerEnv, async () =>
    new Response("{}", {headers:{"content-length": String(MAX_PROJECTION_BYTES + 1)}}), fixedClock);
  assert.deepEqual(oversized, {ok:false,reason:"INVALID"});
  const interrupted = await readUniteraProjection(readerEnv, async () => {throw Error("fixture-secret");}, fixedClock);
  assert.deepEqual(interrupted, {ok:false,reason:"INTERRUPTED"});
  assert.equal(JSON.stringify(interrupted).includes("fixture-secret"), false);
});

test("UNITERA misconfiguration fails closed and never makes an unauthenticated request", async () => {
  const noFetch = async () => { assert.fail("unexpected network access"); };
  assert.deepEqual(await readUniteraProjection({}, noFetch), {ok:false,reason:"MISSING"});
  assert.deepEqual(await readUniteraProjection({OBSERVATORY_V2_S3_ACCESS_KEY_ID:"fixture-access"}, noFetch), {ok:false,reason:"INVALID"});
  assert.equal(configuredProjectionBackend({}), "SNAPSHOT");
  assert.equal(configuredProjectionBackend({OBSERVATORY_V2_READ_TOKEN:TOKEN}), "VERCEL_BLOB");
  assert.equal(configuredProjectionBackend(readerEnv), "INVALID");
  assert.equal(configuredProjectionBackend({...readerEnv, OBSERVATORY_V2_STORAGE_BACKEND:"UNITERA", OBSERVATORY_V2_READ_TOKEN:TOKEN}), "UNITERA");
  assert.equal(configuredProjectionBackend({...readerEnv, OBSERVATORY_V2_STORAGE_BACKEND:"VERCEL_BLOB"}), "VERCEL_BLOB");
  assert.equal(configuredProjectionBackend({OBSERVATORY_V2_STORAGE_BACKEND:"typo"}), "INVALID");
});


test("UNITERA requires exact payload integrity metadata and rejects valid-JSON corruption", async () => {
  const body = JSON.stringify(projection(0));
  const sha256 = createHash("sha256").update(body).digest("hex");
  const good = await readUniteraProjection(readerEnv, async () => new Response(body, {headers: {"x-amz-meta-sha256": sha256}}), fixedClock);
  assert.equal(good.ok, true);
  assert.equal(good.sha256, sha256);
  for (const [bytes, header] of [[body, null], [body,"not-a-digest"], [body+" ", sha256], [body,"0".repeat(64)]]) {
    const headers = header === null ? {} : {"x-amz-meta-sha256": header};
    assert.deepEqual(await readUniteraProjection(readerEnv, async () => new Response(bytes,{headers}), fixedClock), {ok:false,reason:"INVALID"});
  }
});
