import { PublicObservatory } from "@/components/public/observatory";
export const metadata={title:"Observatory",description:"Read-only public evidence of market perception, cognition, research and economics."};
export default function Page(){
 // Deployment SHA and branch are logged separately from the data revision the footer
 // renders from the validated projection (Patch 4: separate provenance logging).
 return <PublicObservatory view="overview" build={{sha:(process.env.VERCEL_GIT_COMMIT_SHA??"local").slice(0,12),branch:process.env.VERCEL_GIT_COMMIT_REF??"—"}}/>;
}
