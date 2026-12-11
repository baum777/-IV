"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";

const KEY="iv-theme";
type Theme="light"|"dark";

export function ThemeToggle(){
 const path=usePathname();
 const [chosen,setChosen]=useState<Theme|null>(null);
 const [systemLight,setSystemLight]=useState(false);
 const [ready,setReady]=useState(false);
 const supported=path==="/"||/^\/(docs|research)(\/|$)/.test(path)||path==="/impressum"||path==="/privacy";
 useEffect(()=>{
  const root=document.documentElement;
  const media=window.matchMedia("(prefers-color-scheme: light)");
  const sync=()=>{const value=root.dataset.theme;setChosen(value==="light"||value==="dark"?value:null);setSystemLight(media.matches);};
  sync();setReady(true);
  const onStorage=(e:StorageEvent)=>{if(e.key!==KEY&&e.key!==null)return;try{const next=localStorage.getItem(KEY);if(next==="light"||next==="dark")root.dataset.theme=next;else delete root.dataset.theme;sync();}catch{}};
  media.addEventListener("change",sync);window.addEventListener("storage",onStorage);
  return()=>{media.removeEventListener("change",sync);window.removeEventListener("storage",onStorage);};
 },[]);
 if(!supported)return null;
 const light=chosen==="light"||(chosen===null&&systemLight);
 function select(next:Theme){
  document.documentElement.dataset.theme=next;
  setChosen(next);
  try{localStorage.setItem(KEY,next);}catch{/* preference remains available in this document */}
 }
 return <div className="iv-theme-toggle" role="group" aria-label="Reading theme">
  <button type="button" className="iv-theme-option" aria-label="Dark mode" aria-pressed={!light} title="Dark mode" onClick={()=>select("dark")} disabled={!ready}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/></svg><span className="iv-theme-label">Dark</span></button>
  <button type="button" className="iv-theme-option" aria-label="Light mode" aria-pressed={light} title="Light mode" onClick={()=>select("light")} disabled={!ready}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg><span className="iv-theme-label">Light</span></button>
 </div>;
}
