import { z } from "zod";

// Only reviewed, sanitized projections are accepted. This is a consumer,
// not a financial ledger, publisher, or transaction interface.
const label = z.string().min(1).max(240).refine(v => !/[<>\u0000-\u001f]/.test(v) &&
  !/(?:https?:\/\/|(?:^|\s)\/(?:home|tmp|var|etc)\/|(?:sk-|ghp_|Bearer\s)\S+|0x[a-f0-9]{64}\b)/i.test(v));
const id = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
const at = z.string().datetime();
const count = z.number().int().safe().nonnegative();
const cents = z.number().int().safe();
const atomic = z.string().regex(/^(0|-?[1-9][0-9]{0,77})$/);
const positive = z.string().regex(/^(0|[1-9][0-9]{0,77})$/);
const address = z.string().regex(/^0x[a-fA-F0-9]{40}$/);
const hash = z.string().regex(/^0x[a-fA-F0-9]{64}$/);
const optional = <T extends z.ZodTypeAny>(v:T) => v.nullish();
export const identities = [
  { id: "M01", name: "FIRE", color: "#d67b60" },
  { id: "M02", name: "WATER", color: "#719bce" },
  { id: "M03", name: "AIR", color: "#c4cbd3" },
  { id: "M04", name: "EARTH", color: "#8baf83" },
] as const;
const agentId = z.enum(["M01","M02","M03","M04"]);
export const creatorPolicy = [
  { name: "Developer", wallet: "W00", pct: 20 },
  { name: "Agent revenue", wallet: "W01", pct: 56 },
  { name: "Intelligence", wallet: "W01B", pct: 16 },
  { name: "Operations", wallet: "W01C", pct: 8 },
] as const;
// Constitution v3.1 / IV-WEB-003 P06: qualified available realized net profit
// divides into five buckets: agent retention, treasury, buyback and liquidity,
// buyback and burn, and a distinct holder-liability bucket. The separate W01
// revenue stream uses equal-four entitlement under the constitutional target.
export const profitPolicy = [
  { name: "Agent Retention", pct: 40 },
  { name: "Treasury", pct: 5 },
  { name: "Buyback & Liquidity", pct: 30 },
  { name: "Buyback & Burn", pct: 10 },
  { name: "Holder Loyalty", pct: 15 },
] as const;
const portfolio = z.object({
  equityAtomic: optional(atomic), realizedAtomic: optional(atomic),
  unrealizedAtomic: optional(atomic), netPnlAtomic: optional(atomic),
  exposureAtomic: optional(positive), returnBps: optional(cents),
  drawdownBps: optional(count.max(10000)), fills: optional(count),
  contributionAtomic: optional(positive),
  openPositions: z.array(z.object({id, token: address, openedAt: at, unitsAtomic: positive,
    decimals: count.max(36), entryCostAtomic: positive}).strict()).max(24).optional(),
  history: z.array(z.object({
    at, equityAtomic: optional(atomic), netPnlAtomic: optional(atomic),
    returnBps: optional(cents),
  }).strict()).max(1500).default([]),
}).strict();
const explorerUrl = z.string().max(400).url().refine(v => {
  try { const u = new URL(v); return u.protocol === "https:" && !u.username && !u.password && !u.search && !u.hash; }
  catch { return false; }
});
function matchesExplorer(url:string|null|undefined, value:string|null|undefined):boolean {
  if (!url) return true;
  try { return Boolean(value && new URL(url).pathname.split("/").pop()?.toLowerCase()===value.toLowerCase()); }
  catch { return false; }
}
const cycleState = z.enum(["DISABLED","STANDBY","RECONCILING","EVALUATING","EXECUTING","WAITING_FOR_SETTLEMENT",
  "COMPLETED","NO_ACTION","DEFERRED","BLOCKED","FAILED"]);
const terminalCycleState = z.enum(["COMPLETED","NO_ACTION","DEFERRED","BLOCKED","FAILED"]);
const nativeHype = z.literal("HYPE");
const settlementRef = z.object({chainId: count, hash, explorerUrl:optional(explorerUrl)}).strict()
  .refine(v=>matchesExplorer(v.explorerUrl,v.hash));
const cycle = z.object({
  id, scheduledAt: at, evaluatedAt: at, completedAt: optional(at), outcome: cycleState,
  evidence: z.enum(["SIMULATED","OBSERVED","PENDING","VERIFIED","UNAVAILABLE"]), reason:optional(label),
  reserveAllocatedAtomic:optional(positive), liquidityAllocatedAtomic:optional(positive), burnAllocatedAtomic:optional(positive),
  action:optional(label), deferredAtomic:optional(positive), costAtomic:optional(positive),
  transactions:z.array(settlementRef).max(12).default([]),
}).strict().refine(v=>Date.parse(v.scheduledAt)%10800000===0 && Date.parse(v.scheduledAt)<=Date.parse(v.evaluatedAt)
  && (!v.completedAt || Date.parse(v.evaluatedAt)<=Date.parse(v.completedAt))
  && (v.transactions.length===0 || v.evidence==="VERIFIED"));
