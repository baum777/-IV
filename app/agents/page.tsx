import { PublicObservatory } from "@/components/public/observatory";
export const metadata={title:"Agent Profitability"};
// The selected economic scope travels via a validated query parameter; any invalid
// value falls back to PAPER (Patch 3: mode handover to /agents with validation).
export default async function Page({searchParams}:{searchParams:Promise<{scope?:string|string[]}>}){
 const params=await searchParams;
 const raw=Array.isArray(params.scope)?params.scope[0]:params.scope;
 const defaultScope=raw==="real"?"real":"paper";
 return <PublicObservatory view="agents" defaultScope={defaultScope} build={{sha:(process.env.VERCEL_GIT_COMMIT_SHA??"local").slice(0,12),branch:process.env.VERCEL_GIT_COMMIT_REF??"—"}}/>;
}
