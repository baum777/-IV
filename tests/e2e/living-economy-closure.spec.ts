import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";

const sceneOf=(page:import("@playwright/test").Page)=>page.getByRole("region",{name:"The cognitive organism"});
const chapters=["System","Cognition","Learning","Economy","Evidence"] as const;
test("all five explorer views and five walkthroughs are keyboard-operable",async({page})=>{
 await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const scene=sceneOf(page),nav=scene.getByRole("navigation",{name:"System explorer"});
 for(const name of chapters){
  const button=nav.getByRole("button",{name,exact:true});
  await button.focus();await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-pressed","true");
  await expect(nav.locator('button[aria-pressed="true"]')).toHaveCount(1);
  const expected={System:"Cognition",Cognition:"Cognition",Learning:"Learning",Economy:"Economy",Evidence:"Public evidence inspector"}[name]!;
  await expect(scene.getByRole("complementary",{name:"Context inspector"}).getByRole("heading",{name:expected,exact:true})).toBeVisible();
 }
 await scene.getByText("Architecture walkthrough",{exact:true}).click();
 for(const name of ["Genesis geometry","Governed action","Learning cycle"]){
  const button=scene.getByRole("button",{name,exact:true});await button.focus();await page.keyboard.press("Space");
  await expect(button).toHaveAttribute("aria-pressed","true");await expect(scene.getByRole("status")).not.toBeEmpty();
  await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
 }
 // Creator/profit walkthroughs live with the Economic Metabolism lanes (#flywheel); the shared
 // walkthrough state keeps them in sync with the organism, which never draws a lane trace.
 const economy=page.getByRole("region",{name:"Economic metabolism"});
 for(const name of ["Creator allocation","Profit allocation"]){
  const button=economy.getByRole("button",{name,exact:true});await button.focus();await page.keyboard.press("Space");
  await expect(button).toHaveAttribute("aria-pressed","true");await expect(economy.getByRole("status")).not.toBeEmpty();
  await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
 }
});
test("selected event cannot silently reappear after interruption or record replacement",async({page})=>{
 await page.clock.install();
 const at=new Date(Date.now()-1000).toISOString();
 const record={id:"test-closure-record",at,agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",summary:"Test-only original record",evidence:"VERIFIED"};
 const payload={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision:"d".repeat(40),events:[record]};
 let mode="SNAPSHOT",data=payload;
 await page.route("**/api/overview",r=>mode==="OFFLINE"?r.fulfill({status:503,body:"Unavailable"}):r.fulfill({json:{mode,data}}));
 await page.goto("/");const scene=sceneOf(page);
 await scene.getByRole("button",{name:"Evidence",exact:true}).click();
 await scene.getByLabel("Event record").selectOption(record.id);
 await expect(scene).toContainText("Test-only original record");
 data={...payload,events:[{...record,summary:"Test-only replacement"}]};
 await page.clock.fastForward(15000);
 await expect(scene.getByLabel("Event record")).toHaveValue("");
 await expect(scene).not.toContainText("Test-only replacement");
 await scene.getByLabel("Event record").selectOption(record.id);
 await expect(scene).toContainText("Test-only replacement");
 mode="OFFLINE";await page.clock.fastForward(15000);
 await expect(scene).toContainText("UNAVAILABLE · The public projection could not be retrieved.");
 await expect(scene.getByLabel("Event record")).toHaveCount(0);
 mode="SNAPSHOT";await page.clock.fastForward(15000);
 await expect(scene.getByLabel("Event record")).toHaveValue("");
 await expect(scene).not.toContainText("Test-only replacement");
});
test("scene settles at idle; measure finite policy animation frame intervals",async({page},info)=>{
 await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
 await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/");
 const scene=sceneOf(page);
 await scene.scrollIntoViewIfNeeded();
 await expect.poll(()=>scene.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length)).toBe(0);
 const idle=await scene.evaluate(async el=>{
  let added=0;const obs=new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n instanceof Element&&(n.matches("[data-evidence-impulse],[data-policy-motion]")||n.querySelector("[data-evidence-impulse],[data-policy-motion]")))added++;});
  obs.observe(el,{childList:true,subtree:true});
  const samples=[];for(let i=0;i<5;i++){samples.push(el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length);await new Promise(r=>setTimeout(r,400));}
  obs.disconnect();return {samples,added};
 });
 expect(idle.samples).toEqual([0,0,0,0,0]);expect(idle.added).toBe(0);
 await scene.getByText("Architecture walkthrough",{exact:true}).click();
 const metrics=await scene.evaluate(async el=>{
  const button=Array.from(el.querySelectorAll("button")).find(b=>b.textContent==="Genesis geometry")!;
  const intervals:number[]=[];let last=0,start=0;
  await new Promise<void>(resolve=>{
   requestAnimationFrame(t=>{last=t;start=t;button.click();
    const frame=(now:number)=>{intervals.push(now-last);last=now;if(now-start<1200)requestAnimationFrame(frame);else resolve();};
    requestAnimationFrame(frame);
   });
  });
  const sorted=intervals.slice().sort((a,b)=>a-b);
  return {frames:intervals.length,p95Ms:sorted[Math.max(0,Math.ceil(sorted.length*.95)-1)],meanMs:intervals.reduce((a,b)=>a+b,0)/intervals.length,maxMs:Math.max(...intervals),running:el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length};
 });
 expect(metrics.frames).toBeGreaterThan(0);expect(metrics.running).toBe(0);
 const report={profile:info.project.name,viewport:page.viewportSize(),idle,metrics};
 console.log("IV_SCOPED_FRAME_MEASUREMENT "+JSON.stringify(report));
 await info.attach("iv-frame-measurement",{body:JSON.stringify(report),contentType:"application/json"});
 // Headless CI measures frame scheduling, not device/GPU throughput. No invented hardware FPS gate.
});
test("intake through verified batch and DOM renderer deduplicates and never replays reconnect",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});
 // Test-only intercepted localhost document; never relax the application's production CSP.
 await page.route("**/__iv-closure-harness",r=>r.fulfill({contentType:"text/html",body:'<style>body{margin:0}svg{display:block;width:300px;height:300px}</style><svg viewBox="0 0 360 330"><g id="layer"/></svg>'}));
 await page.goto("/__iv-closure-harness");
 const files={intake:readFileSync("lib/living-economy-evidence.mjs","utf8"),playback:readFileSync("lib/living-economy-playback.mjs","utf8"),renderer:readFileSync("lib/living-economy-renderer.mjs","utf8")};
 const result=await page.evaluate(async ({intake,playback,renderer})=>{
  const url=(s:string)=>URL.createObjectURL(new Blob([s],{type:"text/javascript"}));
  const i=await import(url(intake)),purl=url(playback),p=await import(purl),r=await import(url(renderer.replace("./living-economy-playback.mjs",purl)));
  const layer=document.querySelector("#layer") as SVGGElement;
  let visible=false;const binding=r.bindSvgMotion(layer,{mode:"CURRENT",onVisibility(v:boolean){visible=v;}});
  try{
   for(let j=0;j<20&&!visible;j++)await new Promise(resolve=>setTimeout(resolve,30));
   if(!visible)throw Error("renderer never intersected");
   const t=Date.now()-4000,iso=(n:number)=>new Date(n).toISOString(),rev="a".repeat(40);
   const domain={cognition:{status:"CURRENT"}},fresh=(v:string,n:number)=>n-Date.parse(v)<=120000&&Date.parse(v)<=n;
   const event=(id:string,n:number)=>({id,at:iso(n),agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",evidence:"VERIFIED"});
   let state=i.createVisualIntake(),motion=p.createMotionState();
   const counts:number[]=[];
   async function tick(at:number,events:any[],online=true){
    const read=online?{mode:"CONNECTED",data:{publishedAt:iso(at),sourceRevision:rev,events}}:null;
    const next=i.advanceVisualIntake(state,read,at,domain,fresh);state=next.state;
    if(!read){binding.clear();counts.push(0);return;}
    const v={version:"iv.visual-recording.v1",id:"test-closure-batch",kind:"CURRENT_BATCH",evidenceClass:"PAPER",sourceRevision:rev,publishedAt:iso(at),provenanceRef:"test-only",events};
    const raw=JSON.stringify(v),digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));
    const sha256=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,"0")).join("");
    const verified=await p.verifyVisualRecording(raw,{...v,sha256});if(!verified.ok)throw Error(verified.reason);
    const frame=p.currentMotionFrame(motion,verified.recording,next.candidates,domain,at,fresh);motion=frame.state;
    counts.push(binding.submit(frame.impulses));
    if(frame.impulses.length)counts.push(binding.submit(frame.impulses));
   }
   const first=event("test-base",t),second=event("test-new",t+500),backlog=event("test-backlog",t+1500);
   await tick(t,[first]);
   await tick(t+1000,[first,second]);
   await tick(t+1000,[first,second]);
   await tick(t+1200,[],false);
   await tick(t+2000,[first,second,backlog]);
   await tick(t+3000,[first,second,backlog,event("test-new-after-baseline",t+2500)]);
   await new Promise(resolve=>setTimeout(resolve,650));
   return {counts,active:binding.activeCount(),nodes:layer.querySelectorAll("[data-evidence-impulse]").length};
  }finally{binding.dispose();}
 },files);
 expect(result.counts).toEqual([0,1,0,0,0,0,1,0]);expect(result.active).toBe(0);expect(result.nodes).toBe(0);
});

test("legacy public endpoints cannot expose bundled synthetic telemetry",async({request})=>{
 const asset=await request.get("/data/snapshot.json");expect(asset.status()).toBe(404);
 for(const path of ["events","agents","market/candidates","positions","trades","decisions","research/runs"]){
  const res=await request.get("/api/public/"+path);expect(res.status()).toBe(200);
  const v=await res.json();expect(v.freshness).toBe("UNAVAILABLE");
  expect(path==="events"?v.data.events:v.data).toEqual([]);
 }
 const res=await request.get("/api/public/overview"),v=await res.json();
 expect(v.data.overview.data_quality).toBe("UNAVAILABLE");
 expect(v.data.overview.realized_pnl_cents).toBeNull();
 expect(v.data.overview.operating_capital_cents).toBeNull();
});
