import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import ts from "typescript";
const compiled=ts.transpileModule(readFileSync(new URL("../../lib/public-v2.ts",import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
const exports={};new Function("exports","require",compiled.outputText)(exports,createRequire(import.meta.url));
const {readHostedProjection,readPublic,readPublicResponse,sessionDisplay,lifecycleDisplay,marketIsCurrent,amount,selfSufficiency,creatorPolicy,profitPolicy}=exports;
const now=Date.parse("2026-12-04T12:00:00Z");
const at=n=>new Date(now+n).toISOString();
const blank={version:"tatd.public-observatory.v2",publishedAt:at(0),sourceRevision:"a".repeat(40)};
test("policy is exact and no double allocation",()=>{
 assert.equal(creatorPolicy.reduce((n,x)=>n+x.pct,0),100);
 assert.deepEqual(profitPolicy.map(x=>x.pct),[40,5,30,10,15]);
 assert.equal(profitPolicy[2].pct+profitPolicy[3].pct,40);
 assert.equal(profitPolicy[4].pct,15);
});
test("atomic formatting preserves precision and missing values",()=>{
 assert.equal(amount(null),"—");assert.equal(amount("0"),"0 HYPE");
 assert.equal(amount("10000000000000000001"),"10.000000000000000001 HYPE");
 assert.equal(amount("-1"),"−0.000000000000000001 HYPE");
 assert.equal(amount("123",2,"IV"),"1.23 IV");
 assert.equal(selfSufficiency(10,0),null);assert.equal(selfSufficiency(null,5),null);assert.equal(selfSufficiency(20,10),2);
});
test("empty, invalid, stale and historical projection behavior",()=>{
 assert.equal(readPublic(blank,"CONNECTED",now).mode,"CONNECTED");
 assert.equal(readPublic(blank,"CONNECTED",now+120001).reason,"STALE");
 assert.equal(readPublic(blank,"SNAPSHOT",now+120001).mode,"SNAPSHOT");
 assert.equal(readPublic({...blank,rawPrompt:"secret"},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,publishedAt:at(6000)},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublicResponse({mode:"DEMO",data:blank},now).reason,"INVALID");
});
test("active heartbeat and authorization deadline expire independently",()=>{
 const session={id:"test",mode:"PAPER_ONLY",state:"ACTIVE",startedAt:at(-60000),heartbeatAt:at(0),endsAt:at(60000)};
 assert.equal(readPublic({...blank,session},"CONNECTED",now).mode,"CONNECTED");
 assert.equal(sessionDisplay(readPublic({...blank,session},"CONNECTED",now+60000),now+60000),"STALE");
 assert.equal(sessionDisplay(readPublic({...blank,session:{...session,startedAt:at(-180000),heartbeatAt:at(-130000)}},"CONNECTED",now),now),"STALE");
});
test("rejects duplicate identities and unknown fields and preserves paper/real separation",()=>{
 const a={id:"M01",qualification:"QUALIFIED",paper:{equityAtomic:"10000000000000000000"}};
 const r=readPublic({...blank,agents:[a]},"SNAPSHOT",now);
 assert.equal(r.data.agents[0].paper.equityAtomic,"10000000000000000000");
 assert.equal(r.data.agents[0].real,undefined);
 assert.equal(readPublic({...blank,agents:[a,a]},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,agents:[{...a,privateMemory:"x"}]},"SNAPSHOT",now).reason,"INVALID");
});
test("settled sustainability requires a transaction and verified burn has decimals",()=>{
 const t={id:"t",at:at(0),kind:"BURN",status:"SETTLED",asset:"IV",decimals:18,chainId:99901};
 assert.equal(readPublic({...blank,sustainability:{transactions:[t]}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,sustainability:{burnedIvAtomic:"1"}},"SNAPSHOT",now).reason,"INVALID");
});

test("invalid explorer URLs fail closed without throwing",()=>{
 const token={state:"DEPLOYED",address:"0x"+"a".repeat(40),chainId:99901,explorerUrl:"not a URL"};
 assert.equal(readPublic({...blank,token},"SNAPSHOT",now).reason,"INVALID");
});
test("Treasury is optional, UTC-aligned and scope-safe",()=>{
 const treasury={scope:"PAPER",state:"STANDBY",observedAt:at(0),intervalSeconds:10800,schedule:"CURRENT",
  nextEvaluationAt:at(10800000),completed:2,deferred:1,blocked:1,history:[]};
 const snapshot={...blank,treasury};
 assert.equal(readPublic(snapshot,"CONNECTED",now).mode,"CONNECTED");
 assert.equal(readPublic(snapshot,"CONNECTED",now+120001).reason,"STALE");
 assert.equal(readPublic({...blank},"SNAPSHOT",now).mode,"SNAPSHOT");
 assert.equal(readPublic({...snapshot,treasury:{...treasury,nextEvaluationAt:at(10800001)}},"CONNECTED",now).reason,"INVALID");
 assert.equal(readPublic({...snapshot,treasury:{...treasury,capital:{asset:"HYPE",decimals:18,nativeBalanceAtomic:"100"}}},"SNAPSHOT",now).reason,"INVALID");
 const row={id:"test-cycle",scheduledAt:at(0),evaluatedAt:at(0),outcome:"COMPLETED",evidence:"VERIFIED",
  transactions:[{chainId:99901,hash:"0x"+"a".repeat(64)}]};
 assert.equal(readPublic({...snapshot,treasury:{...treasury,history:[row]}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...snapshot,treasury:{...treasury,history:[{...row,evidence:"SIMULATED",transactions:[]} ]}},"SNAPSHOT",now).mode,"SNAPSHOT");
});

test("hosted interruptions stay stale and the next valid update reconnects",()=>{
 const session={id:"field",mode:"PAPER_ONLY",state:"ACTIVE",startedAt:at(-60000),heartbeatAt:at(0),endsAt:at(600000)};
 assert.equal(readHostedProjection({...blank,session},now).mode,"CONNECTED");
 assert.equal(readHostedProjection({...blank,session},now+121000).reason,"STALE");
 assert.equal(readHostedProjection({...blank,publishedAt:at(121000),session:{...session,heartbeatAt:at(121000)}},now+121000).mode,"CONNECTED");
 const terminal={...blank,publishedAt:at(600000),session:{...session,state:"EXPIRED",heartbeatAt:null}};
 assert.equal(readHostedProjection(terminal,now+900000).mode,"SNAPSHOT");
 assert.equal(readHostedProjection({...terminal,privatePrompt:"never"},now+900000).reason,"INVALID");
});
test("open paper positions carry exact units and costs without a fabricated mark",()=>{
 const position={id:"position",openedAt:at(0),token:"0x"+"a".repeat(40),unitsAtomic:"7",decimals:6,entryCostAtomic:"10000000000000000001"};
 const agent={id:"M03",qualification:"QUALIFIED",paper:{openPositions:[position]}};
 const result=readPublic({...blank,agents:[agent]},"SNAPSHOT",now);
 assert.equal(result.data.agents[0].paper.openPositions[0].entryCostAtomic,"10000000000000000001");
 assert.equal(result.data.agents[0].paper.equityAtomic,undefined);
 assert.equal(result.data.agents[0].real,undefined);
 assert.equal(readPublic({...blank,agents:[{...agent,paper:{openPositions:[{...position,privateMemory:"x"}]}}]},"SNAPSHOT",now).reason,"INVALID");
});


test("signed scheduled time stays distinct from a worker heartbeat and terminal evidence",()=>{
 const session={id:"field",mode:"PAPER_ONLY",state:"NOT_YET_VALID",scheduledStartAt:at(30000),endsAt:at(90000),startedAt:null,heartbeatAt:null};
 assert.equal(readHostedProjection({...blank,session},now).data.session.state,"NOT_YET_VALID");
 assert.equal(readHostedProjection({...blank,session:{...session,state:"SCHEDULED"}},now).mode,"CONNECTED");
 assert.equal(sessionDisplay(readHostedProjection({...blank,publishedAt:at(30000),session:{...session,state:"SCHEDULED"}},now+90000),now+90000),"STALE");
 assert.equal(readPublic({...blank,session:{...session,state:"ACTIVE"}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(sessionDisplay(readHostedProjection({...blank,session:{...session,state:"FAILED"}},now),now),"HISTORICAL · FAILED");
});

test("optional intelligence funding preserves exact nano-USD and rejects unsafe claims",()=>{
 const funding={observedAt:at(0),scope:"PAPER_ONLY",profile:"PAID",financialState:"READY",authorizedNusd:"1000000000",reconciledNusd:"10000001",reservedNusd:"0",unresolvedRequests:0,estimatedRunwaySeconds:3600,decisions:[{id:"D01",mode:"SHADOW",qualification:"PENDING"}]};
 const r=readPublic({...blank,intelligence:funding},"SNAPSHOT",now);
 assert.equal(r.mode,"SNAPSHOT");
 assert.equal(amount(r.data.intelligence.reconciledNusd,9,"USD"),"0.010000001 USD");
 assert.equal(readPublic({...blank,intelligence:{...funding,unresolvedRequests:1}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,intelligence:{...funding,observedAt:at(1)}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,intelligence:{...funding,apiKey:"secret"}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,intelligence:{...funding,decisions:[funding.decisions[0],funding.decisions[0]]}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,intelligence:{...funding,profile:"FREE"}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,intelligence:{...funding,authorizedNusd:"invalid"}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic(blank,"SNAPSHOT",now).data.intelligence,undefined);
});

test("revenue bootstrap preserves missing evidence and guards settlement",()=>{
 const i={observedAt:at(0),scope:"PAPER_ONLY",profile:"FREE",financialState:"READY"};
 const b={observedAt:at(0),wallet:"W01B",scope:"REAL",state:"ACCUMULATING_CREATOR_REWARDS",eligibleCreatorNusd:"4999999999"};
 const read=(bootstrap)=>readPublic({...blank,intelligence:{...i,bootstrap}},"SNAPSHOT",now);
 assert.equal(read(b).data.intelligence.bootstrap.eligibleCreatorNusd,"4999999999");
 assert.equal(read({...b,scope:"PAPER"}).reason,"INVALID");
 assert.equal(read({...b,state:"OWNER_CHECKOUT_REQUIRED",eligibleCreatorNusd:"5000000000",grossQuoteNusd:"5300000000"}).reason,"INVALID");
 assert.equal(read({...b,state:"OWNER_CHECKOUT_REQUIRED",eligibleCreatorNusd:"5300000000",grossQuoteNusd:"5300000000"}).mode,"SNAPSHOT");
 assert.equal(read({...b,state:"OWNER_CHECKOUT_REQUIRED",grossQuoteNusd:"garbage"}).reason,"INVALID");
 assert.equal(read({...b,state:"PAID_QUALIFICATION_REQUIRED",settledCreditsNusd:"5000000000"}).reason,"INVALID");
 const settled={...b,state:"PAID_QUALIFICATION_REQUIRED",settledCreditsNusd:"5000000000",milestones:[{kind:"CREDITS_SETTLED",at:at(0)}]};
 assert.equal(read(settled).mode,"SNAPSHOT");
 assert.equal(read({...settled,state:"PERMANENT_QUALIFIED"}).reason,"INVALID");
 assert.equal(read({...settled,milestones:[{kind:"CREDITS_SETTLED",at:at(1)}]}).reason,"INVALID");
});
test("launch evidence requires matching finalized chain and token",()=>{
 const address="0x"+"a".repeat(40);
 const launch={chainId:99901,venue:"MONTRA",tokenAddress:address,launchTx:"0x"+"b".repeat(64),finalizedAt:at(0),verifiedBlock:1,decimals:18,supplyAtomic:"1000000000000000000",poolId:"0x"+"c".repeat(64),feeBps:500};
 const token={state:"DEPLOYED",address,chainId:99901,launch};
 assert.equal(readPublic({...blank,token},"SNAPSHOT",now).mode,"SNAPSHOT");
 assert.equal(readPublic({...blank,token:{...token,address:"0x"+"d".repeat(40)}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,token:{...token,launch:{...launch,chainId:999}}},"SNAPSHOT",now).reason,"INVALID");
 assert.equal(readPublic({...blank,token:{...token,launch:{...launch,finalizedAt:at(1)}}},"SNAPSHOT",now).reason,"INVALID");
});

test("fresh market and publication remain connected after terminal cognition; source time is independent",()=>{
 const l={state:"LIVE",observedAt:at(0)},session={id:"closed",mode:"PAPER_ONLY",state:"COMPLETED"};
 const input={...blank,session,market:{observedAt:at(0)},lifecycles:{market:l,publication:l,cognition:{state:"HISTORICAL",observedAt:at(0)},economy:{state:"WAITING",observedAt:at(0)}}};
 const r=readHostedProjection(input,now);
 assert.equal(r.mode,"CONNECTED");assert.equal(sessionDisplay(r,now),"HISTORICAL · COMPLETED");
 assert.equal(marketIsCurrent(r,now),true);
 assert.equal(marketIsCurrent(r,now+120001),false);
 const stale=readHostedProjection({...input,market:{observedAt:at(-180000)}},now);
 assert.equal(stale.mode,"CONNECTED");assert.equal(lifecycleDisplay(stale,"market",now),"STALE");
 assert.equal(marketIsCurrent(stale,now),false);
 assert.equal(lifecycleDisplay({mode:"UNAVAILABLE",reason:"INTERRUPTED"},"cognition",now),"UNAVAILABLE");
});


test("Treasury reserve diagnostics are independent, precise and backward compatible",()=>{
 const treasury={scope:"PAPER",state:"STANDBY",observedAt:at(0),intervalSeconds:10800,schedule:"HISTORICAL",history:[]};
 const capital={asset:"HYPE",decimals:18,protectedReserveAtomic:"0",reserveRequiredAtomic:"10000000000000000001",reserveShortfallAtomic:"10000000000000000001",sustainabilityReserveDependent:false,liquidityBudgetAtomic:"100",burnBudgetAtomic:"50"};
 const read=c=>readPublic({...blank,treasury:{...treasury,capital:c}},"SNAPSHOT",now);
 const result=read(capital);
 assert.equal(result.mode,"SNAPSHOT");
 assert.equal(result.data.treasury.capital.sustainabilityReserveDependent,false);
 assert.equal(result.data.treasury.capital.reserveShortfallAtomic,capital.reserveShortfallAtomic);
 assert.equal(read({...capital,reserveShortfallAtomic:"0"}).mode,"SNAPSHOT");
 assert.equal(read({...capital,reserveRequiredAtomic:null,reserveShortfallAtomic:null,sustainabilityReserveDependent:null}).mode,"SNAPSHOT");
 assert.equal(read({asset:"HYPE",decimals:18,protectedReserveAtomic:"0"}).mode,"SNAPSHOT");
 for (const bad of [{reserveShortfallAtomic:"-1"},{reserveShortfallAtomic:"not-atoms"},{reserveShortfallAtomic:"10000000000000000002"},{sustainabilityReserveDependent:"false"},{privateLedger:"no"}]) assert.equal(read({...capital,...bad}).reason,"INVALID");
 assert.equal(read({...capital,nativeBalanceAtomic:"1"}).reason,"INVALID");
});
