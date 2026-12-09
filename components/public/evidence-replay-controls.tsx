"use client";
import {useEffect,useRef,useState,type RefObject} from "react";
import {createReplay,replayCommand,replayFrame,seekReplay,setReplaySpeed,type VerifiedRecording,type ReplayState} from "@/lib/living-economy-playback.mjs";
import {bindSvgMotion} from "@/lib/living-economy-renderer.mjs";
import styles from "./living-economy.module.css";

// Render only when a separately trusted and verified recording has been supplied.
// No manifest discovery, implicit replay or live-evidence substitution.
export function EvidenceReplayControls({recording,layerRef}:{recording:VerifiedRecording;layerRef:RefObject<SVGGElement|null>}){
 const [state,setState]=useState<ReplayState|null>(()=>createReplay(recording));
 const session=useRef<ReplayState|null>(state);
 const binding=useRef<ReturnType<typeof bindSvgMotion>|null>(null);
 const visible=useRef(false);
 const [shown,setShown]=useState(false);
 const update=(next:ReplayState|null)=>{session.current=next;setState(next);};
 useEffect(()=>{
   update(createReplay(recording));
   const layer=layerRef.current;
   if(!layer||!session.current)return;
   try{
    binding.current=bindSvgMotion(layer,{mode:"REPLAY",onVisibility(next){
      visible.current=next;setShown(next);
      if(!next&&session.current?.playing)update(replayCommand(session.current,"PAUSE"));
    }});
   }catch{visible.current=false;setShown(false);}
   return ()=>{binding.current?.dispose();binding.current=null;visible.current=false;};
 },[recording,layerRef]);
 const playing=state?.playing===true;
 useEffect(()=>{
   if(!playing)return;
   let stopped=false,timer:number|undefined,last=performance.now();
   const tick=()=>{
     if(stopped||!session.current?.playing)return;
     if(!visible.current||document.hidden){update(replayCommand(session.current,"PAUSE"));binding.current?.clear();return;}
     const now=performance.now(),frame=replayFrame(session.current,now-last,{visible:true,reducedMotion:window.matchMedia("(prefers-reduced-motion: reduce)").matches,limit:window.matchMedia("(max-width: 700px)").matches?12:32});last=now;
     update(frame.state);binding.current?.submit(frame.impulses);
     if(session.current?.playing&&!stopped)timer=window.setTimeout(tick,120);
   };
   tick();
   return ()=>{stopped=true;if(timer!==undefined)window.clearTimeout(timer);};
 },[playing,recording]);
 if(!state)return null;
 const events=state.recording.events,start=Date.parse(events[0].at),duration=Date.parse(events[events.length-1].at)-start;
 const inspected=state.cursor>0?events[state.cursor-1]:null;
 const command=(cmd:"PLAY"|"PAUSE"|"RESET")=>{
  if(cmd==="PLAY"&&(!visible.current||document.hidden))return;
  if(cmd!=="PLAY")binding.current?.clear();
  update(replayCommand(session.current,cmd));
 };
 return <div className={styles.replayControls} aria-label="Qualified historical replay">
  <strong>HISTORICAL REPLAY · {state.recording.evidenceClass}</strong>
  <p>Recording {state.recording.id} · {state.recording.provenanceRef}</p>
  <div className={styles.controls}>
   <button type="button" disabled={!shown||playing||state.cursor>=events.length} onClick={()=>command("PLAY")}>Play replay</button>
   <button type="button" disabled={!playing} onClick={()=>command("PAUSE")}>Pause</button>
   <button type="button" onClick={()=>command("RESET")}>Reset</button>
  </div>
  <label>Playback speed<select value={state.speed} onChange={e=>update(setReplaySpeed(session.current,Number(e.target.value)))}>{[0.5,1,2,4].map(speed=><option key={speed} value={speed}>{speed}×</option>)}</select></label>
  <label>Original timeline<input type="range" min={0} max={Math.max(1,duration)} step={1} value={state.elapsedMs} disabled={duration===0} onChange={e=>{binding.current?.clear();update(seekReplay(session.current,Number(e.target.value)));}}/></label>
  <p>{new Date(start+state.elapsedMs).toISOString()} · {state.cursor} / {events.length} records</p>
  {!shown&&<p>Playback paused while the diagram is outside the visible viewport. Seek remains available.</p>}
  {inspected&&<p>Last inspected: {inspected.at} · {inspected.agent??"System"} · {inspected.stage} · {inspected.scope}</p>}
 </div>;
}
