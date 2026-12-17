"use client";
import { IdentityArt } from "@/components/brand/identity-art";
import { identityRegistry } from "@/lib/identity-registry";
import { IdentityReference, identityInk } from "./identity-topology";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {TreasuryCycle} from "./treasury-cycle";
import {EcosystemExpansion} from "./ecosystem";
import {usePublicData} from "./public-data";
import {projectionLabel,projectionReason} from "./landing-presentation";
import { amount, identities, sessionDisplay, lifecycleDisplay, marketIsCurrent, freshAt, selfSufficiency, bootstrapThresholdNusd, preferredIntelligence, verifiedLaunch, type PublicReading, type PublicProjectionV2 } from "@/lib/public-v2";
import {combinedNetPnl, formatRecordedObservations, formatStatusTime, statusHeadline, statusDetail} from "@/lib/observatory-summary";
import launchRecord from "@/lib/launch-record.json";

type Data=PublicProjectionV2|undefined;
type Scope="paper"|"real";
const MODULES=[["system-overview","01 Overview"],["entities","02 The Four"],["market","03 Markets"],["activity","04 Decisions"],["knowledge","05 Knowledge"],["capital","06 Economy"],["runtime","07 Health"]] as const;
const iso=(s:string|undefined|null)=>s?new Date(s).toISOString().replace("T"," ").replace(/\.\d{3}Z$/," UTC"):"Time unavailable";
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
function Status({r,now}:{r:PublicReading|null;now:number}){
 const d=r&&r.mode!=="UNAVAILABLE"?r.data:undefined;
 const mode=r?(r.mode==="UNAVAILABLE"?"UNAVAILABLE · "+r.reason:projectionLabel(r)):projectionLabel(null);
 const headline=statusHeadline(r?.mode==="CONNECTED"?"CONNECTED":r?.mode==="SNAPSHOT"?"SNAPSHOT":"NONE",d?.publishedAt);
 const detail=r?statusDetail(sessionDisplay(r,now),marketIsCurrent(r,now)):"Session unverified · Market freshness unverified";
 return <div className="iv-status" role="status"><span className="iv-status-dot"/><b>{mode}</b>{headline&&<span className="iv-status-headline">{headline}</span>}{!r&&<span>{projectionReason(null)}</span>}<span>{detail}</span><time>{formatStatusTime(d?.publishedAt)??"Time unavailable"}</time></div>;
}
function SystemOverview({data,r,now,scope}:{data:Data;r:PublicReading|null;now:number;scope:Scope}){
 const token=data?.token,record=verifiedLaunch.safeParse(launchRecord);
 const original=record.success?record.data:undefined;
 const conflict=Boolean(token?.state==="DEPLOYED"&&(token.chainId!==99901||(original&&token.address?.toLowerCase()!==original.tokenAddress.toLowerCase())));
 const launch=conflict?undefined:token?.launch??original;
 const books=identities.map(a=>data?.agents.find(x=>x.id===a.id)?.[scope]?.netPnlAtomic);
 const summary=combinedNetPnl(books);
 const pnlLabel=scope==="paper"?"Combined paper net PnL":"Combined real net PnL";
 const pnlValue=summary.state==="sum"?amount(summary.total):scope==="real"?"Real net P&L unavailable":"—";
 const pnlNote=scope==="real"
  ?summary.state==="sum"?"Verified real books, all four agents; not a paper figure":"Only verified real results count; unavailable values are not zero."
  :"All four agent books required; not real revenue";
 const pending=identities.filter(a=>data?.agents.find(x=>x.id===a.id)?.qualification!=="QUALIFIED").map(a=>a.name);
 const qualNote=data?.agents.length===4&&pending.length>0?pending.join(" and ")+" "+(pending.length===1?"is":"are")+" pending.":undefined;
 const m=data?.market,acq=m?.acquisition,cont=acq?.continuity;
 const marketNote=(formatStatusTime(m?.observedAt)?"Last observation "+formatStatusTime(m?.observedAt):"Last observation time unavailable")
  +(marketIsCurrent(r,now)?" · current":" · freshness unverified")
  +(cont?.oldestObservationAt&&cont?.newestObservationAt?" · "+formatStatusTime(cont.oldestObservationAt)+" – "+formatStatusTime(cont.newestObservationAt):"");
 return <Panel id="system-overview" kicker="01 / OVERVIEW" title="At a glance">
  <div className="iv-metrics-grid"><Metric label="Cognitive qualification" value={data?.agents.length===4?data.agents.filter(a=>a.qualification==="QUALIFIED").length+" / 4":"— / 4"} note={qualNote}/><Metric label="Market observations" value={formatRecordedObservations(acq?.observations)} note={marketNote}/><Metric label={pnlLabel} value={pnlValue} note={pnlNote}/><Metric label="Session" value={sessionDisplay(r,now)}/></div>
  <div className="iv-token"><span>TOKEN CONTRACT</span><b>{conflict?"EVIDENCE CONFLICT":launch?"VERIFIED LAUNCH RECORD":token?.state==="PRE_LAUNCH"?"PRE-LAUNCH":"NOT VERIFIED"}</b>{launch&&<code>{launch.tokenAddress}</code>}</div>
  {launch&&<details className="iv-wallets"><summary>Verified historical launch record</summary><dl><Pair label="Chain" value={launch.chainId}/><Pair label="Finalized observation" value={iso(launch.finalizedAt)}/><Pair label="Launch transaction" value={<code>{launch.launchTx}</code>}/><Pair label="Pool" value={<code>{launch.poolId}</code>}/><Pair label="Supply at verification" value={amount(launch.supplyAtomic,launch.decimals,"IV")}/><Pair label="Fee at verification" value={pct(launch.feeBps)}/></dl></details>}
 </Panel>;
}
function Knowledge({data}:{data:Data}){
 const sum=(field:"predictions"|"outcomes"|"reflections")=>{const values=identities.map(a=>data?.agents.find(x=>x.id===a.id)?.[field]);return values.every(v=>v!=null)?values.reduce<number>((n,v)=>n+v!,0):"—";};
 const rows=data?.events.filter(e=>e.stage==="REFLECTION"||e.scope==="RESEARCH")??[];
 return <Panel id="knowledge" kicker="05 / KNOWLEDGE" title="Knowledge evolution">
 <p className="iv-note">Published reflection counts and research events are not evidence of validated knowledge, strategy promotion or model training.</p>
 <div className="iv-metrics-grid"><Metric label="Predictions" value={sum("predictions")}/><Metric label="Recorded outcomes" value={sum("outcomes")}/><Metric label="Reflections" value={sum("reflections")}/><Metric label="Validated knowledge revisions" value="—" note="Dedicated producer evidence not yet exposed"/></div>
 {rows.length?<div className="iv-feed">{rows.map(e=><details key={e.id}><summary><span className="iv-event-meta">{e.agent??e.source} · {e.stage} · {iso(e.at)}</span><p>{e.summary}</p></summary><dl><Pair label="Evidence" value={e.evidence}/><Pair label="Scope" value={e.scope}/><Pair label="Record" value={<code>{e.id}</code>}/></dl></details>)}</div>:<div className="iv-empty">No published research or reflection events.</div>}
 <IdentityReference identity="D03">The scientific layer challenges hypotheses and evaluates outcomes independently.</IdentityReference>
 <Link href="/docs#research">Research methodology ↗</Link>
 </Panel>;
}
function Agents({data,scope,active=false,now=0}:{data:Data;scope:Scope;active?:boolean;now?:number}){
 const empty=identities.every(a=>{const row=data?.agents.find(x=>x.id===a.id);return !row?.paper&&!row?.real&&row?.predictions==null&&row?.outcomes==null&&row?.reflections==null;});
 if(empty)return <Panel id="entities" kicker="02 / THE FOUR" title="The Four">
  <Link className="iv-inline-link" href="/#identity-topology">Explore agent identities ↗</Link>
  <div className="iv-agent-grid">{identities.map(a=>{const row=data?.agents.find(x=>x.id===a.id);return <details className="iv-agent iv-agent-compact iv-identity-ink" key={a.id} style={identityInk(a.id)}>
   <summary><div className="iv-agent-top"><span className="iv-kicker">{a.id}</span><IdentityArt identity={a.id}/><small>{row?.qualification??"UNVERIFIED"}</small></div><h3 className="iv-identity-agent-title" style={{color:a.color}}>{a.name}</h3></summary>
   <p className="iv-note">No performance data in this snapshot.</p>
  </details>;})}</div>
 </Panel>;
 return <Panel id="entities" kicker="02 / THE FOUR" title="The Four">
 <Link className="iv-inline-link" href="/#identity-topology">Explore agent identities ↗</Link>
 <div className="iv-agent-grid">{identities.map(a=>{
   const row=data?.agents.find(x=>x.id===a.id), p=row?.[scope];
   return <details className="iv-agent iv-identity-ink" key={a.id} style={identityInk(a.id)}>
    <summary><div className="iv-agent-top"><span className="iv-kicker">{a.id}</span><IdentityArt identity={a.id}/><small>{row?.qualification??"UNVERIFIED"}</small></div>
     <h3 className="iv-identity-agent-title">{a.name}{active&&freshAt(row?.lastObservedAt,now)&&<span key={row?.lastObservedAt} className="iv-evidence-impulse" aria-label="Recent published agent observation"/>}</h3><Metric label={scope==="paper"?"Paper equity":"Real equity"} value={amount(p?.equityAtomic)}/>
     <dl><Pair label="Realized net PnL" value={amount(p?.realizedAtomic)}/><Pair label="Return" value={pct(p?.returnBps)}/><Pair label="Fills" value={text(p?.fills)}/><Pair label="Predictions" value={text(row?.predictions)}/></dl><span className="iv-detail-label">Agent details <span aria-hidden="true">＋</span></span>
    </summary>
    <p className="iv-note"><strong>{identityRegistry[a.id].archetype}</strong> · {identityRegistry[a.id].description}</p><dl className="iv-agent-details"><Pair label="Model" value={text(row?.model)}/><Pair label="Provider" value={text(row?.provider)}/><Pair label="Recorded state" value={text(row?.state)}/><Pair label="Wallet" value={<code>{text(row?.wallet)}</code>}/><Pair label="Exposure" value={amount(p?.exposureAtomic)}/><Pair label="Unrealized PnL" value={amount(p?.unrealizedAtomic)}/><Pair label="Drawdown" value={pct(p?.drawdownBps)}/><Pair label="Verified outcomes" value={text(row?.outcomes)}/><Pair label="Reflections" value={text(row?.reflections)}/><Pair label="Treasury contribution" value={amount(p?.contributionAtomic)}/><Pair label="Last observation" value={iso(row?.lastObservedAt)}/></dl>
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
 return <Panel id="performance" kicker="COMPARATIVE PERFORMANCE" title="Performance">
  <div className="iv-controls"><div role="group" aria-label="Metric">{metrics.map(([key,name])=><button key={key} aria-pressed={metric===key} onClick={()=>{setMetric(key);setCursor(null);}}>{name}</button>)}</div><div role="group" aria-label="Time range">{periods.map(([name])=><button key={name} aria-pressed={period===name} onClick={()=>{setPeriod(name);setCursor(null);}}>{name}</button>)}</div></div>
  <div className="iv-combined"><Metric label={"Combined "+metrics.find(m=>m[0]===metric)![1]+" · all four agents"} value={combined} note="Latest published portfolio values · independent of chart filters"/></div>
  <div className="iv-chart">{enough?<svg viewBox="0 0 780 250" role="img" aria-label={"Observed "+metrics.find(m=>m[0]===metric)![1]+" history, "+scope+" scope"}>
  {[25,70,115,160,205].map((v,i)=><g key={v}><path d={"M45 "+v+" H760"} stroke="#363636" strokeDasharray="3 5"/><text x="0" y={v+4} fill="#b0b0b0" fontSize="10">{(ymax-(ymax-ymin)*i/4).toPrecision(4)}{metric==="returnBps"?"%":""}</text></g>)}
  {series.map(a=><g key={a.id}>{a.points.length>1&&<polyline points={a.points.map(p=>x(p.t)+","+y(p.n)).join(" ")} fill="none" stroke={a.color} strokeWidth="2"/>}{a.points.map(p=><circle key={p.at} cx={x(p.t)} cy={y(p.n)} r={p.t===chosen?4:2} fill={a.color}/>)}</g>)}
  <text x="45" y="235" fill="#aaa" fontSize="10">{new Date(tmin).toISOString().slice(0,16).replace("T"," ")}</text><text x="760" y="235" textAnchor="end" fill="#aaa" fontSize="10">{new Date(tmax).toISOString().slice(0,16).replace("T"," ")} UTC</text></svg>:<div className="iv-empty">No verified time series for this selection.<small>Missing history is not a flat or zero-return curve.</small></div>}</div>
  <div className="iv-legend" role="group" aria-label="Agent series">{identities.map(a=><button key={a.id} className="iv-identity-ink" style={identityInk(a.id)} aria-pressed={selected.includes(a.id)} onClick={()=>{setSelected(old=>old.includes(a.id)?old.filter(x=>x!==a.id):[...old,a.id]);setCursor(null);}}>{a.name}</button>)}</div>
  {enough&&<div className="iv-chart-reading"><label>Inspect observed time <input aria-label="Inspect observed time" type="range" min={0} max={Math.max(0,times.length-1)} value={Math.max(0,times.indexOf(chosen))} onChange={e=>setCursor(Number(e.target.value))}/></label><small>{iso(new Date(chosen).toISOString())}</small><dl>{series.map(a=>{const p=a.points.find(p=>p.t===chosen);return <Pair key={a.id} label={a.name} value={p?metric==="returnBps"?pct(Number(p.raw)):amount(String(p.raw)):"—"}/>;})}</dl></div>}
  <p className="iv-note">Net PnL and return must be supplied by the reconciled producer, adjusted for capital flows and treasury allocations. Chart coordinates are approximate; inspected amounts retain exact decimal precision. No interpolation across unobserved values is claimed.</p>
 </Panel>;
}
function Decisions({data,scope,now}:{data:Data;scope:Scope;now:number}){
 const [filter,setFilter]=useState("ALL");
 const [filterPeriod,setFilterPeriod]=useState("ALL");
 const ms=()=>periods.find(p=>p[0]===filterPeriod)![1];
 const rows=(data?.events??[]).filter(e=>e.scope===scope.toUpperCase()&&(filter==="ALL"||e.agent===filter)&&(filterPeriod==="ALL"||Date.parse(e.at)>=now-ms())).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 return <Panel id="activity" kicker="04 / DECISIONS" title="Decisions">
 <p className="iv-note">Each evidenced event carries time, agent, decision, rationale and the outcome recorded so far. Missing order proof stays "No order intent recorded".</p>
 <div className="iv-feed-head"><span>Observation → Hypothesis → Decision → Execution → Outcome → Reflection</span><span className="iv-feed-filters"><label>Agent <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">All</option>{identities.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><label>Period <select value={filterPeriod} onChange={e=>setFilterPeriod(e.target.value)}>{periods.map(([name])=><option key={name}>{name}</option>)}</select></label><button type="button" onClick={()=>{setFilter("ALL");setFilterPeriod("ALL");}}>Reset</button></span></div>
 {rows.length===0?<div className="iv-empty">No published events for this scope.<small>Abstention, inactivity and missing evidence are distinct.</small></div>:<div className="iv-feed">{rows.map(e=><details key={e.id}><summary><span className="iv-event-meta"><b style={{color:identities.find(a=>a.id===e.agent)?.color}}>{e.source==="SHADOW"?"SHADOW":identities.find(a=>a.id===e.agent)?.name??e.source}</b> · {e.stage} · {iso(e.at)}</span><p>{e.summary}</p><small>{e.decision??e.evidence} · {e.scope}</small></summary><dl><Pair label="Time" value={iso(e.at)}/><Pair label="Agent" value={identities.find(a=>a.id===e.agent)?.name??e.source}/><Pair label="Evidence" value={e.evidence}/><Pair label="Token" value={text(e.token)}/><Pair label="Entry" value={text(e.entryPrice)}/><Pair label="Size" value={text(e.size)}/><Pair label="Cost" value={text(e.cost)}/><Pair label="Exit / outcome" value={text(e.exitPrice)}/><Pair label="Event reference" value={<code>{e.id}</code>}/></dl></details>)}</div>}
 <details className="iv-wallets" open><summary>Session history</summary>{(data?.sessions??[]).length===0?<div className="iv-empty">No published session history.<small>An absent session is not an idle session.</small></div>:<div className="iv-transactions">{(data?.sessions??[]).map((s,i)=><div key={s.id}><b>{s.state}{i===0?" · latest published":""}</b><span>{s.accepted==null?"accepted unavailable":s.accepted+" accepted"} · {amount(s.settledNusd,9,"USD")} settled</span><small>{s.mode} · {s.sourceRevision?s.sourceRevision.slice(0,12):"revision unavailable"} · {iso(s.startedAt)} → {iso(s.endsAt)}</small><small>{s.classification} · published {iso(s.publishedAt)}</small></div>)}</div>}</details>
 {data&&data.orders.length?<details className="iv-wallets" open><summary>Paper order intents</summary><div className="iv-transactions">{data.orders.map(o=><div key={o.id}><b>{o.agent} · {o.side} · {o.state}</b><span>{o.sizeAtomic?amount(o.sizeAtomic,18,""):"—"}{o.priceLabel?" · "+o.priceLabel:""}</span><small>{o.reason??"no refusal recorded"} · {iso(o.at)}</small></div>)}</div></details>:<p className="iv-note">No order intent recorded.</p>}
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
  <details className="iv-wallets"><summary>Published decision resources · meta-intelligence target is non-blocking</summary><dl>{(["D01","D02","D03"] as const).map(id=>{const d=i?.decisions.find(x=>x.id===id);return <Pair key={id} label={id} value={d?<>{text(d.model)} · {text(d.provider)}<br/>{d.mode} · {d.qualification}<br/>{iso(d.observedAt)}</>:"—"}/>;})}</dl></details>
 </div>;
}
function Economy({data}:{data:Data}){
 const e=data?.economy,r=selfSufficiency(e?.operatingInflowsUsdCents,e?.operatingExpenditureUsdCents);
 return <Panel id="capital" kicker="06 / ECONOMY" title="Capital metabolism">
  <p className="iv-note">Real, reconciled economy only. Paper simulation results are shown in the performance and decisions sections; simulation values never enter these figures.</p>
  <div className="iv-metrics-grid"><Metric label="Creator fee revenue" value={amount(e?.creatorFeesAtomic)} note="Eligible received revenue"/><Metric label="Eligible realized agent profit" value={amount(e?.eligibleProfitAtomic)} note="Not paper PnL"/><Metric label="Operating expenditure" value={usd(e?.operatingExpenditureUsdCents)} note="Actual costs, accounting period"/><Metric label="Treasury NAV" value={amount(e?.treasuryNavAtomic)} note="Qualified HYPE valuation"/></div>
  <div className="iv-accounting"><Metric label="Reserve coverage · published diagnostic" value={e?.reserveDays==null?"—":e.reserveDays.toFixed(1)+" days"} note="Source-reported measurement; not a constitutional readiness threshold"/><Metric label="Economic self-sufficiency" value={r==null?"—":r.toFixed(2)+"×"} note={r==null?"Insufficient or zero cost denominator":r>=1?"Eligible operating inflows cover costs":"Operating inflows below costs"}/><p className="iv-note">Eligible operating inflows ÷ actual operating expenditure (same USD accounting period). Restricted token budgets are excluded. {e?iso(e.periodStart)+" – "+iso(e.periodEnd):"Period unavailable."}</p></div>
  <IntelligenceBootstrap data={data}/>
  <IntelligenceFunding data={data}/>
  <details className="iv-wallets"><summary>Public wallet registry · native balances</summary><dl>{["W00","W01","W01B","W01C","W02","W-M01","W-M02","W-M03","W-M04"].map(id=>{const ws=e?.wallets.filter(w=>w.id===id)??[];return ws.length?ws.map(w=><Pair key={id+":"+w.chainId} label={id+" · chain "+w.chainId} value={<><span>{amount(w.balanceAtomic)}</span><br/><code>{w.address}</code><br/><small>{iso(w.observedAt)}</small></>}/>):<Pair key={id} label={id} value="—"/>;})}</dl></details>
 </Panel>;
}
function Sustainability({data,connected}:{data:Data;connected:boolean}){
 const s=data?.sustainability;
 return <Panel id="sustainability" kicker="PROFIT-BACKED SUSTAINABILITY" title="Token sustainability & system health">
  <p className="iv-note">Real allocations and transactions only; paper evidence is excluded from this section. Allocation targets never imply executed payouts.</p>
  <div className="iv-sustain-hero"><strong>40<span>%</span></strong><div><h3>Direct profit allocation · target</h3><p>Only eligible realized real profit may finance real buybacks, liquidity or burns. Actual obligations and authorization gates apply in the constitutional target; source records retain their original policy.</p></div></div>
  <div className="iv-metrics-grid"><Metric label="30% · Liquidity budget" value={amount(s?.liquidityBudgetAtomic)} note="Allocated, not executed"/><Metric label="10% · Burn budget" value={amount(s?.burnBudgetAtomic)} note="Allocated, not executed"/><Metric label="Settled buyback volume" value={amount(s?.settledBuybackAtomic)}/><Metric label="Verified supply reduction" value={s?.ivDecimals==null?"—":amount(s.burnedIvAtomic,s.ivDecimals,"IV")}/><Metric label="Protocol-owned liquidity" value={amount(s?.protocolLiquidityValueAtomic)} note="Qualified HYPE valuation"/><Metric label="Realized LP revenue" value={amount(s?.lpRevenueAtomic)}/><Metric label="Agent profit contributions" value={amount(s?.contributionAtomic)}/><Metric label="Execution costs" value={amount(s?.executionCostAtomic)}/></div>
  <details className="iv-wallets"><summary>Public sustainability transaction register</summary>{s?.transactions.length?<div className="iv-transactions">{s.transactions.map(t=><div key={t.id}><b>{t.kind} · {t.status}</b><span>{amount(t.amountAtomic,t.decimals,t.asset)} · {iso(t.at)}</span><small>Chain {t.chainId}</small>{t.hash&&(t.explorerUrl?<a href={t.explorerUrl} target="_blank" rel="noopener noreferrer"><code>{t.hash}</code> ↗</a>:<code>{t.hash}</code>)}</div>)}</div>:<p className="iv-note">No published transaction records. No burn, buyback or liquidity execution is asserted.</p>}</details>
  <TreasuryCycle data={data?.treasury} connected={connected}/>
  <div className="iv-health"><h3>Recorded health evidence</h3><p className="iv-note">Source-time records, not independently current subsystem states.</p><dl>{healthDomains.map(domain=>{const h=data?.health.find(x=>x.domain===domain);return <Pair key={domain} label={<>{domain}{h?.note&&<small>{h.note}</small>}</>} value={<><b data-health={h?.state??"UNAVAILABLE"}>{h?.state??"UNAVAILABLE"}</b><small>{iso(h?.at)}</small></>}/>;})}</dl></div>
 </Panel>;
}
function Runtime({data,r,now}:{data:Data;r:PublicReading|null;now:number}){
 const entries=[["Market acquisition","market"],["Cognitive runtime","cognition"],["Decision intelligence","decision"],["Knowledge","knowledge"],["Financial authority","finance"],["Economy","economy"],["Publication","publication"]] as const;
 return <Panel id="runtime" kicker="07 / HEALTH" title="Independently observed subsystems">
  <div className="iv-health"><dl>{entries.map(([label,key])=>{const l=data?.lifecycles?.[key],state=lifecycleDisplay(r,key,now);return <Pair key={key} label={<>{label}{l?.note&&<small>{l.note}</small>}</>} value={<><b data-health={state}>{state}</b><small>Source observation {iso(l?.observedAt)}</small></>}/>;})}</dl></div>
  <p className="iv-note">Publication {iso(data?.publishedAt)} · session heartbeat {iso(data?.session?.heartbeatAt)}. A lifecycle is only current while its own source is current: a running publisher never makes a silent market, an ended session or an idle economy live.</p>
 </Panel>;
}
function Market({data,current=false}:{data:Data;current?:boolean}){
 const m=data?.market,a=m?.acquisition,c=m?.chain;
 const lastObs=formatStatusTime(m?.observedAt);
 return <Panel id="market" kicker="03 / MARKETS" title="Observed market">
  <span className="iv-kicker">MARKET ACQUISITION</span>
  <p className="iv-note">{current?"Current source evidence.":"Historical or unverified market freshness; numbers are published observations, not live coverage."}</p>
  <div className="iv-metrics-grid">
   <Metric label="Market observations" value={formatRecordedObservations(a?.observations)} note={a?a.lanes+" lanes · "+a.degradedLanes+" degraded":"Store unavailable"}/>
   <Metric label="Source" value={text(c?.evidence)} note={lastObs?"Last observation "+lastObs:"Last observation time unavailable"}/>
   <Metric label="Last observation" value={lastObs??"Time unavailable"} note={current?"Current source evidence":"Freshness unverified at this snapshot"}/>
  </div>
  <details className="iv-wallets"><summary>Network details</summary><dl>
   <Pair label="Chain ID" value={c?String(c.chainId):"—"}/>
   <Pair label="Height" value={text(c?.height)}/>
   <Pair label="Finalized head" value={<>{text(c?.finalizedHeight)}{c?.finalizedAt&&<small>{iso(c.finalizedAt)}</small>}</>}/>
   <Pair label="Finality lag" value={c?.lagBlocks==null?"—":c.lagBlocks+" blocks"}/>
   <Pair label="Source match" value={text(c?.evidence)}/>
   <Pair label="HyperCore contexts" value={<>{text(m?.hypercore?.contexts)}{m?.hypercore&&<small>{m.hypercore.assets+" assets · "+iso(m.hypercore.observedAt)}</small>}</>}/>
   <Pair label="Source observation" value={iso(m?.observedAt)}/>
  </dl></details>
  {a&&a.kinds.length?<details className="iv-wallets"><summary>Observations by kind</summary><dl>{a.kinds.map(k=><Pair key={k.name} label={k.name} value={k.value}/>)}</dl></details>:null}
  <details className="iv-wallets"><summary>Recent Montra launches</summary>{m&&m.launches.length?<div className="iv-transactions">{m.launches.map(l=><div key={l.at+"-"+l.token}><b>{l.evidence}</b><code>{l.token}</code><span>{iso(l.at)}</span>{l.poolId&&<small>Pool {l.poolId.slice(0,18)}…</small>}</div>)}</div>:<p className="iv-note">No published launch observations.</p>}</details>
  <p className="iv-note">Source observation {iso(m?.observedAt)}. A launch lead is provisional sequencer evidence until it reaches the finalized class; discovery does not wait for the finalized tag.</p>
  <details className="iv-wallets"><summary>Venue metrics and capability</summary><EcosystemExpansion data={data} current={current}/></details>
 </Panel>;
}
function Settlement({data}:{data:Data}){
 const f=data?.finance,qual=f?.qualification;
 const missing=qual?identities.filter(a=>qual.missing.includes(a.id)).map(a=>a.name):[];
 const blockerSummary=qual?qual.qualified.length+" of 4 agents qualified."+(missing.length?" "+missing.join(" and ")+(missing.length===1?" is":" are")+" pending.":""):null;
 return <Panel id="settlement" kicker="FINANCIAL RECONCILIATION · DETAIL" title="Settlement and outstanding reservations">
  <div className="iv-metrics-grid">
   <Metric label="Authorized ceiling" value={amount(f?.authorizedNusd,9,"USD")}/>
   <Metric label="Settled expenditure" value={amount(f?.settledNusd,9,"USD")} note="Provider generation records only"/>
   <Metric label="Outstanding reservations" value={amount(f?.reservedNusd,9,"USD")} note="Bounded upper bound, not a proven charge"/>
   <Metric label="Remaining authorization" value={amount(f?.remainingNusd,9,"USD")}/>
   <Metric label="Financial halt" value={f?.halted==null?"—":(f.halted?"RAISED":"NONE")}/>
   <Metric label="Unresolved requests" value={text(f?.unresolvedRequests)}/>
   <Metric label="Native qualification" value={qual?(qual.nativeReady?"COMPLETE":"INCOMPLETE"):"—"} note={qual?qual.qualified.join(", ")+" qualified"+(qual.missing.length?" · missing "+qual.missing.join(", "):""):"Not published"}/>
   <Metric label="Field window" value={f?.qualification?(f.qualification.fieldOpen?"OPEN":"NOT OPEN"):"—"} note="Activation requires four settled native qualifications and a fresh field grant"/>
  </div>
  {blockerSummary&&<p className="iv-note">{blockerSummary}</p>}
  {f&&(f.blockers.length||f.quarantine.length)?<details className="iv-wallets"><summary>Admission blockers & route reservations · original codes</summary><div className="iv-transactions">{f.blockers.map(b=><div key={b.id}><b>ADMISSION BLOCKER · {b.kind}</b><span>{b.detail}</span>{b.role&&<small>Route {b.role}</small>}</div>)}{f.quarantine.map(q=><div key={q.id}><b>{q.role} · {text(q.provider)}</b><span>{amount(q.reservedNusd,9,"USD")} held</span><small>{q.reason} · since {iso(q.since)}</small></div>)}</div></details>:<p className="iv-note">No blocker record available in this projection; this is not financial clearance.</p>}
  {f&&f.recoveries.length?<details className="iv-wallets" open><summary>Autonomous recoveries</summary><div className="iv-transactions">{f.recoveries.map(r=><div key={r.id}><b>{r.role} recovered</b><span>Released {amount(r.releasedNusd,9,"USD")} · charged {amount(r.chargeNusd,9,"USD")}</span><small>{r.basis} · {iso(r.at)}</small></div>)}</div></details>:null}
  <p className="iv-note">Source observation {iso(f?.observedAt)}. A quarantined route keeps its whole reservation committed until the provider's own generation record is read back and settles it exactly once; the reservation is an upper bound, never a charge.</p>
 </Panel>;
}
function ScannerResearch({data}:{data:Data}){
 const s=data?.scanner;
 const horizon=(n:number)=>n<3600?n/60+"m":n<86400?n/3600+"h":n/86400+"d";
 const o=s?.opportunities,m=s?.monitoring;
 return <Panel id="scanner" kicker="ONCHAIN RESEARCH · MONTRA" title="Market perception & scientific research">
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
export function PublicObservatory({view,defaultScope="paper",build}:{view:"overview"|"agents"|"economy"|"research";defaultScope?:Scope;build?:{sha:string;branch:string}}){
 const {reading:r,now}=usePublicData(),data=r&&r.mode!=="UNAVAILABLE"?r.data:undefined;
 const [scope,setScope]=useState<Scope>(defaultScope);
 const [hash,setHash]=useState("");
 useEffect(()=>{const sync=()=>setHash(window.location.hash.slice(1));sync();window.addEventListener("hashchange",sync);return()=>window.removeEventListener("hashchange",sync);},[]);
 const current=marketIsCurrent(r,now),cognitionCurrent=lifecycleDisplay(r,"cognition",now)==="LIVE"&&sessionDisplay(r,now)==="ACTIVE",treasuryCurrent=r?.mode==="CONNECTED"&&freshAt(data?.treasury?.observedAt,now);
 const scopeControl=<div className="iv-controls" role="group" aria-label="Economic scope">{(["paper","real"] as const).map(s=><button key={s} aria-pressed={scope===s} onClick={()=>setScope(s)}>{s==="paper"?"PAPER":"REAL"}</button>)}</div>;
 const scopeNote=<p className="iv-scope-note">{scope==="paper"
  ?"Simulation only. Real execution is not authorized."
  :"Only verified real economic evidence. Unavailable values are not zero. REAL is a read filter; switching modes never activates anything."} · {r?.mode==="CONNECTED"?"Published observations; inspect source times.":"No current publication; historical evidence only if available."}</p>;
 const howToRead=<details className="iv-wallets iv-read-guide"><summary>How to read this data</summary>
  <p className="iv-note">Publication, market, session, cognition, knowledge, economy and finance are observed independently; each panel shows its own source observation time. A running publisher never makes a silent market, an ended session or an idle economy live.</p>
  <p className="iv-note">Archived snapshots never become live by the clock. PAPER shows simulated capital; REAL is a read filter over verified real evidence only, and switching modes never activates anything. Actual inference costs remain real even during paper trading.</p>
  <p className="iv-note">Read-only: this page exposes no order, activation or payment interface. Risks and conflicts of interest are documented under <Link href="/docs#limitations">Methodology, risks & boundaries ↗</Link>.</p>
 </details>;
 return <div className="iv-page"><Status r={r} now={now}/>{view==="overview"?<>
 <header className="iv-page-title"><div><span className="iv-kicker">THE FOURTH / PUBLIC EVIDENCE</span><h1>Observatory</h1><p>Explore what the four agents observed, decided and learned.</p></div>{scopeControl}</header>
 {scopeNote}
 <nav className="iv-module-nav" aria-label="Observatory modules">{MODULES.map(([id,label])=><a key={id} href={"#"+id} aria-current={hash===id?"location":undefined}>{label}</a>)}</nav>
 {howToRead}
 <div data-observatory-module="overview"><SystemOverview data={data} r={r} now={now} scope={scope}/></div>
 <div data-observatory-module="agents"><Agents data={data} scope={scope} active={cognitionCurrent} now={now}/><Link className="iv-inline-link" href={scope==="real"?"/agents?scope=real":"/agents"}>Comparative performance & agent detail ↗</Link></div>
 <div data-observatory-module="markets"><Market data={data} current={current}/><ScannerResearch data={data}/></div>
 <div data-observatory-module="decisions"><Decisions data={data} scope={scope} now={now}/></div>
 <div data-observatory-module="knowledge"><Knowledge data={data}/></div>
 <div data-observatory-module="economy"><Performance data={data} scope={scope}/><Economy data={data}/><Sustainability data={data} connected={treasuryCurrent}/></div>
 <div data-observatory-module="health"><Runtime data={data} r={r} now={now}/><Settlement data={data}/></div>
 </>:view==="agents"?<>
 <div className="iv-page-title"><div><span className="iv-kicker">THE FOURTH / 02</span><h1>Independent cognition</h1><p>Individual identities, performance, attributable decisions and observed outcomes.</p></div>{scopeControl}</div>
 {scopeNote}<Agents data={data} scope={scope} active={cognitionCurrent} now={now}/><Performance data={data} scope={scope}/><Decisions data={data} scope={scope} now={now}/>
 </>:view==="research"?<><div className="iv-page-title"><div><span className="iv-kicker">THE FOURTH / 05</span><h1>Scientific research</h1><p>Published observations and experience, distinct from validated knowledge.</p></div></div><Knowledge data={data}/><ScannerResearch data={data}/><Link href="/desk/research" className="iv-inline-link">Historical research archive ↗</Link></>:<><div className="iv-page-title"><div><span className="iv-kicker">THE FOURTH / 06</span><h1>Ecosystem health</h1><p>Verified capital flows, reserve coverage and token sustainability.</p></div></div><IdentityReference identity="fourth">Constitution v3.1 specifies equal entitlement to qualified available net W01 revenue and three separate economic clocks: daily 24-hour UTC profit accounting, three-hour Treasury evaluation and a 96-hour Loyalty epoch.</IdentityReference><Economy data={data}/><Sustainability data={data} connected={treasuryCurrent}/></>}
 <footer className="iv-page-footer"><span>READ-ONLY</span>{build&&<span>Build {build.sha} · {build.branch}</span>}<span>{data?"Data revision "+data.sourceRevision.slice(0,12):"No v2 projection available"}</span><Link href="/docs">Methodology &amp; risks ↗</Link><Link href="/desk">Evidence archive ↗</Link></footer>
 </div>;
}
