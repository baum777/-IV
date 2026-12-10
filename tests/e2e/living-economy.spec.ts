import {test,expect} from "@playwright/test";

test.describe("IV-LP-011 living economy structural and interaction gates",()=>{
 test("static architecture is usable without projection or motion",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
  await page.goto("/");
  const scene=page.getByRole("region",{name:"The cognitive organism"});
  await expect(scene).toBeVisible();
  for(const name of ["Perception","Cognition","Authority","Execution","Learning","Economy"]){
   await expect(scene.getByRole("term").filter({hasText:new RegExp("^"+name+"$")})).toBeVisible();
  }
  for(const [id,name] of [["M01","FIRE"],["M02","WATER"],["M03","AIR"],["M04","EARTH"]]){
   const owners=scene.getByLabel("Four canonical identities");
   await expect(owners.getByText(id,{exact:true})).toBeVisible();
   await expect(owners.getByText(name,{exact:true})).toBeVisible();
  }
  const a=scene.getByRole("region",{name:"Eligible creator revenue"});
  const b=scene.getByRole("region",{name:"Qualified external net profit"});
  await expect(a).toContainText("Total allocation: 100%");
  await expect(b).toContainText("Total allocation: 100%");
  for(const p of ["20%","56%","16%","8%"])await expect(a.getByText(p,{exact:true})).toBeVisible();
  for(const p of ["40%","10%","35%","15%"])await expect(b.getByText(p,{exact:true})).toBeVisible();
  await expect(b).toContainText("Paper PnL never qualifies.");
  await expect(scene).toHaveAttribute("data-replay-state","inactive");
  await expect(scene).toHaveAttribute("data-current-motion-state","inactive");
  if((page.viewportSize()?.width??1440)>768)await expect(scene.getByRole("img")).toHaveAccessibleName("Six organs of the cognitive economy");
  await expect(scene.getByRole("heading",{name:"How the system works"})).toBeVisible();
 });
 test("keyboard explorer, unavailable evidence and 320px width",async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
  await page.goto("/");
  const scene=page.getByRole("region",{name:"The cognitive organism"});
  const evidence=scene.getByRole("button",{name:"Evidence",exact:true});
  await evidence.focus();
  await page.keyboard.press("Enter");
  await expect(evidence).toHaveAttribute("aria-pressed","true");
  await expect(scene.getByRole("heading",{name:"Public evidence inspector"})).toBeVisible();
  await expect(scene).toContainText("UNAVAILABLE · The public projection could not be retrieved.");
  await expect(scene.getByText("Source revision",{exact:true})).toBeVisible();
  await expect(scene.getByText("Published at",{exact:true})).toBeVisible();
  const overflow=await scene.evaluate(el=>el.scrollWidth>el.clientWidth+1);
  expect(overflow).toBe(false);
  const pageOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
  expect(pageOverflow).toBe(false);
  await scene.getByRole("button",{name:"Learning",exact:true}).click();
  await expect(scene.getByRole("heading",{name:"Learning / architecture"})).toBeVisible();
 });
});

test("policy walkthrough is explicit, finite and independent of projection",async({page})=>{
 await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.goto("/");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
 await scene.getByRole("button",{name:"Genesis geometry"}).click();
 await expect(scene.getByRole("status")).toContainText("Point → line → triangle → tetrahedron");
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(1);
 await expect.poll(()=>scene.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length),{timeout:3000}).toBe(0);
 await scene.getByRole("button",{name:"Creator allocation"}).click();
 await expect(scene.getByRole("region",{name:"Eligible creator revenue"})).toHaveAttribute("data-policy-focus","true");
 await expect(scene.getByRole("region",{name:"Qualified external net profit"})).not.toHaveAttribute("data-policy-focus","true");
 await scene.getByRole("button",{name:"Profit allocation"}).click();
 await expect(scene.getByRole("status")).toContainText("Paper PnL is excluded");
 await expect(scene.getByRole("region",{name:"Qualified external net profit"})).toHaveAttribute("data-policy-focus","true");
 await scene.getByRole("button",{name:"Evidence",exact:true}).click();
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
 await expect(scene).toContainText("No eligible published event records");
});

test("reduced motion preserves walkthrough and disables overlays",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
 await page.goto("/");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 await scene.getByRole("button",{name:"Genesis geometry"}).click();
 await expect(scene.getByRole("status")).toContainText("Four equivalent identities");
 await expect(scene.locator("[data-policy-motion]")).toBeHidden();
 if((page.viewportSize()?.width??1440)>768)await expect(scene.getByRole("img")).toBeVisible();
 else await expect(scene.getByRole("heading",{name:"How the system works"})).toBeVisible();
 expect(await scene.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length)).toBe(0);
});

