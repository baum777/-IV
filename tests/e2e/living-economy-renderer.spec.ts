import {test,expect} from "@playwright/test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";

// Test-only offline DOM harness. The actual SHA-256 WebCrypto contract is covered by node unit tests.
// No fixture route, trust descriptor or synthetic event is shipped in the app.
const playback=readFileSync("lib/living-economy-playback.mjs","utf8");
const renderer=readFileSync("lib/living-economy-renderer.mjs","utf8");
for(const [width,cap] of [[320,12],[1440,32]] as const){
 test("bounded isolated SVG lifecycle at "+width+"px",async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}svg{display:block;width:100%;max-width:500px;height:auto}</style><svg viewBox="0 0 360 330"><g id="layer"/></svg><div style="height:2000px"></div>');
  await page.exposeFunction("fixtureSha256",(bytes:number[])=>Array.from(createHash("sha256").update(Buffer.from(bytes)).digest()));
  await page.evaluate(async ({playback,renderer})=>{
   const w=window as any;
   if(!crypto.subtle)Object.defineProperty(crypto,"subtle",{value:{digest:async (algorithm:string,bytes:Uint8Array)=>{if(algorithm!=="SHA-256")throw Error("wrong algorithm");return Uint8Array.from(await w.fixtureSha256(Array.from(bytes))).buffer;}}});
   const pbURL=URL.createObjectURL(new Blob([playback],{type:"text/javascript"}));
   const pb=await import(pbURL);
   const rendererURL=URL.createObjectURL(new Blob([renderer.replace("./living-economy-playback.mjs",pbURL)],{type:"text/javascript"}));
   const {bindSvgMotion}=await import(rendererURL);
   let visible=false;const binding=bindSvgMotion(document.querySelector("#layer"),{onVisibility(v:boolean){visible=v;}});
   const now="2026-12-09T04:30:00.000Z";
   const events=Array.from({length:32},(_,i)=>({id:"test-"+i,at:now,agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",evidence:"VERIFIED"}));
   const v={version:"iv.visual-recording.v1",id:"test-recording",kind:"REPLAY",evidenceClass:"PAPER",sourceRevision:"a".repeat(40),publishedAt:now,provenanceRef:"test-only",events};
   const raw=JSON.stringify(v),bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));
   const sha256=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,"0")).join("");
   const r=await pb.verifyVisualRecording(raw,{...v,sha256});if(!r.ok)throw Error(r.reason);
   const commands=()=>pb.replayFrame(pb.replayCommand(pb.createReplay(r.recording),"PLAY"),0,{limit:32}).impulses;
   w.h={visible:()=>visible,count:()=>binding.activeCount(),submit:()=>binding.submit(commands()),dispose:()=>binding.dispose()};
  },{playback,renderer});
  await page.waitForFunction(()=> (window as any).h?.visible());
  expect(await page.evaluate(()=> (window as any).h.count())).toBe(0);
  expect(await page.evaluate(()=> (window as any).h.submit())).toBe(cap);
  expect(await page.evaluate(()=> (window as any).h.count())).toBe(cap);
  expect(await page.evaluate(()=> (window as any).h.submit())).toBe(0);
  await expect(page.locator("[data-evidence-impulse]")).toHaveCount(0,{timeout:3000});
  expect(await page.evaluate(()=> (window as any).h.count())).toBe(0);
  expect(await page.evaluate(()=> (window as any).h.submit())).toBe(cap);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.waitForFunction(()=> (window as any).h.count()===0);
  expect(await page.evaluate(()=> (window as any).h.submit())).toBe(0);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await expect.poll(()=>page.evaluate(()=> (window as any).h.visible())).toBe(true);
  await page.waitForTimeout(100);
  expect(await page.evaluate(()=> (window as any).h.submit())).toBe(cap);
  await page.evaluate(()=>scrollTo(0,2000));
  await page.waitForFunction(()=>!(window as any).h.visible()&&(window as any).h.count()===0);
  expect(await page.evaluate(()=> (window as any).h.submit())).toBe(0);
  await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=> (window as any).h.visible());
  expect(await page.evaluate(()=> (window as any).h.count())).toBe(0);
  expect(await page.evaluate(()=> (window as any).h.submit())).toBe(cap);
  await page.evaluate(()=> (window as any).h.dispose());
  await expect(page.locator("[data-evidence-impulse]")).toHaveCount(0);
 });
}