const treasuryCycle = z.object({
  scope:z.enum(["PAPER","REAL"]), state:cycleState, observedAt:at, intervalSeconds:z.literal(10800),
  schedule:z.enum(["UNAVAILABLE","HISTORICAL","CURRENT"]), nextEvaluationAt:optional(at), lastCompletedAt:optional(at),
  lastOutcome:optional(terminalCycleState), completed:optional(count), deferred:optional(count), blocked:optional(count),
  capital:optional(z.object({asset:nativeHype,decimals:z.literal(18),nativeBalanceAtomic:optional(positive),
    protectedReserveAtomic:optional(positive),reserveDays:optional(z.number().finite().nonnegative().max(100000)),
    reserveRequiredAtomic:optional(positive),reserveShortfallAtomic:optional(positive),
    sustainabilityReserveDependent:optional(z.boolean()),
    liquidityBudgetAtomic:optional(positive),burnBudgetAtomic:optional(positive),reservedAtomic:optional(positive),
    pendingAtomic:optional(positive),carryLiquidityAtomic:optional(positive),carryBurnAtomic:optional(positive)}).strict()),
  lifetime:optional(z.object({asset:nativeHype,decimals:z.literal(18),contributionAtomic:optional(positive),
    buybackAtomic:optional(positive),burnedIvAtomic:optional(positive),ivDecimals:optional(count.max(36)),
    liquidityValueAtomic:optional(positive),liquidityDeployedAtomic:optional(positive),lpRevenueAtomic:optional(positive),
    costAtomic:optional(positive)}).strict().refine(v=>v.burnedIvAtomic==null||v.ivDecimals!=null)),
  history:z.array(cycle).max(48).default([]),
}).strict().superRefine((v,ctx)=>{
  const observed=Date.parse(v.observedAt), next=v.nextEvaluationAt?Date.parse(v.nextEvaluationAt):null;
  if ((next!==null && next%10800000!==0) ||
    (v.schedule==="CURRENT" && (next===null || next<=observed || next-observed>10800000 || v.state==="DISABLED")) ||
    (v.scope==="PAPER"&&(v.capital?.nativeBalanceAtomic!=null||v.history.some(row=>row.transactions.length>0||row.evidence==="VERIFIED"))) ||
    (v.scope==="REAL"&&v.history.some(row=>row.evidence==="SIMULATED")) ||
    (v.capital?.reserveRequiredAtomic!=null && v.capital.reserveShortfallAtomic!=null &&
      (v.capital.reserveShortfallAtomic.length>v.capital.reserveRequiredAtomic.length ||
       (v.capital.reserveShortfallAtomic.length===v.capital.reserveRequiredAtomic.length &&
        v.capital.reserveShortfallAtomic>v.capital.reserveRequiredAtomic))) ||
    new Set(v.history.map(row=>row.id)).size!==v.history.length ||
    (v.completed!=null&&v.deferred!=null&&v.blocked!=null&&v.deferred+v.blocked>v.completed))
    ctx.addIssue({code:"custom",message:"Invalid scoped Treasury schedule or evidence"});
});
// Optional, explicitly approved public aggregates. Actual inference expenses are
// real operating costs even when all market execution is PAPER_ONLY.
export const bootstrapThresholdNusd = "5000000000";
export const preferredIntelligence = [
  {id:"M01",model:"DeepSeek V4 Flash 0731",provider:"Baidu FP8"},
  {id:"M02",model:"Qwen3.6 Flash",provider:"Alibaba Cloud"},
  {id:"M03",model:"Claude Haiku 5.5",provider:"Google Vertex Global"},
  {id:"M04",model:"GLM 5.3 Flash",provider:"Z.AI FP8"},
  {id:"D01",model:"Groundhog 1",provider:"Baseten"},
  {id:"D02",model:"Bison 1",provider:"Baseten"},
] as const;
const bootstrapMilestone = z.enum(["FIRST_REVENUE","THRESHOLD_REACHED","CREDITS_SETTLED","PERMANENT_QUALIFIED"]);
const bootstrap = z.object({
  observedAt: at,
  wallet: z.literal("W01B"),
  scope: z.literal("REAL"),
  state: z.enum(["CREATOR_REVENUE_EVIDENCE_REQUIRED","ACCUMULATING_CREATOR_REWARDS",
    "PAYMENT_ROUTE_AND_QUOTE_REQUIRED","ACCUMULATING_CHECKOUT_COSTS","OWNER_CHECKOUT_REQUIRED",
    "PAYMENT_PENDING","PAYMENT_RECONCILIATION_REQUIRED","CREDIT_RECONCILIATION_REQUIRED",
    "PAID_QUALIFICATION_REQUIRED","QUALIFYING_PAID","PERMANENT_QUALIFIED","BLOCKED"]),
  eligibleCreatorNusd: optional(positive),
  grossQuoteNusd: optional(positive),
  settledCreditsNusd: optional(positive),
  milestones: z.array(z.object({kind:bootstrapMilestone,at}).strict()).max(4).default([]),
}).strict().superRefine((v,ctx)=>{
  // String shape is validated before arithmetic, even on malformed input.
  const valid=(n:string|null|undefined)=>n!=null&&/^(0|[1-9][0-9]{0,77})$/.test(n);
  const ge=(n:string|null|undefined,min:string)=>valid(n)&&BigInt(n!)>=BigInt(min);
  const kinds=v.milestones.map(m=>m.kind);
  const rank=["FIRST_REVENUE","THRESHOLD_REACHED","CREDITS_SETTLED","PERMANENT_QUALIFIED"];
  const settled=kinds.includes("CREDITS_SETTLED");
  const needsSettlement=["PAID_QUALIFICATION_REQUIRED","QUALIFYING_PAID","PERMANENT_QUALIFIED"].includes(v.state);
  if (new Set(kinds).size!==kinds.length ||
      v.milestones.some((m,i)=>Date.parse(m.at)>Date.parse(v.observedAt)||
        (i>0&&(rank.indexOf(m.kind)<=rank.indexOf(v.milestones[i-1].kind)||Date.parse(m.at)<Date.parse(v.milestones[i-1].at)))) ||
      (v.grossQuoteNusd!=null&&!ge(v.grossQuoteNusd,bootstrapThresholdNusd)) ||
      (["PAYMENT_ROUTE_AND_QUOTE_REQUIRED","ACCUMULATING_CHECKOUT_COSTS","OWNER_CHECKOUT_REQUIRED"].includes(v.state)&&!ge(v.eligibleCreatorNusd,bootstrapThresholdNusd)) ||
      (v.state==="OWNER_CHECKOUT_REQUIRED"&&(!valid(v.grossQuoteNusd)||!ge(v.eligibleCreatorNusd,v.grossQuoteNusd!))) ||
      ((settled||needsSettlement)&&(!settled||!ge(v.settledCreditsNusd,bootstrapThresholdNusd))) ||
      (v.settledCreditsNusd!=null&&!settled) ||
      (v.state==="PERMANENT_QUALIFIED"&&!kinds.includes("PERMANENT_QUALIFIED")) ||
      (kinds.includes("PERMANENT_QUALIFIED")&&!settled))
    ctx.addIssue({code:"custom",message:"Invalid bootstrap milestone or funding evidence"});
});
export const verifiedLaunch = z.object({
  chainId:z.literal(99901), venue:z.literal("MONTRA"), tokenAddress:address,
  launchTx:hash, finalizedAt:at, verifiedBlock:count,
  decimals:count.max(36), supplyAtomic:positive,
  poolId:optional(hash), feeBps:optional(count.max(10000)),
  explorerUrl:optional(explorerUrl), txExplorerUrl:optional(explorerUrl),
}).strict().refine(v=>!/^0x0{40}$/i.test(v.tokenAddress)&&
  v.verifiedBlock>0&&v.supplyAtomic!=="0"&&
  matchesExplorer(v.explorerUrl,v.tokenAddress)&&matchesExplorer(v.txExplorerUrl,v.launchTx));
