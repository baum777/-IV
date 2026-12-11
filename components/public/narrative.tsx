"use client";
import Link from "next/link";
import {profitPolicy,identities,marketIsCurrent,lifecycleDisplay} from "@/lib/public-v2";
import {usePublicData} from "./public-data";
import {SustainabilityChain} from "./ecosystem";
import {CAPABILITY_CLASS_ORDER,CAPABILITY_CLASS_LABEL,CAPABILITY_CLASS_DEFINITION,EVOLUTION_HORIZONS,VENUES} from "@/lib/ecosystem";
import {CognitiveOrganism} from "./cognitive-organism";
import {IdentityGlyph} from "./anatomy-diagram";
import {identityVisuals as visuals} from "./anatomy-model";
import {EconomicMetabolism} from "./economic-metabolism";
import {LandingAgentCard} from "./landing-agent-card";
import {useEffect,useRef,useState,type ReactNode} from "react";
import "./reference-landing.css";
import {projectionLabel,projectionReason,evidenceTime} from "./landing-presentation";
function Section({id,n,title,children}:{id:string;n:string;title:string;children:ReactNode}){
 return <section id={id} className={"iv-narrative-section"+(id==="flywheel"?" iv-reading-surface iv-economy-reading":"")} aria-labelledby={id+"-title"}><div className="iv-kicker">{n}</div><h2 id={id+"-title"} data-iv-architecture-reveal="">{title}</h2>{children}</section>;
}
function Geometry({variant}:{variant:number}){return <svg viewBox="0 0 100 100" aria-hidden="true"><IdentityGlyph variant={variant}/></svg>;}
function Sigil(){
 return <svg viewBox="0 0 420 420" aria-hidden="true"><defs><linearGradient id="iv-reference-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#f4f4f4"/><stop offset="48%" stopColor="#85878a"/><stop offset="100%" stopColor="#323438"/></linearGradient></defs>
 <circle cx="210" cy="210" r="177" fill="none" stroke="#27282b"/><circle cx="210" cy="210" r="154" fill="none" stroke="#222326" strokeDasharray="2 8"/>
 <path d="M210 13V49 M210 371V407 M13 210H49 M371 210H407" stroke="#78797b" fill="none"/>
 <path d="M95 90 L147 90 L115 329 L63 329 Z M164 90 L216 90 L236 235 L304 90 L357 90 L242 329 L195 329 Z" fill="url(#iv-reference-metal)"/>
 <path d="M105 103 L135 103 L105 315 L75 315 M177 103 L205 103 L232 270 L312 103 L340 103" fill="none" stroke="#f4f4f4" opacity=".28"/>
 <circle cx="210" cy="210" r="199" fill="none" stroke="#1c1d20" strokeDasharray="1 15"/></svg>;
}
export function NarrativeLanding(){
 const {reading:r,now}=usePublicData(),data=r&&r.mode!=="UNAVAILABLE"?r.data:undefined;
 const market=marketIsCurrent(r,now);
 const published=data?.publishedAt;
 const narrative=useRef<HTMLDivElement>(null);
 const [walkthrough,setWalkthrough]=useState<{kind:string|null;animate:boolean}|null>(null);
 const [motionAllowed,setMotionAllowed]=useState(false);
 useEffect(()=>{
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>setMotionAllowed(!preference.matches);
  sync();preference.addEventListener("change",sync);
  return()=>preference.removeEventListener("change",sync);
 },[]);
 const explainWalkthrough=(kind:string|null)=>setWalkthrough(kind?{kind,animate:motionAllowed&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches}:null);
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
    const animation=target.animate([{opacity:.65,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0px)"}],{duration:400,easing:"cubic-bezier(.16,1,.3,1)"});
    active.set(target,animation);
    const finished=()=>{if(active.get(target)===animation)active.delete(target);};
    animation.finished.then(finished,finished);
   }
  },{threshold:.15});
  const visibility=()=>{if(document.hidden)stop();};
  const reduce=()=>{if(preference.matches)stop();};
  root.querySelectorAll("[data-iv-architecture-reveal]").forEach(target=>observer.observe(target));
  const bars=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;bars.unobserve(entry.target);if(preference.matches||document.hidden)continue;const target=entry.target;const animation=target.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:800,easing:"cubic-bezier(.15,.7,.25,1)"});active.set(target,animation);animation.finished.then(()=>active.delete(target),()=>active.delete(target));}},{threshold:.18});
  root.querySelectorAll("[data-iv-reference-allocation]").forEach(target=>bars.observe(target));
  document.addEventListener("visibilitychange",visibility);preference.addEventListener("change",reduce);
  return()=>{observer.disconnect();bars.disconnect();stop();document.removeEventListener("visibilitychange",visibility);preference.removeEventListener("change",reduce);};
 },[]);
 useEffect(()=>{
  const root=narrative.current,ring=root?.querySelector<HTMLElement>(".iv-reference-cursor");
  if(!root||!ring)return;
  const fine=window.matchMedia("(pointer:fine) and (hover:hover)"),reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const hide=()=>{ring.dataset.visible="false";};
  const move=(e:PointerEvent)=>{
   if(!fine.matches||reduced.matches||e.pointerType!=="mouse"||document.querySelector("dialog[open]")){hide();return;}
   ring.style.transform=`translate3d(${e.clientX-12}px,${e.clientY-12}px,0)`;
   ring.dataset.visible="true";ring.dataset.link=String(e.target instanceof Element&&!!e.target.closest("a,button"));
  };
  root.addEventListener("pointermove",move,{passive:true});root.addEventListener("pointerleave",hide);
  fine.addEventListener("change",hide);reduced.addEventListener("change",hide);
  return()=>{root.removeEventListener("pointermove",move);root.removeEventListener("pointerleave",hide);fine.removeEventListener("change",hide);reduced.removeEventListener("change",hide);};
 },[]);
 return <div ref={narrative} className="iv-page iv-narrative iv-reference">
 <header id="identity" className="iv-genesis" aria-labelledby="identity-title">
  <div className="iv-reference-meta"><span>MONOLITHIC INTELLIGENCE</span><span>PROTOCOL / 004</span></div><div className="iv-reference-hero-layout"><div className="iv-genesis-copy"><span className="iv-kicker">THE FOURTH / GENESIS / 001</span>
  <h1 id="identity-title">THE<br/>FOURTH<span className="iv-reference-token"> / $IV</span></h1><p className="iv-reference-tagline">Intelligence Made Matter.</p>
  <p className="iv-genesis-lead">Four minds. One evolving economy.</p>
  <p>A sovereign cognitive economy in development. Four independent agents are designed to develop their own strategies, learn from market evidence and manage their own economic resources within delegated authority.</p>
  <div className="iv-actions"><Link href="/observatory" className="iv-button primary">Enter Observatory <span aria-hidden="true">→</span></Link><Link href="/docs" className="iv-button">Documentation →</Link></div>
  <p className="iv-status" role="status"><span aria-hidden="true" className="iv-status-dot"/><b>{projectionLabel(r)}</b><span>{projectionReason(r)}</span><span>{market?"Current market observation":"Current market not verified"}</span>{published?<time dateTime={published}>{evidenceTime(published)}</time>:<span>Publication time unavailable</span>}</p>
  </div>
  <figure className="iv-genesis-figure" aria-hidden="true"><Sigil/><figcaption>FIG. 01 — THE FOURTH / SYMBOL</figcaption></figure></div>
 <div className="iv-reference-hero-bottom"><span>01 — 04 / INDEPENDENT IDENTITIES</span><a href="#cognition">SCROLL TO EXPLORE ↓</a><span>IV / GENESIS</span></div>
 </header>
 <section id="cognition" className="iv-narrative-section iv-reference-minds" aria-labelledby="cognition-title">
 <div className="iv-reference-minds-layout"><div className="iv-reference-minds-heading"><div className="iv-kicker">02 / INDEPENDENT COGNITION</div><h2 id="cognition-title" data-iv-architecture-reveal="">Four minds.<br/><span>One system.</span></h2>
 <p>Four persistent identities share infrastructure and market evidence, not necessarily conclusions. The target is independent decisions, individual risk and portfolios, agent-directed model selection and selective knowledge sharing. Each identity can evolve its strategies and tools within protected authority. Model, provider and wallet are resources, not identity. Elemental symbols distinguish identities, not trading roles.</p>
 <div className="iv-reference-index">M01 — M04 / SELECT AN IDENTITY</div><Link href="/agents" className="iv-inline-link">Explore the four identities →</Link></div>
 <div className="iv-narrative-minds">{identities.map(a=><LandingAgentCard key={a.id} identity={a} reading={r} now={now} accent={visuals[a.id].accent} visualForm={visuals[a.id].form} glyph={<Geometry variant={visuals[a.id].variant}/>}/>)}</div></div>
 <div className="iv-reference-index">04 IDENTITIES / INDEPENDENT COGNITION</div>
 </section>
 <section id="organism" className="iv-narrative-section iv-anatomy-section" aria-labelledby="organism-title">
  <span id="engine" className="iv-anatomy-anchor" aria-hidden="true"/>
  <CognitiveOrganism reading={r} now={now} walkthrough={walkthrough} onExplain={explainWalkthrough} motionAllowed={motionAllowed}/>
 </section>
	<Section id="flywheel" n="04 / ECONOMIC METABOLISM · CONSTITUTIONAL TARGET" title="A conditional economic flywheel.">
	<p>Two separate flows: settled creator revenue may fund operations; only qualified realized external net profit may enter the sustainability mechanism.</p>
	<EconomicMetabolism walkthrough={walkthrough} onExplain={explainWalkthrough} motionAllowed={motionAllowed} />
	<div className="iv-sustain-hero"><strong>{profitPolicy.filter(p=>p.name==="Buyback & Liquidity"||p.name==="Buyback & Burn").reduce((n,p)=>n+p.pct,0)}<span>%</span></strong><div><h3>Conditional $IV sustainability</h3><p>{profitPolicy.find(p=>p.name==="Buyback & Liquidity")?.pct}% buyback and liquidity; {profitPolicy.find(p=>p.name==="Buyback & Burn")?.pct}% buyback and verified burn; {profitPolicy.find(p=>p.name==="Holder Loyalty")?.pct}% holder loyalty. The constitutional target replaces fixed reserve horizons with protection of actual obligations. Three-hour treasury evaluation is not execution or a holder entitlement.</p></div></div>
		<SustainabilityChain/>
		<div className="iv-holder-loyalty"><h3>Holder loyalty</h3><p>Profit-funded loyalty target: 15% of qualified available realized net profit is earmarked for holder loyalty, directed toward tiered three-to-seven-day holding durations with a four-day distribution epoch target. Funding, entitlement and settlement are separate states; no loyalty is claimable until verified settlement evidence exists. This is a target representation — not an active reward pool, a guaranteed return or a 15% APY.</p></div>
		</Section>
 <Section id="expansion" n="05 / EVOLUTION HORIZONS" title="Beyond a single market."><p className="iv-expansion-statement">Montra is our genesis. <em>Not our boundary.</em></p><details className="iv-audit-disclosure"><summary>How to read capability stages</summary><div className="iv-class-key" role="list" aria-label="Capability classes">{CAPABILITY_CLASS_ORDER.map(value=><div role="listitem" key={value} className="iv-class-item"><span className="iv-class" data-class={value}>{CAPABILITY_CLASS_LABEL[value]}</span><p>{CAPABILITY_CLASS_DEFINITION[value]}</p></div>)}</div></details><ol className="iv-horizons iv-landing-horizons" aria-label="Evolution horizons">{EVOLUTION_HORIZONS.map((h,i)=><li key={h.id} data-class={h.class}><span className="iv-kicker">{String(i+1).padStart(2,"0")} · {h.id}</span><h3>{h.title}</h3><span className="iv-class" data-class={h.class}>{CAPABILITY_CLASS_LABEL[h.class]}</span><details><summary>Scope and limits</summary><p>{h.position}</p></details></li>)}</ol><details className="iv-audit-disclosure"><summary>Venue scope and evidence boundaries</summary><table className="iv-landing-venues"><caption>Venue scope</caption><thead><tr><th scope="col">Venue</th><th scope="col">Status</th><th scope="col">Boundary</th></tr></thead><tbody>{VENUES.map(v=><tr key={v.id}><th scope="row">{v.name}</th><td><span className="iv-class" data-class={v.class}>{CAPABILITY_CLASS_LABEL[v.class]}</span></td><td>{v.boundary}</td></tr>)}</tbody></table><p className="iv-note">Venue names describe market classes the architecture is built to address. No integration, partnership, coverage or trading activity is asserted beyond the published projection.</p></details></Section>
 <Section id="proof" n="06 / PUBLIC EVIDENCE" title="Don't trust the narrative. Observe the system.">
 <p>The public Observatory is designed to expose market observations, independent cognition, decisions, execution, portfolios, learning and economic state as source-bound evidence. PAPER, historical research and REAL settlement remain distinct.</p>
 <dl className="iv-proof-grid">{([["Market","market"],["Cognition","cognition"],["Knowledge","knowledge"],["Economy","economy"]] as const).map(([label,key])=><div key={key}><dt>{label}</dt><dd><strong>{r?lifecycleDisplay(r,key,now):"NOT VERIFIED"}</strong><small>{!r||r.mode==="UNAVAILABLE"?"No public projection published.":data?.lifecycles?.[key]?.note??(data?.lifecycles?.[key]?"No additional detail published":"No domain observation published")}</small>{data?.lifecycles?.[key]?.observedAt?<time dateTime={data.lifecycles[key]!.observedAt!}>{evidenceTime(data.lifecycles[key]!.observedAt)}</time>:<small>Observation time unavailable</small>}<Link className="iv-inline-link" href={key==="economy"?"/economy":key==="cognition"?"/agents":key==="knowledge"?"/research":"/observatory"}>Details →</Link></dd></div>)}</dl>
 <div className="iv-actions"><Link href="/observatory" className="iv-button primary">Open Observatory →</Link><Link href="/docs" className="iv-button">Methodology &amp; risks →</Link></div>
 </Section>
 <div className="iv-reference-cursor" aria-hidden="true"/>
 </div>;
}
