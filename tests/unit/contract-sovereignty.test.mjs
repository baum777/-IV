// The financial-sovereignty block, checked against the consumer's own schema.
//
// The block is the one place where the Observatory publishes the runtime's own money, so the rules
// that matter here are the ones that stop an absent report reading as a clean one, and the ones that
// stop a figure being published that its own section contradicts. The positive case is the shape the
// producing module actually emits, transcribed rather than paraphrased; the negative cases are the
// claims that must not be publishable.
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

const DISCLOSURES = ["admission_state","reservation_efficiency","qualification","binding_constraints",
  "campaign_authorization","historical_expenditure","outstanding_obligations","consumer_consumption",
  "protected_reserve_integrity"];

// Exactly what `financial_sovereignty.summary` emits for the RUN 011B figures, with each integer
// nano-USD rendered as the decimal string the contract requires.
const sections = {
  admission_state: {state: "HALTED", execution_mode: "PAPER", refusals: 12, refusal_records: 3,
    transitions: 2, interval_seconds: 480, inference_attempts_created_by_refusals: 0,
    basis: "one record per rule, identity, stage and unchanged financial figures"},
  reservation_efficiency: {
    // Keyed by the constellation's own route identity, which is the vocabulary every other route
    // reference in this contract uses; FIRE/WATER/AIR/EARTH are display names and never go on the wire.
    routes: [{role: "M03", ceiling_hold_nusd: "336384000", request_hold_nusd: "18944000", reduction_ratio: 17.8},
             {role: "M04", ceiling_hold_nusd: "67993600", request_hold_nusd: "2969600", reduction_ratio: 22.9}],
    largest_ceiling_hold_nusd: "336384000", largest_request_hold_nusd: "18944000",
    fleet_reduction_ratio: 17.8,
    basis: "the request-bound hold prices the body this runtime sends; the ceiling hold priced the endpoint's published generation ceiling as if the request could emit it"},
  qualification: {
    counts: {NOT_REQUESTED: 0, ADMISSION_REFUSED: 0, DEFINITIVE_PROVIDER_REJECTION: 0,
      TEMPORARILY_UNAVAILABLE: 1, DISPATCHED: 0, FINANCIALLY_UNRESOLVED: 0,
      SETTLED_BUT_COGNITIVELY_REJECTED: 0, SUCCESSFULLY_QUALIFIED: 1},
    total: 2, native_ready: false, expired_roles: ["M01"], recoveries: 1,
    basis: "a role counts only when its own qualification settled, was accepted and is still inside the qualification window"},
  binding_constraints: {by_constraint: {account_available_less_protected: 12},
    by_rule: {insufficient_financial_authorization: 12},
    basis: "a refusal names the constraint that bound it"},
  campaign_authorization: {campaign_id: "run011b", authorized_nusd: "1800000000",
    inherited_nusd: "1800000000", granted_incremental_nusd: "0",
    remaining_authorization_nusd: "1183695379", spendable_nusd: "0", state: "INSUFFICIENT",
    sessions_authorized: ["run011"], unreported_sessions: [],
    basis: "exact integer nano-USD; no float, no rounding, no unit conversion"},
  historical_expenditure: {settled_nusd: "855997", outstanding_nusd: "0", unknown_nusd: "615448624",
    unknown_charges_unpriced: 1, contingent_nusd: "18944000", ledgers: ["run010", "run011"],
    classes: {
      CONFIRMED_EXPENDITURE: {amount_nusd: "855997", charged_to_the_campaign: true},
      RESERVED_EXPOSURE: {amount_nusd: "0", charged_to_the_campaign: true},
      UNKNOWN_OBLIGATION: {amount_nusd: "615448624", charged_to_the_campaign: true},
      UNRELATED_CONSUMPTION: {amount_nusd: "11114440630", charged_to_the_campaign: false}},
    basis: "an unpriced charge is carried at the reservation that bounds it"},
  outstanding_obligations: {
    obligations: [
      {obligation_id: "run010-outstanding-quarantine", ledger: "run010", state: "CARRIED",
        priced: false, amount_nusd: null, why: "RUN 010 left a quarantined receipt"},
      {obligation_id: "air-unresolved-verification", ledger: "run010", state: "CARRIED",
        priced: false, amount_nusd: null, why: "the historical AIR verification is UNRESOLVED"},
      {obligation_id: "run011-settled-qualification", ledger: "run011", state: "SETTLED",
        priced: true, amount_nusd: "855997", why: "RUN 011's settled qualification expenditure"}],
    unpriced: ["air-unresolved-verification", "run010-outstanding-quarantine"],
    basis: "named obligations are enumerated rather than discovered"},
  consumer_consumption: {runtime_isolation: "DEDICATED_CREDENTIAL",
    runtime_hold_is_an_independent_reserve: false,
    attested_foreign_consumer_exposure_nusd: "600000000",
    unrelated_account_consumption_nusd: "11114440630",
    basis: "separate keys on one account draw on one balance"},
  protected_reserve_integrity: {protected_nusd: "2900000000", available_nusd: "2849635236",
    headroom_above_reserve_nusd: "-50364764", intact: false,
    basis: "the reserve floors the account balance"},
};

const published = {state: "PUBLISHED", revision: "tatd.genesis.financial-sovereignty-summary.v1",
  disclosures: DISCLOSURES, sections, basis: "assembled from sanitized aggregates"};
