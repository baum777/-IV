import {expect,test} from "@playwright/test";
const routes=["/","/agents","/economy","/desk","/desk/decisions","/desk/ecosystem","/desk/market","/desk/memetic","/desk/positions","/docs","/explorer","/research","/system","/treasury"];
test("primary navigation, seven components and no fabricated data",async({page})=>{
 await page.route("**/api/overview",r=>r.fulfill({json:{mode:"UNAVAILABLE",reason:"MISSING"}}));
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toContainText("Intelligence creates value.");
 await expect(page.locator("#identity")).toBeVisible();await expect(page.locator("#flywheel")).toBeVisible();
 await expect(page.locator(".iv-status")).toContainText("UNAVAILABLE");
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
