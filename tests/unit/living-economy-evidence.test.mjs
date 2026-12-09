import test from "node:test";
import assert from "node:assert/strict";
import {resolveVisualDomains,createVisualIntake,advanceVisualIntake,MAX_SEEN} from "../../lib/living-economy-evidence.mjs";

const now=Date.parse("2026-12-09T04:24:00Z");
const iso=x=>new Date(x).toISOString();
// Test doubles for the canonical public-v2 helpers. Integration tests exercise the real consumer.
const freshAt=(at,n)=>{const t=Date.parse(at??"");return Number.isFinite(t)&&t<=n+5000&&n-t<=120000};
const lifecycleDisplay=(r,k)=>r.data.lifecycles?.[k]?.state??"UNVERIFIED";
const event=(id,t,extra={})=>({id,at:iso(t),agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",evidence:"VERIFIED",...extra});
const reading=(t,events=[],extra={})=>({mode:"CONNECTED",data:{publishedAt:iso(t),sourceRevision:"a".repeat(40),events,lifecycles:{
 market:{state:"LIVE",observedAt:iso(t)},cognition:{state:"LIVE",observedAt:iso(t)},decision:{state:"BLOCKED",observedAt:iso(t)},knowledge:{state:"LIVE",observedAt:iso(t-121000)},economy:{state:"WAITING",observedAt:iso(t)},publication:{state:"LIVE",observedAt:iso(t)}
},...extra}});
const domains=(r,n=now)=>resolveVisualDomains(r,n,lifecycleDisplay,freshAt);
const advance=(s,r,n=now)=>advanceVisualIntake(s,r,n,domains(r,n),freshAt);
const a=()=>reading(now-3000,[event("old",now-4000)]);
const b=()=>reading(now-1000,[event("old",now-4000),event("new",now-2000),event("real",now-2000,{scope:"REAL"}),event("blocked",now-2000,{stage:"DECISION"}),event("stale",now-2000,{stage:"REFLECTION"}),event("observed",now-2000,{evidence:"OBSERVED"}),event("fill",now-2000,{stage:"EXECUTION"})]);

test("domain states remain independent",()=>{
 const d=domains(b());
 assert.equal(d.market.status,"CURRENT");assert.equal(d.knowledge.status,"STALE");assert.equal(d.decision.status,"INACTIVE");assert.equal(d.finance.status,"UNVERIFIED");
});
test("first projection is a quiet baseline; only new verified scoped candidates pass",()=>{
 const first=advance(createVisualIntake(),a());assert.deepEqual(first.candidates,[]);
 const second=advance(first.state,b());assert.deepEqual(second.candidates.map(c=>c.id),["new"]);
 assert.equal(second.candidates[0].scope,"PAPER");assert.equal(second.candidates[0].domain,"cognition");
 assert.deepEqual(advance(second.state,b()).candidates,[]);
});
test("offline invalid stale and historical never substitute replay",()=>{
 const first=advance(createVisualIntake(),a());
 for(const r of [{mode:"UNAVAILABLE",reason:"INTERRUPTED"},{mode:"UNAVAILABLE",reason:"INVALID"},{mode:"UNAVAILABLE",reason:"STALE"},{...b(),mode:"SNAPSHOT"}]){
  const off=advance(first.state,r);assert.deepEqual(off.candidates,[]);assert.equal(off.state.lastPublication,first.state.lastPublication);
  assert.deepEqual(advance(off.state,b()).candidates,[]);
 }
 assert.equal(domains({...b(),mode:"SNAPSHOT"}).market.status,"HISTORICAL");
 assert.equal(domains({mode:"UNAVAILABLE",reason:"INTERRUPTED"}).market.status,"OFFLINE");
 assert.equal(domains({mode:"UNAVAILABLE",reason:"INVALID"}).market.status,"INVALID");
 assert.equal(domains(a(),now+130000).market.status,"STALE");
});
test("revision changes and out of order publications are quiet",()=>{
 const first=advance(createVisualIntake(),a());
 assert.deepEqual(advance(first.state,reading(now-1000,[event("revision",now-2000)],{sourceRevision:"b".repeat(40)})).candidates,[]);
 assert.deepEqual(advance(first.state,reading(now-5000,[event("backfill",now-6000)])).candidates,[]);
});
test("domain resumption is a baseline; old IDs cannot be promoted on later polls",()=>{
 const first=advance(createVisualIntake(),a());
 const resumed=b();resumed.data.lifecycles.knowledge={state:"LIVE",observedAt:iso(now-1000)};
 assert.deepEqual(advance(first.state,resumed).candidates.map(c=>c.id),["new"]);
 const pending=reading(now-2000,[event("p",now-2500,{evidence:"PENDING"})]);
 const p=advance(first.state,pending);
 const promoted=reading(now-1000,[event("p",now-1500)]);
 assert.deepEqual(advance(p.state,promoted).candidates,[]);
});
test("duplicate batch IDs and future events are rejected",()=>{
 const first=advance(createVisualIntake(),a());
 assert.deepEqual(advance(first.state,reading(now-1000,[event("d",now-2000),event("d",now-2000)])).candidates,[]);
 assert.deepEqual(advance(first.state,reading(now-1000,[event("future",now+1000)])).candidates,[]);
});
test("bounded deduplication ledger fails closed instead of evicting IDs",()=>{
 const full={...createVisualIntake(),seen:Array.from({length:MAX_SEEN},(_,i)=>"id"+i)};
 const result=advance(full,b());assert.equal(result.state.locked,true);assert.deepEqual(result.candidates,[]);
 assert.deepEqual(advance(result.state,b()).candidates,[]);
});

test("reconnect and backwards projection cannot lower watermark or replay backfill",()=>{
 const first=advance(createVisualIntake(),a());const second=advance(first.state,b());
 const off=advance(second.state,{mode:"UNAVAILABLE",reason:"INTERRUPTED"});
 const backwards=advance(off.state,reading(now-3000,[event("backfill",now-4000)]));
 assert.equal(backwards.state.lastPublication,second.state.lastPublication);assert.deepEqual(backwards.candidates,[]);
 const recovered=advance(backwards.state,reading(now,[event("historical",now-2000),event("new-baseline",now)]));
 assert.deepEqual(recovered.candidates,[]);
 const next=advance(recovered.state,reading(now+2000,[event("new-baseline",now),event("genuinely-new",now+1000)]),now+3000);
 assert.deepEqual(next.candidates.map(c=>c.id),["genuinely-new"]);
});
