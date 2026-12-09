"use client";
import {useState} from "react";
import {creatorPolicy, profitPolicy, identities, lifecycleDisplay, type PublicReading} from "@/lib/public-v2";
import styles from "./living-economy.module.css";

const organs = [
 {id:"perception",name:"Perception",description:"Market discovery, evidence and opportunity qualification.",x:180,y:29},
 {id:"cognition",name:"Cognition",description:"Four equal identities interpret shared evidence independently.",x:180,y:126},
 {id:"authority",name:"Authority",description:"Decision assessment and deterministic financial admission. Rejected proposals stop here.",x:180,y:222},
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
const domainKeys = ["market","cognition","decision","finance","knowledge","economy","publication"] as const;
const points = [[180,77],[124,162],[236,162],[188,130]] as const;
const operating = creatorPolicy.filter(a=>a.wallet!=="W00");
const retained = profitPolicy.filter(a=>a.name==="Agent compounding");
const treasury = profitPolicy.filter(a=>a.name!=="Agent compounding");
const total = (a:readonly {pct:number}[])=>a.reduce((sum,row)=>sum+row.pct,0);
function Rows({items}:{items:readonly {name:string;pct:number;wallet?:string}[]}){
 return <dl className={styles.allocations}>{items.map(row=><div key={row.name}><dt>{row.wallet && <span>{row.wallet} · </span>}{row.name}</dt><dd>{row.pct}%</dd></div>)}</dl>;
}
export function LivingEconomy({reading,now}:{reading:PublicReading|null;now:number}){
 const [view,setView]=useState<typeof views[number]["id"]>("system");
 const selected=views.find(v=>v.id===view)!;
 const active=(id:Organ)=> (selected.organs as readonly string[]).includes(id);
 const data=reading&&reading.mode!=="UNAVAILABLE"?reading.data:null;
 return <section className={styles.scene} aria-labelledby="living-economy-title">
  <header className={styles.header}><div><span className="iv-kicker">IV / LIVING ECONOMY</span><h3 id="living-economy-title">The cognitive organism</h3></div><span className={styles.mode}>POLICY MODEL</span></header>
  <p>Shared perception. Independent minds. Governed action. Empirical evolution. Defined architecture, not proof of operational activity.</p>
  <nav aria-label="System explorer" className={styles.controls}>{views.map(v=><button type="button" key={v.id} aria-pressed={view===v.id} onClick={()=>setView(v.id)}>{v.name}</button>)}</nav>
  <div className={styles.layout}>
   <figure className={styles.figure}>
    <svg viewBox="0 0 360 330" role="img" aria-labelledby="le-svg-title le-svg-desc">
      <title id="le-svg-title">Six organs of the cognitive economy</title>
      <desc id="le-svg-desc">Perception leads to four independent minds, then authority and bounded paper execution. Learning feeds knowledge back to cognition. Economy is separate and conditional. No paper profit enters the real economy.</desc>
      <g fill="none" stroke="#424242"><circle cx="180" cy="126" r="95" strokeDasharray="3 5"/><circle cx="180" cy="126" r="66"/></g>
      <g stroke="#aaa" fill="none" strokeWidth="1.3"><path d="M180 44V64M180 175V208M180 236V271"/><path d="M180 77 124 162 236 162 180 77 188 130 124 162 236 162 188 130"/><path d="M130 285H57V141M72 126H106" strokeDasharray="4 4"/><path d="M288 126H252" strokeDasharray="4 4"/></g>
      <g fill="#e8e8e8">{[[180,64],[180,208],[180,271],[106,126],[57,141],[252,126]].map(([x,y])=><circle key={x+":"+y} cx={x} cy={y} r="2"/>)}</g>
      {organs.filter(o=>o.id!=="cognition").map(o=><g key={o.id} opacity={active(o.id)?1:0.65}><rect x={o.x-47} y={o.y-14} width="94" height="28" rx="2" fill="#141414" stroke={o.id==="authority"?"#eee":"#777"} strokeDasharray={o.id==="economy"?"4 3":undefined}/><text x={o.x} y={o.y+4} fontSize="10" textAnchor="middle" fill="#eee">{o.name.toUpperCase()}</text></g>)}
      <g opacity={active("cognition")?1:0.65}>{identities.map((a,i)=><g key={a.id}><circle cx={points[i][0]} cy={points[i][1]} r="17" stroke="#aaa" fill="#101010"/><text x={points[i][0]} y={points[i][1]+3} fontSize="10" textAnchor="middle" fill="#eee">{a.id}</text></g>)}</g>
      <text x="180" y="195" textAnchor="middle" fontSize="9" fill="#ccc">INDEPENDENT COGNITION</text>
      <text x="180" y="317" textAnchor="middle" fontSize="10" fill="#ccc">PAPER ONLY · NO REAL PROFIT EDGE</text>
    </svg>
    <figcaption>Solid: defined relationship. Dashed: conditional feedback. Authority: mandatory gate.</figcaption>
   </figure>
   <div className={styles.inspector} aria-label="System details">
    {view==="evidence"?<>
      <h4>Public evidence inspector</h4>
      <p>Validated projection metadata; not event-level receipts or proof of autonomous execution.</p>
      <dl className={styles.metadata}><div><dt>Projection</dt><dd>{reading?.mode??"CHECKING"}{reading?.mode==="UNAVAILABLE"?" · "+reading.reason:""}</dd></div><div><dt>Source revision</dt><dd>{data?.sourceRevision??"Unavailable"}</dd></div><div><dt>Published at</dt><dd>{data?.publishedAt??"Unavailable"}</dd></div></dl>
      <dl className={styles.metadata}>{domainKeys.map(key=><div key={key}><dt>{key}</dt><dd>{lifecycleDisplay(reading,key,now)}<br/>{data?.lifecycles?.[key]?.observedAt??"No observation timestamp"}</dd></div>)}</dl>
    </>:<><h4>{selected.name} / architecture</h4><dl className={styles.details}>{organs.filter(o=>active(o.id)).map(o=><div key={o.id}><dt>{o.name}</dt><dd>{o.description}</dd></div>)}</dl></>}
   </div>
  </div>
  <div className={styles.identities} aria-label="Four canonical identities">{identities.map(a=><div key={a.id}><span>{a.id} · W-{a.id}</span><strong>{a.name}</strong></div>)}</div>
  <div className={styles.lanes}>
   <section aria-labelledby="le-creator"><span className="iv-kicker">STREAM A · POLICY</span><h4 id="le-creator">Eligible creator revenue</h4><p>Only eligible settled creator revenue.</p><Rows items={creatorPolicy.filter(a=>a.wallet==="W00")}/><div className={styles.pool}><strong>{total(operating)}% · Operating pool</strong><Rows items={operating}/></div><p className={styles.feedback}>Conditional feedback: W01 → execution capital; W01B → cognition; W01C → infrastructure and perception.</p><p>Total allocation: {total(creatorPolicy)}%.</p></section>
   <section aria-labelledby="le-profit"><span className="iv-kicker">STREAM B · POLICY</span><h4 id="le-profit">Qualified external net profit</h4><p className={styles.gate}>Mandatory qualification: realized external profit, costs, loss recovery, high-water mark, obligations and reserve checks.</p><Rows items={retained}/><div className={styles.pool}><strong>{total(treasury)}% · W02 protected treasury</strong><Rows items={treasury}/></div><p>Total allocation: {total(profitPolicy)}%. Paper PnL never qualifies.</p></section>
  </div>
  <p className={styles.note}>All percentages refer to the respective source total. Neither lane asserts current receipts, allocations or transfers. L1 REPLAY: inactive · L2 EVENT MOTION: inactive.</p>
 </section>;
}
