// LE-05/06: finite visual playback primitives; no timer, renderer, runtime or network authority.
// No trusted descriptors are shipped by this module. Trust must be configured from separately qualified evidence.
const MAX_RECORDS=300, MAX_BYTES=262144, MAX_SEEN=4096, IMPULSE_MS=480;
const STAGE_DOMAIN=Object.freeze({"OBSERVATION":"market","HYPOTHESIS":"cognition","DECISION":"decision","ASSESSMENT":"decision","REFLECTION":"knowledge"});
const approved=new WeakSet();
const admittedImpulses=new WeakSet();
function impulse(record,domain,mode){
  const value=Object.freeze({id:record.id,domain,agent:record.agent,durationMs:IMPULSE_MS,mode});
  admittedImpulses.add(value);return value;
}
export function isVisualImpulse(value){return admittedImpulses.has(value);}
export function isVerifiedVisualRecording(value,kind){return approved.has(value)&&value.kind===kind;}
function exactKeys(v,keys){return v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));}
function timestamp(v){return typeof v==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;}
function identifier(v){return typeof v==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(v);}
async function sha256(raw){const hash=await globalThis.crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("");}
export async function verifyVisualRecording(raw,trust){
  // trust is a separately approved, out-of-band descriptor. Never build it from raw.
  if(!trust)return {ok:false,reason:"NO_TRUSTED_DESCRIPTOR"};
  trust=Object.freeze({...trust});
  if(typeof raw!=="string"||raw.length>MAX_BYTES||new TextEncoder().encode(raw).byteLength>MAX_BYTES)return {ok:false,reason:"INVALID_SIZE"};
  if(!/^[a-f0-9]{64}$/.test(trust.sha256??""))return {ok:false,reason:"INVALID_TRUST"};
  let digest;try{digest=await sha256(raw);}catch{return {ok:false,reason:"INTEGRITY_UNAVAILABLE"};}
  if(digest!==trust.sha256)return {ok:false,reason:"DIGEST_MISMATCH"};
  let v;try{v=JSON.parse(raw);}catch{return {ok:false,reason:"INVALID_JSON"};}
  if(!exactKeys(v,["version","id","kind","evidenceClass","sourceRevision","publishedAt","provenanceRef","events"])||
     v.version!=="iv.visual-recording.v1"||!identifier(v.id)||!identifier(v.provenanceRef)||
     !["REPLAY","CURRENT_BATCH"].includes(v.kind)||!["PAPER","LOCAL_FORK"].includes(v.evidenceClass)||
     (v.kind==="CURRENT_BATCH"&&v.evidenceClass!=="PAPER")||
     !/^[a-f0-9]{40}$/.test(v.sourceRevision??"")||!timestamp(v.publishedAt)||
     !Array.isArray(v.events)||v.events.length===0||v.events.length>MAX_RECORDS)return {ok:false,reason:"INVALID_MANIFEST"};
  for(const key of ["id","kind","evidenceClass","sourceRevision","provenanceRef"])if(v[key]!==trust[key])return {ok:false,reason:"TRUST_BINDING_MISMATCH"};
  const seen=new Set();let last=-Infinity;
  for(const e of v.events){
    if(!exactKeys(e,["id","at","agent","source","scope","stage","evidence"])||!identifier(e.id)||seen.has(e.id)||
       !timestamp(e.at)||Date.parse(e.at)<last||Date.parse(e.at)>Date.parse(v.publishedAt)||
       !(e.agent===null||["M01","M02","M03","M04"].includes(e.agent))||
       !["NATIVE","SHADOW","RUNTIME"].includes(e.source)||
       !["PAPER","RESEARCH"].includes(e.scope)||(v.evidenceClass==="PAPER"&&e.scope!=="PAPER")||
       !Object.hasOwn(STAGE_DOMAIN,e.stage)||e.evidence!=="VERIFIED")return {ok:false,reason:"INVALID_EVENT"};
    last=Date.parse(e.at);seen.add(e.id);
  }
  const recording=Object.freeze({...v,events:Object.freeze(v.events.map(e=>Object.freeze({...e}))),sha256:digest});
  approved.add(recording);return {ok:true,recording};
}
export function createReplay(recording){
  if(!approved.has(recording)||recording.kind!=="REPLAY")return null;
  return {recording,cursor:0,playing:false,elapsedMs:0,speed:1};
}
export function replayCommand(state,command){
  if(!state||!approved.has(state.recording)||state.recording.kind!=="REPLAY")return null;
  if(command==="PLAY")return {...state,playing:state.cursor<state.recording.events.length};
  if(command==="PAUSE")return {...state,playing:false};
  if(command==="RESET")return {...state,cursor:0,playing:false,elapsedMs:0};
  return state;
}
export function replayFrame(state,deltaMs,{visible=true,reducedMotion=false,limit=12}={}){
  if(!state||!approved.has(state.recording)||state.recording.kind!=="REPLAY")return {state:null,records:[],impulses:[]};
  const quiet=s=>({state:s,records:[],impulses:[]});
  if(!visible)return quiet({...state,playing:false});
  if(!state.playing||!Number.isFinite(deltaMs)||deltaMs<0)return quiet(state);
  const events=state.recording.events,start=Date.parse(events[0].at);
  const elapsedMs=Math.min(Date.parse(events[events.length-1].at)-start,state.elapsedMs+Math.min(deltaMs,1000)*(state.speed??1));
  const cap=Number.isInteger(limit)?Math.max(1,Math.min(limit,32)):12;
  let cursor=state.cursor;const records=[];
  while(cursor<events.length&&records.length<cap&&Date.parse(events[cursor].at)-start<=elapsedMs){
    records.push(events[cursor++]);
  }
  return {state:{...state,cursor,elapsedMs,playing:cursor<events.length},records,
    impulses:reducedMotion?[]:records.map(e=>impulse(e,STAGE_DOMAIN[e.stage],"REPLAY"))};
}
export function createMotionState(){return {seen:[],locked:false};}
export function currentMotionFrame(state,recording,candidates,domains,now,freshAt,{visible=true,reducedMotion=false,limit=12}={}){
  const quiet=s=>({state:s,impulses:[]});
  if(state.locked||!approved.has(recording)||recording.kind!=="CURRENT_BATCH"||
     !Number.isFinite(now)||Date.parse(recording.publishedAt)>now||!freshAt(recording.publishedAt,now))return quiet(state);
  const seen=new Set(state.seen), byId=new Map(recording.events.map(e=>[e.id,e]));
  const impulses=[],cap=Number.isInteger(limit)?Math.max(1,Math.min(limit,32)):12;
  for(const c of candidates){
    const e=byId.get(c.id);
    if(!e||seen.has(c.id)||c.sourceRevision!==recording.sourceRevision||c.publishedAt!==recording.publishedAt||
       c.observedAt!==e.at||c.stage!==e.stage||c.source!==e.source||c.scope!==e.scope||
       c.agent!==e.agent||c.evidence!=="VERIFIED"||c.domain!==STAGE_DOMAIN[e.stage])continue;
    // Consume matching records even when hidden, stale, or over the display limit: never replay backlog.
    seen.add(c.id);
    if(seen.size>MAX_SEEN)return quiet({seen:state.seen,locked:true});
    if(!visible||reducedMotion||domains[c.domain]?.status!=="CURRENT"||
       Date.parse(e.at)>now||!freshAt(e.at,now)||impulses.length>=cap)continue;
    impulses.push(impulse(c,c.domain,"CURRENT"));
  }
  return {state:{seen:[...seen],locked:false},impulses};
}

// Seeking is inspection only. It never emits skipped events or starts playback.
export function seekReplay(state,elapsedMs){
  if(!state||!approved.has(state.recording)||state.recording.kind!=="REPLAY"||!Number.isFinite(elapsedMs))return state;
  const events=state.recording.events,start=Date.parse(events[0].at);
  const time=Math.max(0,Math.min(elapsedMs,Date.parse(events.at(-1).at)-start));
  const next=events.findIndex(e=>Date.parse(e.at)-start>time);
  return {...state,playing:false,elapsedMs:time,cursor:next<0?events.length:next};
}
export function setReplaySpeed(state,speed){
  if(!state||!approved.has(state.recording)||state.recording.kind!=="REPLAY"||![0.5,1,2,4].includes(speed))return state;
  return {...state,speed};
}