test("published evidence records retain scope and source; never trigger motion",async({page})=>{
 const at=new Date(Date.now()-1000).toISOString();
 const sourceRevision="a".repeat(40);
 const data={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision,
   events:[{id:"fixture-record-1",at,agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",summary:"Test-only synthetic fixture",evidence:"VERIFIED"},
           {id:"fixture-record-2",at,agent:"M02",source:"NATIVE",scope:"PAPER",stage:"DECISION",summary:"Pending test-only fixture",evidence:"PENDING"}]};
 await page.route("**/api/overview",route=>route.fulfill({json:{mode:"SNAPSHOT",data}}));
 await page.goto("/");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 await scene.getByRole("button",{name:"Evidence",exact:true}).click();
 await expect(scene).toContainText(sourceRevision);
 await scene.getByLabel("Event record").selectOption("fixture-record-1");
 await expect(scene).toContainText("NATIVE · PAPER");
 await expect(scene).toContainText("Test-only synthetic fixture");
 await expect(scene.getByLabel("Event record").locator('option[value="fixture-record-2"]')).toHaveCount(0);
 await scene.getByLabel("Agent",{exact:true}).selectOption("M02");
 await expect(scene).toContainText("No eligible published event records");
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
});

test("independent domains preserve static policy during stale and invalid projections",async({page})=>{
 const t=Date.now(),iso=(x:number)=>new Date(x).toISOString();
 const at=iso(t-1000);
 const data={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision:"b".repeat(40),
  market:{observedAt:at},
  lifecycles:{market:{state:"LIVE",observedAt:at},cognition:{state:"WAITING",observedAt:at},economy:{state:"BLOCKED",observedAt:at},publication:{state:"LIVE",observedAt:at},knowledge:{state:"LIVE",observedAt:iso(t-130000)}}};
 await page.route("**/api/overview",route=>route.fulfill({json:{mode:"CONNECTED",data}}));
 await page.goto("/");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 await expect(scene.locator('[data-domain="market"]')).toHaveAttribute("data-liveness","CURRENT");
 await expect(scene.locator('[data-domain="knowledge"]')).toHaveAttribute("data-liveness","STALE");
 await expect(scene.locator('[data-domain="cognition"]')).toHaveAttribute("data-liveness","INACTIVE");
 await expect(scene.locator('[data-domain="finance"]')).toHaveAttribute("data-liveness","UNVERIFIED");
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
 await expect(scene).toHaveAttribute("data-current-motion-state","inactive");
 await page.unroute("**/api/overview");
 await page.route("**/api/overview",route=>route.fulfill({json:{mode:"CONNECTED",data:{...data,sourceRevision:"invalid"}}}));
 await page.reload();
 await expect(scene.locator('[data-domain="market"]')).toHaveAttribute("data-liveness","INVALID");
 await expect(scene.getByRole("region",{name:"Eligible creator revenue"})).toBeVisible();
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
 await expect(scene).toHaveAttribute("data-replay-state","inactive");
});

test("playback availability is explicit and cannot substitute historical evidence",async({page})=>{
 const at=new Date(Date.now()-1000).toISOString();
 const data={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision:"c".repeat(40),
 events:[{id:"fixture-playback",at,agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",summary:"Test-only synthetic fixture",evidence:"VERIFIED"}]};
 await page.route("**/api/overview",route=>route.fulfill({json:{mode:"SNAPSHOT",data}}));
 await page.goto("/");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 await expect(scene.getByRole("link",{name:"Evidence and playback methodology"})).toHaveAttribute("href","/docs#playback");
 await expect(scene).toHaveAttribute("data-replay-state","inactive");
 await expect(scene).toHaveAttribute("data-current-motion-state","inactive");
 await expect(scene.getByRole("region",{name:"Evidence playback"})).toHaveCount(0);
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
 await expect(scene.locator("[data-evidence-layer=replay] > *, [data-evidence-layer=current] > *")).toHaveCount(0);
});

test("chapter reveal is finite, visible without motion and never repeats",async({page})=>{
 await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.goto("/");
 // Register after hydration, before scrolling the initially offscreen chapter into view.
 const chapter=page.locator("#flywheel-title");
 await expect(chapter).toHaveAttribute("data-iv-architecture-reveal","");
 await page.evaluate(()=>{
  const el=document.querySelector("#flywheel-title")!;
  const original=el.animate.bind(el);
  (window as any).__ivRevealCount=0;
  el.animate=((...args:Parameters<Element["animate"]>)=>{(window as any).__ivRevealCount++;return original(...args);}) as Element["animate"];
 });
 await chapter.scrollIntoViewIfNeeded();
 await expect.poll(()=>page.evaluate(()=> (window as any).__ivRevealCount)).toBe(1);
 await expect.poll(()=>chapter.evaluate(el=>el.getAnimations().length),{timeout:3000}).toBe(0);
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.waitForTimeout(100);
 await chapter.scrollIntoViewIfNeeded();
 await page.waitForTimeout(600);
 expect(await page.evaluate(()=> (window as any).__ivRevealCount)).toBe(1);
 await expect(chapter).toBeVisible();
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.reload();
 await page.locator("#proof-title").scrollIntoViewIfNeeded();
 await expect.poll(()=>page.locator("#proof-title").evaluate(el=>el.getAnimations().length)).toBe(0);
 await expect(page.locator("#proof-title")).toBeVisible();
});
