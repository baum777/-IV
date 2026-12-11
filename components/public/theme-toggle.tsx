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
 const reading=path==="/docs"||path==="/research"||path.startsWith("/research/")||path==="/impressum"||path==="/privacy";
 const landing=path==="/";
 useEffect(()=>{
  const html=document.documentElement;
  const media=window.matchMedia("(prefers-color-scheme: light)");
  const sync=()=>{const value=html.getAttribute("data-theme");setChosen(value==="light"||value==="dark"?value:null);setSystemLight(media.matches);};
  sync();setReady(true);
  const onStorage=(e:StorageEvent)=>{if(e.key!==KEY&&e.key!==null)return;try{const next=localStorage.getItem(KEY);if(next==="light"||next==="dark")html.dataset.theme=next;else delete html.dataset.theme;sync();}catch{}};
  media.addEventListener("change",sync);window.addEventListener("storage",onStorage);
  return()=>{media.removeEventListener("change",sync);window.removeEventListener("storage",onStorage);};
 },[]);
 const light=chosen==="light"||(chosen===null&&systemLight&&(reading||landing));
 function toggle(){
  const next=light?"dark":"light";
  document.documentElement.dataset.theme=next;
  setChosen(next);
  try{localStorage.setItem(KEY,next);}catch{/* session choice remains usable */}
 }
 if(!reading&&!landing)return null;
 return <button type="button" className="iv-theme-toggle" aria-label="Light reading mode" aria-pressed={light} title="Toggle light reading mode (operational views stay dark)" onClick={toggle} disabled={!ready}>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg><span>{light?"Light":"Dark"}</span>
 </button>;
}
