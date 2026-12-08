import {expect,test} from "@playwright/test";
const routes=["/","/observatory","/desk/research","/agents","/economy","/desk","/desk/decisions","/desk/ecosystem","/desk/market","/desk/memetic","/desk/positions","/docs","/explorer","/research","/system","/treasury"];
test("primary navigation, eight components and no fabricated data",async({page})=>{
 await page.route("**/api/overview",r=>r.fulfill({json:{mode:"UNAVAILABLE",reason:"MISSING"}}));
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toContainText(/Intelligence\s*Made Matter\./);
 await expect(page.locator("#identity")).toBeVisible();await expect(page.locator("#flywheel")).toBeVisible();
 await expect(page.locator(".iv-status")).toContainText("UNAVAILABLE");
 await page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"Observatory",exact:true}).click();
 await expect(page.locator("[data-observatory-module]")).toHaveCount(7);
 await page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"Agents"}).click();
 for(const id of ["entities","performance","activity"])await expect(page.locator("#"+id)).toBeVisible();
 await expect(page.getByText("No verified time series for this selection.")).toBeVisible();
 await page.getByRole("button",{name:"REAL",exact:true}).click();
 await expect(page.locator(".iv-scope-note")).toContainText("Only verified real");
 await page.getByRole("navigation",{name:"Main navigation"}).getByRole("link",{name:"Economy"}).click();
 for(const id of ["capital","sustainability"])await expect(page.locator("#"+id)).toBeVisible();
 await page.getByText("Public sustainability transaction register",{exact:true}).click();
 await expect(page.getByText("No published transaction records.",{exact:false})).toBeVisible();
 await expect(page.locator("main")).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