const intelligenceFunding = z.object({
  observedAt: at,
  scope: z.enum(["PAPER_ONLY","REAL","RESEARCH"]),
  profile: z.enum(["FREE","PAID","UNAVAILABLE"]),
  financialState: z.enum(["NOT_AUTHORIZED","READY","RUNNING","HALTED","WAITING_FOR_RECEIPT","UNAVAILABLE"]),
  authorizedNusd: optional(positive),
  reconciledNusd: optional(positive),
  reservedNusd: optional(positive),
  unresolvedRequests: optional(count),
  estimatedRunwaySeconds: optional(count),
  bootstrap: optional(bootstrap),
  decisions: z.array(z.object({
    id: z.enum(["D01","D02","D03"]), model: optional(label), provider: optional(label),
    mode: z.enum(["DISABLED","CONTROL","SHADOW","ON_DEMAND"]),
    qualification: z.enum(["QUALIFIED","PARTIAL","PENDING","BLOCKED","UNVERIFIED"]),
    observedAt: optional(at),
  }).strict()).max(3).default([]),
}).strict().superRefine((v,ctx)=>{
  if ((v.bootstrap && Date.parse(v.bootstrap.observedAt)>Date.parse(v.observedAt)) ||
      new Set(v.decisions.map(d=>d.id)).size!==v.decisions.length ||
      v.decisions.some(d=>d.observedAt && Date.parse(d.observedAt)>Date.parse(v.observedAt)) ||
      (v.profile==="FREE" && v.authorizedNusd!=null && v.authorizedNusd!=="0") ||
      (v.estimatedRunwaySeconds!=null && (v.profile!=="PAID" || v.unresolvedRequests!==0 ||
        v.authorizedNusd==null || v.reconciledNusd==null || v.reservedNusd==null ||
        ![v.authorizedNusd,v.reconciledNusd,v.reservedNusd].every(n=>/^(0|[1-9][0-9]{0,77})$/.test(n)) ||
        BigInt(v.authorizedNusd)<=BigInt(v.reconciledNusd)+BigInt(v.reservedNusd) ||
        !["READY","RUNNING"].includes(v.financialState))))
    ctx.addIssue({code:"custom",message:"Invalid intelligence funding evidence"});
});
// Operational lifecycles are observed independently of one another. A live publisher never makes a
// silent market or an ended session live, so every lifecycle carries its own state *and* its own
// source observation timestamp, and the consumer refuses to call historical evidence current.
export const lifecycleState = z.enum(["LIVE","DEGRADED","STALE","HISTORICAL","WAITING","BLOCKED","UNAVAILABLE","NOT_ACTIVATED"]);
const lifecycle = z.object({ state: lifecycleState, observedAt: optional(at), note: optional(label) }).strict();
const routeId = z.enum(["M01","M02","M03","M04","D01","D02"]);
const counter = z.object({ name: z.string().regex(/^[A-Za-z0-9_.-]{1,40}$/), value: count }).strict();
const sessionSummary = z.object({
  id, mode: z.enum(["PAPER_ONLY","REAL","RESEARCH"]),
  state: z.enum(["STANDBY","NOT_YET_VALID","READY","SCHEDULED","ACTIVE","DEGRADED","WAITING_FOR_RECEIPT",
    "EXPIRED","COMPLETED","FAILED","ABORTED","OFFLINE"]),
  sourceRevision: optional(z.string().regex(/^[a-f0-9]{40}$/)),
  startedAt: optional(at), endsAt: optional(at), heartbeatAt: optional(at), publishedAt: at,
  accepted: optional(count), settledNusd: optional(positive),
  classification: z.enum(["OPERATIONAL","CONTROLLED"]),
}).strict().refine(v => !v.startedAt || !v.heartbeatAt || Date.parse(v.startedAt) <= Date.parse(v.heartbeatAt));
const marketEvidence = z.enum(["CORROBORATED","COARSE_JUMP_CADENCE","ENDPOINT_STALE","SINGLE_SOURCE","UNAVAILABLE"]);
const publicMarket = z.object({
  observedAt: at,
  chain: optional(z.object({
    chainId: count, height: optional(count), finalizedHeight: optional(count),
    finalizedAt: optional(at), lagBlocks: optional(count), evidence: marketEvidence,
  }).strict().refine(v => v.finalizedAt == null || v.finalizedHeight != null)),
  acquisition: optional(z.object({
    observations: count, lanes: count, degradedLanes: count,
    kinds: z.array(counter).max(8).default([]),
    // Per-lane operational evidence. A lane count says nothing about whether a lane is failing, and
    // a degraded lane that cannot say why is not actionable. `lastError` is the lane's own recorded
    // code, never an inferred cause.
    laneDetail: z.array(z.object({
      lane: z.string().regex(/^[A-Za-z0-9_.-]{1,40}$/),
      state: z.enum(["ACTIVE","DEGRADED","DUE","STOPPED"]),
      failures: count, lastAt: optional(at), lastError: optional(label),
    }).strict()).max(8).default([]),
    // Continuity, not volume: the span actually covered by stored observations.
    continuity: optional(z.object({
      oldestObservationAt: optional(at), newestObservationAt: optional(at),
    }).strict()),
  }).strict().refine(v => v.degradedLanes <= v.lanes)
    .refine(v => new Set(v.laneDetail.map(l => l.lane)).size === v.laneDetail.length)),
  // `contexts` counts markets and `assets` counts instruments; both are distinct counts of what was
  // observed, never the number of readings taken. Acquisition is read-only perception, so the
  // classification states that plainly: a venue under acquisition is not an execution engine.
  hypercore: optional(z.object({
    contexts: count, assets: count, observedAt: optional(at),
    classification: optional(z.literal("ACQUISITION_ONLY")),
  }).strict()),
  // Distinct launch pools observed, which the 24-entry `launches` window cannot express.
  launchPools: optional(count),
  launches: z.array(z.object({
    at, token: address, poolId: optional(hash), evidence: z.enum(["PROVISIONAL","SAFE","FINALIZED"]),
  }).strict()).max(24).default([]),
}).strict();
const publicFinance = z.object({
  observedAt: at,
  authorizedNusd: optional(positive), settledNusd: optional(positive),
  reservedNusd: optional(positive), remainingNusd: optional(positive),
  unresolvedRequests: optional(count), halted: optional(z.boolean()),
  // Financial admission is published independently of whether cognition is running, so a reader
  // can see why a window is not executing without inferring it from a missing session state.
  // Qualification is about the four native identities; the Decision Layer is not part of the gate.
  qualification: optional(z.object({
    fieldOpen: z.boolean(), nativeReady: z.boolean(),
    qualified: z.array(agentId).max(4).default([]), missing: z.array(agentId).max(4).default([]),
  }).strict().refine(v => v.qualified.length + v.missing.length === 4 &&
    v.qualified.every(r => !v.missing.includes(r)) && v.nativeReady === (v.qualified.length === 4))),
  blockers: z.array(z.object({
    id, kind: z.enum(["NATIVE_QUALIFICATION_INCOMPLETE", "FINANCIAL_HALT", "UNRESOLVED_RECEIPT",
      "FIELD_NOT_OPEN", "ACCOUNT_HEADROOM_EXHAUSTED", "PROTECTED_RESERVE_HELD"]),
    role: optional(routeId), detail: label,
  }).strict()).max(12).default([]),
  quarantine: z.array(z.object({
    id, role: routeId, provider: optional(label), reservedNusd: positive,
    reason: label, since: optional(at),
  }).strict()).max(12).default([]),
  recoveries: z.array(z.object({
    id, role: routeId, at, releasedNusd: positive, chargeNusd: positive, basis: label,
  }).strict()).max(24).default([]),
  settlements: z.array(z.object({
    id, role: routeId, at, nusd: positive, state: z.enum(["SETTLED","UNRESOLVED"]),
  }).strict()).max(40).default([]),
}).strict().superRefine((v,ctx)=>{
  if (v.quarantine.length + v.recoveries.length + v.settlements.length > 0 &&
      v.unresolvedRequests == null && v.quarantine.length > 0)
    ctx.addIssue({code:"custom",message:"Unresolved quarantine requires an unresolved request count"});
  const unique=(items:string[])=>new Set(items).size===items.length;
  if (!unique(v.blockers.map(b=>b.id)) || v.blockers.some(b=>b.kind!=="NATIVE_QUALIFICATION_INCOMPLETE" && b.role))
    ctx.addIssue({code:"custom",message:"Duplicate or misattributed admission blocker"});
  if (v.blockers.some(b=>b.kind==="NATIVE_QUALIFICATION_INCOMPLETE") !== Boolean(v.qualification && !v.qualification.nativeReady))
    ctx.addIssue({code:"custom",message:"Admission blockers must agree with the qualification state"});
});
// ── Financial sovereignty ────────────────────────────────────────────────────────────────────
// The runtime's own money, published as one summary assembled from sanitized aggregates rather than
// filtered from a private record. The direction matters: a filter applied to a private structure
// publishes whatever is added to that structure later unless someone remembers to exclude it, while
// a summary built from named aggregates can only carry what those aggregates carry.
//
// Every amount is an exact integer nano-USD carried as a decimal string. A JSON number would round
// past 2^53, and a rounded liability is not a liability. Nothing here is re-derived by the consumer:
// each section carries the basis that produced it, so a figure can be attributed rather than merely
// read, and the cross-field rules below restate only arithmetic the producing module itself pins.
//
// The block is present whether or not a summary exists. `PUBLISHED` carries the nine disclosures;
// `UNAVAILABLE` carries a reason *instead of* an empty section, because an empty object would read
// as "the runtime recorded no financial refusals", which is a claim, and "the runtime did not report
// its financial state" is not that claim. `sections` is present if and only if the state is
// PUBLISHED, so a reader can never mistake a missing report for a clean one.
const nusd = positive;
const nusdSigned = atomic;
const sovereigntyDisclosure = z.enum([
  "admission_state","reservation_efficiency","qualification","binding_constraints",
  "campaign_authorization","historical_expenditure","outstanding_obligations",
  "consumer_consumption","protected_reserve_integrity"]);
