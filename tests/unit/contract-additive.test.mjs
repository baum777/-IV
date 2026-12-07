// The additive contract change, checked against the consumer's own schema.
//
// Adding optional evidence must not make any document that parses today stop parsing: the publisher
// is live, and a contract that rejects the projection currently in the store would take the
// Observatory dark on deploy. These tests pin both directions - what must keep working, and what
// must still be refused.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
const compiled = ts.transpileModule(readFileSync(new URL("../../lib/public-v2.ts", import.meta.url), "utf8"),
  {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}});
const exports = {};
new Function("exports", "require", compiled.outputText)(exports, require);
const {publicProjection} = exports;

const at = n => new Date(Date.parse("2026-12-07T00:00:00Z") + n).toISOString();
const base = {version: "tatd.public-observatory.v2", publishedAt: at(0), sourceRevision: "a".repeat(40)};

test("a projection published before this change still parses", () => {
  // Exactly the shape the running publisher produces today, minus the new optional evidence.
  const live = {
    ...base,
    session: {id: "s", mode: "PAPER_ONLY", state: "READY", scheduledStartAt: at(-60000),
      startedAt: null, heartbeatAt: null, endsAt: at(3600000)},
    agents: [], events: [], health: [],
    sessions: [{id: "s", mode: "PAPER_ONLY", state: "READY", publishedAt: at(0), classification: "OPERATIONAL"}],
    lifecycles: {market: {state: "LIVE", observedAt: at(0)}, cognition: {state: "WAITING"},
      economy: {state: "WAITING"}, publication: {state: "LIVE", observedAt: at(0)}},
    market: {observedAt: at(0), chain: {chainId: 99901, evidence: "SINGLE_SOURCE"},
      acquisition: {observations: 100, lanes: 3, degradedLanes: 0,
        kinds: [{name: "hypercore", value: 90}]},
      hypercore: {contexts: 179, assets: 179, observedAt: at(0)}, launches: []},
  };
  const parsed = publicProjection.safeParse(live);
  assert.equal(parsed.success, true, JSON.stringify(parsed.error?.issues));
});

test("the additional lifecycles are independent and optional", () => {
  const withDecision = {...base, lifecycles: {market: {state: "LIVE"}, cognition: {state: "WAITING"},
    economy: {state: "WAITING"}, publication: {state: "LIVE"},
    decision: {state: "WAITING"}, knowledge: {state: "WAITING"}, finance: {state: "BLOCKED"}}};
  assert.equal(publicProjection.safeParse(withDecision).success, true);
  // A reader written against the original four keys keeps working.
  assert.equal(publicProjection.safeParse({...base, lifecycles: {market: {state: "LIVE"},
    cognition: {state: "WAITING"}, economy: {state: "WAITING"}, publication: {state: "LIVE"}}}).success, true);
  assert.equal(publicProjection.safeParse({...base, lifecycles: {market: {state: "LIVE"},
    cognition: {state: "WAITING"}, economy: {state: "WAITING"}, publication: {state: "LIVE"},
    invention: {state: "LIVE"}}}).success, false);
});

test("lane detail carries failures, and a lane cannot be listed twice", () => {
  const market = extra => ({observedAt: at(0), acquisition: {observations: 10, lanes: 2,
    degradedLanes: 1, kinds: [], laneDetail: extra}});
  assert.equal(publicProjection.safeParse({...base, market: market([
    {lane: "hypercore", state: "ACTIVE", failures: 0},
    {lane: "montra_launch", state: "DEGRADED", failures: 4, lastError: "http_503"},
  ])}).success, true);
  assert.equal(publicProjection.safeParse({...base, market: market([
    {lane: "hypercore", state: "ACTIVE", failures: 0},
    {lane: "hypercore", state: "DEGRADED", failures: 1},
  ])}).success, false);
  assert.equal(publicProjection.safeParse({...base, market: market([
    {lane: "hypercore", state: "INVENTED", failures: 0},
  ])}).success, false);
});

test("continuity is a span, and the classification is a literal", () => {
  const market = {observedAt: at(0),
    acquisition: {observations: 10, lanes: 1, degradedLanes: 0, kinds: [],
      continuity: {oldestObservationAt: at(-3600000), newestObservationAt: at(-1000)}},
    hypercore: {contexts: 179, assets: 179, observedAt: at(0), classification: "ACQUISITION_ONLY"},
    launchPools: 200};
  assert.equal(publicProjection.safeParse({...base, market}).success, true);
  // Acquisition is never published as an execution capability.
  const claimed = {...market, hypercore: {...market.hypercore, classification: "EXECUTION_READY"}};
  assert.equal(publicProjection.safeParse({...base, market: claimed}).success, false);
});
