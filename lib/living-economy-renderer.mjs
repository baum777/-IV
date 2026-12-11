import {isVisualImpulse} from "./living-economy-playback.mjs";

// A renderer is not an evidence source. It only consumes branded planner commands.
// Highlights are local to the observed organ, never interpolated causal or monetary flows.
export function createMotionRenderer(start,{limit=12,mode="REPLAY"}={}){
  const active=new Map(),consumed=new WeakSet(),currentIds=new Set();
  let cap=limit===32?32:12,visible=false,reduced=false,disposed=false,locked=false;
  const cancelWhere=predicate=>{
    for(const [command,handle] of active)if(predicate(command)){
      active.delete(command);try{handle.cancel();}catch{/* cleanup continues */}
    }
  };
  return {
    setEnvironment({visible:shown,reducedMotion,limit:nextLimit}){
      if(disposed)return;
      visible=shown===true;reduced=reducedMotion!==false;
      if(nextLimit!==undefined)cap=nextLimit===32?32:12;
      if(!visible||reduced||active.size>cap)cancelWhere(()=>true);
    },
    submit(commands){
      let started=0;
      if(disposed||locked)return started;
      for(const command of commands){
        if(!isVisualImpulse(command)||command.mode!==mode||consumed.has(command))continue;
        consumed.add(command);
        if(mode==="CURRENT"){
          if(currentIds.has(command.id))continue;
          if(currentIds.size>=4096){locked=true;cancelWhere(()=>true);break;}
          currentIds.add(command.id);
        }
        if(!visible||reduced||active.size>=cap)continue;
        let handle;
        try{handle=start(command);}catch{continue;}
        if(!handle)continue;
        active.set(command,handle);started++;
        const finish=()=>{if(active.get(command)===handle)active.delete(command);};
        Promise.resolve(handle.finished).then(finish,finish);
      }
      return started;
    },
    cancelDomain(domain){cancelWhere(command=>command.domain===domain);},
    clear(){cancelWhere(()=>true);},
    dispose(){disposed=true;cancelWhere(()=>true);},
    activeCount(){return active.size;}
  };
}

const POINTS={M01:[180,77],M02:[124,162],M03:[236,162],M04:[188,130]};
export function startSvgHighlight(layer,command){
  if(!isVisualImpulse(command)||!layer?.isConnected)return null;
  // Geometry-only projection; branded-command validation and admission stay unchanged.
  const anatomy=layer.getAttribute("data-anatomy-layout")==="v2.1";
  const points=anatomy?{M01:[380,190],M02:[309,301],M03:[451,301],M04:[380,263]}:POINTS;
  const position=command.domain==="market"?(anatomy?[380,89]:[180,29]):command.domain==="cognition"?(points[command.agent]??(anatomy?[380,260]:[180,126])):command.domain==="decision"?(anatomy?[380,392]:[180,222]):command.domain==="knowledge"?(anatomy?[120,269]:[57,126]):null;
  if(!position)return null;
  const circle=layer.ownerDocument.createElementNS("http://www.w3.org/2000/svg","circle");
  circle.setAttribute("cx",String(position[0]));circle.setAttribute("cy",String(position[1]));
  circle.setAttribute("r","22");circle.setAttribute("fill","none");circle.setAttribute("stroke",anatomy?"var(--diagram-text, #eee)":"#eee");
  circle.setAttribute("stroke-width","1.5");circle.setAttribute("pointer-events","none");
  circle.setAttribute("data-evidence-impulse",command.mode);
  layer.appendChild(circle);
  let animation;
  try{animation=circle.animate([{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:command.durationMs,easing:"cubic-bezier(.2,.8,.2,1)"});}
  catch{circle.remove();return null;}
  const finished=animation.finished.then(()=>circle.remove(),()=>circle.remove());
  return {finished,cancel(){animation.cancel();circle.remove();}};
}

// Browser lifecycle: no frame polling. Intersection, visibility, media-query changes
// and explicit domain invalidation synchronously cancel outstanding visual effects.
export function bindSvgMotion(layer,{mode="REPLAY",onVisibility=()=>{}}={}){
  const doc=layer.ownerDocument,win=doc.defaultView;
  const renderer=createMotionRenderer(command=>startSvgHighlight(layer,command),{mode});
  let intersecting=false,disposed=false;
  const reduced=win.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile=win.matchMedia("(max-width: 700px)");
  const sync=()=>{
    const visible=!disposed&&intersecting&&doc.visibilityState==="visible"&&layer.isConnected;
    renderer.setEnvironment({visible,reducedMotion:reduced.matches,limit:mobile.matches?12:32});
    onVisibility(visible);
    return visible;
  };
  const observer=new win.IntersectionObserver(entries=>{intersecting=entries.some(e=>e.isIntersecting&&e.intersectionRatio>0);sync();});
  const target=layer.ownerSVGElement??layer;
  observer.observe(target);
  doc.addEventListener("visibilitychange",sync);reduced.addEventListener("change",sync);mobile.addEventListener("change",sync);
  sync();
  return {
    submit(commands){sync();return renderer.submit(commands);},
    clear:renderer.clear,cancelDomain:renderer.cancelDomain,activeCount:renderer.activeCount,
    dispose(){if(disposed)return;disposed=true;observer.disconnect();doc.removeEventListener("visibilitychange",sync);reduced.removeEventListener("change",sync);mobile.removeEventListener("change",sync);renderer.dispose();}
  };
}
