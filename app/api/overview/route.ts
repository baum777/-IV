import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { readHostedProjection, readPublic, type PublicReading } from "@/lib/public-v2";
export const dynamic = "force-dynamic";
const maxBytes=1_000_000;
async function snapshot():Promise<PublicReading>{
  try{
    const [bytes,digest]=await Promise.all([readFile("public/data/observatory-v2.json"),readFile("public/data/observatory-v2.sha256","utf8")]);
    if(bytes.length>maxBytes || createHash("sha256").update(bytes).digest("hex")!==digest.trim()) return {mode:"UNAVAILABLE",reason:"INVALID"};
    return readPublic(JSON.parse(bytes.toString("utf8")),"SNAPSHOT",Date.now());
  }catch(e){return {mode:"UNAVAILABLE",reason:(e as NodeJS.ErrnoException).code==="ENOENT"?"MISSING":"INVALID"};}
}
async function connected(endpoint:string):Promise<PublicReading>{
  try{
    const url=new URL(endpoint), token=process.env.OBSERVATORY_V2_READ_TOKEN;
    if(url.protocol!=="https:" || url.username || url.password || url.search || url.hash || !token) return {mode:"UNAVAILABLE",reason:"INVALID"};
    if (/^[a-z0-9-]+\.private\.blob\.vercel-storage\.com$/.test(url.hostname) &&
        url.port === "" && url.pathname === "/observatory-v2.json") url.searchParams.set("cache", "0");
    const r=await fetch(url,{headers:{Accept:"application/json",Authorization:"Bearer "+token},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(4000)});
    if(!r.ok)return {mode:"UNAVAILABLE",reason:"INTERRUPTED"};
    if(!r.headers.get("content-type")?.includes("application/json") || !r.body)return {mode:"UNAVAILABLE",reason:"INVALID"};
    const reader=r.body.getReader(), decoder=new TextDecoder("utf-8",{fatal:true});
    let body="", size=0;
    try{
      for(;;){const {done,value}=await reader.read();if(done)break;
        size+=value.length;if(size>maxBytes){await reader.cancel();return {mode:"UNAVAILABLE",reason:"INVALID"};}
        body+=decoder.decode(value,{stream:true});
      }
      return readHostedProjection(JSON.parse(body+decoder.decode()),Date.now());
    }catch(e){return {mode:"UNAVAILABLE",reason:e instanceof SyntaxError || e instanceof TypeError?"INVALID":"INTERRUPTED"};}
    finally{reader.releaseLock();}
  }catch{return {mode:"UNAVAILABLE",reason:"INTERRUPTED"};}
}
export async function GET(){
  const url=process.env.OBSERVATORY_V2_READ_URL;
  const r=url?await connected(url):await snapshot();
  return Response.json(r,{headers:{"Cache-Control":"no-store"}});
}
