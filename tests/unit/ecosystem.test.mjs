import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import ts from "typescript";

// lib/ecosystem.ts imports only a type from the projection contract, so transpiling it in
// isolation is enough to exercise the narrative catalogue and its evidence rules.
const compiled = ts.transpileModule(
  readFileSync(new URL("../../lib/ecosystem.ts", import.meta.url), "utf8"),
  {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}},
);
const exports = {};
new Function("exports", "require", compiled.outputText)(exports, createRequire(import.meta.url));
const {
  CAPABILITY_CLASS_DEFINITION, CAPABILITY_CLASS_LABEL, CAPABILITY_CLASS_ORDER,
  EVOLUTION_HORIZONS, SUSTAINABILITY_CHAIN, VENUES, readVenue, ringFor,
} = exports;

const now = Date.parse("2026-12-07T07:30:00Z");
const at = (n) => new Date(now + n).toISOString();

// A projection shaped like the published one: the values below are the only numbers any venue
// is allowed to display, so a constant smuggled into the catalogue cannot pass unnoticed.
const published = {
  version: "tatd.public-observatory.v2", publishedAt: at(0), sourceRevision: "a".repeat(40),
  market: {
    observedAt: at(-2000),
    chain: {chainId: 99901, height: 19091656, finalizedHeight: 19089772, finalizedAt: at(-3000), lagBlocks: 1884, evidence: "CORROBORATED"},
    acquisition: {observations: 56111, lanes: 3, degradedLanes: 0,
      kinds: [{name: "chain_head", value: 566}, {name: "hypercore", value: 55279}, {name: "montra_launch", value: 266}]},
    hypercore: {contexts: 55279, assets: 179, observedAt: at(-1000)},
    launches: [{at: at(-2000), token: "0x533e9061746571668434e8e04933d77937660258", evidence: "PROVISIONAL"}],
  },
};
const empty = {version: "tatd.public-observatory.v2", publishedAt: at(0), sourceRevision: "a".repeat(40)};

const byId = (id) => VENUES.find((venue) => venue.id === id);

test("the market universe spans every capability stage exactly once per venue", () => {
  assert.equal(VENUES.length, 6);
  assert.equal(new Set(VENUES.map((v) => v.id)).size, 6);
  assert.deepEqual(new Set(VENUES.map((v) => v.class)), new Set(CAPABILITY_CLASS_ORDER));
  for (const venue of VENUES) {
    assert.ok(CAPABILITY_CLASS_LABEL[venue.class], venue.id + " has no class label");
    assert.ok(CAPABILITY_CLASS_DEFINITION[venue.class], venue.id + " has no class definition");
    assert.ok(venue.name.length > 0 && venue.scope.length > 0, venue.id + " is undocumented");
    assert.ok(venue.basis.length > 0 && venue.boundary.length > 0, venue.id + " claims without a boundary");
    assert.ok([1, 2, 3].includes(ringFor(venue)), venue.id + " has no map ring");
  }
});

test("a planned capability can never carry a reading", () => {
  const planned = VENUES.filter((venue) => venue.class === "PLANNED");
  assert.ok(planned.length > 0, "the universe must keep a planned stage");
  for (const venue of planned) {
    assert.equal(venue.read, undefined, venue.id + " must not define a reader at all");
    assert.deepEqual(readVenue(venue, published), [], venue.id + " produced a metric for a target");
    assert.deepEqual(readVenue(venue, empty), []);
    assert.deepEqual(readVenue(venue, undefined), []);
  }
});

test("no venue invents a metric without a published projection", () => {
  for (const venue of VENUES) {
    assert.deepEqual(readVenue(venue, undefined), [], venue.id + " invented a value with no projection");
    assert.deepEqual(readVenue(venue, empty), [], venue.id + " invented a value with no market evidence");
  }
});

test("every displayed number appears in the published projection", () => {
  const serialized = JSON.stringify(published);
  let checked = 0;
  for (const venue of VENUES) {
    for (const reading of readVenue(venue, published)) {
      assert.match(reading.value, /^[0-9]+$/, venue.id + " published a non-numeric value");
      assert.ok(serialized.includes(reading.value), venue.id + " published " + reading.value + " from outside the projection");
      assert.ok(reading.label.length > 0);
      checked++;
    }
  }
  assert.ok(checked >= 5, "expected the observed and partial venues to publish readings");
});

test("observed and partial venues read the published market block, qualified venues do not", () => {
  const values = (id) => readVenue(byId(id), published).map((reading) => reading.value);
  assert.deepEqual(values("montra"), ["266", "1", "19089772"]);
  assert.deepEqual(values("hypercore"), ["55279", "55279"]);
  assert.deepEqual(values("cross-market"), ["3", "56111"]);
  // A qualified scope is not a live metric, so it publishes nothing and says so.
  assert.deepEqual(values("elysium-spot"), []);
});

test("perpetual execution is never presented as operationally qualified", () => {
  const hypercore = byId("hypercore");
  assert.equal(hypercore.class, "PARTIAL");
  assert.match(hypercore.boundary, /not operationally qualified/);
  assert.match(hypercore.boundary, /unimplemented/);
  for (const venue of VENUES) {
    assert.ok(!/perpetual execution[^.]*qualified/i.test(venue.basis), venue.id + " overstates perpetual execution");
  }
  const dimension = EVOLUTION_HORIZONS.find((horizon) => horizon.id === "DIMENSION");
  assert.equal(dimension.class, "PARTIAL");
  assert.match(dimension.position, /unqualified/);
});

test("no venue asserts an integration, partnership or coverage it does not have", () => {
  for (const venue of VENUES.filter((row) => row.class === "PLANNED")) {
    assert.match(venue.boundary, /no |No /, venue.id + " must state what is not asserted");
    assert.ok(!/\d/.test(venue.name + venue.scope), venue.id + " must not quantify a target");
  }
});

test("the five evolution horizons are capability stages, never delivery dates", () => {
  assert.deepEqual(EVOLUTION_HORIZONS.map((h) => h.id),
    ["GENESIS", "EXPANSION", "DIMENSION", "CONVERGENCE", "AUTONOMY"]);
  assert.deepEqual(EVOLUTION_HORIZONS.map((h) => h.title),
    ["Single-Venue Intelligence", "Elysium Launchpad Intelligence", "Perpetual Market Intelligence",
      "Cross-Market Cognition", "Adaptive Economic Intelligence"]);
  const months = /\b(january|february|march|april|may|june|july|august|september|october|november|december|q[1-4])\b/i;
  for (const horizon of EVOLUTION_HORIZONS) {
    assert.ok(CAPABILITY_CLASS_ORDER.includes(horizon.class), horizon.id + " has an unknown class");
    assert.ok(horizon.position.length > 0);
    assert.ok(!/\b(19|20)\d{2}\b/.test(horizon.position), horizon.id + " implies a delivery date");
    assert.ok(!months.test(horizon.position), horizon.id + " implies a delivery date");
  }
  assert.equal(EVOLUTION_HORIZONS[0].class, "QUALIFIED");
  assert.equal(EVOLUTION_HORIZONS[4].class, "PLANNED");
});

test("the sustainability flywheel keeps its causal order and promises nothing", () => {
  assert.deepEqual([...SUSTAINABILITY_CHAIN], ["Creator Revenue", "Infrastructure Funding", "Market Expansion",
    "Diverse Learning Environments", "Agent Evolution", "Public Evidence", "Organic Awareness"]);
});
