"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
const routes=[["/","Overview"],["/agents","Agents"],["/economy","Economy"],["/docs","Docs"]];
export function PublicNavigation(){
 const path=usePathname();
 return <><header className="iv-header"><div className="iv-header-inner">
  <Link href="/" className="iv-logo" aria-label="THE FOURTH home"><svg aria-hidden="true" viewBox="0 0 52 42" width="38" height="32"><path fill="currentColor" d="M2 32 19 3 26 1 11 31 16 32 13 38 0 38ZM24 5 31 3 29 28 46 2 52 0 33 37 25 41Z"/></svg><span>THE FOURTH<small>PUBLIC OBSERVATORY</small></span></Link>
  <nav aria-label="Main navigation">{routes.map(([href,name])=><Link key={href} href={href} aria-current={path===href?"page":undefined}>{name}</Link>)}</nav>
 </div></header>
 {!routes.some(([href])=>href===path)&&<div className="iv-archive">Legacy evidence / archival interface · Not the current economic policy or live v2 projection. <Link href="/">Return to Overview</Link></div>}</>;
}
