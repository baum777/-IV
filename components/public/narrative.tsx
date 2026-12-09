"use client";
import Link from "next/link";
import {profitPolicy,identities,marketIsCurrent,lifecycleDisplay} from "@/lib/public-v2";
import {usePublicData} from "./public-data";
import {SustainabilityChain} from "./ecosystem";
import {CAPABILITY_CLASS_ORDER,CAPABILITY_CLASS_LABEL,CAPABILITY_CLASS_DEFINITION,EVOLUTION_HORIZONS,VENUES} from "@/lib/ecosystem";
import {LivingEconomy} from "./living-economy";
import {useEffect,useRef,type ReactNode} from "react";
function Section({id,n,title,children}:{id:string;n:string;title:string;children:ReactNode}){
 return <section id={id} className="iv-narrative-section" aria-labelledby={id+"-title"}><div className="iv-kicker">{n}</div><h2 id={id+"-title"} data-iv-architecture-reveal="">{title}</h2>{children}</section>;
}
function Geometry({variant}:{variant:number}){
 return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
 {variant===0?<path d="M8 52 34 7 56 48 16 26 49 23 8 52"/>:variant===1?<path d="M7 39Q19 5 31 32T57 25M8 49Q32 17 56 43M13 18Q31 40 51 18"/>:variant===2?<><circle cx="32" cy="32" r="9"/><path d="M32 6V23M32 41V58M6 32H23M41 32H58M13 13 25 25M39 39 51 51M51 13 39 25M25 39 13 51"/></>:<path d="M9 9H55V55H9ZM9 24H55M9 40H55M24 9V55M40 9V55"/>}
 </svg>;
}
export function NarrativeLanding(){
 const {reading:r,now}=usePublicData(),data=r&&r.mode!=="UNAVAILABLE"?r.data:undefined;
 const market=marketIsCurrent(r,now);
 const published=data?.publishedAt;
 const narrative=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const root=narrative.current;
  if(!root||typeof IntersectionObserver==="undefined")return;
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const active=new Map<Element,Animation>();
  const seen=new Set<Element>();
  const cancel=(target:Element)=>{active.get(target)?.cancel();active.delete(target);};
  const stop=()=>{for(const target of active.keys())cancel(target);};
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    const target=entry.target;
    if(!entry.isIntersecting){cancel(target);continue;}
    if(seen.has(target)||document.hidden||preference.matches)continue;
    seen.add(target);
    // One finite architectural accent, not event evidence. Content stays visible.
    const animation=target.animate([{opacity:.78,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0px)"}],{duration:480,easing:"cubic-bezier(.2,.8,.2,1)"});
    active.set(target,animation);
    const finished=()=>{if(active.get(target)===animation)active.delete(target);};
    animation.finished.then(finished,finished);
   }
  },{threshold:.15});
  const visibility=()=>{if(document.hidden)stop();};
  const reduce=()=>{if(preference.matches)stop();};
  root.querySelectorAll("[data-iv-architecture-reveal]").forEach(target=>observer.observe(target));
  document.addEventListener("visibilitychange",visibility);preference.addEventListener("change",reduce);
  return()=>{observer.disconnect();stop();document.removeEventListener("visibilitychange",visibility);preference.removeEventListener("change",reduce);};
 },[]);
 return <div ref={narrative} className="iv-page iv-narrative">
 <header id="identity" className="iv-genesis" aria-labelledby="identity-title">
  <div className="iv-genesis-copy"><span className="iv-kicker">THE FOURTH / GENESIS / 001</span>
  <h1 id="identity-title">Intelligence<br/>Made Matter.</h1>
  <p className="iv-genesis-lead">Four minds. One evolving economy.</p>
  <p>An experimental cognitive economy built to observe markets, investigate hypotheses and develop independent intelligence under governed economic controls.</p>
  <div className="iv-actions"><Link href="/observatory" className="iv-button primary">Enter Observatory <span aria-hidden="true">→</span></Link><Link href="/docs" className="iv-button">Living Whitepaper →</Link></div>
  <p className="iv-status" role="status"><span aria-hidden="true" className="iv-status-dot" data-checking={!r}/><b>{r?r.mode==="UNAVAILABLE"?"UNAVAILABLE · "+r.reason:r.mode:"CHECKING PROJECTION"}</b><span>{market?"Current market observation":"Current market not verified"}</span>{published?<time dateTime={published}>{published} UTC</time>:<span>Publication time unavailable</span>}<noscript>Projection status unavailable</noscript></p>
  </div>
  <figure className="iv-genesis-figure" data-iv-architecture-reveal="" aria-hidden="true"><svg viewBox="0 0 360 360">
  <g fill="none" stroke="#373737" strokeWidth=".8"><circle cx="180" cy="180" r="83"/><circle cx="180" cy="180" r="119"/><circle cx="180" cy="180" r="157"/><path d="M180 12V348M12 180H348" strokeDasharray="2 7"/></g>
  <path className="iv-genesis-edge" d="M180 37 48 254 310 254 180 37 192 172 48 254 310 254 192 172" fill="#ffffff" fillOpacity=".025" stroke="#e8e8e8" strokeWidth="1.3" pathLength="1"/>
  {[[180,37],[48,254],[310,254],[192,172]].map(([x,y])=><g key={x+":"+y}><circle cx={x} cy={y} r="11" fill="#090909" stroke="#777"/><circle cx={x} cy={y} r="3" fill="#f4f4f4"/></g>)}
  <text x="180" y="338" textAnchor="middle" fill="#a0a0a0" fontSize="9" letterSpacing="3">IV / EMBODIMENT</text></svg><figcaption>POINT · LINE · TRIANGLE · TETRAHEDRON</figcaption></figure>
 </header>
 <Section id="cognition" n="02 / INDEPENDENT COGNITION" title="Shared perception. Independent cognition.">
 <p>Four persistent identities share infrastructure and market evidence, not necessarily conclusions. Each develops individual knowledge, hypotheses, strategies and economic books. Model, provider and wallet are resources, not identity.</p>
 <div className="iv-narrative-minds">{identities.map((a,i)=><div key={a.id}><Geometry variant={i}/><span className="iv-kicker">{a.id} · W-{a.id}</span><h3>{a.name}</h3><small>Independent knowledge &amp; decisions</small></div>)}</div>
 <Link href="/agents" className="iv-inline-link">Explore the four identities →</Link>
 </Section>
 <Section id="engine" n="03 / THE INTELLIGENCE ENGINE" title="Hypotheses change. Evidence remains.">
 <p>Observation becomes experience through a controlled cycle. Reflection and experience abstraction inform knowledge development; deterministic risk and financial admission retain authority. This is the target architecture, not proof of autonomous execution.</p>
 <ol className="iv-narrative-flow">{[["Perception","Discovery and market context"],["Cognition","Individual hypotheses"],["Decision","Assessment and authority gate"],["Execution","Governed paper actions"],["Experience","Outcome and attribution"],["Evolution","Reflection, validation and revision"]].map(([a,b],i)=><li key={a}><span className="iv-kicker">0{i+1}</span><h3>{a}</h3><small>{b}</small></li>)}</ol>
 <p className="iv-note">Persistent knowledge is private by default. Published evidence is reviewed and bounded. No model-weight training or validated trading edge is implied.</p>
 </Section>
 <Section id="flywheel" n="04 / ECONOMIC METABOLISM · TARGET POLICY" title="A conditional economic flywheel.">
 <p>Two separate flows: settled creator revenue may fund operations; only qualified realized external net profit may enter the sustainability mechanism.</p>
 <LivingEconomy reading={r} now={now}/>
 <div className="iv-sustain-hero"><strong>{profitPolicy.filter(p=>p.name==="Buyback & liquidity"||p.name==="Buyback & burn").reduce((n,p)=>n+p.pct,0)}<span>%</span></strong><div><h3>Conditional $IV sustainability</h3><p>{profitPolicy.find(p=>p.name==="Buyback & liquidity")?.pct}% buyback and liquidity; {profitPolicy.find(p=>p.name==="Buyback & burn")?.pct}% buyback and verified burn. 90-day operating reserve target. Three-hour treasury evaluation is not execution or a holder entitlement.</p></div></div>
 <SustainabilityChain/>
 </Section>
 <Section id="expansion" n="05 / EVOLUTION HORIZONS" title="Beyond a single market."><p className="iv-expansion-statement">Montra is our genesis. <em>Not our boundary.</em></p><div className="iv-class-key" role="list" aria-label="Capability classes">{CAPABILITY_CLASS_ORDER.map(value=><div role="listitem" key={value} className="iv-class-item"><span className="iv-class" data-class={value}>{CAPABILITY_CLASS_LABEL[value]}</span><p>{CAPABILITY_CLASS_DEFINITION[value]}</p></div>)}</div><ol className="iv-horizons iv-landing-horizons" aria-label="Evolution horizons">{EVOLUTION_HORIZONS.map((h,i)=><li key={h.id} data-class={h.class}><span className="iv-kicker">{String(i+1).padStart(2,"0")} · {h.id}</span><h3>{h.title}</h3><span className="iv-class" data-class={h.class}>{CAPABILITY_CLASS_LABEL[h.class]}</span><p>{h.position}</p></li>)}</ol><table className="iv-landing-venues"><caption>Venue scope</caption><thead><tr><th scope="col">Venue</th><th scope="col">Status</th><th scope="col">Boundary</th></tr></thead><tbody>{VENUES.map(v=><tr key={v.id}><th scope="row">{v.name}</th><td><span className="iv-class" data-class={v.class}>{CAPABILITY_CLASS_LABEL[v.class]}</span></td><td>{v.boundary}</td></tr>)}</tbody></table><p className="iv-note">Venue names describe market classes the architecture is built to address. No integration, partnership, coverage or trading activity is asserted beyond the published projection.</p></Section>
 <Section id="proof" n="06 / PUBLIC EVIDENCE" title="Don't trust the narrative. Observe the system.">
 <p>Market observations, agent development, decisions and economic outcomes are published as evidence, not promises.</p>
 <dl className="iv-proof-grid">{([["Market","market"],["Cognition","cognition"],["Knowledge","knowledge"],["Economy","economy"]] as const).map(([label,key])=><div key={key}><dt>{label}</dt><dd><strong>{r?lifecycleDisplay(r,key,now):"CHECKING"}</strong><small>{r?.mode==="UNAVAILABLE"?r.reason:data?.lifecycles?.[key]?.note??"No reason published"}</small>{data?.lifecycles?.[key]?.observedAt?<time dateTime={data.lifecycles[key]!.observedAt!}>{data.lifecycles[key]!.observedAt} UTC</time>:<small>Observation time unavailable</small>}<Link className="iv-inline-link" href={key==="economy"?"/economy":key==="cognition"?"/agents":key==="knowledge"?"/research":"/observatory"}>Details →</Link></dd></div>)}</dl>
 <div className="iv-actions"><Link href="/observatory" className="iv-button primary">Open Observatory →</Link><Link href="/docs" className="iv-button">Methodology &amp; risks →</Link></div>
 </Section>
 </div>;
}