// The eight lifecycle states. All eight are required rather than optional, so a reader can tell
// "no attempt was made for this role" from "this role's attempt was not classified".
const qualificationCounts = z.object({
  NOT_REQUESTED: count, ADMISSION_REFUSED: count, DEFINITIVE_PROVIDER_REJECTION: count,
  TEMPORARILY_UNAVAILABLE: count, DISPATCHED: count, FINANCIALLY_UNRESOLVED: count,
  SETTLED_BUT_COGNITIVELY_REJECTED: count, SUCCESSFULLY_QUALIFIED: count,
}).strict();
// The closed vocabulary a refusal is attributed to. A refusal names which constraint bound it, which
// is why these are enumerated rather than free text: "there was not enough money" is not an
// operational fact, and "the balance less the protected reserve could not carry the hold" is.
const bindingConstraint = z.enum(["account_available_less_protected","key_remaining",
  "foreign_consumer_exposure","qualification_authorization","session_authorization","fleet_reserve",
  "consumer_isolation_gate","provider_route","route_isolation","qualification_lifecycle",
  "account_readback_freshness","ledger_binding","session_state"]);
// Refusal *rules* are owned by the admission and lifecycle modules and are added there, so they are
// constrained by shape rather than enumerated here; a rule that drifted into free text is refused.
const ruleName = z.string().regex(/^[a-z][a-z0-9_]{0,63}$/);
const sovereigntySections = z.object({
  // Did the runtime refuse, and is it halted. A refusal is an operational fact, not a failure.
  admission_state: z.object({
    state: z.enum(["ADMITTED","HALTED"]), execution_mode: label,
    refusals: count, refusal_records: count, transitions: count,
    interval_seconds: optional(count), inference_attempts_created_by_refusals: count,
    basis: label,
  }).strict().refine(v => v.refusal_records <= v.refusals),
  // What the request-bound hold costs against the ceiling basis it replaced. Both figures are
  // published, because the ratio alone would hide which basis produced it and the two bases are the
  // difference between an identity that can be dispatched and one that cannot.
  reservation_efficiency: z.object({
    routes: z.array(z.object({
      role: routeId, ceiling_hold_nusd: nusd, request_hold_nusd: nusd,
      reduction_ratio: z.number().finite().nonnegative().max(100000),
    }).strict().refine(v => BigInt(v.ceiling_hold_nusd) >= BigInt(v.request_hold_nusd))).min(1).max(6),
    largest_ceiling_hold_nusd: nusd, largest_request_hold_nusd: nusd,
    fleet_reduction_ratio: z.number().finite().nonnegative().max(100000),
    basis: label,
  }).strict()
    .refine(v => new Set(v.routes.map(r => r.role)).size === v.routes.length)
    .refine(v => v.largest_ceiling_hold_nusd === v.routes.reduce(
      (a,r) => BigInt(r.ceiling_hold_nusd) > BigInt(a) ? r.ceiling_hold_nusd : a, "0"))
    .refine(v => v.largest_request_hold_nusd === v.routes.reduce(
      (a,r) => BigInt(r.request_hold_nusd) > BigInt(a) ? r.request_hold_nusd : a, "0")),
  // How each role's attempt stands, and how many were repeated. Every state is present so a reader
  // can tell "no attempt was made" from "the attempt was not classified".
  qualification: z.object({
    counts: qualificationCounts, total: count, native_ready: z.boolean(),
    expired_roles: z.array(routeId).max(6), recoveries: count, basis: label,
  }).strict()
    .refine(v => v.total === Object.values(v.counts).reduce((a,b) => a+b, 0))
    .refine(v => new Set(v.expired_roles).size === v.expired_roles.length),
  // Which financial condition actually refused, and how often.
  binding_constraints: z.object({
    by_constraint: z.partialRecord(bindingConstraint, count), by_rule: z.partialRecord(ruleName, count),
    basis: label,
  }).strict(),
  // The ceiling, what was inherited, what was granted, and what is left. Creating a successor
  // session never replenishes the campaign, so an increment is visible as its own figure.
  campaign_authorization: z.object({
    campaign_id: id, authorized_nusd: nusd, inherited_nusd: nusd,
    granted_incremental_nusd: nusd, remaining_authorization_nusd: nusdSigned,
    spendable_nusd: nusd, state: z.enum(["FUNDED","INSUFFICIENT"]),
    sessions_authorized: z.array(id).max(64), unreported_sessions: z.array(id).max(64),
    basis: label,
  }).strict()
    .refine(v => BigInt(v.authorized_nusd) === BigInt(v.inherited_nusd) + BigInt(v.granted_incremental_nusd))
    .refine(v => v.unreported_sessions.every(s => v.sessions_authorized.includes(s)))
    .refine(v => new Set(v.sessions_authorized).size === v.sessions_authorized.length),
  // Settled, live and unknown, kept apart. An unpriced charge is carried at the reservation that
  // bounds it and the count of unpriced charges travels beside it, so a bound is never read as the
  // obligation itself and an unknown is never read as a zero.
  historical_expenditure: z.object({
    settled_nusd: nusd, outstanding_nusd: nusd, unknown_nusd: nusd,
    unknown_charges_unpriced: count, contingent_nusd: nusd, ledgers: z.array(id).max(64),
    // All four classes are required. The three charged to the campaign are the runtime's own
    // liability; unrelated consumption is another consumer's spending on a shared balance, and it is
    // reported rather than charged, because charging it would both overstate the runtime's
    // expenditure and hide whose it was.
    classes: z.object({
      CONFIRMED_EXPENDITURE: z.object({ amount_nusd: nusd, charged_to_the_campaign: z.boolean() }).strict(),
      RESERVED_EXPOSURE: z.object({ amount_nusd: nusd, charged_to_the_campaign: z.boolean() }).strict(),
      UNKNOWN_OBLIGATION: z.object({ amount_nusd: nusd, charged_to_the_campaign: z.boolean() }).strict(),
      UNRELATED_CONSUMPTION: z.object({ amount_nusd: nusd, charged_to_the_campaign: z.boolean() }).strict(),
    }).strict(),
    basis: label,
  }).strict()
    .refine(v => v.settled_nusd === v.classes.CONFIRMED_EXPENDITURE.amount_nusd)
    .refine(v => v.outstanding_nusd === v.classes.RESERVED_EXPOSURE.amount_nusd)
    .refine(v => v.unknown_nusd === v.classes.UNKNOWN_OBLIGATION.amount_nusd)
    .refine(v => v.classes.CONFIRMED_EXPENDITURE.charged_to_the_campaign === true)
    .refine(v => v.classes.UNRELATED_CONSUMPTION.charged_to_the_campaign === false)
    .refine(v => new Set(v.ledgers).size === v.ledgers.length),
  // The named obligations, priced or unpriced. An obligation that disappears from a report because
  // it has no figure is the obligation nobody will ever close, so it is reported CARRIED instead.
  outstanding_obligations: z.object({
    obligations: z.array(z.object({
      obligation_id: id, ledger: id, state: z.enum(["SETTLED","CARRIED"]), priced: z.boolean(),
      amount_nusd: optional(nusd), why: label,
    }).strict()).max(64),
    unpriced: z.array(id).max(64), basis: label,
  }).strict()
    .refine(v => new Set(v.obligations.map(o => o.obligation_id)).size === v.obligations.length)
    .refine(v => v.obligations.every(o => o.priced === (o.amount_nusd != null)))
    .refine(v => v.obligations.every(o => o.state === "SETTLED" || !o.priced))
    .refine(v => v.unpriced.every(x => v.obligations.some(o => o.obligation_id === x && !o.priced)))
    // And the converse: an obligation carried without a figure must appear in `unpriced`, so the
    // summary of what is unpriced cannot be emptied while the obligations themselves remain.
    .refine(v => v.obligations.every(o => o.priced || v.unpriced.includes(o.obligation_id))),
  // The runtime's own draw against another consumer's. A key's own limit bounds what that key may be
  // *billed*; it says nothing about whether the money is still there when the runtime needs it, which
  // is why the reserve flag is published rather than left for a reader to infer from the class.
  consumer_consumption: z.object({
    runtime_isolation: z.enum(["DEDICATED_ACCOUNT","DEDICATED_CREDENTIAL","SHARED_CREDENTIAL",
      "NO_EXTERNAL_SPEND"]),
    runtime_hold_is_an_independent_reserve: z.boolean(),
    attested_foreign_consumer_exposure_nusd: nusd,
    unrelated_account_consumption_nusd: optional(nusd),
    basis: label,
  }).strict()
    .refine(v => v.runtime_hold_is_an_independent_reserve === (v.runtime_isolation === "DEDICATED_ACCOUNT")),
  // Whether the reserve is still intact, reported as both figures rather than as a verdict alone, so
  // a negative headroom is readable as another consumer having spent into the floor.
  protected_reserve_integrity: z.object({
    protected_nusd: nusd, available_nusd: nusd, headroom_above_reserve_nusd: nusdSigned,
    intact: z.boolean(), basis: label,
  }).strict()
    .refine(v => v.intact === (BigInt(v.available_nusd) >= BigInt(v.protected_nusd)))
    .refine(v => BigInt(v.headroom_above_reserve_nusd) === BigInt(v.available_nusd) - BigInt(v.protected_nusd)),
}).strict();
const publicSovereignty = z.object({
  state: z.enum(["PUBLISHED","UNAVAILABLE"]),
  revision: optional(label),
  // The input the runtime has not published. It names a missing *source*, never a cause, so an
  // absent summary is attributable to the thing that is absent rather than to a guess about why.
  reason: optional(z.enum(["NO_FINANCIAL_SUMMARY_PUBLISHED","ADMISSION_AGGREGATE_MISSING",
    "RESERVATION_COMPARISON_MISSING","QUALIFICATION_SUMMARY_MISSING","CAMPAIGN_POSITION_MISSING",
    "RECONCILIATION_MISSING","OBLIGATIONS_MISSING","ACCOUNT_READBACK_UNAVAILABLE",
    "CONSUMER_REGISTRY_UNAVAILABLE"])),
  disclosures: z.array(sovereigntyDisclosure).max(9).default([]),
  sections: optional(sovereigntySections),
  basis: label,
}).strict().superRefine((v, ctx) => {
  if (v.state === "PUBLISHED") {
    if (!v.revision) ctx.addIssue({code:"custom",message:"A published summary requires its revision"});
    if (!v.sections) ctx.addIssue({code:"custom",message:"A published summary requires its sections"});
    else if (v.disclosures.length !== 9 || new Set(v.disclosures).size !== 9)
      ctx.addIssue({code:"custom",message:"A published summary requires every disclosure exactly once"});
    if (v.reason) ctx.addIssue({code:"custom",message:"A published summary carries no reason"});
  } else {
    if (v.sections) ctx.addIssue({code:"custom",message:"An unavailable summary carries no sections"});
    if (v.disclosures.length) ctx.addIssue({code:"custom",message:"An unavailable summary discloses nothing"});
    if (!v.reason) ctx.addIssue({code:"custom",message:"An unavailable summary requires its reason"});
  }
});
const paperOrder = z.object({
  id, at, agent: agentId, side: z.enum(["ENTER","EXIT"]),
  state: z.enum(["INTENT","REFUSED","FILLED","OPEN","CLOSED"]),
  pool: optional(hash), reason: optional(label), sizeAtomic: optional(positive), priceLabel: optional(label),
}).strict();
// SC-08: strictly bounded, aggregate research telemetry. No raw research payloads.
const scannerHorizon = z.union([z.literal(300),z.literal(900),z.literal(3600),z.literal(21600),z.literal(86400),z.literal(604800)]);
const scannerDiscovery = z.object({
  finality:z.enum(["FINALIZED","SEQUENCER_HEAD"]),
  state:z.enum(["PARTIAL","STALE","CONFLICTING","UNAVAILABLE"]),
  captures:count.max(8).nullable(), events:count.nullable(), assets:count.nullable(),
  marketAt:at.nullable(), observedAt:at.nullable(), ageSeconds:count.nullable(), truncated:z.boolean(),
}).strict().refine(d=>{
  const usable=d.state==="PARTIAL"||d.state==="STALE";
  if(usable){
    return d.captures!=null&&d.captures>0&&d.events!=null&&d.assets!=null&&d.assets<=d.events&&
      d.marketAt!=null&&d.observedAt!=null&&d.ageSeconds!=null&&
      Date.parse(d.marketAt)<=Date.parse(d.observedAt)&&(d.state==="STALE")===(d.ageSeconds>300);
  }
  return d.captures===null&&d.events===null&&d.assets===null&&
    (d.marketAt===null?d.observedAt===null&&d.ageSeconds===null:
      d.state==="CONFLICTING"&&d.observedAt!=null&&d.ageSeconds!=null&&Date.parse(d.marketAt)<=Date.parse(d.observedAt));
});
const scannerOpportunity = z.object({
  records:count.min(1).max(128), assets:count.min(1), frozenWatchlist:count,
  quarantined:count, expired:count, reassessmentRequired:count, unknownRiskAtFreeze:count,
  qualified:z.literal(0), latestFrozenAt:at, truncated:z.boolean(),
}).strict().refine(v=>[v.assets,v.frozenWatchlist,v.quarantined,v.expired,v.reassessmentRequired,v.unknownRiskAtFreeze].every(n=>n<=v.records));
const scannerMonitor=z.object({required:count.max(32),quarantined:count,unavailable:count}).strict()
  .refine(v=>v.quarantined+v.unavailable<=v.required);
