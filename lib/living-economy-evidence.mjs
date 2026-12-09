// Read-only Living Economy evidence adapter. Canonical schema/freshness helpers are supplied by public-v2.ts.
// Candidate records are NOT an authorization to animate; L1/L2 remain inactive pending source qualification.
export const VISUAL_DOMAINS = ["market","cognition","decision","finance","knowledge","economy","publication"];
const STAGE_DOMAIN = Object.freeze({"OBSERVATION":"market","HYPOTHESIS":"cognition","DECISION":"decision","ASSESSMENT":"decision","REFLECTION":"knowledge"});
export const MAX_SEEN = 4096;
export function resolveVisualDomains(reading,now,lifecycleDisplay,freshAt){
  return Object.fromEntries(VISUAL_DOMAINS.map(domain=>{
    const row=(status,sourceState=null,observedAt=null)=>({domain,status,sourceState,observedAt});
    if(!reading)return [domain,row("CHECKING")];
    if(reading.mode==="UNAVAILABLE")return [domain,row(reading.reason==="INTERRUPTED"?"OFFLINE":reading.reason==="MISSING"?"UNAVAILABLE":reading.reason)];
    const {data}=reading;
    if(!Number.isFinite(now)||!Number.isFinite(Date.parse(data.publishedAt))||Date.parse(data.publishedAt)>now+5000)return [domain,row("INVALID")];
    if(reading.mode==="CONNECTED"&&!freshAt(data.publishedAt,now))return [domain,row("STALE")];
    const lifecycle=data.lifecycles?.[domain];
    if(!lifecycle)return [domain,row("UNVERIFIED")];
    const sourceState=lifecycle.state,observedAt=lifecycle.observedAt??null;
    const displayed=lifecycleDisplay(reading,domain,now);
    if(reading.mode==="SNAPSHOT"||sourceState==="HISTORICAL")return [domain,row("HISTORICAL",sourceState,observedAt)];
    if(!observedAt)return [domain,row("UNVERIFIED",sourceState)];
    if(!freshAt(observedAt,now)||displayed==="STALE")return [domain,row("STALE",sourceState,observedAt)];
    const status=displayed==="LIVE"?"CURRENT":displayed==="UNAVAILABLE"?"UNAVAILABLE":displayed==="DEGRADED"?"DEGRADED":"INACTIVE";
    return [domain,row(status,sourceState,observedAt)];
  }));
}
export function createVisualIntake(){
  return {lastPublication:null,revision:null,ready:[],seen:[],locked:false};
}
export function advanceVisualIntake(previous,reading,now,domains,freshAt){
  // This is a conservative candidate planner, not a motion authorization.
  // Never infer a receipt, admission, fill or knowledge revision from a broad stage.
  const quiet=(state)=>({state,candidates:[]});
  if(previous.locked)return quiet(previous);
  if(!reading||reading.mode!=="CONNECTED"||!freshAt(reading.data.publishedAt,now))
    return quiet({...previous,lastPublication:null,revision:null,ready:[]});
  const data=reading.data,publication=Date.parse(data.publishedAt);
  if(!Number.isFinite(publication)||publication>now)return quiet({...previous,lastPublication:null,revision:null,ready:[]});
  const ready=VISUAL_DOMAINS.filter(d=>domains[d]?.status==="CURRENT");
  const seen=new Set(previous.seen);
  const records=data.events??[];
  const batchIds=new Set(records.map(e=>e.id));
  if(batchIds.size!==records.length)return quiet({...previous,lastPublication:null,revision:null,ready:[]});
  const unseen=records.filter(e=>!seen.has(e.id));
  for(const record of records)seen.add(record.id);
  if(seen.size>MAX_SEEN)return quiet({...previous,locked:true,ready:[],lastPublication:null,revision:null});
  const state={lastPublication:Math.max(previous.lastPublication??publication,publication),revision:data.sourceRevision,ready,seen:[...seen],locked:false};
  // First observation, reconnect, revision change or same/backwards publication: baseline only.
  if(previous.lastPublication===null||previous.revision!==data.sourceRevision||publication<=previous.lastPublication){
    // A backwards publication must not lower the watermark; force a new baseline.
    if(previous.lastPublication!==null&&publication<previous.lastPublication)return quiet({...state,lastPublication:null,revision:null,ready:[]});
    return quiet(state);
  }
  const candidates=unseen.flatMap(event=>{
    const domain=STAGE_DOMAIN[event.stage],at=Date.parse(event.at);
    if(!domain||!ready.includes(domain)||!previous.ready.includes(domain)||
       event.evidence!=="VERIFIED"||!["PAPER","RESEARCH"].includes(event.scope)||
       !Number.isFinite(at)||at<=previous.lastPublication||at>publication||at>now||!freshAt(event.at,now))return [];
    return [{id:event.id,domain,stage:event.stage,source:event.source,scope:event.scope,agent:event.agent??null,observedAt:event.at,publishedAt:data.publishedAt,sourceRevision:data.sourceRevision,evidence:event.evidence}];
  }).sort((a,b)=>Date.parse(a.observedAt)-Date.parse(b.observedAt)||a.id.localeCompare(b.id));
  return {state,candidates};
}
