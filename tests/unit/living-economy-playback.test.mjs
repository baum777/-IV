import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {verifyVisualRecording,createReplay,replayCommand,replayFrame,createMotionState,currentMotionFrame} from "../../lib/living-economy-playback.mjs";

const t="2026-12-09T04:30:00.000Z",at="2026-12-09T04:29:59.000Z",rev="a".repeat(40);
const e={id:"test-event",at,agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",evidence:"VERIFIED"};
const manifest={version:"iv.visual-recording.v1",id:"test-recording",kind:"REPLAY",evidenceClass:"PAPER",sourceRevision:rev,publishedAt:t,provenanceRef:"test-provenance",events:[e]};
const raw=v=>JSON.stringify(v);
const trust=v=>({id:v.id,kind:v.kind,evidenceClass:v.evidenceClass,sourceRevision:v.sourceRevision,provenanceRef:v.provenanceRef,sha256:createHash("sha256").update(raw(v)).digest("hex")});
const verify=v=>verifyVisualRecording(raw(v),trust(v));
const candidate={id:e.id,domain:"cognition",stage:e.stage,source:e.source,scope:e.scope,agent:e.agent,observedAt:e.at,publishedAt:t,sourceRevision:rev,evidence:"VERIFIED"};
const domains={cognition:{status:"CURRENT"}},now=Date.parse(t),fresh=(v,n)=>Number.isFinite(Date.parse(v))&&n-Date.parse(v)<=120000&&Date.parse(v)<=n;

test("missing descriptor, tampered bytes, wrong digest and wrong trust binding fail closed",async()=>{
 assert.equal((await verifyVisualRecording(raw(manifest),null)).reason,"NO_TRUSTED_DESCRIPTOR");
 assert.equal((await verifyVisualRecording(raw(manifest)+" ",trust(manifest))).reason,"DIGEST_MISMATCH");
 assert.equal((await verifyVisualRecording(raw(manifest),{...trust(manifest),sha256:"c".repeat(64)})).reason,"DIGEST_MISMATCH");
 assert.equal((await verifyVisualRecording(raw(manifest),{...trust(manifest),id:"different"})).reason,"TRUST_BINDING_MISMATCH");
});
test("manifest rejects duplicates, unsupported classes, real scope and ambiguous stages",async()=>{
 for(const v of [{...manifest,events:[e,e]},{...manifest,evidenceClass:"SYNTHETIC"},{...manifest,events:[{...e,scope:"REAL"}]},{...manifest,events:[{...e,stage:"EXECUTION"}]},{...manifest,events:[{...e,at:"2026-12-09T04:31:00.000Z"}]},{...manifest,events:[{...e,evidence:"OBSERVED"}]}])assert.equal((await verify(v)).ok,false);
 assert.equal((await verify({...manifest,kind:"CURRENT_BATCH",evidenceClass:"LOCAL_FORK"})).ok,false);
});
test("explicit replay only; integrity brand, pause, original time and reset",async()=>{
 const r=await verify(manifest);assert.equal(r.ok,true);
 assert.equal(createReplay({...r.recording}),null);
 let s=createReplay(r.recording);assert.deepEqual(replayFrame(s,100).impulses,[]);
 s=replayCommand(s,"PLAY");const f=replayFrame(s,0);
 assert.equal(f.records[0].at,at);assert.equal(f.impulses[0].mode,"REPLAY");assert.equal(f.state.playing,false);
 assert.equal(replayCommand(f.state,"RESET").cursor,0);
 assert.equal(replayFrame(replayCommand(s,"PAUSE"),100).records.length,0);
});
test("reduced motion retains replay records; hidden playback pauses",async()=>{
 const r=await verify(manifest);const s=replayCommand(createReplay(r.recording),"PLAY");
 const f=replayFrame(s,0,{reducedMotion:true});assert.equal(f.records.length,1);assert.deepEqual(f.impulses,[]);
 assert.equal(replayFrame(s,0,{visible:false}).state.playing,false);
});
test("current motion requires distinct trusted batch and exact candidate identity",async()=>{
 const replay=await verify(manifest),batch=await verify({...manifest,kind:"CURRENT_BATCH"});
 assert.deepEqual(currentMotionFrame(createMotionState(),replay.recording,[candidate],domains,now,fresh).impulses,[]);
 assert.deepEqual(currentMotionFrame(createMotionState(),null,[candidate],domains,now,fresh).impulses,[]);
 for(const c of [{...candidate,scope:"REAL"},{...candidate,sourceRevision:"b".repeat(40)},{...candidate,domain:"economy"},{...candidate,observedAt:t}])assert.deepEqual(currentMotionFrame(createMotionState(),batch.recording,[c],domains,now,fresh).impulses,[]);
 const f=currentMotionFrame(createMotionState(),batch.recording,[candidate],domains,now,fresh);
 assert.equal(f.impulses.length,1);assert.equal(f.impulses[0].mode,"CURRENT");assert.equal(f.impulses[0].durationMs,480);
 assert.deepEqual(currentMotionFrame(f.state,batch.recording,[candidate],domains,now,fresh).impulses,[]);
});
test("hidden, reduced, stale and noncurrent domains never generate backlog motion",async()=>{
 const b=await verify({...manifest,kind:"CURRENT_BATCH"});
 for(const opts of [{visible:false},{reducedMotion:true}]){
  const f=currentMotionFrame(createMotionState(),b.recording,[candidate],domains,now,fresh,opts);assert.deepEqual(f.impulses,[]);assert.equal(f.state.seen.length,1);
  assert.deepEqual(currentMotionFrame(f.state,b.recording,[candidate],domains,now,fresh).impulses,[]);
 }
 const s=currentMotionFrame(createMotionState(),b.recording,[candidate],{cognition:{status:"STALE"}},now,fresh);
 assert.equal(s.state.seen.length,1);assert.deepEqual(s.impulses,[]);
 assert.deepEqual(currentMotionFrame(createMotionState(),b.recording,[candidate],domains,now+121000,fresh).impulses,[]);
});
test("frame cap consumes overflow, no fabricated additional impulses",async()=>{
 const events=Array.from({length:40},(_,i)=>({...e,id:"test-"+i}));
 const b=await verify({...manifest,kind:"CURRENT_BATCH",events});
 const cs=events.map(x=>({...candidate,id:x.id}));
 const f=currentMotionFrame(createMotionState(),b.recording,cs,domains,now,fresh,{limit:12});
 assert.equal(f.impulses.length,12);assert.equal(f.state.seen.length,40);
 assert.deepEqual(currentMotionFrame(f.state,b.recording,cs,domains,now,fresh).impulses,[]);
 const r=await verify({...manifest,events});
 const first=replayFrame(replayCommand(createReplay(r.recording),"PLAY"),0,{limit:12});
 assert.equal(first.records.length,12);assert.equal(first.state.cursor,12);
});