const scannerOutcomeRow=z.object({horizonSeconds:scannerHorizon,recorded:count.min(1),
  referenceObserved:count,incomplete:count}).strict().refine(v=>v.referenceObserved+v.incomplete===v.recorded);
const scannerOutcomes=z.object({state:z.enum(["PARTIAL","UNAVAILABLE"]),horizons:z.array(scannerOutcomeRow).max(6),
  truncated:z.boolean(),executableReturnsAvailable:z.literal(false)}).strict()
  .refine(v=>new Set(v.horizons.map(r=>r.horizonSeconds)).size===v.horizons.length&&
    v.horizons.reduce((n,r)=>n+r.recorded,0)<=128&&(v.horizons.length>0)===(v.state==="PARTIAL"));
const scannerReport=z.object({reportRef:z.string().regex(/^[a-f0-9]{64}$/),recordedAt:at,
  horizonSeconds:scannerHorizon,sampleSize:count,referenceObserved:count,primaryReferences:count,
  incomplete:count,unrecorded:count,minimumSampleMet:z.boolean()}).strict()
  .refine(r=>r.primaryReferences<=r.referenceObserved&&
    r.referenceObserved+r.incomplete+r.unrecorded===r.sampleSize&&r.minimumSampleMet===(r.primaryReferences>=10));
