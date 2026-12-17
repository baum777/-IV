// Pure presentation helpers for the public observatory. They format what the validated
// projection carries and name what it does not; they never derive values, prices or
// freshness that the source does not state. Runtime-dependency-free on purpose so the
// unit suite can load the module with the transpile-and-eval pattern.

// The four-book rule: a combined total exists only when every book exists. Zero is a
// result; a missing book is not.
export function combinedNetPnl(books:(string|null|undefined)[]):{state:"sum"|"incomplete";firstMissing?:boolean;total:string|null}{
  if(books.every(v=>v==null||v===""))return{state:"incomplete",firstMissing:true,total:null};
  if(books.some(v=>v==null||v===""))return{state:"incomplete",total:null};
  const total=books.reduce<bigint>((n,v)=>n+BigInt(v!),0n).toString();
  return{state:"sum",total};
}

// Recorded observations: thousands-grouped, zero is zero, unknown stays unknown.
export function formatRecordedObservations(n:number|null|undefined):string{
  if(n==null)return"—";
  return n.toLocaleString("en-US")+" recorded observations";
}

// UTC headline time in the audit's requested shape, or null when no source time exists.
export function formatStatusTime(s:string|null|undefined):string|null{
  if(!s)return null;
  const d=new Date(s);
  if(!Number.isFinite(d.getTime()))return null;
  const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const pad=(n:number)=>String(n).padStart(2,"0");
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

// First status-line summary: what was observed and when, from the reading's own mode.
export function statusHeadline(mode:"CONNECTED"|"SNAPSHOT"|"UNAVAILABLE"|"NONE",publishedAt:string|undefined|null):string|null{
  if(mode==="SNAPSHOT")return"Archived snapshot · "+(formatStatusTime(publishedAt)??"time unavailable");
  if(mode==="CONNECTED")return"Current publication · "+(formatStatusTime(publishedAt)??"time unavailable");
  return null;
}

// Second status-line summary: session and market freshness, built from the existing
// status rules (sessionDisplay output and marketIsCurrent) rather than new logic.
export function statusDetail(session:string,marketCurrent:boolean):string{
  const phrase=session.startsWith("HISTORICAL · ")
    ?session.slice("HISTORICAL · ".length).toLowerCase().replaceAll("_"," ")
    :session.toLowerCase().replaceAll("_"," ");
  return `Session ${phrase} · Market ${marketCurrent?"current":"freshness unverified"}`;
}
