"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useRef} from "react";
import {ThemeToggle} from "./theme-toggle";
const routes=[["/observatory","Observatory"],["/agents","Agents"],["/economy","Economy"],["/research","Research"],["/docs","Docs"]];
// Legal pages are current public pages, not archival legacy surfaces.
const legalRoutes=["/impressum","/privacy"];
export function PublicNavigation(){
 const path=usePathname();
 const dialog=useRef<HTMLDialogElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 const close=()=>dialog.current?.close();
 useEffect(()=>{dialog.current?.close();},[path]);
 useEffect(()=>{
  const media=window.matchMedia("(min-width: 769px)");
  const sync=()=>{if(media.matches)dialog.current?.close();};
  media.addEventListener("change",sync);return()=>media.removeEventListener("change",sync);
 },[]);
 return <><header className={"iv-header"+(path==="/"?" iv-reference-header":"")}><div className="iv-header-inner">
  <Link href="/" className="iv-logo" aria-current={path==="/"? "page":undefined}>{path==="/"&&<span className="iv-reference-brand-mark" aria-hidden="true">IV</span>}<span>THE FOURTH</span> <small>INTELLIGENCE MADE MATTER.</small></Link>
  <nav className="iv-desktop-nav" aria-label="Main navigation">{routes.map(([href,name])=><Link key={href} href={href} aria-current={path===href?"page":undefined}>{name}</Link>)}</nav>
  <div className="iv-header-controls"><ThemeToggle/><button ref={trigger} type="button" className="iv-mobile-menu" aria-haspopup="dialog" aria-controls="iv-mobile-navigation" onClick={()=>dialog.current?.showModal()}>Menu</button></div>
 </div></header>
 <dialog id="iv-mobile-navigation" ref={dialog} className="iv-menu-dialog" aria-labelledby="iv-menu-title" onClose={()=>trigger.current?.focus()} onClick={e=>{if(e.target===e.currentTarget){const b=e.currentTarget.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();}}}>
  <header><h2 id="iv-menu-title">Navigation</h2><button type="button" aria-label="Close navigation" onClick={close}>×</button></header>
  <nav aria-label="Mobile navigation">{routes.map(([href,name])=><Link key={href} href={href} onClick={close} aria-current={path===href?"page":undefined}>{name}<span aria-hidden="true">→</span></Link>)}</nav>
 </dialog>
 {path!=="/"&&!routes.some(([href])=>href===path)&&!legalRoutes.includes(path)&&<aside className="iv-archive" aria-label="Archive notice">Legacy evidence / archival interface · Not the current economic policy or live v2 projection. <Link href="/observatory">Return to Observatory</Link></aside>}</>;
}
