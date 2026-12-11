import {expect,test} from "@playwright/test";
const routes=["/","/observatory","/desk/research","/agents","/economy","/desk","/desk/decisions","/desk/ecosystem","/desk/market","/desk/memetic","/desk/positions","/docs","/explorer","/research","/system","/treasury"];
test("primary navigation, eight components and no fabricated data",async({page})=>{
 await page.route("**/api/overview",r=>r.fulfill({json:{mode:"UNAVAILABLE",reason:"MISSING"}}));
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toContainText(/THE\s*FOURTH/);
 await expect(page.locator("#identity")).toBeVisible();await expect(page.locator("#flywheel")).toBeVisible();
 await expect(page.locator(".iv-status")).toContainText("UNAVAILABLE");
 const isMobile=(page.viewportSize()?.width??1440)<=768;
 const go=async(name)=>{ if(isMobile) await page.getByRole("button",{name:"Menu",exact:true}).click(); await page.getByRole("link",{name,exact:true}).click(); };
 await go("Observatory");
 await expect(page.locator("[data-observatory-module]")).toHaveCount(7);
 await go("Agents");
 for(const id of ["entities","performance","activity"])await expect(page.locator("#"+id)).toBeVisible();
 await expect(page.getByText("No verified time series for this selection.")).toBeVisible();
 await page.getByRole("button",{name:"REAL",exact:true}).click();
 await expect(page.locator(".iv-scope-note")).toContainText("Only verified real");
 await go("Economy");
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
 // Every capability stage is labelled, and no venue may show a number while the projection is missing.
 await expansion.getByText("How to read capability stages",{exact:true}).click();
 for(const stage of ["Observation scope","Operationally qualified","Partially implemented","Planned"])
  await expect(expansion.locator(".iv-class").filter({hasText:stage}).first()).toBeVisible();
 // All five evolution horizons are listed statically.
 const items=expansion.getByRole("list",{name:"Evolution horizons"}).locator("li");
 for(const horizon of ["GENESIS","EXPANSION","DIMENSION","CONVERGENCE","AUTONOMY"])
  await expect(items.filter({hasText:horizon})).toBeVisible();
 // The venue scope table lists every venue without inventing metrics.
 await expansion.getByText("Venue scope and evidence boundaries",{exact:true}).click();
 await expect(expansion.locator(".iv-landing-venues")).toBeVisible();
 expect(await expansion.locator(".iv-landing-venues tbody tr").count()).toBe(6);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
test("venue scope table lists every venue without inventing metrics",async({page})=>{
 await page.goto("/");
 const expansion=page.locator("#expansion");
 await expansion.getByText("Venue scope and evidence boundaries",{exact:true}).click();
 await expect(expansion.locator(".iv-landing-venues")).toBeVisible();
 // Every listed venue carries its capability class and boundary; no metric is invented without evidence.
 for(const venue of ["Montra launches & secondary markets","Elysium decentralized spot markets","Additional Elysium launchpads",
  "HyperCore perpetual markets","Cross-market opportunity discovery","Multi-venue portfolio intelligence"])
  await expect(expansion.getByText(venue)).toBeVisible();
 await expect(expansion.getByText("Venue names describe market classes the architecture is built to address. No integration, partnership, coverage or trading activity is asserted beyond the published projection.")).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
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

test("archive Treasury leaves missing automation and action counts unverified", async ({ page }) => {
  await page.goto("/treasury");
  await expect(page.getByRole("heading", { name: "Treasury Observatory" })).toBeVisible();
  await expect(page.getByText("UNVERIFIED", { exact: true })).toHaveCount(2);
  await expect(page.getByText("ACTIVE", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Actions", { exact: true }).locator("..")).toContainText("—");
});
