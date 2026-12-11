import {test,expect} from "@playwright/test";

test.describe("IV-LP-012 organism and metabolism structure",()=>{
 test("static architecture is usable without projection or motion",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
  await page.goto("/");
  const organism=page.getByRole("region",{name:"The cognitive organism"});
  await expect(organism).toBeVisible();
  await organism.getByText("Read the complete architecture / six-organ text alternative",{exact:true}).click();
  for(const name of ["Perception","Cognition","Authority","Execution","Learning","Economy"]){
   await expect(organism.locator(".iv-anatomy-text-grid").getByRole("heading",{name,exact:true})).toBeVisible();
  }
  const identities=organism.getByRole("region",{name:"Four canonical identities"});
  for(const [id,name] of [["M01","FIRE"],["M02","WATER"],["M03","AIR"],["M04","EARTH"]]){
   await expect(identities.getByText(id,{exact:true})).toBeVisible();
   await expect(identities.getByText(name,{exact:true})).toBeVisible();
  }
  await expect(organism.getByRole("heading",{name:"How the system works"})).toBeVisible();
  await expect(organism).toHaveAttribute("data-replay-state","inactive");
  await expect(organism).toHaveAttribute("data-current-motion-state","inactive");
  if((page.viewportSize()?.width??1440)>768)await expect(organism.getByRole("group",{name:"Six organs of the cognitive economy"})).toHaveAccessibleName("Six organs of the cognitive economy");
  const economy=page.getByRole("region",{name:"Economic metabolism"});
  await expect(economy).toBeVisible();
  const a=economy.getByRole("region",{name:"Eligible creator revenue"});
  const b=economy.getByRole("region",{name:"Qualified external net profit"});
  await expect(a).toContainText("Total allocation: 100%");
  await expect(b).toContainText("Total allocation: 100%");
  for(const p of ["20%","56%","16%","8%"])await expect(a.getByText(p,{exact:true})).toBeVisible();
  for(const p of ["40%","10%","35%","15%"])await expect(b.getByText(p,{exact:true})).toBeVisible();
  await expect(b).toContainText("Paper PnL never qualifies.");
  await expect(b.getByRole("heading",{name:"Qualified external net profit"})).toBeVisible();
 });
 test("keyboard explorer, unavailable evidence and 320px width",async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
  await page.goto("/");
  const organism=page.getByRole("region",{name:"The cognitive organism"});
  const evidence=organism.getByRole("button",{name:"Evidence",exact:true});
  await evidence.focus();
  await page.keyboard.press("Enter");
  await expect(evidence).toHaveAttribute("aria-pressed","true");
  await expect(organism.getByRole("heading",{name:"Public evidence inspector"})).toBeVisible();
  await expect(organism).toContainText("UNAVAILABLE · INTERRUPTED");
  await expect(organism.getByText("Source revision",{exact:true})).toBeVisible();
  await expect(organism.getByText("Published at",{exact:true})).toBeVisible();
  const overflow=await organism.evaluate(el=>el.scrollWidth>el.clientWidth+1);
  expect(overflow).toBe(false);
  const pageOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
  expect(pageOverflow).toBe(false);
  await organism.getByRole("navigation",{name:"System explorer"}).getByRole("button",{name:"Learning",exact:true}).click();
  await expect(organism.getByRole("complementary",{name:"Context inspector"}).getByRole("heading",{name:"Learning",exact:true})).toBeVisible();
 });
 test("policy walkthrough is explicit, finite and independent of projection",async({page})=>{
  await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  const organism=page.getByRole("region",{name:"The cognitive organism"});
  await expect(organism.locator("[data-policy-motion]")).toHaveCount(0);
  await organism.getByText("Architecture walkthrough",{exact:true}).click();
  await organism.getByRole("button",{name:"Genesis geometry"}).click();
  await expect(organism.getByRole("status")).toContainText("Point → line → triangle → tetrahedron");
  await expect(organism.locator("[data-policy-motion]")).toHaveCount(1);
  await expect.poll(()=>organism.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length),{timeout:3000}).toBe(0);
  const economy=page.getByRole("region",{name:"Economic metabolism"});
  await expect(economy.getByRole("region",{name:"Eligible creator revenue"})).not.toHaveAttribute("data-policy-focus","true");
  await expect(economy.getByRole("region",{name:"Qualified external net profit"})).not.toHaveAttribute("data-policy-focus","true");
  await economy.getByRole("button",{name:"Creator allocation"}).click();
  await expect(economy.getByRole("region",{name:"Eligible creator revenue"})).toHaveAttribute("data-policy-focus","true");
  await expect(economy.getByRole("region",{name:"Qualified external net profit"})).not.toHaveAttribute("data-policy-focus","true");
  await expect(economy.getByRole("status")).toContainText("Eligible settled creator revenue → developer and operating pool");
  await economy.getByRole("button",{name:"Profit allocation"}).click();
  await expect(economy.getByRole("status")).toContainText("Paper PnL is excluded");
  await expect(economy.getByRole("region",{name:"Qualified external net profit"})).toHaveAttribute("data-policy-focus","true");
  await organism.getByRole("button",{name:"Evidence",exact:true}).click();
  await expect(economy.locator("[data-policy-motion]")).toHaveCount(0);
  await expect(organism.locator("[data-policy-motion]")).toHaveCount(0);
  await expect(organism).toContainText("No eligible published event records");
});
 test("reduced motion preserves walkthrough and disables overlays",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
  await page.goto("/");
  const organism=page.getByRole("region",{name:"The cognitive organism"});
  await organism.getByText("Architecture walkthrough",{exact:true}).click();
  await organism.getByRole("button",{name:"Genesis geometry"}).click();
  await expect(organism.getByRole("status")).toContainText("Four equivalent identities");
  await expect(organism.locator("[data-policy-motion]")).toBeHidden();
  if((page.viewportSize()?.width??1440)>768)await expect(organism.getByRole("group",{name:"Six organs of the cognitive economy"})).toBeVisible();
  else await expect(organism.getByRole("heading",{name:"How the system works"})).toBeVisible();
  expect(await organism.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length)).toBe(0);
 });
 test("published evidence records retain scope and source; never trigger motion",async({page})=>{
  const at=new Date(Date.now()-1000).toISOString();
  const sourceRevision="a".repeat(40);
  const data={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision,
    events:[{id:"fixture-record-1",at,agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",summary:"Test-only synthetic fixture",evidence:"VERIFIED"},
            {id:"fixture-record-2",at,agent:"M02",source:"NATIVE",scope:"PAPER",stage:"DECISION",summary:"Pending test-only fixture",evidence:"PENDING"}]};
  await page.route("**/api/overview",route=>route.fulfill({json:{mode:"SNAPSHOT",data}}));
  await page.goto("/");
  const organism=page.getByRole("region",{name:"The cognitive organism"});
  await organism.getByRole("button",{name:"Evidence",exact:true}).click();
  await expect(organism).toContainText(sourceRevision);
  await organism.getByLabel("Event record").selectOption("fixture-record-1");
  await expect(organism).toContainText("NATIVE · PAPER");
  await expect(organism).toContainText("Test-only synthetic fixture");
  await expect(organism.getByLabel("Event record").locator('option[value="fixture-record-2"]')).toHaveCount(0);
  await organism.getByLabel("Agent",{exact:true}).selectOption("M02");
  await expect(organism).toContainText("No eligible published event records");
  await expect(organism.locator("[data-policy-motion]")).toHaveCount(0);
 });
 test("independent domains preserve static policy during stale and invalid projections",async({page})=>{
  const t=Date.now(),iso=(x:number)=>new Date(x).toISOString();
  const at=iso(t-1000);
  const data={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision:"b".repeat(40),
   market:{observedAt:at},
   lifecycles:{market:{state:"LIVE",observedAt:at},cognition:{state:"WAITING",observedAt:at},economy:{state:"BLOCKED",observedAt:at},publication:{state:"LIVE",observedAt:at},knowledge:{state:"LIVE",observedAt:iso(t-130000)}}};
  await page.route("**/api/overview",route=>route.fulfill({json:{mode:"CONNECTED",data}}));
  await page.goto("/");
  const organism=page.getByRole("region",{name:"The cognitive organism"});
  await organism.getByRole("navigation",{name:"System explorer"}).getByRole("button",{name:"Evidence",exact:true}).click();
  await expect(organism.locator('[data-domain="market"]')).toHaveAttribute("data-liveness","CURRENT");
  await expect(organism.locator('[data-domain="knowledge"]')).toHaveAttribute("data-liveness","STALE");
  await expect(organism.locator('[data-domain="cognition"]')).toHaveAttribute("data-liveness","INACTIVE");
  await expect(organism.locator('[data-domain="finance"]')).toHaveAttribute("data-liveness","UNVERIFIED");
  await expect(organism.locator("[data-policy-motion]")).toHaveCount(0);
  await expect(organism).toHaveAttribute("data-current-motion-state","inactive");
  await page.unroute("**/api/overview");
  await page.route("**/api/overview",route=>route.fulfill({json:{mode:"CONNECTED",data:{...data,sourceRevision:"invalid"}}}));
  await page.reload();
  await expect(organism.locator('[data-domain="market"]')).toHaveAttribute("data-liveness","INVALID");
  await expect(page.getByRole("region",{name:"Eligible creator revenue"})).toBeVisible();
  await expect(organism.locator("[data-policy-motion]")).toHaveCount(0);
  await expect(organism).toHaveAttribute("data-replay-state","inactive");
 });
 test("playback availability is explicit and cannot substitute historical evidence",async({page})=>{
  const at=new Date(Date.now()-1000).toISOString();
  const data={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision:"c".repeat(40),
   events:[{id:"fixture-playback",at,agent:"M01",source:"NATIVE",scope:"PAPER",stage:"HYPOTHESIS",summary:"Test-only synthetic fixture",evidence:"VERIFIED"}]};
  await page.route("**/api/overview",route=>route.fulfill({json:{mode:"SNAPSHOT",data}}));
  await page.goto("/");
  const organism=page.getByRole("region",{name:"The cognitive organism"});
  await expect(organism.getByRole("link",{name:"Evidence and playback methodology"})).toHaveAttribute("href","/docs#playback");
  await expect(organism).toHaveAttribute("data-replay-state","inactive");
  await expect(organism).toHaveAttribute("data-current-motion-state","inactive");
  await expect(organism.getByRole("region",{name:"Evidence playback"})).toHaveCount(0);
  await expect(organism.locator("[data-policy-motion]")).toHaveCount(0);
  await expect(organism.locator("[data-evidence-layer=replay] > *, [data-evidence-layer=current] > *")).toHaveCount(0);
 });
 test("chapter reveal is finite, visible without motion and never repeats",async({page})=>{
  await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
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
});
