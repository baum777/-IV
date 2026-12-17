import {PublicObservatory} from "@/components/public/observatory";
export const metadata={title:"Scientific research"};
export default function Page(){
 return <PublicObservatory view="research" build={{sha:(process.env.VERCEL_GIT_COMMIT_SHA??"local").slice(0,12),branch:process.env.VERCEL_GIT_COMMIT_REF??"—"}}/>;
}
