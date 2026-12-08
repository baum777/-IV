"use client";
import {createContext,useContext,useEffect,useState,useMemo,type ReactNode} from "react";
import {readPublicResponse,freshAt,type PublicReading} from "@/lib/public-v2";
const Context=createContext<{reading:PublicReading|null;now:number}>({reading:null,now:0});
export function PublicDataProvider({children}:{children:ReactNode}){
 const [raw,setRaw]=useState<PublicReading|null>(null);
 const [now,setNow]=useState(0);
 useEffect(()=>{
  let stopped=false,busy=false;let controller:AbortController|undefined;
  async function load(){
   if(stopped||busy)return;
   busy=true;controller=new AbortController();
   const timeout=window.setTimeout(()=>controller?.abort(),6000);
   try{
    const response=await fetch("/api/overview",{cache:"no-store",signal:controller.signal});
    if(!response.ok)throw Error("Unavailable");
    const result=readPublicResponse(await response.json(),Date.now());
    if(!stopped){setRaw(result);setNow(Date.now());}
   }catch{if(!stopped){setRaw({mode:"UNAVAILABLE",reason:"INTERRUPTED"});setNow(Date.now());}}
   finally{window.clearTimeout(timeout);busy=false;}
  }
  setNow(Date.now());void load();
  const poll=window.setInterval(load,15000), clock=window.setInterval(()=>setNow(Date.now()),1000);
  return()=>{stopped=true;controller?.abort();window.clearInterval(poll);window.clearInterval(clock);};
 },[]);
 const reading=useMemo<PublicReading|null>(()=>raw?.mode==="CONNECTED"&&!freshAt(raw.data.publishedAt,now)?{mode:"UNAVAILABLE",reason:"STALE"}:raw,[raw,now]);
 return <Context.Provider value={{reading,now}}>{children}</Context.Provider>;
}
export function usePublicData(){return useContext(Context);}
