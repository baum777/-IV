"use client";
import Link from "next/link";
import {domainLabel,projectionLabel,projectionReason,evidenceTime} from "./landing-presentation";
import {useEffect,useId,useRef,useState} from "react";
import {createReplay,type VerifiedRecording} from "@/lib/living-economy-playback.mjs";
import {EvidenceReplayControls} from "./evidence-replay-controls";
import {useCurrentEvidenceMotion} from "./use-current-evidence-motion";
import {creatorPolicy, profitPolicy, identities, lifecycleDisplay, freshAt, type PublicReading} from "@/lib/public-v2";
import styles from "./living-economy.module.css";
import {VISUAL_DOMAINS,resolveVisualDomains} from "@/lib/living-economy-evidence.mjs";

const organs = [
 {id:"perception",name:"Perception",description:"Market discovery, evidence and opportunity qualification.",x:180,y:29},
 {id:"cognition",name:"Cognition",description:"Four equal identities interpret shared evidence independently.",x:180,y:126},
 {id:"authority",name:"Authority",description:"Decision assessment is distinct from deterministic risk and financial admission. Rejected proposals stop at the gate.",x:180,y:222},
 {id:"execution",name:"Execution",description:"Bounded paper orders, independent portfolios and reconciled outcomes.",x:180,y:285},
 {id:"learning",name:"Learning",description:"Outcome attribution, reflection and revision of individual knowledge.",x:57,y:126},
 {id:"economy",name:"Economy",description:"Separate conditional creator revenue and qualified external profit allocations.",x:303,y:126},
] as const;
type Organ = typeof organs[number]["id"];
const views = [
 {id:"system",name:"System",organs:["perception","cognition","authority","execution","learning","economy"]},
 {id:"cognition",name:"Cognition",organs:["perception","cognition","authority"]},
 {id:"learning",name:"Learning",organs:["cognition","execution","learning"]},
 {id:"economy",name:"Economy",organs:["economy"]},
 {id:"evidence",name:"Evidence",organs:[]},
] as const;
const explanations = {
 genesis:"Point → line → triangle → tetrahedron. Four equivalent identities, not a hierarchy.",
 cognition:"Shared perception → independent cognition → assessment → authority → paper execution. Admission is mandatory; no action is implied.",
 learning:"Paper outcome → attribution → reflection → individual knowledge revision. This illustrates the target relationship, not a completed revision.",
 creator:"Eligible settled creator revenue → developer and operating pool. Allocation is conditional on settlement.",
 profit:"Qualified external net profit → agent retention and treasury. Paper PnL is excluded.",
} as const;
type Explanation = keyof typeof explanations;
const points = [[180,77],[124,162],[236,162],[188,130]] as const;
const operating = creatorPolicy.filter(a=>a.wallet!=="W00");
const retained = profitPolicy.filter(a=>a.name==="Agent compounding");
const treasury = profitPolicy.filter(a=>a.name!=="Agent compounding");
const total = (a:readonly {pct:number}[])=>a.reduce((sum,row)=>sum+row.pct,0);
function PolicyBar({items}:{items:readonly {name:string;pct:number}[]}){return <div className="iv-reference-policy-bar" aria-hidden="true"><div data-iv-reference-allocation="">{items.map((item,i)=><span key={item.name} style={{flexGrow:item.pct,background:["#e5e5e5","#a0a0a0","#77787b","#505156"][i%4]}}/>)}</div></div>;}
function Rows({items,showCodes=true}:{items:readonly {name:string;pct:number;wallet?:string}[];showCodes?:boolean}){
 return <dl className={styles.allocations}>{items.map(row=><div key={row.name}><dt>{showCodes && row.wallet && <span>{row.wallet} · </span>}{row.name}</dt><dd>{row.pct}%</dd></div>)}</dl>;
}
export function LivingEconomy({reading,now,replay=null,currentBatch=null,referenceStyle=false}:{reading:PublicReading|null;now:number;replay?:VerifiedRecording|null;currentBatch?:VerifiedRecording|null;referenceStyle?:boolean}){
 const evidenceLayer=useRef<SVGGElement>(null);
 const currentLayer=useRef<SVGGElement>(null);
 const qualifiedReplay=createReplay(replay)!==null;
 const [view,setView]=useState<typeof views[number]["id"]>("system");
 const [explanation,setExplanation]=useState<{kind:Explanation;sequence:number;animate:boolean}|null>(null);
 const [motionAllowed,setMotionAllowed]=useState(false);
 useEffect(()=>{
  const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>{
   setMotionAllowed(!preference.matches);
   if(preference.matches)setExplanation(previous=>previous?.animate?{...previous,animate:false}:previous);
  };
  sync();preference.addEventListener("change",sync);
  return()=>preference.removeEventListener("change",sync);
 },[]);
 const [eventSelection,setEventSelection]=useState<{id:string;fingerprint:string}|null>(null);
 const [agent,setAgent]=useState("ALL");
 const [stage,setStage]=useState("ALL");
 const arrowId=useId();
 const explain=(kind:Explanation)=>{setExplanation(previous=>({kind,sequence:(previous?.sequence??0)+1,animate:motionAllowed&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches}));};
 const changeView=(next:typeof views[number]["id"])=>{setView(next);setExplanation(null);};
 const selected=views.find(v=>v.id===view)!;
 const active=(id:Organ)=> (selected.organs as readonly string[]).includes(id);
 const data=reading&&reading.mode!=="UNAVAILABLE"?reading.data:null;
 const domains=resolveVisualDomains(reading,now,lifecycleDisplay,freshAt);
 const qualifiedCurrent=useCurrentEvidenceMotion({reading,now,domains,batch:currentBatch,layerRef:currentLayer,replayActive:qualifiedReplay});
 const events=(data?.events??[]).filter(e=>e.evidence==="VERIFIED"||e.evidence==="OBSERVED").filter(e=>(agent==="ALL"||e.agent===agent)&&(stage==="ALL"||e.stage===stage)).slice().sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||a.id.localeCompare(b.id));
 const fingerprint=(event:typeof events[number])=>JSON.stringify([data?.sourceRevision,reading?.mode,event]);
 const event=events.find(e=>e.id===eventSelection?.id&&fingerprint(e)===eventSelection.fingerprint);
 useEffect(()=>{
  if(eventSelection&&!event)setEventSelection(null);
 },[eventSelection,event]);
 const selectEvent=(id:string)=>{
  const row=events.find(e=>e.id===id);
  setEventSelection(row?{id:row.id,fingerprint:fingerprint(row)}:null);
 };
 return <section className={styles.scene} aria-labelledby="living-economy-title" data-replay-state={qualifiedReplay?"available":"inactive"} data-current-motion-state={qualifiedCurrent?"gated":"inactive"}>
  <header className={styles.header}><div><span className="iv-kicker">IV / LIVING ECONOMY</span><h3 id="living-economy-title">The cognitive organism</h3></div><span className={styles.mode}>POLICY MODEL</span></header>
  <p>Shared perception. Independent minds. Governed action. Empirical evolution. Defined architecture, not proof of operational activity.</p>
  <div className={styles.domainStrip} aria-label="Independent evidence freshness">{VISUAL_DOMAINS.map(key=><div key={key} data-domain={key} data-liveness={domains[key].status}><span>{key}</span><strong>{referenceStyle?domainLabel(domains[key].status):domains[key].status}</strong></div>)}</div>
  <p className={styles.note}>{referenceStyle?projectionReason(reading):"Domain status describes published evidence, not motion or trading authority. Current evidence alone does not activate L2."}</p>
  <nav aria-label="System explorer" className={styles.controls}>{views.map(v=><button type="button" key={v.id} aria-pressed={view===v.id} onClick={()=>changeView(v.id)}>{v.name}</button>)}</nav>
  <div className={styles.explainControls} role="group" aria-label="Explain policy relationships">
   <span>Architecture walkthrough · user-triggered, not runtime activity</span>
   {([["genesis","Genesis geometry"],["cognition","Governed action"],["learning","Learning cycle"],["creator","Creator allocation"],["profit","Profit allocation"]] as const).map(([kind,label])=><button type="button" key={kind} aria-pressed={explanation?.kind===kind} onClick={()=>explain(kind)}>{label}</button>)}
   <p role="status" className={styles.explanation}>{explanation?explanations[explanation.kind]:"Select a relationship to inspect its defined structure."}</p>
  </div>
  <div className={styles.layout} data-reference-layout={(referenceStyle&&!qualifiedReplay&&!qualifiedCurrent)||undefined}>
   <figure className={styles.figure}>
    <svg viewBox="0 0 360 330" role="img" aria-labelledby="le-svg-title" aria-describedby="le-svg-desc">
      <title id="le-svg-title">Six organs of the cognitive economy</title>
      <desc id="le-svg-desc">Perception leads to four independent minds, then authority and bounded paper execution. Learning feeds knowledge back to cognition. Economy is separate and conditional. No paper profit enters the real economy.</desc>
      <defs><marker id={arrowId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="#aaa"/></marker></defs>
      <g fill="none" stroke="#424242"><circle cx="180" cy="126" r="95" strokeDasharray="3 5"/><circle cx="180" cy="126" r="66"/></g>
      <g stroke="#aaa" fill="none" strokeWidth="1.3"><path d="M180 44V60" markerEnd={"url(#"+arrowId+")"}/><path d="M180 175V208" markerEnd={"url(#"+arrowId+")"}/><path d="M180 236V271" markerEnd={"url(#"+arrowId+")"}/><path d="M180 77 124 162 236 162 180 77 188 130 124 162 236 162 188 130"/><path d="M130 285H57V141" markerEnd={"url(#"+arrowId+")"}/><path d="M104 126H110" strokeDasharray="4 4" markerEnd={"url(#"+arrowId+")"}/><path d="M256 126H250" strokeDasharray="4 4" markerEnd={"url(#"+arrowId+")"}/></g>
      <g fill="#e8e8e8">{[[180,64],[180,208],[180,271],[106,126],[57,141],[252,126]].map(([x,y])=><circle key={x+":"+y} cx={x} cy={y} r="2"/>)}</g>
      {organs.filter(o=>o.id!=="cognition").map(o=><g key={o.id} opacity={active(o.id)?1:0.65}><rect x={o.x-47} y={o.y-14} width="94" height="28" rx="2" fill="#141414" stroke={o.id==="authority"?"#eee":"#777"} strokeDasharray={o.id==="economy"?"4 3":undefined}/><text x={o.x} y={o.y+4} fontSize="10" textAnchor="middle" fill="#eee">{o.name.toUpperCase()}</text></g>)}
      <g opacity={active("cognition")?1:0.65}>{identities.map((a,i)=><g key={a.id}><circle cx={points[i][0]} cy={points[i][1]} r="17" stroke="#aaa" fill="#101010"/><text x={points[i][0]} y={points[i][1]+3} fontSize="10" textAnchor="middle" fill="#eee">{a.id}</text></g>)}</g>
      <g aria-hidden="true" fill="none" stroke="#888" strokeWidth=".8" strokeDasharray="2 4">{points.map(([x,y])=><circle key={x+":"+y} cx={x} cy={y} r="23"/>)}</g>
      <g aria-hidden="true" stroke="#ccc" fill="none"><path d="M227 222H253V243"/><path d="M249 239L257 247M257 239L249 247"/><text x="263" y="247" stroke="none" fill="#bbb" fontSize="8">REJECT</text></g>
      {motionAllowed&&explanation?.animate&&["genesis","cognition","learning"].includes(explanation.kind)&&<g key={explanation.sequence} aria-hidden="true" data-policy-motion="" className={styles.motionOverlay} fill="none" stroke="#fff" strokeWidth="2">
       {explanation.kind==="genesis"?<><circle className={styles.genesisPoint} cx="180" cy="77" r="5" fill="#fff"/><path className={styles.genesisLine} d="M180 77L124 162" pathLength="1"/><path className={styles.genesisTriangle} d="M180 77L124 162L236 162Z" pathLength="1"/><path className={styles.genesisSolid} d="M180 77L188 130L124 162M188 130L236 162" pathLength="1"/></>:<path className={styles.trace} d={explanation.kind==="cognition"?"M180 44V60M180 175V208M180 236V271":"M130 285H57V141M104 126H110"} pathLength="1"/>}
      </g>}
      <text x="180" y="195" textAnchor="middle" fontSize="9" fill="#ccc">INDEPENDENT COGNITION</text>
      <text x="180" y="317" textAnchor="middle" fontSize="10" fill="#ccc">PAPER ONLY · NO REAL PROFIT EDGE</text>
      <g ref={evidenceLayer} aria-hidden="true" pointerEvents="none" data-evidence-layer="replay"/>
      <g ref={currentLayer} aria-hidden="true" pointerEvents="none" data-evidence-layer="current"/>
    </svg>
    <figcaption>Solid: defined relationship. Dashed: conditional feedback. Authority: mandatory gate.</figcaption>
    {qualifiedReplay&&replay&&<EvidenceReplayControls key={replay.sha256} recording={replay} layerRef={evidenceLayer}/> }
   </figure>
   {referenceStyle&&<div className="iv-audit-relationship-list"><h4>How the system works</h4><ol><li>Shared market perception → four independent cognitive identities.</li><li>Assessment → deterministic risk and financial admission → governed paper execution.</li><li>Paper outcomes → attribution → reflection → individual knowledge revision.</li><li>Economic allocations follow separate conditional policies; paper outcomes do not enter the real economy.</li></ol></div>}
   <div className={styles.inspector} aria-label="System details">
    {view==="evidence"?<>
      <h4>Public evidence inspector</h4>
      <p>Validated projection metadata; not event-level receipts or proof of autonomous execution.</p>
      <dl className={styles.metadata}><div><dt>Projection</dt><dd>{referenceStyle?projectionLabel(reading):reading?.mode??"CHECKING"}{reading?.mode==="UNAVAILABLE"?" · "+(referenceStyle?projectionReason(reading):reading.reason):""}</dd></div><div><dt>Source revision</dt><dd>{data?.sourceRevision??"Unavailable"}</dd></div><div><dt>Published at</dt><dd>{referenceStyle?evidenceTime(data?.publishedAt):data?.publishedAt??"Unavailable"}</dd></div></dl>
      <dl className={styles.metadata}>{VISUAL_DOMAINS.map(key=><div key={key}><dt>{key}</dt><dd>{referenceStyle?domainLabel(domains[key].status):domains[key].status}{domains[key].sourceState?" · "+domains[key].sourceState:""}<br/>{referenceStyle?evidenceTime(domains[key].observedAt):domains[key].observedAt??"No observation timestamp"}</dd></div>)}</dl>
      <h4>Published event records</h4><p>Recorded scope and evidence status are shown as published. No event is played automatically, and no per-event signature or causal lineage is inferred.</p>
      <div className={styles.filters}><label>Agent<select aria-label="Agent" value={agent} onChange={e=>{setAgent(e.target.value);setEventSelection(null);}}><option value="ALL">All agents / system</option>{identities.map(a=><option key={a.id} value={a.id}>{a.id} · {a.name}</option>)}</select></label><label>Stage<select aria-label="Stage" value={stage} onChange={e=>{setStage(e.target.value);setEventSelection(null);}}><option value="ALL">All stages</option>{["OBSERVATION","HYPOTHESIS","DECISION","EXECUTION","OUTCOME","REFLECTION","ASSESSMENT"].map(s=><option key={s}>{s}</option>)}</select></label></div>
      {events.length?<><label className={styles.eventPicker}>Event record<select aria-label="Event record" value={event?.id??""} onChange={e=>selectEvent(e.target.value)}><option value="">Select a published event</option>{events.map(e=><option key={e.id} value={e.id}>{e.at} · {e.agent??"System"} · {e.stage}</option>)}</select></label>{event&&<dl className={styles.metadata}><div><dt>Event ID</dt><dd>{event.id}</dd></div><div><dt>Original observation</dt><dd>{event.at}</dd></div><div><dt>Record freshness</dt><dd>{reading?.mode==="SNAPSHOT"?"Historical snapshot":Date.parse(event.at)<=now&&freshAt(event.at,now)?"Within freshness window":"Not current"} · No motion authorized</dd></div><div><dt>Source / scope</dt><dd>{event.source} · {event.scope}</dd></div><div><dt>Evidence status</dt><dd>{event.evidence}</dd></div><div><dt>Summary</dt><dd>{event.summary}</dd></div><div><dt>Projection revision</dt><dd>{data?.sourceRevision}</dd></div></dl>}</>:<p>No eligible published event records for this selection.</p>}
    </>:<><h4>{selected.name} / architecture</h4><dl className={styles.details}>{organs.filter(o=>active(o.id)).map(o=><div key={o.id}><dt>{o.name}</dt><dd>{o.description}</dd></div>)}</dl></>}
   </div>
  </div>
  <div className={styles.identities} aria-label="Four canonical identities">{identities.map(a=><div key={a.id}><span>{a.id}{!referenceStyle&&" · W-"+a.id}</span><strong>{a.name}</strong></div>)}</div>
  <div className={styles.lanes}>
   <section aria-labelledby="le-creator" data-policy-focus={explanation?.kind==="creator"?"true":undefined}>{motionAllowed&&explanation?.animate&&explanation.kind==="creator"&&<span key={explanation.sequence} aria-hidden="true" data-policy-motion="" className={styles.laneTrace}/> }<span className="iv-kicker">STREAM A · POLICY</span><h4 id="le-creator">Eligible creator revenue</h4><p>Only eligible settled creator revenue. Proposed nominal total trading fee: 5%; it is not identical to eligible creator revenue.</p>{referenceStyle&&<PolicyBar items={creatorPolicy}/>}<Rows showCodes={!referenceStyle} items={creatorPolicy.filter(a=>a.wallet==="W00")}/><div className={styles.pool}><strong>{total(operating)}% · Operating pool</strong><Rows showCodes={!referenceStyle} items={operating}/></div><p className={styles.feedback}>{referenceStyle?"Conditional feedback: Trading capital → execution capital; Intelligence → cognition; Operations → infrastructure and perception.":"Conditional feedback: W01 → execution capital; W01B → cognition; W01C → infrastructure and perception."}</p><p>Total allocation: {total(creatorPolicy)}%.</p></section>
   <section aria-labelledby="le-profit" data-policy-focus={explanation?.kind==="profit"?"true":undefined}>{motionAllowed&&explanation?.animate&&explanation.kind==="profit"&&<span key={explanation.sequence} aria-hidden="true" data-policy-motion="" className={styles.laneTrace}/> }<span className="iv-kicker">STREAM B · POLICY</span><h4 id="le-profit">Qualified external net profit</h4><p className={styles.gate}>Mandatory qualification: realized external profit, costs, loss recovery, high-water mark, obligations and reserve checks.</p>{referenceStyle&&<PolicyBar items={profitPolicy}/>}<Rows items={retained}/><div className={styles.pool}><strong>{total(treasury)}% · {referenceStyle?"Treasury":"W02 treasury"}</strong><Rows items={treasury}/></div><p>Total allocation: {total(profitPolicy)}%. Paper PnL never qualifies.</p></section>
  </div>
  <p className={styles.note}>All percentages refer to the respective source total. Neither lane asserts current receipts, allocations or transfers.</p>
  {referenceStyle?<p className={styles.note}><Link href="/docs#playback">Evidence and playback methodology →</Link></p>:<section className={styles.playbackAvailability} aria-labelledby="le-playback-title">
   <h4 id="le-playback-title">Evidence playback</h4>
   <div><strong>L0 · POLICY MODEL</strong><p>Available. Explicit architecture walkthroughs only.</p></div>
   <div data-playback="replay" data-state={qualifiedReplay?"available":"inactive"}><strong>{qualifiedReplay?"L1 REPLAY: available":"L1 REPLAY: inactive"}</strong><p>{qualifiedReplay?"Explicit historical playback controls are available beside the diagram.":"No independently qualified recording manifest is integrated. Historical projection records are available for inspection when published, not automatic playback."}</p></div>
   <div data-playback="current" data-state={qualifiedCurrent?"available":"inactive"}><strong>{qualifiedCurrent?"L2 EVENT MOTION: gated":"L2 EVENT MOTION: inactive"}</strong><p>{qualifiedCurrent?"Only independently verified, current and exactly matched new events may render.":"No qualified current-batch trust source is available for this projection. The bounded renderer remains inactive. Fresh evidence alone does not grant motion admission."}</p></div>
  </section>}
 </section>;
}
