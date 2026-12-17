"use client";
import {useEffect,useState} from "react";
import {amount,type PublicProjectionV2} from "@/lib/public-v2";

type Treasury = PublicProjectionV2["treasury"];
const utc = (value?:string|null) => value ? new Date(value).toISOString().slice(0,19).replace("T"," ") + " UTC" : "—";

function Row({name,value}:{name:string;value:string|number}){
  return <div className="iv-pair"><dt>{name}</dt><dd>{value}</dd></div>;
}
function countdown(seconds:number){
  return [Math.floor(seconds/3600), Math.floor(seconds/60)%60, seconds%60]
    .map(value=>String(value).padStart(2,"0")).join(":");
}

export function TreasuryCycle({data,connected}:{data:Treasury;connected:boolean}){
  const [now,setNow]=useState(0);
  const canCount=connected && data?.schedule==="CURRENT" && !!data.nextEvaluationAt;
  useEffect(()=>{
    if(!canCount) return;
    const update=()=>setNow(Date.now());
    update();
    const timer=window.setInterval(update,1000);
    return()=>window.clearInterval(timer);
  },[canCount]);
  const next=Date.parse(data?.nextEvaluationAt??"");
  const current=!!(canCount && now && Date.parse(data.observedAt)<=now &&
    now-Date.parse(data.observedAt)<=120000);
  const fresh=current && next>now;
  const capital=data?.capital,life=data?.lifetime;
  return <div className="iv-treasury" aria-labelledby="treasury-cycle-title">
    <header><div><h3 id="treasury-cycle-title">Treasury settlement cycle</h3>
      <p className="iv-note">Three-hour UTC evaluation baseline; source-reported cycle state. Evaluation is not execution. Constitution v3.1 targets obligation-aware settlement without a fixed reserve horizon; published diagnostics retain their source policy.</p></div>
      <b className="iv-kicker">{data?.scope==="PAPER"?"PAPER · CONTROLLED":data?.scope==="REAL"?"REAL · RECONCILED":"UNAVAILABLE"}</b>
    </header>
    <dl className="iv-cycle-status">
      <Row name="Current state" value={current?data.state:!data?"UNAVAILABLE":!connected||data.schedule==="HISTORICAL"?
        "HISTORICAL · "+data.state:"SCHEDULE UNAVAILABLE"}/>
      <Row name="Evaluation interval" value="3 hours"/>
      <Row name="Next evaluation" value={fresh?utc(data.nextEvaluationAt):"—"}/>
      <Row name="Countdown" value={fresh?countdown(Math.ceil((next-now)/1000)):"—"}/>
      <Row name="Last completed evaluation" value={utc(data?.lastCompletedAt)}/>
      <Row name="Last cycle outcome" value={data?.lastOutcome??"—"}/>
      <Row name="Completed evaluations" value={data?.completed??"—"}/>
      <Row name="Deferred" value={data?.deferred??"—"}/>
      <Row name="Blocked" value={data?.blocked??"—"}/>
    </dl>
    <details className="iv-wallets">
      <summary>Treasury capital and cycle totals</summary>
      <dl>
        <Row name="Treasury native HYPE" value={amount(capital?.nativeBalanceAtomic)}/>
        <Row name="Protected reserve" value={amount(capital?.protectedReserveAtomic)}/>
        <Row name="Reserve coverage" value={capital?.reserveDays==null?"—":capital.reserveDays.toFixed(1)+" days"}/>
        <Row name="Source-reported reserve requirement (legacy policy field)" value={amount(capital?.reserveRequiredAtomic)}/>
        <Row name="Source-reported reserve shortfall" value={amount(capital?.reserveShortfallAtomic)}/>
        <Row name="Sustainability reserve dependency" value={capital?.sustainabilityReserveDependent===false?"Independent of reserve coverage":capital?.sustainabilityReserveDependent===true?"Reserve-dependent (reported)":"—"}/>
        <Row name="Available liquidity budget" value={amount(capital?.liquidityBudgetAtomic)}/>
        <Row name="Available burn budget" value={amount(capital?.burnBudgetAtomic)}/>
        <Row name="Reserved for execution" value={amount(capital?.reservedAtomic)}/>
        <Row name="Pending settlement" value={amount(capital?.pendingAtomic)}/>
        <Row name="Liquidity carried forward" value={amount(capital?.carryLiquidityAtomic)}/>
        <Row name="Burn carried forward" value={amount(capital?.carryBurnAtomic)}/>
        <Row name="Eligible profit contributions" value={amount(life?.contributionAtomic)}/>
        <Row name="Settled buybacks" value={amount(life?.buybackAtomic)}/>
        <Row name={data?.scope==="PAPER"?"Simulated supply reduction":"Verified permanent supply reduction"}
          value={life?.ivDecimals==null?"—":amount(life.burnedIvAtomic,life.ivDecimals,"IV")}/>
        <Row name="Protocol-owned liquidity valuation" value={amount(life?.liquidityValueAtomic)}/>
        <Row name="Capital deployed into liquidity" value={amount(life?.liquidityDeployedAtomic)}/>
        <Row name="Realized LP revenue" value={amount(life?.lpRevenueAtomic)}/>
        <Row name="Execution costs" value={amount(life?.costAtomic)}/>
      </dl>
    </details>
    <details className="iv-wallets">
      <summary>Settlement history</summary>
      {data?.history.length ? <div className="iv-cycle-history">{data.history.map(c=><details key={c.id}>
        <summary>{utc(c.evaluatedAt)} · {c.outcome} · {c.evidence}</summary>
        <dl><Row name="Cycle" value={c.id}/><Row name="Scheduled evaluation" value={utc(c.scheduledAt)}/>
          <Row name="Reserve allocation" value={amount(c.reserveAllocatedAtomic)}/>
          <Row name="Liquidity allocation" value={amount(c.liquidityAllocatedAtomic)}/>
          <Row name="Burn allocation" value={amount(c.burnAllocatedAtomic)}/>
          <Row name="Action" value={c.action??"—"}/><Row name="Deferred capital" value={amount(c.deferredAtomic)}/>
          <Row name="Cost" value={amount(c.costAtomic)}/><Row name="Settlement evidence" value={c.reason??c.evidence}/></dl>
        {c.transactions.map(tx=>tx.explorerUrl?
          <a key={tx.hash} href={tx.explorerUrl} target="_blank" rel="noopener noreferrer"><code>{tx.hash}</code></a>:
          <code key={tx.hash}>{tx.hash}</code>)}
      </details>)}</div>:<p className="iv-note">No published Treasury cycles.</p>}
    </details>
  </div>;
}
