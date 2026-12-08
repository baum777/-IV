"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {TreasuryCycle} from "./treasury-cycle";
import {EcosystemExpansion,SustainabilityChain} from "./ecosystem";
import { amount, creatorPolicy, identities, profitPolicy, readPublicResponse, selfSufficiency, bootstrapThresholdNusd, preferredIntelligence, verifiedLaunch, type PublicReading, type PublicProjectionV2 } from "@/lib/public-v2";
import launchRecord from "@/lib/launch-record.json";

type Data=PublicProjectionV2|undefined;
type Scope="paper"|"real";
const iso=(s:string|undefined|null)=>s?new Date(s).toISOString().replace("T"," ").replace(/\.\d{3}Z$/," UTC"):"—";
const text=(v:string|number|null|undefined)=>v??"—";
const usd=(v:number|null|undefined)=>v==null?"—":new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(v/100);
const pct=(v:number|null|undefined)=>v==null?"—":(v/100).toFixed(2)+"%";
const healthDomains=["Native cognition","Decision intelligence","Market acquisition","Financial reconciliation","Paper execution","Real economic activity"] as const;
function Panel({id,kicker,title,children}:{id:string;kicker:string;title:string;children:ReactNode}){
 return <section id={id} className="iv-panel" aria-labelledby={id+"-title"}><div className="iv-section-head"><span className="iv-kicker">{kicker}</span><h2 id={id+"-title"}>{title}</h2></div>{children}</section>;
}
function Metric({label,value,note}:{label:string;value:ReactNode;note?:ReactNode}){
 return <div className="iv-metric"><span className="iv-muted">{label}</span><strong>{value}</strong>{note&&<small>{note}</small>}</div>;
}
function Pair({label,value}:{label:ReactNode;value:ReactNode}){return <div className="iv-pair"><dt>{label}</dt><dd>{value}</dd></div>;}
function Allocation({items}:{items:readonly {name:string;pct:number}[]}){
 return <div className="iv-allocation"><div className="iv-bar" aria-hidden="true">{items.map((item,i)=><div key={item.name} style={{flex:item.pct,background:["#4c4c4c","#858585","#b9b9b9","#e6e6e6"][i]}}/>)}</div>
 <div className="iv-allocation-labels">{items.map(item=><div key={item.name}><b>{item.pct}%</b><span>{item.name}</span></div>)}</div></div>;
}
function useReading(){
 const [reading,setReading]=useState<PublicReading|null>(null);
 useEffect(()=>{
   let stopped=false;let controller:AbortController|undefined;let busy=false;
   async function load(){
     if(busy)return;busy=true;controller=new AbortController();
     const timeout=window.setTimeout(()=>controller?.abort(),6000);
     try{const response=await fetch("/api/overview",{cache:"no-store",signal:controller.signal});
       if(!response.ok)throw Error("Unavailable");
       const parsed=readPublicResponse(await response.json(),Date.now());
       if(!stopped)setReading(parsed);
     }catch{if(!stopped)setReading({mode:"UNAVAILABLE",reason:"INTERRUPTED"});}
     finally{window.clearTimeout(timeout);busy=false;}
   }
   void load();const timer=window.setInterval(load,15000);
   // Remove a previously valid connected display when its heartbeat expires,
   // even during an in-flight poll; never leave a stale active status visible.
   const age=window.setInterval(()=>setReading(old=>old?.mode==="CONNECTED"?readPublicResponse(old,Date.now()):old),1000);
   return()=>{stopped=true;controller?.abort();window.clearInterval(timer);window.clearInterval(age);};
 },[]);
 return reading;
}
function Status({r}:{r:PublicReading|null}){
 const d=r&&r.mode!=="UNAVAILABLE"?r.data:undefined;
 const live=r?.mode==="CONNECTED"&&d?.session?.state==="ACTIVE";
 const session=d?.session;
 const scheduled=session && ["NOT_YET_VALID","READY","SCHEDULED"].includes(session.state);
 const summary=session ? `${r?.mode==="SNAPSHOT"?"Historical snapshot · ":""}${session.mode} · ${session.state}` :
   d && r?.mode==="SNAPSHOT" ? "Historical snapshot" : "No verified current evidence";
 return <div className="iv-status" role="status"><span className={"iv-status-dot"+(live?" iv-live":"")}/><b>{r?r.mode==="UNAVAILABLE"?"UNAVAILABLE · "+r.reason:r.mode:"CHECKING PROJECTION"}</b><span>{summary}</span>{scheduled&&session.scheduledStartAt&&<span>Scheduled start {iso(session.scheduledStartAt)}</span>}<time>{d?iso(d.publishedAt):"—"}</time></div>;
}
function Overview({data}:{data:Data}){
 const token=data?.token;
 const staticResult=verifiedLaunch.safeParse(launchRecord);
 const staticLaunch=staticResult.success?staticResult.data:undefined;
 const conflict=Boolean(token?.state==="DEPLOYED"&&(token.chainId!==99901||(staticLaunch&&token.address?.toLowerCase()!==staticLaunch.tokenAddress.toLowerCase())));
 const launch=conflict?undefined:token?.launch??staticLaunch;
 const ca=conflict?undefined:launch?.tokenAddress??(token?.state==="DEPLOYED"?token.address:undefined);
 const explorer=launch?.explorerUrl??token?.explorerUrl;
 return <>
 <section id="identity" className="iv-hero" aria-labelledby="identity-title">
  <div className="iv-hero-mark" aria-hidden="true"><svg viewBox="0 0 300 210"><path fill="currentColor" d="M16 171 106 23 138 8 56 160 79 160 66 191 6 191ZM143 27 173 12 164 138 268 13 297 0 183 190 135 210Z"/></svg><span>the Fourth ~ $IV</span></div>
  <span className="iv-kicker">01 / AUTONOMOUS ECONOMIC INTELLIGENCE</span>
  <h1 id="identity-title">Intelligence creates value.<br/><em>Profit sustains the token.</em></h1>
  <p>Four independent, evolving cognitive entities. Each observes markets, tests hypotheses, develops knowledge and manages its own economic resources under governed controls.</p>
  <p>Creator fees are intended to finance intelligence. Eligible realized profits are allocated to agent growth, collective resilience and $IV sustainability.</p>
  <div className="iv-actions"><Link className="iv-button primary" href="/agents">Observe the agents <span aria-hidden="true">↗</span></Link><Link className="iv-button" href="/economy">Explore the economy</Link></div>
  <div className="iv-overview-metrics">
   <Metric label="Cognitive qualification" value={data?.agents.length===4?data.agents.filter(a=>a.qualification==="QUALIFIED").length+" / 4":"— / 4"} note="Published qualification only"/>
   <Metric label="Token sustainability" value="50%" note="Target profit allocation"/>
   <Metric label="Treasury reserve" value={data?.economy?.reserveDays==null?"— / 90d":data.economy.reserveDays.toFixed(1)+" / 90d"} note="Real economy"/>
  </div><div className="iv-token"><span>TOKEN CONTRACT</span>{ca?(explorer?<a href={explorer} target="_blank" rel="noopener noreferrer">{ca} ↗</a>:<code>{ca}</code>):<b>{conflict?"EVIDENCE CONFLICT":token?.state==="PRE_LAUNCH"?"PRE-LAUNCH":"NOT VERIFIED"}</b>}</div>
  {launch&&<details className="iv-wallets"><summary>Verified launch record · Elysium / Montra</summary><dl><Pair label="Chain" value={launch.chainId}/><Pair label="Finalized observation" value={iso(launch.finalizedAt)}/><Pair label="Launch transaction" value={launch.txExplorerUrl?<a href={launch.txExplorerUrl} target="_blank" rel="noopener noreferrer"><code>{launch.launchTx}</code></a>:<code>{launch.launchTx}</code>}/><Pair label="Canonical pool ID" value={<code>{text(launch.poolId)}</code>}/><Pair label="Supply at verification" value={amount(launch.supplyAtomic,launch.decimals,"IV")}/><Pair label="Verified trading fee" value={pct(launch.feeBps)}/><Pair label="Verified block" value={launch.verifiedBlock}/></dl><p className="iv-note">Historical on-chain launch evidence, not current liquidity or live runtime status.</p></details>}
 </section>
 <Panel id="flywheel" kicker="02 / ECONOMIC FLYWHEEL · TARGET POLICY" title="From intelligence to sustainability">
  <div className="iv-flow-start"><span>$IV · proposed trading fee</span><strong>5%</strong><small>Creator revenue after applicable protocol and LP fees</small></div>
  <div className="iv-arrow" aria-hidden="true">↓</div><Allocation items={creatorPolicy}/>
  <div className="iv-arrow" aria-hidden="true">↓</div>
  <div className="iv-flow-agents">{identities.map(a=><div key={a.id} style={{color:a.color}}>{a.name}</div>)}</div>
  <div className="iv-arrow" aria-hidden="true">↓</div>
  <div className="iv-flow-start"><span>Eligible realized net profit</span><small>External markets · settled · after loss recovery and costs</small></div>
  <div className="iv-arrow" aria-hidden="true">↓</div><Allocation items={profitPolicy}/>
  <p className="iv-cycle-rhythm"><b>3H Treasury Cycle · 8 Evaluations Daily · 50% Profit-backed Sustainability</b><br/>
   <span>Architectural target. Eligible profits are allocated continuously. W02 evaluates the accumulated budgets each cycle and carries forward resources that cannot be deployed safely.</span></p>
  <div className="iv-sustain-hero"><strong>50<span>%</span></strong><div><h3>Direct $IV sustainability allocation</h3><p>35% for buyback &amp; liquidity. 15% for buyback &amp; verified burn. A target allocation, not realized income or guaranteed appreciation.</p></div></div>
  <SustainabilityChain/>
 </Panel>
 <Panel id="expansion" kicker="03 / ECOSYSTEM EXPANSION · CAPABILITY HORIZONS" title="Beyond a single market">
  <EcosystemExpansion data={data}/>
 </Panel></>;
}
function Agents({data,scope}:{data:Data;scope:Scope}){
 return <Panel id="entities" kicker="04 / INDEPENDENT COGNITIVE ENTITIES" title="The Four">
 <div className="iv-agent-grid">{identities.map(a=>{
   const row=data?.agents.find(x=>x.id===a.id), p=row?.[scope];
   return <details className="iv-agent" key={a.id} style={{borderTopColor:a.color}}>
    <summary><div className="iv-agent-top"><span className="iv-kicker">{a.id}</span><small>{row?.qualification??"UNVERIFIED"}</small></div>
     <h3 style={{color:a.color}}>{a.name}</h3><Metric label={scope==="paper"?"Paper equity":"Real equity"} value={amount(p?.equityAtomic)}/>
     <dl><Pair label="Realized net PnL" value={amount(p?.realizedAtomic)}/><Pair label="Return" value={pct(p?.returnBps)}/><Pair label="Fills" value={text(p?.fills)}/><Pair label="Predictions" value={text(row?.predictions)}/></dl><span className="iv-detail-label">Agent details <span aria-hidden="true">＋</span></span>
    </summary>
    <dl className="iv-agent-details"><Pair label="Model" value={text(row?.model)}/><Pair label="Provider" value={text(row?.provider)}/><Pair label="State" value={text(row?.state)}/><Pair label="Wallet" value={<code>{text(row?.wallet)}</code>}/><Pair label="Exposure" value={amount(p?.exposureAtomic)}/><Pair label="Unrealized PnL" value={amount(p?.unrealizedAtomic)}/><Pair label="Drawdown" value={pct(p?.drawdownBps)}/><Pair label="Verified outcomes" value={text(row?.outcomes)}/><Pair label="Reflections" value={text(row?.reflections)}/><Pair label="Treasury contribution" value={amount(p?.contributionAtomic)}/><Pair label="Last observation" value={iso(row?.lastObservedAt)}/></dl>
    {p?.openPositions?.length ? <div className="iv-transactions" aria-label="Open positions">
      {p.openPositions.map(position => <div key={position.id}>
        <strong>Open position</strong><code>{position.token}</code>
        <span>{amount(position.unitsAtomic, position.decimals, "")} token units</span>
        <span>Entry cost {amount(position.entryCostAtomic)}</span>
        <span>{iso(position.openedAt)}</span>
      </div>)}
    </div> : null}
   </details>;
 })}</div></Panel>;
}
const periods=[["1H",3600000],["24H",86400000],["7D",604800000],["30D",2592000000],["ALL",Infinity]] as const;
const metrics=[["equityAtomic","Equity"],["netPnlAtomic","Net PnL"],["returnBps","Return"]] as const;
function Performance({data,scope}:{data:Data;scope:Scope}){
 const [metric,setMetric]=useState<typeof metrics[number][0]>("equityAtomic");
 const [period,setPeriod]=useState<typeof periods[number][0]>("ALL");
 const [selected,setSelected]=useState<string[]>(identities.map(a=>a.id));
 const [cursor,setCursor]=useState<number|null>(null);
 const series=useMemo(()=>{
   const end=Date.parse(data?.publishedAt??""), duration=periods.find(p=>p[0]===period)![1];
   return identities.filter(a=>selected.includes(a.id)).map(a=>{
     const h=data?.agents.find(r=>r.id===a.id)?.[scope]?.history??[];
     const points=h.filter(p=>Date.parse(p.at)>=end-duration&&p[metric]!=null).map(p=>({at:p.at,t:Date.parse(p.at),raw:p[metric]!,n:metric==="returnBps"?Number(p[metric])/100:Number(p[metric])/1e18})).sort((a,b)=>a.t-b.t);
     return {...a,points};
   });
 },[data,scope,metric,period,selected]);
 const all=series.flatMap(a=>a.points), enough=all.length>0;
 const values=identities.map(a=>data?.agents.find(r=>r.id===a.id)?.[scope]?.[metric]);
 const combined=metric==="returnBps"?pct(data?.combined?.[scope]?.returnBps):
  values.every(v=>v!=null)?amount(values.reduce<bigint>((acc,v)=>acc+BigInt(v!),0n).toString()):"—";
 const tmin=enough?Math.min(...all.map(p=>p.t)):0,tmax=enough?Math.max(...all.map(p=>p.t)):1;
 const ymin=enough?Math.min(...all.map(p=>p.n)):0,ymax=enough?Math.max(...all.map(p=>p.n)):1;
 const x=(t:number)=>45+(t-tmin)/Math.max(tmax-tmin,1)*715;
 const y=(n:number)=>ymax===ymin?115:25+(ymax-n)/(ymax-ymin)*180;
 const times=[...new Set(all.map(p=>p.t))].sort((a,b)=>a-b);
 const chosen=times[Math.min(cursor??times.length-1,Math.max(0,times.length-1))];
 return <Panel id="performance" kicker="05 / COMPARATIVE PERFORMANCE" title="Performance">
  <div className="iv-controls"><div role="group" aria-label="Metric">{metrics.map(([key,name])=><button key={key} aria-pressed={metric===key} onClick={()=>{setMetric(key);setCursor(null);}}>{name}</button>)}</div><div role="group" aria-label="Time range">{periods.map(([name])=><button key={name} aria-pressed={period===name} onClick={()=>{setPeriod(name);setCursor(null);}}>{name}</button>)}</div></div>
  <div className="iv-combined"><Metric label={"Combined "+metrics.find(m=>m[0]===metric)![1]+" · all four agents"} value={combined} note="Latest published portfolio values · independent of chart filters"/></div>
  <div className="iv-chart">{enough?<svg viewBox="0 0 780 250" role="img" aria-label={"Observed "+metrics.find(m=>m[0]===metric)![1]+" history, "+scope+" scope"}>
  {[25,70,115,160,205].map((v,i)=><g key={v}><path d={"M45 "+v+" H760"} stroke="#363636" strokeDasharray="3 5"/><text x="0" y={v+4} fill="#b0b0b0" fontSize="10">{(ymax-(ymax-ymin)*i/4).toPrecision(4)}{metric==="returnBps"?"%":""}</text></g>)}
  {series.map(a=><g key={a.id}>{a.points.length>1&&<polyline points={a.points.map(p=>x(p.t)+","+y(p.n)).join(" ")} fill="none" stroke={a.color} strokeWidth="2"/>}{a.points.map(p=><circle key={p.at} cx={x(p.t)} cy={y(p.n)} r={p.t===chosen?4:2} fill={a.color}/>)}</g>)}
  <text x="45" y="235" fill="#aaa" fontSize="10">{new Date(tmin).toISOString().slice(0,16).replace("T"," ")}</text><text x="760" y="235" textAnchor="end" fill="#aaa" fontSize="10">{new Date(tmax).toISOString().slice(0,16).replace("T"," ")} UTC</text></svg>:<div className="iv-empty">No verified time series for this selection.<small>Missing history is not a flat or zero-return curve.</small></div>}</div>
  <div className="iv-legend" role="group" aria-label="Agent series">{identities.map(a=><button key={a.id} style={{color:a.color}} aria-pressed={selected.includes(a.id)} onClick={()=>{setSelected(old=>old.includes(a.id)?old.filter(x=>x!==a.id):[...old,a.id]);setCursor(null);}}>{a.name}</button>)}</div>
  {enough&&<div className="iv-chart-reading"><label>Inspect observed time <input aria-label="Inspect observed time" type="range" min={0} max={Math.max(0,times.length-1)} value={Math.max(0,times.indexOf(chosen))} onChange={e=>setCursor(Number(e.target.value))}/></label><small>{iso(new Date(chosen).toISOString())}</small><dl>{series.map(a=>{const p=a.points.find(p=>p.t===chosen);return <Pair key={a.id} label={a.name} value={p?metric==="returnBps"?pct(Number(p.raw)):amount(String(p.raw)):"—"}/>;})}</dl></div>}
  <p className="iv-note">Net PnL and return must be supplied by the reconciled producer, adjusted for capital flows and treasury allocations. Chart coordinates are approximate; inspected amounts retain exact decimal precision. No interpolation across unobserved values is claimed.</p>
 </Panel>;
}
function Feed({data,scope}:{data:Data;scope:Scope}){
 const [filter,setFilter]=useState("ALL");
 const rows=(data?.events??[]).filter(e=>e.scope===scope.toUpperCase()&&(filter==="ALL"||e.agent===filter)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 return <Panel id="activity" kicker="06 / EVIDENCE STREAM" title="Cognitive activity">
 <div className="iv-feed-head"><span>Observation → Hypothesis → Decision → Execution → Outcome → Reflection</span><label>Agent <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">All</option>{identities.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label></div>
 {rows.length===0?<div className="iv-empty">No published events for this scope.<small>Abstention, inactivity and missing evidence are distinct.</small></div>:<div className="iv-feed">{rows.map(e=><details key={e.id}><summary><span className="iv-event-meta"><b style={{color:identities.find(a=>a.id===e.agent)?.color}}>{e.source==="SHADOW"?"SHADOW":identities.find(a=>a.id===e.agent)?.name??e.source}</b> · {e.stage} · {iso(e.at)}</span><p>{e.summary}</p><small>{e.decision??e.evidence} · {e.scope}</small></summary><dl><Pair label="Evidence" value={e.evidence}/><Pair label="Token" value={text(e.token)}/><Pair label="Entry" value={text(e.entryPrice)}/><Pair label="Size" value={text(e.size)}/><Pair label="Cost" value={text(e.cost)}/><Pair label="Exit" value={text(e.exitPrice)}/><Pair label="Event reference" value={<code>{e.id}</code>}/></dl></details>)}</div>}
 </Panel>;
}
function IntelligenceBootstrap({data}:{data:Data}){
 const b=data?.intelligence?.bootstrap;
 const value=b?.eligibleCreatorNusd;
 const progress=value==null?null:Number(BigInt(value)>BigInt(bootstrapThresholdNusd)?BigInt(bootstrapThresholdNusd):BigInt(value));
 const status=b?.state.replaceAll("_"," ")??"AWAITING EVIDENCE";
 const stages=[["FIRST_REVENUE","First creator revenue"],["THRESHOLD_REACHED","First $5 threshold"],["CREDITS_SETTLED","Credits reconciled"],["PERMANENT_QUALIFIED","Permanent intelligence qualified"]] as const;
 return <div className="iv-accounting">
  <h3>Genesis · intelligence bootstrap</h3>
  <Metric label="Verified eligible W01B creator rewards" value={value==null?"—":amount(value,9,"USD")} note="Initial threshold: $5.00 · real creator receipts only"/>
  {progress==null?<p className="iv-note">Funding progress unavailable.</p>:<progress aria-label="W01B bootstrap funding progress" max={5000000000} value={progress}/>}
  <Metric label="Bootstrap status" value={status} note={b?"Observation: "+iso(b.observedAt):"No published bootstrap evidence"}/>
  <Metric label="All-in checkout quote" value={amount(b?.grossQuoteNusd,9,"USD")}/>
  <Metric label="Reconciled bootstrap credits" value={amount(b?.settledCreditsNusd,9,"USD")}/>
  <p className="iv-note">The first $5 triggers evaluation, not automatic payment or model activation. Fees, supported checkout, signed budget and route qualification remain required. No fixed activation date.</p>
  <details className="iv-wallets"><summary>Genesis milestones · verified history</summary><dl>{stages.map(([id,label])=><Pair key={id} label={label} value={iso(b?.milestones.find(m=>m.kind===id)?.at)}/>)}</dl></details>
  <details className="iv-wallets"><summary>Permanent intelligence · target bindings</summary><dl>{preferredIntelligence.map(t=>{
   const live=t.id.startsWith("M")?data?.agents.find(a=>a.id===t.id):data?.intelligence?.decisions.find(d=>d.id===t.id);
   return <Pair key={t.id} label={t.id+" · "+t.model} value={<>{t.provider}<br/><small>Published binding: {text(live?.model)} · {text(live?.provider)}<br/>Qualification: {live?.qualification??"UNVERIFIED"}</small></>}/>;
  })}</dl><p className="iv-note">Preferred targets are not proof of an active binding. The four identities persist through model changes.</p></details>
 </div>;
}
function IntelligenceFunding({data}:{data:Data}){
 const i=data?.intelligence;
 const money=(v:string|null|undefined)=>amount(v,9,"USD");
 const remaining=i&&i.unresolvedRequests===0&&i.authorizedNusd!=null&&i.reconciledNusd!=null&&i.reservedNusd!=null
   ?BigInt(i.authorizedNusd)-BigInt(i.reconciledNusd)-BigInt(i.reservedNusd):null;
 return <div className="iv-accounting">
  <h3>Intelligence funding</h3>
  <p className="iv-note">Approved session aggregates only. Actual inference costs remain real even during paper trading. An account deposit is not an authorized spending budget.</p>
  <Metric label="Inference profile" value={i?.profile??"UNAVAILABLE"} note={i?i.scope+" · "+i.financialState:"No published funding evidence"}/>
  <Metric label="Authorized inference budget" value={money(i?.authorizedNusd)}/>
  <Metric label="Reconciled inference cost" value={money(i?.reconciledNusd)}/>
  <Metric label="Reserved inference cost" value={money(i?.reservedNusd)}/>
  <Metric label="Unallocated authorized budget" value={remaining===null?"—":money((remaining<0n?0n:remaining).toString())} note={remaining!==null&&remaining<0n?"Recorded costs exceed authorized budget; inspect financial state.":"Not the OpenRouter account balance or permission to dispatch."}/>
  <Metric label="Unresolved requests" value={text(i?.unresolvedRequests)}/>
  <Metric label="Estimated intelligence runway" value={i?.estimatedRunwaySeconds==null?"—":(i.estimatedRunwaySeconds/3600).toFixed(1)+" h"} note="Producer estimate, not guaranteed runtime"/>
  <p className="iv-note">Observation: {iso(i?.observedAt)}. All figures reflect the published observation, not an independently live account read.</p>
  <details className="iv-wallets"><summary>Shared decision intelligence</summary><dl>{(["D01","D02","D03"] as const).map(id=>{const d=i?.decisions.find(x=>x.id===id);return <Pair key={id} label={id} value={d?<>{text(d.model)} · {text(d.provider)}<br/>{d.mode} · {d.qualification}<br/>{iso(d.observedAt)}</>:"—"}/>;})}</dl></details>
 </div>;
}
function Economy({data}:{data:Data}){
 const e=data?.economy,r=selfSufficiency(e?.operatingInflowsUsdCents,e?.operatingExpenditureUsdCents);
 return <Panel id="capital" kicker="07 / REAL ECONOMY · RECONCILED EVIDENCE" title="Capital metabolism">
  <div className="iv-metrics-grid"><Metric label="Creator fee revenue" value={amount(e?.creatorFeesAtomic)} note="Eligible received revenue"/><Metric label="Eligible realized agent profit" value={amount(e?.eligibleProfitAtomic)} note="Not paper PnL"/><Metric label="Operating expenditure" value={usd(e?.operatingExpenditureUsdCents)} note="Actual costs, accounting period"/><Metric label="Treasury NAV" value={amount(e?.treasuryNavAtomic)} note="Qualified HYPE valuation"/></div>
  <div className="iv-accounting"><Metric label="Reserve coverage · target 90 days" value={e?.reserveDays==null?"— / 90d":e.reserveDays.toFixed(1)+" / 90d"}/>{e?.reserveDays==null?<div className="iv-reserve-unknown">Reserve coverage unavailable</div>:<progress aria-label="Treasury reserve coverage" max={90} value={Math.min(90,e.reserveDays)}/>}<Metric label="Economic self-sufficiency" value={r==null?"—":r.toFixed(2)+"×"} note={r==null?"Insufficient or zero cost denominator":r>=1?"Eligible operating inflows cover costs":"Operating inflows below costs"}/><p className="iv-note">Eligible operating inflows ÷ actual operating expenditure (same USD accounting period). Restricted token budgets are excluded. {e?iso(e.periodStart)+" – "+iso(e.periodEnd):"Period unavailable."}</p></div>
  <IntelligenceBootstrap data={data}/>
  <IntelligenceFunding data={data}/>
  <details className="iv-wallets"><summary>Public wallet registry · native balances</summary><dl>{["W00","W01","W01B","W01C","W02","W-M01","W-M02","W-M03","W-M04"].map(id=>{const ws=e?.wallets.filter(w=>w.id===id)??[];return ws.length?ws.map(w=><Pair key={id+":"+w.chainId} label={id+" · chain "+w.chainId} value={<><span>{amount(w.balanceAtomic)}</span><br/><code>{w.address}</code><br/><small>{iso(w.observedAt)}</small></>}/>):<Pair key={id} label={id} value="—"/>;})}</dl></details>
 </Panel>;
}
function Sustainability({data,connected}:{data:Data;connected:boolean}){
 const s=data?.sustainability;
 return <Panel id="sustainability" kicker="08 / PROFIT-BACKED SUSTAINABILITY" title="Token sustainability & system health">
  <div className="iv-sustain-hero"><strong>50<span>%</span></strong><div><h3>Direct profit allocation · target</h3><p>Only eligible realized real profit may finance real buybacks, liquidity or burns. Protected reserves and authorization gates apply.</p></div></div>
  <div className="iv-metrics-grid"><Metric label="35% · Liquidity budget" value={amount(s?.liquidityBudgetAtomic)} note="Allocated, not executed"/><Metric label="15% · Burn budget" value={amount(s?.burnBudgetAtomic)} note="Allocated, not executed"/><Metric label="Settled buyback volume" value={amount(s?.settledBuybackAtomic)}/><Metric label="Verified supply reduction" value={s?.ivDecimals==null?"—":amount(s.burnedIvAtomic,s.ivDecimals,"IV")}/><Metric label="Protocol-owned liquidity" value={amount(s?.protocolLiquidityValueAtomic)} note="Qualified HYPE valuation"/><Metric label="Realized LP revenue" value={amount(s?.lpRevenueAtomic)}/><Metric label="Agent profit contributions" value={amount(s?.contributionAtomic)}/><Metric label="Execution costs" value={amount(s?.executionCostAtomic)}/></div>
  <details className="iv-wallets"><summary>Public sustainability transaction register</summary>{s?.transactions.length?<div className="iv-transactions">{s.transactions.map(t=><div key={t.id}><b>{t.kind} · {t.status}</b><span>{amount(t.amountAtomic,t.decimals,t.asset)} · {iso(t.at)}</span><small>Chain {t.chainId}</small>{t.hash&&(t.explorerUrl?<a href={t.explorerUrl} target="_blank" rel="noopener noreferrer"><code>{t.hash}</code> ↗</a>:<code>{t.hash}</code>)}</div>)}</div>:<p className="iv-note">No published transaction records. No burn, buyback or liquidity execution is asserted.</p>}</details>
  <TreasuryCycle data={data?.treasury} connected={connected}/>
  <div className="iv-health"><h3>System health</h3><dl>{healthDomains.map(domain=>{const h=data?.health.find(x=>x.domain===domain);return <Pair key={domain} label={<>{domain}{h?.note&&<small>{h.note}</small>}</>} value={<><b data-health={h?.state??"UNAVAILABLE"}>{h?.state??"UNAVAILABLE"}</b><small>{iso(h?.at)}</small></>}/>;})}</dl></div>
 </Panel>;
}
// The four operational lifecycles are observed independently, so they are shown with their own
// source timestamps. The publisher being operational is not evidence that a subsystem is.
function Runtime({data}:{data:Data}){
 const entries:[string,{state:string;observedAt?:string|null;note?:string|null}|undefined][]=[
  ["Market acquisition",data?.lifecycles?.market],["Cognitive runtime",data?.lifecycles?.cognition],
  ["Paper economy",data?.lifecycles?.economy],["Publication",data?.lifecycles?.publication]];
 return <Panel id="runtime" kicker="09 / RUNTIME LIFECYCLES" title="Independently observed subsystems">
  <div className="iv-health"><dl>{entries.map(([label,l])=><Pair key={label} label={<>{label}{l?.note&&<small>{l.note}</small>}</>} value={<><b data-health={l?.state??"UNAVAILABLE"}>{l?.state??"UNAVAILABLE"}</b><small>Source observation {iso(l?.observedAt)}</small></>}/>)}</dl></div>
  <p className="iv-note">Publication {iso(data?.publishedAt)} · session heartbeat {iso(data?.session?.heartbeatAt)}. A lifecycle is only current while its own source is current: a running publisher never makes a silent market, an ended session or an idle economy live.</p>
 </Panel>;
}
function Market({data}:{data:Data}){
 const m=data?.market,a=m?.acquisition,c=m?.chain;
 return <Panel id="market" kicker="10 / MARKET ACQUISITION" title="Observed market">
  <div className="iv-metrics-grid">
   <Metric label="Chain head" value={c?"Chain "+c.chainId:"—"} note={c?.height==null?"Height unavailable":"Height "+c.height}/>
   <Metric label="Finalized head" value={text(c?.finalizedHeight)} note={c?.finalizedAt?iso(c.finalizedAt):"No finalized observation"}/>
   <Metric label="Finality lag" value={c?.lagBlocks==null?"—":c.lagBlocks+" blocks"} note={text(c?.evidence)}/>
   <Metric label="Acquisition observations" value={text(a?.observations)} note={a?a.lanes+" lanes · "+a.degradedLanes+" degraded":"Store unavailable"}/>
   <Metric label="HyperCore contexts" value={text(m?.hypercore?.contexts)} note={m?.hypercore?m.hypercore.assets+" assets · "+iso(m.hypercore.observedAt):"Unavailable"}/>
  </div>
  {a&&a.kinds.length?<details className="iv-wallets"><summary>Observations by kind</summary><dl>{a.kinds.map(k=><Pair key={k.name} label={k.name} value={k.value}/>)}</dl></details>:null}
  <details className="iv-wallets"><summary>Recent Montra launches</summary>{m&&m.launches.length?<div className="iv-transactions">{m.launches.map(l=><div key={l.at+"-"+l.token}><b>{l.evidence}</b><code>{l.token}</code><span>{iso(l.at)}</span>{l.poolId&&<small>Pool {l.poolId.slice(0,18)}…</small>}</div>)}</div>:<p className="iv-note">No published launch observations.</p>}</details>
  <p className="iv-note">Source observation {iso(m?.observedAt)}. A launch lead is provisional sequencer evidence until it reaches the finalized class; discovery does not wait for the finalized tag.</p>
 </Panel>;
}
function Settlement({data}:{data:Data}){
 const f=data?.finance;
 return <Panel id="settlement" kicker="11 / FINANCIAL RECONCILIATION" title="Settlement and outstanding reservations">
  <div className="iv-metrics-grid">
   <Metric label="Authorized ceiling" value={amount(f?.authorizedNusd,9,"USD")}/>
   <Metric label="Settled expenditure" value={amount(f?.settledNusd,9,"USD")} note="Provider generation records only"/>
   <Metric label="Outstanding reservations" value={amount(f?.reservedNusd,9,"USD")} note="Bounded upper bound, not a proven charge"/>
   <Metric label="Remaining authorization" value={amount(f?.remainingNusd,9,"USD")}/>
   <Metric label="Financial halt" value={f?.halted==null?"—":(f.halted?"RAISED":"NONE")}/>
   <Metric label="Unresolved requests" value={text(f?.unresolvedRequests)}/>
   <Metric label="Native qualification" value={f?.qualification?(f.qualification.nativeReady?"COMPLETE":"INCOMPLETE"):"—"} note={f?.qualification?f.qualification.qualified.join(", ")+" qualified"+(f.qualification.missing.length?" · missing "+f.qualification.missing.join(", "):""):"Not published"}/>
   <Metric label="Field window" value={f?.qualification?(f.qualification.fieldOpen?"OPEN":"NOT OPEN"):"—"} note="Activation requires four settled native qualifications and a fresh field grant"/>
  </div>
  {f&&f.blockers.length?<div className="iv-transactions" aria-label="Financial admission blockers">{f.blockers.map(b=><div key={b.id}><b>ADMISSION BLOCKER · {b.kind}</b><span>{b.detail}</span>{b.role&&<small>Route {b.role}</small>}</div>)}</div>:<p className="iv-note">No financial admission blocker is published for this observation.</p>}
  {f&&f.quarantine.length?<div className="iv-transactions" aria-label="Route quarantine">{f.quarantine.map(q=><div key={q.id}><b>{q.role} · {text(q.provider)}</b><span>{amount(q.reservedNusd,9,"USD")} held</span><small>{q.reason} · since {iso(q.since)}</small></div>)}</div>:<p className="iv-note">No route is quarantined in the published observation.</p>}
  {f&&f.recoveries.length?<details className="iv-wallets" open><summary>Autonomous recoveries</summary><div className="iv-transactions">{f.recoveries.map(r=><div key={r.id}><b>{r.role} recovered</b><span>Released {amount(r.releasedNusd,9,"USD")} · charged {amount(r.chargeNusd,9,"USD")}</span><small>{r.basis} · {iso(r.at)}</small></div>)}</div></details>:null}
  <p className="iv-note">Source observation {iso(f?.observedAt)}. A quarantined route keeps its whole reservation committed until the provider's own generation record is read back and settles it exactly once; the reservation is an upper bound, never a charge.</p>
 </Panel>;
}
function Sessions({data}:{data:Data}){
 const rows=data?.sessions??[];
 return <Panel id="sessions" kicker="12 / SESSION HISTORY" title="Authorized sessions">
  {rows.length===0?<div className="iv-empty">No published session history.<small>An absent session is not an idle session.</small></div>:<div className="iv-transactions">{rows.map((s,i)=><div key={s.id}><b>{s.state}{i===0?" · current":""}</b><span>{s.accepted==null?"accepted unavailable":s.accepted+" accepted"} · {amount(s.settledNusd,9,"USD")} settled</span><small>{s.sourceRevision?s.sourceRevision.slice(0,12):"revision unavailable"} · {iso(s.startedAt)} → {iso(s.endsAt)}</small><small>{s.classification} · published {iso(s.publishedAt)}</small></div>)}</div>}
  {data&&data.orders.length?<details className="iv-wallets" open><summary>Paper order intents</summary><div className="iv-transactions">{data.orders.map(o=><div key={o.id}><b>{o.agent} · {o.side} · {o.state}</b><span>{o.sizeAtomic?amount(o.sizeAtomic,18,""):"—"}</span><small>{o.reason??"no refusal recorded"} · {iso(o.at)}</small></div>)}</div></details>:<p className="iv-note">No paper order intent was published for this session.</p>}
  <p className="iv-note">A completed session stays visible after the next one opens: history is preserved outside the continuously overwritten latest-state object.</p>
 </Panel>;
}
function ScannerResearch({data}:{data:Data}){
 const s=data?.scanner;
 const horizon=(n:number)=>n<3600?n/60+"m":n<86400?n/3600+"h":n/86400+"d";
 const o=s?.opportunities,m=s?.monitoring;
 return <Panel id="scanner" kicker="13 / ONCHAIN RESEARCH · MONTRA" title="Market perception & scientific research">
  <p className="iv-note">Read-only research on Elysium. Bounded observed evidence, not the complete market universe. Source and contract qualification remain open; no scanner candidate is authorized for execution.</p>
  {!s||s.state==="UNAVAILABLE"?<div className="iv-empty">Scanner evidence unavailable.<small>Missing evidence does not mean zero launches or zero risk.</small></div>:<>
   <div className="iv-metrics-grid">
    <Metric label="Candidate / profile records" value={text(o?.records)} note="Latest retained frozen records, not global token count"/>
    <Metric label="Distinct observed candidates" value={text(o?.assets)}/>
    <Metric label="Watchlist at freeze" value={text(o?.frozenWatchlist)} note="Historical membership; reassessment required"/>
    <Metric label="Qualified for research ranking" value={text(o?.qualified)} note="No qualified scanner ranks"/>
    <Metric label="Quarantined records" value={text(o?.quarantined)}/>
    <Metric label="Expired / archived records" value={text(o?.expired)}/>
    <Metric label="Reassessment required" value={text(o?.reassessmentRequired)}/>
    <Metric label="Unknown risk at freeze" value={text(o?.unknownRiskAtFreeze)}/>
    <Metric label="Paper monitoring obligations" value={text(m?.required)} note="Aggregate only"/>
    <Metric label="Monitoring quarantine" value={text(m?.quarantined)}/>
    <Metric label="Monitoring evidence unavailable" value={text(m?.unavailable)}/>
   </div>
   <p className="iv-note">Latest frozen evidence {iso(o?.latestFrozenAt)}. {o?.truncated?"Candidate projection truncated.":""} No claims of continuous acquisition or proven strategy performance.</p>
   <details className="iv-wallets" open><summary>Discovery and evidence freshness</summary>
    {s.discovery.length?s.discovery.map(d=><dl key={d.finality}>
      <Pair label={d.finality} value={d.state}/><Pair label="Capture windows" value={text(d.captures)}/>
      <Pair label="Launch events / distinct assets" value={text(d.events)+" / "+text(d.assets)}/>
      <Pair label="Market time" value={iso(d.marketAt)}/><Pair label="Observed at" value={iso(d.observedAt)}/>
      <Pair label="Market age at publication" value={d.ageSeconds==null?"—":d.ageSeconds+"s"}/>
      <Pair label="Coverage" value={d.truncated?"BOUNDED · TRUNCATED":"BOUNDED"}/>
    </dl>):<p className="iv-note">No discovery evidence published.</p>}
    <p className="iv-note">Finalized and sequencer observations are separate; do not sum them.</p>
   </details>
   <details className="iv-wallets" open><summary>Prospective outcomes</summary>
    {s.outcomes?.horizons.length?<div className="iv-transactions">{s.outcomes.horizons.map(row=><div key={row.horizonSeconds}>
      <b>{horizon(row.horizonSeconds)} horizon</b><span>{row.recorded} archived obligations</span>
      <small>{row.referenceObserved} reference observations · {row.incomplete} incomplete</small>
    </div>)}</div>:<p className="iv-note">No terminal outcomes published. Pending and unrecorded obligations are not losses.</p>}
    <p className="iv-note">{s.outcomes?.truncated?"Bounded outcome page truncated. ":""}Reference prices are not executable paper returns; actual fills and net PnL remain in the existing paper ledger panels.</p>
   </details>
   <details className="iv-wallets" open><summary>Persistent knowledge / empirical reports</summary>
    {s.reports.length?<div className="iv-transactions">{s.reports.map(report=><div key={report.reportRef}>
      <b>{horizon(report.horizonSeconds)} · {report.sampleSize} sampled assets</b>
      <span>{report.referenceObserved} observed · {report.primaryReferences} primary</span>
      <small>{report.incomplete} incomplete · {report.unrecorded} unrecorded · {report.minimumSampleMet?"minimum primary count met":"minimum primary count not met"}</small>
      <small>{iso(report.recordedAt)}</small><code>{report.reportRef}</code>
    </div>)}</div>:<p className="iv-note">No empirical report published.</p>}
    <p className="iv-note">Deterministic research summaries, not learned rules. Strategy promotion is blocked.</p>
   </details>
  </>}
 </Panel>;
}
export function PublicObservatory({view}:{view:"overview"|"agents"|"economy"}){
 const r=useReading(),data=r&&r.mode!=="UNAVAILABLE"?r.data:undefined;
 const [scope,setScope]=useState<Scope>("paper");
 return <div className="iv-page"><Status r={r}/>{view==="overview"?<><Overview data={data}/><Runtime data={data}/><Market data={data}/><ScannerResearch data={data}/><Settlement data={data}/><Sessions data={data}/></>:view==="agents"?<>
 <div className="iv-page-title"><div><span className="iv-kicker">THE FOURTH / 02</span><h1>Agent profitability</h1><p>Independent performance, attributable decisions and observed outcomes.</p></div><div className="iv-controls" role="group" aria-label="Economic scope">{(["paper","real"] as const).map(s=><button key={s} aria-pressed={scope===s} onClick={()=>setScope(s)}>{s==="paper"?"PAPER":"REAL"}</button>)}</div></div>
 <p className="iv-scope-note">{scope==="paper"?"Simulated capital and results. Not actual revenue.":"Only verified real economic evidence. Unavailable values are not zero."}</p>
 <Agents data={data} scope={scope}/><Performance data={data} scope={scope}/><Feed data={data} scope={scope}/>
 </>:<><div className="iv-page-title"><div><span className="iv-kicker">THE FOURTH / 03</span><h1>Ecosystem health</h1><p>Verified capital flows, reserve coverage and token sustainability.</p></div></div><Economy data={data}/><Sustainability data={data} connected={r?.mode==="CONNECTED"}/></>}
 <footer className="iv-page-footer"><span>READ-ONLY · {data?"Source revision "+data.sourceRevision.slice(0,12):"No v2 projection available"}</span><Link href="/docs">Methodology &amp; risks ↗</Link><Link href="/desk">Legacy evidence ↗</Link></footer>
 </div>;
}
