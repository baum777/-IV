"use client";
import Link from "next/link";
import {useCallback,useEffect,useRef,useState,type PointerEvent,type MouseEvent,type ReactNode} from "react";
import {identities,freshAt,type PublicReading} from "@/lib/public-v2";

type Identity = typeof identities[number];
type Gesture = {id:number;startX:number;startY:number;lastY:number;lastAt:number;velocity:number;base:number;claimed:boolean;source:"pointer"|"touch"};
const reduce=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile=()=>window.matchMedia("(max-width:768px)").matches;

export function LandingAgentCard({identity,reading,now,glyph}:{identity:Identity;reading:PublicReading|null;now:number;glyph:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),panel=useRef<HTMLElement>(null),shade=useRef<HTMLDivElement>(null),content=useRef<HTMLDivElement>(null),trigger=useRef<HTMLAnchorElement>(null);
 const animation=useRef<Animation[]>([]),gesture=useRef<Gesture|null>(null),position=useRef(0);
 const [opened,setOpened]=useState(false);
 const data=reading&&reading.mode!=="UNAVAILABLE"?reading.data:undefined;
 const row=data?.agents.find(a=>a.id===identity.id);
 const current=reading?.mode==="CONNECTED"&&freshAt(row?.lastObservedAt,now);
 const cognition=row?.state?(current?row.state:"Last published · "+row.state):"Unavailable";
 const portfolio=row?.paper?(current?"Paper record published":"Historical paper record"):"Unavailable";
 const rows=[["Cognition",cognition],["Knowledge","Private by default"],["Portfolio",portfolio]];
 const paint=useCallback((y:number)=>{
  position.current=y;const p=panel.current,s=shade.current;
  if(p)p.style.transform=reduce()?"":`translateY(${y}px)`;
  if(s)s.style.opacity=String(.55*(1-Math.min(1,y/Math.max(1,p?.offsetHeight??1))));
 },[]);
 const stop=useCallback(()=>{
  const p=panel.current;
  if(animation.current.length&&p){const transform=getComputedStyle(p).transform;
   if(transform!=="none"){try{position.current=new DOMMatrixReadOnly(transform).m42;}catch{/* reset below */}}}
  for(const a of animation.current)a.cancel();
  animation.current=[];paint(Math.max(0,position.current));
 },[paint]);
 const finish=useCallback(()=>{
  stop();gesture.current=null;dialog.current?.close();paint(0);
 },[stop,paint]);
 const settle=useCallback((close:boolean,velocity=0)=>{
  stop();const p=panel.current,s=shade.current;if(!p||!s)return;
  if(reduce()||!mobile()||typeof p.animate!=="function"){if(close)finish();else paint(0);return;}
  const start=position.current,height=p.offsetHeight,target=close?height:0;
  // Damped oscillator, sampled over 400ms (k=420, c=36, m=.95).
  const frames=close?[start,target]:Array.from({length:25},(_,i)=>{
   if(i===24)return 0;const t=i/24*.4,alpha=36/(2*.95),omega=Math.sqrt(420/.95-alpha*alpha);
   return Math.max(0,Math.exp(-alpha*t)*start*(Math.cos(omega*t)+alpha/omega*Math.sin(omega*t)));
  });
  const duration=close?Math.max(220,280-Math.max(0,velocity-600)/20):400;
  const opts:KeyframeAnimationOptions={duration,easing:close?"cubic-bezier(.32,.72,0,1)":"linear",fill:"forwards"};
  const a=p.animate(frames.map(y=>({transform:`translateY(${y}px)`})),opts);
  const b=s.animate(frames.map(y=>({opacity:.55*(1-Math.min(1,y/Math.max(1,height)))})),opts);
  animation.current=[a,b];a.finished.then(()=>{if(animation.current[0]!==a)return;if(close)finish();else{stop();paint(0);}},()=>{});
 },[stop,finish,paint]);
 const begin=useCallback((id:number,x:number,y:number,source:Gesture["source"])=>{
  if(!mobile()||gesture.current)return false;stop();
  gesture.current={id,startX:x,startY:y,lastY:y,lastAt:performance.now(),velocity:0,base:position.current,claimed:false,source};return true;
 },[stop]);
 const move=useCallback((id:number,x:number,y:number,source:Gesture["source"])=>{
  const g=gesture.current;if(!g||g.id!==id||g.source!==source)return false;
  const dx=x-g.startX,dy=y-g.startY;
  if(!g.claimed){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){gesture.current=null;settle(false);return false;}
   if(Math.abs(dy)<5||Math.abs(dy)<=1.2*Math.abs(dx))return false;
   if(source==="touch"&&dy<=0){gesture.current=null;settle(false);return false;}g.claimed=true;}
  const t=performance.now(),dt=t-g.lastAt;if(dt>0){g.velocity=(y-g.lastY)*1000/dt;g.lastAt=t;g.lastY=y;}
  const height=panel.current?.offsetHeight??1,raw=Math.max(0,g.base+dy),limit=Math.max(1,window.innerHeight*.2);
  paint(raw<=height?raw:height+limit*(1-Math.exp(-(raw-height)/limit)));
  return true;
 },[paint,settle]);
 const end=useCallback((id:number,source:Gesture["source"],cancel=false)=>{
  const g=gesture.current;if(!g||g.id!==id||g.source!==source)return;
  gesture.current=null;const velocity=performance.now()-g.lastAt>100?0:g.velocity;
  settle(!cancel&&g.claimed&&(position.current>=(panel.current?.offsetHeight??1)*.32||velocity>=600),velocity);
 },[settle]);
 const pointerDown=(e:PointerEvent<HTMLElement>)=>{
  if(e.button!==0||(e.target as Element).closest("button,a,input,select,textarea"))return;
  if(begin(e.pointerId,e.clientX,e.clientY,"pointer"))e.currentTarget.setPointerCapture(e.pointerId);
 };
 const pointerMove=(e:PointerEvent<HTMLElement>)=>{if(move(e.pointerId,e.clientX,e.clientY,"pointer"))e.preventDefault();};
 useEffect(()=>{
  const node=content.current;if(!node)return;
  const start=(e:TouchEvent)=>{if(e.touches.length!==1||node.scrollTop!==0||(e.target as Element).closest("a,button,input,textarea,select"))return;const t=e.touches[0];begin(t.identifier,t.clientX,t.clientY,"touch");};
  const moving=(e:TouchEvent)=>{const g=gesture.current;if(g?.source!=="touch")return;
   if(!e.cancelable||(!g.claimed&&node.scrollTop>0)){end(g.id,"touch",true);return;}
   const t=Array.from(e.touches).find(t=>t.identifier===g.id);if(t&&move(t.identifier,t.clientX,t.clientY,"touch"))e.preventDefault();};
  const ending=(e:TouchEvent)=>{for(const t of Array.from(e.changedTouches))end(t.identifier,"touch",e.type==="touchcancel");};
  node.addEventListener("touchstart",start,{passive:true});node.addEventListener("touchmove",moving,{passive:false});
  node.addEventListener("touchend",ending);node.addEventListener("touchcancel",ending);
  return()=>{node.removeEventListener("touchstart",start);node.removeEventListener("touchmove",moving);node.removeEventListener("touchend",ending);node.removeEventListener("touchcancel",ending);};
 },[begin,move,end]);
 useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");const change=()=>{if(media.matches){stop();paint(0);}};media.addEventListener("change",change);return()=>media.removeEventListener("change",change);},[stop,paint]);
 const open=(e:MouseEvent<HTMLAnchorElement>)=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!dialog.current?.showModal)return;e.preventDefault();paint(0);dialog.current.showModal();setOpened(true);};
 return <div className="iv-landing-agent" style={{borderTop:"2px solid "+identity.color}}>
  <span style={{color:identity.color}}>{glyph}</span><span className="iv-kicker">{identity.id} · W-{identity.id}</span><h3>{identity.name}</h3>
  <small>Independent knowledge &amp; decisions</small>
  <dl>{rows.map(([label,value])=><div key={label} className="iv-pair"><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  <Link href="/agents" ref={trigger} className="iv-inline-link" aria-haspopup="dialog" aria-expanded={opened} onClick={open}>Explore {identity.name} →</Link>
  <dialog ref={dialog} className="iv-agent-dialog" aria-labelledby={"iv-expanded-"+identity.id} onCancel={e=>{e.preventDefault();settle(true);}} onClose={()=>{stop();paint(0);setOpened(false);trigger.current?.focus();}}>
   <div ref={shade} className="iv-agent-shade" aria-hidden="true" onClick={()=>settle(true)}/>
   <section ref={panel} className="iv-expanded-panel">
    <div className="iv-agent-grab" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={e=>end(e.pointerId,"pointer")} onPointerCancel={e=>end(e.pointerId,"pointer",true)}>
     <div className="iv-agent-handle" aria-hidden="true"><span/></div>
     <header><span className="iv-kicker">{identity.id} · W-{identity.id}</span><button type="button" aria-label="Close agent details" onClick={()=>settle(true)}>×</button></header>
    </div>
    <div ref={content} className="iv-agent-scroll">
     <h2 id={"iv-expanded-"+identity.id}>{identity.name}</h2><p>Independent knowledge &amp; decisions</p>
     <dl>{rows.map(([label,value])=><div className="iv-pair" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      <div className="iv-pair"><dt>Qualification</dt><dd>{row?.qualification??"Unavailable"}</dd></div>
      <div className="iv-pair"><dt>Last published observation (UTC)</dt><dd>{row?.lastObservedAt??"Unavailable"}</dd></div></dl>
     <h3>Current focus</h3><p>No current focus published</p>
     <p className="iv-note">Model, provider and wallet are resources, not identity. Logical account names do not establish deployed custody.</p>
     <Link href="/agents" className="iv-button primary" onClick={()=>finish()}>View identities →</Link>
    </div>
   </section>
  </dialog>
 </div>;
}
