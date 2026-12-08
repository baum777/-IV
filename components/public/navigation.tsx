"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
const routes=[["/","Home"],["/observatory","Observatory"],["/agents","Agents"],["/economy","Economy"],["/research","Research"],["/docs","Docs"]];
export function PublicNavigation(){
 const path=usePathname();
 return <><header className="iv-header"><div className="iv-header-inner">
  <Link href="/" className="iv-logo" aria-label="THE FOURTH home"><span>THE FOURTH<small>INTELLIGENCE MADE MATTER.</small></span></Link>
  <nav aria-label="Main navigation">{routes.map(([href,name])=><Link key={href} href={href} aria-current={path===href?"page":undefined}>{name}</Link>)}</nav>
 </div></header>
 {!routes.some(([href])=>href===path)&&<div className="iv-archive">Legacy evidence / archival interface · Not the current economic policy or live v2 projection. <Link href="/observatory">Return to Observatory</Link></div>}</>;
}