const publicScanner=z.object({
  schema:z.literal("tatd.montra.public-scanner.v1"),classification:z.literal("ENDPOINT_OBSERVATION"),
  scope:z.literal("RESEARCH_ONLY"),chainId:z.literal(99901),venue:z.literal("MONTRA"),
  state:z.enum(["PARTIAL","UNAVAILABLE"]),sourceQualification:z.literal("NOT_QUALIFIED"),
  globalUniverseComplete:z.literal(false),decisionEligible:z.literal(false),strategyPromotion:z.literal("BLOCKED"),
  discovery:z.array(scannerDiscovery).max(2),opportunities:scannerOpportunity.nullable(),
  monitoring:scannerMonitor.nullable(),outcomes:scannerOutcomes.nullable(),reports:z.array(scannerReport).max(2),
}).strict().refine(v=>(v.discovery.length===0||(v.discovery.length===2&&v.discovery[0].finality==="FINALIZED"&&
  v.discovery[1].finality==="SEQUENCER_HEAD"))&&new Set(v.reports.map(r=>r.reportRef)).size===v.reports.length&&
  (v.state==="PARTIAL")===Boolean(v.discovery.some(d=>d.state!=="UNAVAILABLE")||v.opportunities||v.monitoring||
    v.reports.length||v.outcomes?.state==="PARTIAL"));

// Holder participation is read-only PAPER evidence, never execution authority.
const holderLane = z.object({
  lotId: id, lane: z.enum(["treasury", "holder_real_yield"]),
  state: z.enum(["PENDING", "FAILED", "COMPLETE"]),
  plannedAtomic: positive, filledAtomic: positive, remainderAtomic: positive,
  attempts: count,
}).strict().refine(v => {
  if (![v.plannedAtomic,v.filledAtomic,v.remainderAtomic].every(n=>/^(0|[1-9][0-9]{0,77})$/.test(n))) return false;
  return BigInt(v.plannedAtomic)>BigInt(0) && BigInt(v.plannedAtomic)===BigInt(v.filledAtomic)+BigInt(v.remainderAtomic)
    && (v.state==="COMPLETE")===(v.remainderAtomic==="0");
});
const holderPoll = z.object({
  pollId: z.string().regex(/^[a-f0-9]{64}$/),
  window: count.refine(n=>n%345600===0),
  options: z.array(label).min(1).max(5),
  verdict: z.object({tally:z.record(label,count), winner:label.nullable(), votes:count,
    executionAuthority:z.literal("NONE"), recommendationOnly:z.literal(true)}).strict(),
}).strict().refine(v=>{
  const {tally,winner,votes}=v.verdict;
  if(new Set(v.options).size!==v.options.length || Object.keys(tally).length!==v.options.length ||
    !v.options.every(o=>Object.prototype.hasOwnProperty.call(tally,o))) return false;
  const total=v.options.reduce((n,o)=>n+tally[o],0);
  const expected=votes===0?null:v.options.reduce((a,b)=>tally[b]>tally[a]?b:a);
  return Number.isSafeInteger(total)&&total===votes&&winner===expected;
});
const publicHolders = z.object({
  observedAt:at, qualifiedAssets:count, assetPolicies:count,
  conversionState:z.enum(["IDLE","ACTIVE","COMPLETE"]),
  laneCount:count, lanes:z.array(holderLane).max(20),
  pollCount:count, polls:z.array(holderPoll).max(12),
  challengeCount:count, boundHolderCount:count,
  boundHolders:z.array(z.string().regex(/^0x[a-fA-F0-9]{4}…[a-fA-F0-9]{4}$/)).max(200),
  executionAuthority:z.literal("NONE"),
}).strict().refine(v=>{
  if(v.laneCount<v.lanes.length||v.pollCount<v.polls.length||v.boundHolderCount<v.boundHolders.length||
    new Set(v.lanes.map(l=>l.lotId+":"+l.lane)).size!==v.lanes.length||
    new Set(v.polls.map(p=>p.pollId)).size!==v.polls.length) return false;
  if(v.lanes.some(l=>l.state==="PENDING")&&v.conversionState!=="ACTIVE") return false;
  if(v.conversionState==="COMPLETE"&&(v.laneCount===0||v.lanes.some(l=>l.state!=="COMPLETE"))) return false;
  if(v.laneCount===v.lanes.length){
    const expected=v.lanes.some(l=>l.state==="PENDING")?"ACTIVE":v.lanes.length&&v.lanes.every(l=>l.state==="COMPLETE")?"COMPLETE":"IDLE";
    return v.conversionState===expected;
  }
  return true;
});