const unavailable = {state: "UNAVAILABLE", reason: "CAMPAIGN_POSITION_MISSING",
  basis: "the runtime has not published a campaign authority position"};

const parse = sovereignty => publicProjection.safeParse({...base, sovereignty});
const edit = fn => { const copy = structuredClone(published); fn(copy); return copy; };

test("the summary the runtime produces parses, with every disclosure present", () => {
  const parsed = parse(published);
  assert.equal(parsed.success, true, JSON.stringify(parsed.error?.issues));
});

test("an unpublished summary is published as unavailable, naming the input that is absent", () => {
  assert.equal(parse(unavailable).success, true);
  // The reason is a closed vocabulary, so an absent summary cannot carry a guess about a cause.
  assert.equal(parse({...unavailable, reason: "SOMETHING_WENT_WRONG"}).success, false);
  assert.equal(parse({state: "UNAVAILABLE", basis: "x"}).success, false);
});

test("an unavailable summary never reads as a clean one", () => {
  // An empty section set is the claim "the runtime recorded nothing", which is not what an absent
  // report says, so it is refused in both directions.
  assert.equal(parse({...unavailable, sections: {}}).success, false);
  assert.equal(parse({...unavailable, disclosures: DISCLOSURES}).success, false);
  assert.equal(parse({state: "PUBLISHED", basis: "x"}).success, false);
  assert.equal(parse({...published, disclosures: DISCLOSURES.slice(0, 8)}).success, false);
  assert.equal(parse({...published, disclosures: [...DISCLOSURES, "admission_state"]}).success, false);
});

test("the block is strict: an undeclared key is refused at every level", () => {
  assert.equal(parse({...published, extra: 1}).success, false);
  assert.equal(parse(edit(v => { v.sections.admission_state.balance_nusd = "1"; })).success, false);
  assert.equal(parse(edit(v => { v.sections.consumer_consumption.credential = "sk-abcdefgh"; })).success, false);
});

test("a section may not contradict its own arithmetic", () => {
  // A reserve reported intact while the headroom says otherwise.
  assert.equal(parse(edit(v => { v.sections.protected_reserve_integrity.intact = true; })).success, false);
  assert.equal(parse(edit(v => { v.sections.protected_reserve_integrity.headroom_above_reserve_nusd = "0"; })).success, false);
  // Settled expenditure that disagrees with the class it is also published in.
  assert.equal(parse(edit(v => { v.sections.historical_expenditure.settled_nusd = "1"; })).success, false);
  // Another consumer's spending charged to this campaign.
  assert.equal(parse(edit(v => { v.sections.historical_expenditure.classes.UNRELATED_CONSUMPTION.charged_to_the_campaign = true; })).success, false);
  // A campaign whose ceiling is not what it inherited plus what it was granted.
  assert.equal(parse(edit(v => { v.sections.campaign_authorization.granted_incremental_nusd = "1"; })).success, false);
  // A qualification total that is not the sum of its own states.
  assert.equal(parse(edit(v => { v.sections.qualification.total = 3; })).success, false);
  // A hold larger than the ceiling basis it replaced.
  assert.equal(parse(edit(v => { v.sections.reservation_efficiency.routes[0].request_hold_nusd = "999999999"; })).success, false);
});

test("a shared balance is never published as an independent reserve", () => {
  // The distinction the block exists for: separate keys on one account draw on one balance.
  assert.equal(parse(edit(v => { v.sections.consumer_consumption.runtime_hold_is_an_independent_reserve = true; })).success, false);
  const dedicated = edit(v => { v.sections.consumer_consumption.runtime_isolation = "DEDICATED_ACCOUNT";
    v.sections.consumer_consumption.runtime_hold_is_an_independent_reserve = true; });
  assert.equal(parse(dedicated).success, true);
});

test("an obligation with no figure stays unpriced rather than being dropped or zeroed", () => {
  assert.equal(parse(edit(v => { v.sections.outstanding_obligations.unpriced = []; })).success, false);
  assert.equal(parse(edit(v => { v.sections.outstanding_obligations.obligations[0].amount_nusd = "0"; })).success, false);
  assert.equal(parse(edit(v => { v.sections.outstanding_obligations.obligations[2].priced = false; })).success, false);
  // `unpriced` is a bijection with the obligations that carry no figure, in both directions, so a
  // producer cannot report an obligation as priced-and-absent or as unpriced-and-invisible.
  assert.equal(parse(edit(v => { v.sections.outstanding_obligations.unpriced.push("invented"); })).success, false);
  assert.equal(parse(edit(v => { v.sections.outstanding_obligations.obligations[0].priced = true;
    v.sections.outstanding_obligations.obligations[0].amount_nusd = "1"; })).success, false);
});

// The boundary this block cannot close: the *enumeration* of historical obligations is owned by the
// producer (`HISTORICAL_OBLIGATIONS` in the reconciliation module). The consumer enforces that the
// reported set is internally consistent and that nothing unpriced is hidden, but it cannot detect an
// obligation omitted from the set altogether, because restating the enumeration here would create a
// second, drifting source of truth. Completeness of the enumeration is asserted by the producer's own
// test (`tests/test_financial_sovereignty.py`), and that split is deliberate rather than an oversight.
test("a consistent but incomplete obligation set is not detectable here", () => {
  const dropped = edit(v => { v.sections.outstanding_obligations.obligations.pop(); });
  assert.equal(parse(dropped).success, true);
});
