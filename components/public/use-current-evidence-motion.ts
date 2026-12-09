"use client";
import {useEffect,useRef,type RefObject} from "react";
import {advanceVisualIntake,createVisualIntake,VISUAL_DOMAINS,type DomainReadings} from "@/lib/living-economy-evidence.mjs";
import {createMotionState,currentMotionFrame,isVerifiedVisualRecording,type VerifiedRecording} from "@/lib/living-economy-playback.mjs";
import {bindSvgMotion} from "@/lib/living-economy-renderer.mjs";
import {freshAt,type PublicReading} from "@/lib/public-v2";

// Deliberately passive bridge. The caller must provide a separately qualified batch.
// Never discovers, fetches or trusts a payload by itself. Existing projection clock only.
export function useCurrentEvidenceMotion({reading,now,domains,batch,layerRef,replayActive}:{reading:PublicReading|null;now:number;domains:DomainReadings;batch:VerifiedRecording|null;layerRef:RefObject<SVGGElement|null>;replayActive:boolean}){
 const intake=useRef(createVisualIntake()),motion=useRef(createMotionState());
 const binding=useRef<ReturnType<typeof bindSvgMotion>|null>(null);
 const visible=useRef(false);
 const enabled=!replayActive&&isVerifiedVisualRecording(batch,"CURRENT_BATCH");
 const trusted=Boolean(enabled&&batch&&reading?.mode==="CONNECTED"&&batch.sourceRevision===reading.data.sourceRevision&&batch.publishedAt===reading.data.publishedAt&&Date.parse(batch.publishedAt)<=now&&freshAt(batch.publishedAt,now));
 useEffect(()=>{
   if(!enabled||!layerRef.current)return;
   try{binding.current=bindSvgMotion(layerRef.current,{mode:"CURRENT",onVisibility(next){visible.current=next;}});}
   catch{visible.current=false;}
   return ()=>{binding.current?.dispose();binding.current=null;visible.current=false;};
 },[enabled,layerRef]);
 useEffect(()=>{
   // A missing/mismatched trusted batch breaks continuity; returning data starts a quiet baseline.
   const advance=advanceVisualIntake(intake.current,trusted?reading:null,now,domains,freshAt);
   intake.current=advance.state;
   if(!trusted||!batch){binding.current?.clear();return;}
   for(const domain of VISUAL_DOMAINS)if(domains[domain].status!=="CURRENT")binding.current?.cancelDomain(domain);
   const frame=currentMotionFrame(motion.current,batch,advance.candidates,domains,now,freshAt,{visible:visible.current&&!document.hidden,reducedMotion:window.matchMedia("(prefers-reduced-motion: reduce)").matches,limit:window.matchMedia("(max-width: 700px)").matches?12:32});
   motion.current=frame.state;
   binding.current?.submit(frame.impulses);
 },[enabled,batch,reading,now,domains,trusted]);
 return trusted;
}