export const publicProjection = z.object({
  version: z.literal("tatd.public-observatory.v2"),
  publishedAt: at, sourceRevision: z.string().regex(/^[a-f0-9]{40}$/),
  session: optional(z.object({
    id, mode: z.enum(["PAPER_ONLY","REAL","RESEARCH"]),
    state: z.enum(["STANDBY","NOT_YET_VALID","READY","SCHEDULED","ACTIVE","DEGRADED","WAITING_FOR_RECEIPT",
      "EXPIRED","COMPLETED","FAILED","ABORTED","OFFLINE"]),
    scheduledStartAt: optional(at), startedAt: optional(at), heartbeatAt: optional(at), endsAt: optional(at),
  }).strict()),
  token: optional(z.object({ state: z.enum(["PRE_LAUNCH","DEPLOYED"]), address: optional(address),
    chainId: optional(count), explorerUrl: optional(explorerUrl), launch:optional(verifiedLaunch) }).strict()
    .refine(v => v.state !== "DEPLOYED" || Boolean(v.address && v.chainId))
    .refine(v => v.state !== "PRE_LAUNCH" || !v.address)
    .refine(v => matchesExplorer(v.explorerUrl,v.address))
    .refine(v=>!v.launch||(v.state==="DEPLOYED"&&v.chainId===99901&&v.address?.toLowerCase()===v.launch.tokenAddress.toLowerCase()))),
  agents: z.array(z.object({
    id: agentId, qualification: z.enum(["QUALIFIED","PARTIAL","PENDING","BLOCKED","UNVERIFIED"]),
    state: optional(label), model: optional(label), provider: optional(label),
    wallet: optional(address), predictions: optional(count), outcomes: optional(count),
    reflections: optional(count), lastObservedAt: optional(at),
    paper: optional(portfolio), real: optional(portfolio),
  }).strict()).max(4).default([]),
  combined: optional(z.object({paper: optional(z.object({returnBps: optional(cents)}).strict()), real: optional(z.object({returnBps: optional(cents)}).strict())}).strict()),
  events: z.array(z.object({
    id, at, agent: optional(agentId), source: z.enum(["NATIVE","SHADOW","RUNTIME"]),
    scope: z.enum(["PAPER","REAL","RESEARCH"]),
    stage: z.enum(["OBSERVATION","HYPOTHESIS","DECISION","EXECUTION","OUTCOME","REFLECTION","ASSESSMENT"]),
    summary: label, token: optional(label), entryPrice: optional(label),
    size: optional(label), cost: optional(label), exitPrice: optional(label),
    decision: optional(label), evidence: z.enum(["VERIFIED","OBSERVED","PENDING","UNAVAILABLE"]),
  }).strict()).max(300).default([]),
  economy: optional(z.object({
    periodStart: at, periodEnd: at,
    creatorFeesAtomic: optional(positive), eligibleProfitAtomic: optional(positive),
    operatingInflowsUsdCents: optional(count), operatingExpenditureUsdCents: optional(count),
    treasuryNavAtomic: optional(atomic), reserveDays: optional(z.number().finite().nonnegative().max(100000)),
    wallets: z.array(z.object({
      id: z.enum(["W00","W01","W01B","W01C","W02","W-M01","W-M02","W-M03","W-M04"]),
      address, chainId: count, balanceAtomic: optional(positive), observedAt: optional(at),
    }).strict()).max(18).default([]),
  }).strict()),
  sustainability: optional(z.object({
    liquidityBudgetAtomic: optional(positive), burnBudgetAtomic: optional(positive),
    settledBuybackAtomic: optional(positive), protocolLiquidityValueAtomic: optional(positive),
    burnedIvAtomic: optional(positive), ivDecimals: optional(count.max(36)),
    lpRevenueAtomic: optional(positive), contributionAtomic: optional(positive),
    executionCostAtomic: optional(positive),
    transactions: z.array(z.object({
      id, at, kind: z.enum(["CONTRIBUTION","BUYBACK","BURN","LIQUIDITY","LP_REVENUE"]),
      status: z.enum(["ALLOCATED","PENDING","SETTLED"]), amountAtomic: optional(positive),
      asset: z.enum(["HYPE","IV"]), decimals: count.max(36),
      chainId: count, hash: optional(hash), explorerUrl: optional(explorerUrl),
    }).strict().refine(v => v.status !== "SETTLED" || Boolean(v.hash))
      .refine(v => v.asset !== "HYPE" || v.decimals === 18)
      .refine(v => matchesExplorer(v.explorerUrl,v.hash))
    ).max(100).default([]),
  }).strict().refine(v => v.burnedIvAtomic == null || v.ivDecimals != null)),
  treasury: optional(treasuryCycle),
  intelligence: optional(intelligenceFunding),
  health: z.array(z.object({
    domain: z.enum(["Native cognition","Decision intelligence","Market acquisition","Financial reconciliation","Paper execution","Real economic activity"]),
    state: z.enum(["QUALIFIED","HEALTHY","DEGRADED","BLOCKED","PENDING","UNAVAILABLE","NOT_ACTIVATED"]),
    at, note: optional(label),
  }).strict()).max(6).default([]),
  // Additive, strictly validated operational evidence. Each block is optional so a reader that
  // predates it keeps working, and each carries its own source observation timestamp.
  //
  // Every subsystem that can run or idle on its own gets its own lifecycle. They are deliberately
  // not collapsed: a live publisher says nothing about cognition, and cognition being live says
  // nothing about decision intelligence or learning, which are separate stages with separate
  // evidence. The four original keys stay required so a reader written against them is unaffected.
  lifecycles: optional(z.object({
    market: lifecycle, cognition: lifecycle, economy: lifecycle, publication: lifecycle,
    decision: optional(lifecycle), knowledge: optional(lifecycle), finance: optional(lifecycle),
  }).strict()),
  sessions: z.array(sessionSummary).max(24).default([]),
  market: optional(publicMarket),
  scanner: publicScanner.optional(),
  finance: optional(publicFinance),
  // The runtime's own financial facts, kept beside `finance` rather than folded into it: `finance`
  // answers "may a window execute", which is about the field, while this answers "what did the
  // runtime's money do", which is about the campaign that outlives any one window.
  sovereignty: optional(publicSovereignty),
  holders: publicHolders.optional(),
  orders: z.array(paperOrder).max(40).default([]),
}).strict().superRefine((v, ctx) => {
  const end = Date.parse(v.publishedAt);
  if(v.scanner?.discovery.some(d=>d.marketAt!=null&&d.ageSeconds!==(end-Date.parse(d.marketAt))/1000))
    ctx.addIssue({code:"custom",message:"Scanner market age differs from publication"});
  const times = [v.holders?.observedAt,v.scanner?.opportunities?.latestFrozenAt,
    ...(v.scanner?.discovery??[]).flatMap(d=>[d.marketAt,d.observedAt]),
    ...(v.scanner?.reports??[]).map(r=>r.recordedAt),
    v.token?.launch?.finalizedAt,v.intelligence?.observedAt,v.treasury?.observedAt,v.treasury?.lastCompletedAt,
    ...(v.treasury?.history??[]).flatMap(row=>[row.scheduledAt,row.evaluatedAt,row.completedAt]),
    v.session?.startedAt,v.session?.heartbeatAt,v.economy?.periodStart,v.economy?.periodEnd,
    ...v.agents.flatMap(a=>[a.lastObservedAt,...(a.paper?.history ?? []).map(p=>p.at),...(a.real?.history ?? []).map(p=>p.at)]),
    ...v.events.map(e=>e.at),...v.health.map(h=>h.at),...(v.economy?.wallets ?? []).map(w=>w.observedAt),
    ...(v.sustainability?.transactions ?? []).map(t=>t.at),
    ...Object.values(v.lifecycles ?? {}).flatMap(l=>l?[l.observedAt]:[]), v.market?.observedAt,
    v.market?.chain?.finalizedAt, v.market?.hypercore?.observedAt,
    ...(v.market?.launches ?? []).map(l=>l.at), v.finance?.observedAt,
    ...(v.finance?.quarantine ?? []).map(q=>q.since),
    ...(v.finance?.recoveries ?? []).map(r=>r.at), ...(v.finance?.settlements ?? []).map(s=>s.at),
    ...v.sessions.flatMap(s=>[s.startedAt,s.heartbeatAt,s.publishedAt]), ...v.orders.map(o=>o.at)];
  if (times.some(t=>t && Date.parse(t)>end)) ctx.addIssue({code:"custom",message:"Future observation"});
  const s=v.session;
  if (s && ["NOT_YET_VALID","READY","SCHEDULED"].includes(s.state)) {
    const start = Date.parse(s.scheduledStartAt ?? ""), deadline = Date.parse(s.endsAt ?? "");
    if (!Number.isFinite(start) || !Number.isFinite(deadline) || start >= deadline || end >= deadline ||
        s.startedAt || s.heartbeatAt || (s.state === "NOT_YET_VALID" && end >= start) ||
        (s.state === "READY" && end < start)) ctx.addIssue({code:"custom",message:"Invalid scheduled session timing"});
  }
  if (s && ["ACTIVE","DEGRADED","WAITING_FOR_RECEIPT"].includes(s.state) &&
    (!s.startedAt || !s.heartbeatAt || !s.endsAt || Date.parse(s.startedAt)>Date.parse(s.heartbeatAt) ||
    Date.parse(s.heartbeatAt)>=Date.parse(s.endsAt))) ctx.addIssue({code:"custom",message:"Invalid session timing"});
  // A lifecycle may only be current while its own source evidence is current. The publisher being
  // operational is not evidence that cognition, the market or the economy is.
  const cognition=v.lifecycles?.cognition;
  if (cognition && cognition.state==="LIVE" && !(s && ["ACTIVE","DEGRADED","WAITING_FOR_RECEIPT"].includes(s.state)))
    ctx.addIssue({code:"custom",message:"Cognition cannot be live without a live session"});
  // Activation is a fact of the runtime, not of the clock: a session may only be ACTIVE with both
  // an activation time and a heartbeat (the rule above), and never while its own qualification is
  // financially incomplete. Elapsed scheduled time alone can never make a window active.
  if (v.finance?.qualification && !v.finance.qualification.nativeReady && s?.state === "ACTIVE")
    ctx.addIssue({code:"custom",message:"An incomplete qualification cannot be active"});
  if (cognition && cognition.state==="HISTORICAL" &&
      s && !["EXPIRED","COMPLETED","FAILED","ABORTED","OFFLINE","STANDBY"].includes(s.state))
    ctx.addIssue({code:"custom",message:"Historical cognition requires a terminal session"});
  if (v.economy && Date.parse(v.economy.periodStart)>=Date.parse(v.economy.periodEnd))
    ctx.addIssue({code:"custom",message:"Invalid accounting period"});
  const unique=(items:string[])=>new Set(items).size===items.length;
  if (!unique(v.agents.map(a=>a.id)) || !unique(v.events.map(e=>e.id)) ||
    !unique(v.health.map(h=>h.domain)) || !unique((v.economy?.wallets ?? []).map(w=>w.id+":"+w.chainId)) ||
    !unique((v.sustainability?.transactions ?? []).map(t=>t.id)) || !unique(v.sessions.map(x=>x.id)) ||
    !unique(v.orders.map(o=>o.id)) || !unique((v.finance?.quarantine ?? []).map(q=>q.id)) ||
    !unique((v.finance?.recoveries ?? []).map(r=>r.id)) || !unique((v.finance?.settlements ?? []).map(x=>x.id)) ||
    !unique((v.market?.acquisition?.kinds ?? []).map(k=>k.name)) ||
    v.agents.some(a=>[a.paper,a.real].some(p=>p && !unique(p.history.map(x=>x.at)))))
    ctx.addIssue({code:"custom",message:"Duplicate record"});
});
export type PublicProjectionV2 = z.infer<typeof publicProjection>;
export type PublicReading = {mode:"CONNECTED"|"SNAPSHOT"; data:PublicProjectionV2} |
  {mode:"UNAVAILABLE";reason:"MISSING"|"INVALID"|"STALE"|"INTERRUPTED"};