for(const route of routes)test(route+" responds",async({page})=>{
 const response=await page.goto(route);expect(response?.status()).toBe(200);
 await expect(page.locator("body")).not.toContainText("Application error");
});
test("expansion states the genesis boundary and publishes no metric without evidence",async({page})=>{
 await page.route("**/api/overview",r=>r.fulfill({json:{mode:"UNAVAILABLE",reason:"MISSING"}}));
 await page.goto("/");
 const expansion=page.locator("#expansion");
 await expect(expansion).toBeVisible();
 await expect(expansion).toContainText("Montra is our genesis.");
 await expect(expansion).toContainText("Not our boundary.");
 const picker=expansion.getByRole("group",{name:"Market universe venues"});
 const venues=["Montra launches & secondary markets","Elysium decentralized spot markets","Additional Elysium launchpads",
  "HyperCore perpetual markets","Cross-market opportunity discovery","Multi-venue portfolio intelligence"];
 // Each venue button also carries its capability stage, so the name is matched as a substring.
 for(const name of venues)await expect(picker.getByRole("button",{name})).toBeVisible();
 // Every stage is labelled, and no venue may show a number while the projection is missing.
 for(const stage of ["Observation scope","Operationally qualified","Partially implemented","Planned"])
  await expect(expansion.locator(".iv-class").filter({hasText:stage}).first()).toBeVisible();
 const empty="No current published observation for this venue. Qualification and intent are not metrics.";
 await expect(expansion.getByText(empty)).toBeVisible();
 // Selecting a venue re-renders the detail without ever inventing evidence.
 await picker.getByRole("button",{name:"HyperCore perpetual markets"}).click();
 await expect(expansion.getByRole("heading",{name:"HyperCore perpetual markets"})).toBeVisible();
 await expect(expansion).toContainText("Acquisition is not execution");
 await expect(expansion.getByText(empty)).toBeVisible();
 const horizons=expansion.getByRole("list",{name:"Evolution horizons"});
 for(const horizon of ["GENESIS","EXPANSION","DIMENSION","CONVERGENCE","AUTONOMY"])
  await expect(horizons.getByText(horizon,{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
test("expansion metrics come from the published projection and only for observed venues",async({page})=>{
 const now=Date.now(), at=(n:number)=>new Date(now+n).toISOString();
 await page.route("**/api/overview",r=>r.fulfill({json:{mode:"SNAPSHOT",data:{
  version:"tatd.public-observatory.v2",publishedAt:at(0),sourceRevision:"a".repeat(40),
  market:{observedAt:at(-2000),
   chain:{chainId:99901,height:19091656,finalizedHeight:19089772,finalizedAt:at(-3000),lagBlocks:1884,evidence:"CORROBORATED"},
   acquisition:{observations:56111,lanes:3,degradedLanes:0,kinds:[{name:"chain_head",value:566},{name:"hypercore",value:55279},{name:"montra_launch",value:266}]},
   hypercore:{contexts:55279,assets:179,observedAt:at(-1000)},
   launches:[{at:at(-2000),token:"0x533e9061746571668434e8e04933d77937660258",evidence:"PROVISIONAL"}]}
 }}}));
 await page.goto("/");
 const expansion=page.locator("#expansion"), picker=expansion.getByRole("group",{name:"Market universe venues"});
 const readings=()=>expansion.locator(".iv-venue dl").first();
 await expect(readings()).toContainText("Launch observations");
 await expect(readings()).toContainText("266");
 await expect(readings()).toContainText("19089772");
 await picker.getByRole("button",{name:"HyperCore perpetual markets"}).click();
 await expect(readings()).toContainText("55279");
 await expect(readings()).toContainText("179 assets observed");
 // A qualified scope is not a live metric, and a planned one must stay empty.
 const empty="No current published observation for this venue. Qualification and intent are not metrics.";
 for(const venue of ["Elysium decentralized spot markets","Additional Elysium launchpads","Multi-venue portfolio intelligence"]){
  await picker.getByRole("button",{name:venue}).click();
  await expect(expansion.getByText(empty)).toBeVisible();
 }
 await picker.getByRole("button",{name:"Montra launches & secondary markets"}).click();
 await expect(readings()).toContainText("266");
 await page.emulateMedia({reducedMotion:"reduce"});
 expect(await expansion.locator(".iv-map-orbit").evaluate(n=>getComputedStyle(n).animationName)).toBe("none");
 expect(await expansion.locator(".iv-map-link[data-class=OBSERVED] line").evaluate(n=>getComputedStyle(n).animationName)).toBe("none");
});
test("paper and real scopes, time filter and event drilldown",async({page})=>{
 const now=Date.now(), at=(n:number)=>new Date(now+n).toISOString();
 await page.route("**/api/overview",r=>r.fulfill({json:{mode:"SNAPSHOT",data:{
 version:"tatd.public-observatory.v2",publishedAt:at(0),sourceRevision:"a".repeat(40),
 agents:[{id:"M01",qualification:"QUALIFIED",paper:{equityAtomic:"10000000000000000000",fills:0,history:[{at:at(-7200000),equityAtomic:"9000000000000000000"},{at:at(0),equityAtomic:"10000000000000000000"}]}}],
 events:[{id:"test-event",at:at(0),agent:"M01",source:"NATIVE",scope:"PAPER",stage:"DECISION",summary:"Synthetic test evidence",evidence:"OBSERVED"}]
 }}}));
 await page.goto("/agents");
 await expect(page.getByText("10 HYPE",{exact:true}).first()).toBeVisible();
 await expect(page.getByText("Synthetic test evidence")).toBeVisible();
 await expect(page.getByRole("img",{name:/Observed Equity/})).toBeVisible();
 await page.getByRole("button",{name:"1H",exact:true}).click();
 await expect(page.locator(".iv-chart circle")).toHaveCount(1);
 await page.getByRole("button",{name:"REAL",exact:true}).click();
 await expect(page.getByText("Synthetic test evidence")).toHaveCount(0);
 await expect(page.getByText("No verified time series for this selection.")).toBeVisible();
});
test("read-only endpoint",async({request})=>{
 const r=await request.get("/api/overview");expect(r.ok()).toBeTruthy();expect(r.headers()["cache-control"]).toContain("no-store");
 expect((await request.post("/api/overview")).status()).toBe(405);
});
