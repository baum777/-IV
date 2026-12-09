import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {verifyVisualRecording,createReplay,replayCommand,replayFrame,seekReplay,setReplaySpeed,isVisualImpulse,isVerifiedVisualRecording,createMotionState,currentMotionFrame} from "../../lib/living-economy-playback.mjs";
import {createMotionRenderer} from "../../lib/living-economy-renderer.mjs";
const t="2026-12-09T04:30:00.000Z",rev="a".repeat(40);
const base=Date.parse(t)-10000;
const event=(i,offset=0)=>({id:"test-"+i,at:new Date(base+offset).toISOString(),agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",evidence:"VERIFIED"});
async function record(events,kind="REPLAY"){
 const v={version:"iv.visual-recording.v1",id:"test-recording",kind,evidenceClass:"PAPER",sourceRevision:rev,publishedAt:t,provenanceRef:"test-provenance",events};
 const raw=JSON.stringify(v),trust={id:v.id,kind,evidenceClass:v.evidenceClass,sourceRevision:rev,provenanceRef:v.provenanceRef,sha256:createHash("sha256").update(raw).digest("hex")};
 const result=await verifyVisualRecording(raw,trust);assert.equal(result.ok,true);return result.recording;
}
const environment={visible:true,reducedMotion:false};
async function replayCommands(n){return replayFrame(replayCommand(createReplay(await record(Array.from({length:n},(_,i)=>event(i)))),"PLAY"),0,{limit:32}).impulses;}
function harness(mode="REPLAY"){
 const handles=[];const renderer=createMotionRenderer(command=>{
  let resolve;const finished=new Promise(r=>resolve=r);const handle={command,finished,resolve,cancelled:false,cancel(){this.cancelled=true;resolve();}};handles.push(handle);return handle;
 },{mode});return {renderer,handles};
}
test("replay seek pauses without emitting skipped events; speed preserves source time",async()=>{
 let s=createReplay(await record([event(0),event(1,1000),event(2,2000)]));
 s=setReplaySpeed(s,2);assert.equal(setReplaySpeed(s,99).speed,2);
 s=seekReplay(s,1000);assert.equal(s.cursor,2);assert.equal(s.playing,false);
 assert.equal(replayFrame(s,100).impulses.length,0);
 const f=replayFrame(replayCommand(s,"PLAY"),500);assert.equal(f.records[0].id,"test-2");assert.equal(f.records[0].at,event(2,2000).at);assert.equal(f.state.playing,false);
});
test("renderer rejects unbranded or wrong-mode input; default hidden",async()=>{
 const {renderer}=harness();const [command]=await replayCommands(1);assert.equal(isVisualImpulse(command),true);assert.equal(isVisualImpulse({...command}),false);
 assert.equal(renderer.submit([command]),0);renderer.setEnvironment(environment);
 assert.equal(renderer.submit([command,{...command}]),0);
 const fresh=(await replayCommands(1))[0];assert.equal(renderer.submit([fresh]),1);
 assert.equal(renderer.submit([fresh]),0);renderer.dispose();assert.equal(renderer.activeCount(),0);
});
test("concurrent cap spans batches, no delayed overflow",async()=>{
 const {renderer,handles}=harness();renderer.setEnvironment(environment);
 const a=await replayCommands(20),b=await replayCommands(20);assert.equal(renderer.submit(a),12);assert.equal(renderer.submit(b),0);
 assert.equal(renderer.activeCount(),12);handles.forEach(h=>h.resolve());await Promise.resolve();
 assert.equal(renderer.activeCount(),0);assert.equal(renderer.submit(a.concat(b)),0);
});
test("visibility, reduced motion, domain invalidation and disposal cancel active effects",async()=>{
 const {renderer,handles}=harness();renderer.setEnvironment({...environment,limit:32});
 assert.equal(renderer.submit(await replayCommands(20)),20);renderer.setEnvironment({...environment,limit:12});assert.equal(renderer.activeCount(),0);
 assert.ok(handles.every(h=>h.cancelled));renderer.submit(await replayCommands(2));renderer.cancelDomain("market");assert.equal(renderer.activeCount(),2);
 renderer.cancelDomain("cognition");assert.equal(renderer.activeCount(),0);renderer.submit(await replayCommands(2));renderer.setEnvironment({...environment,reducedMotion:true});assert.equal(renderer.activeCount(),0);
 renderer.setEnvironment(environment);renderer.submit(await replayCommands(2));renderer.setEnvironment({...environment,visible:false});assert.equal(renderer.activeCount(),0);
 renderer.dispose();renderer.setEnvironment(environment);assert.equal(renderer.submit(await replayCommands(1)),0);
});
test("current renderer rejects replay and prevents ID reuse even with a new command object",async()=>{
 const r=await record([event(0)],"CURRENT_BATCH"),e=r.events[0];
 const c={id:e.id,domain:"cognition",stage:e.stage,source:e.source,scope:e.scope,agent:e.agent,observedAt:e.at,publishedAt:t,sourceRevision:rev,evidence:"VERIFIED"};
 const current=()=>currentMotionFrame(createMotionState(),r,[c],{cognition:{status:"CURRENT"}},Date.parse(t),()=>true).impulses;
 const {renderer}=harness("CURRENT");renderer.setEnvironment(environment);assert.equal(renderer.submit(await replayCommands(1)),0);
 assert.equal(renderer.submit(current()),1);renderer.clear();assert.equal(renderer.submit(current()),0);
});

test("mode guard admits only exact verified recording object and correct kind",async()=>{
 const replay=await record([event(0)]),batch=await record([event(0)],"CURRENT_BATCH");
 assert.equal(isVerifiedVisualRecording(replay,"REPLAY"),true);
 assert.equal(isVerifiedVisualRecording(batch,"CURRENT_BATCH"),true);
 assert.equal(isVerifiedVisualRecording(replay,"CURRENT_BATCH"),false);
 assert.equal(isVerifiedVisualRecording({...batch},"CURRENT_BATCH"),false);
 assert.equal(isVerifiedVisualRecording(null,"CURRENT_BATCH"),false);
});