export function readPublic(raw:unknown, mode:"CONNECTED"|"SNAPSHOT", now:number):PublicReading {
  const parsed=publicProjection.safeParse(raw);
  if (!parsed.success) return {mode:"UNAVAILABLE",reason:"INVALID"};
  const data=parsed.data, published=Date.parse(data.publishedAt);
  if (published>now+5000) return {mode:"UNAVAILABLE",reason:"INVALID"};
  if (mode==="CONNECTED" && now-published>120000) return {mode:"UNAVAILABLE",reason:"STALE"};
  return {mode,data};
}
export function readHostedProjection(raw:unknown, now:number):PublicReading {
  const live=readPublic(raw,"CONNECTED",now);
  if(live.mode==="UNAVAILABLE"&&live.reason==="STALE"){
    const historical=readPublic(raw,"SNAPSHOT",now);
    if(historical.mode!=="UNAVAILABLE"&&historical.data.session&&["EXPIRED","COMPLETED","FAILED","ABORTED"].includes(historical.data.session.state))return historical;
  }
  return live;
}
export function freshAt(at:string|null|undefined,now:number):boolean{
  const time=Date.parse(at??"");
  return Number.isFinite(time)&&time<=now+5000&&now-time<=120000;
}
export function sessionDisplay(r:PublicReading|null,now:number):string{
 const s=r&&r.mode!=="UNAVAILABLE"?r.data.session:undefined;
 if(!s)return "UNVERIFIED";
 if(r?.mode==="SNAPSHOT"||["EXPIRED","COMPLETED","FAILED","ABORTED","OFFLINE"].includes(s.state))return "HISTORICAL · "+s.state;
 if(["ACTIVE","DEGRADED","WAITING_FOR_RECEIPT"].includes(s.state)&&(!freshAt(s.heartbeatAt,now)||now>=Date.parse(s.endsAt??"")))return "STALE";
 if(["NOT_YET_VALID","READY","SCHEDULED"].includes(s.state)&&now>=Date.parse(s.endsAt??""))return "STALE";
 return s.state;
}
type LifecycleKey="market"|"cognition"|"economy"|"publication"|"decision"|"knowledge"|"finance";
export function lifecycleDisplay(r:PublicReading|null,key:LifecycleKey,now:number):string{
 if(!r||r.mode==="UNAVAILABLE")return key==="publication"&&r?.mode==="UNAVAILABLE"?r.reason:"UNAVAILABLE";
 const l=r.data.lifecycles?.[key];
 if(!l)return "UNVERIFIED";
 if(r.mode==="SNAPSHOT")return "HISTORICAL · "+l.state;
 if(!freshAt(l.observedAt,now))return "STALE";
 if(key==="cognition"&&l.state==="LIVE"&&!["ACTIVE","DEGRADED","WAITING_FOR_RECEIPT"].includes(sessionDisplay(r,now)))return "STALE";
 if(key==="market"&&l.state==="LIVE"&&!freshAt(r.data.market?.observedAt,now))return "STALE";
 return l.state;
}
export function marketIsCurrent(r:PublicReading|null,now:number):boolean{
 return r?.mode==="CONNECTED"&&freshAt(r.data.publishedAt,now)&&lifecycleDisplay(r,"market",now)==="LIVE"&&freshAt(r.data.market?.observedAt,now);
}
export function readPublicResponse(raw:unknown, now:number):PublicReading {
  const r=z.discriminatedUnion("mode",[
    z.object({mode:z.literal("CONNECTED"),data:z.unknown()}).strict(),
    z.object({mode:z.literal("SNAPSHOT"),data:z.unknown()}).strict(),
    z.object({mode:z.literal("UNAVAILABLE"),reason:z.enum(["MISSING","INVALID","STALE","INTERRUPTED"])}).strict()
  ]).safeParse(raw);
  if (!r.success) return {mode:"UNAVAILABLE",reason:"INVALID"};
  return r.data.mode==="UNAVAILABLE"?r.data:readPublic(r.data.data,r.data.mode,now);
}
// Exact decimal formatting: do not convert atomic balances to JS floating point.
export function amount(v:string|null|undefined, decimals=18, unit="HYPE"):string {
  if(v==null) return "—";
  const sign=v.startsWith("-")?"−":"";
  const digits=v.replace(/^-/,"").padStart(decimals+1,"0");
  const whole=decimals?digits.slice(0,-decimals):digits;
  const fraction=decimals?digits.slice(-decimals).replace(/0+$/,""):"";
  return sign+whole+(fraction?"."+fraction:"")+(unit?" "+unit:"");
}
export function selfSufficiency(inflow:number|null|undefined,cost:number|null|undefined):number|null {
  return inflow==null || cost==null || cost<=0 ? null : inflow/cost;
}
