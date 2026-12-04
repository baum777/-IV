import { expect,test } from "@playwright/test";

const projection = () => {
  const end = Date.now(), period = 10800000, slot = Math.floor(end/period)*period;
  const stamp = new Date(end).toISOString();
  return {version:"tatd.public-observatory.v2", sourceRevision:"b".repeat(40), publishedAt:stamp, agents:[],events:[],health:[],
    treasury:{scope:"PAPER",state:"STANDBY",observedAt:stamp,intervalSeconds:10800,schedule:"CURRENT",
      nextEvaluationAt:new Date(slot+period).toISOString(), completed:1,deferred:1,blocked:0,lastOutcome:"DEFERRED",
      capital:{asset:"HYPE",decimals:18,protectedReserveAtomic:"10000000000000000001"},
      history:[{id:"D10-fixture",scheduledAt:new Date(slot).toISOString(),evaluatedAt:stamp,
        outcome:"DEFERRED",evidence:"SIMULATED",reason:"PROTECTED_90_DAY_RESERVE",transactions:[]}]}
  };
};
test("unavailable Treasury shows architectural cadence without current activity",async({page,request})=>{
  const response=await request.get("/api/overview");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect((await request.post("/api/overview")).status()).toBe(405);
  await page.route("**/api/overview", route=>route.fulfill({json:{mode:"UNAVAILABLE",reason:"MISSING"}}));
  await page.goto("/economy");
  await expect(page.getByRole("heading",{name:"Treasury settlement cycle"})).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const allocationTextFits = await page.locator(".iv-sustain-hero").evaluate(hero => {
    const percentage = document.createRange();
    percentage.selectNodeContents(hero.querySelector("strong")!);
    return percentage.getBoundingClientRect().right <= hero.querySelector("h3")!.getBoundingClientRect().left;
  });
  expect(allocationTextFits).toBe(true);
  await expect(page.locator(".iv-treasury")).toContainText("UNAVAILABLE");
  await expect(page.locator(".iv-cycle-status .iv-pair").filter({hasText:"Countdown"}).locator("dd")).toHaveText("—");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
test("controlled Treasury shows exact PAPER amounts, expandable history and freshness",async({page})=>{
  await page.clock.install();
  await page.route("**/api/overview", route=>route.fulfill({json:{mode:"CONNECTED",data:projection()}}));
  await page.goto("/economy");
  await expect(page.locator(".iv-treasury")).toContainText("PAPER · CONTROLLED");
  await expect(page.locator(".iv-cycle-status .iv-pair").filter({hasText:"Countdown"}).locator("dd")).toHaveText(/^\d\d:\d\d:\d\d$/);
  await page.getByText("Treasury capital and cycle totals",{exact:true}).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("10.000000000000000001 HYPE",{exact:true})).toBeVisible();
  await page.getByText("Settlement history",{exact:true}).click();
  await page.getByText(/DEFERRED · SIMULATED/).click();
  await expect(page.getByText("PROTECTED_90_DAY_RESERVE",{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});
test("historical and stale projections never display a live countdown",async({page})=>{
  let stale=false;
  await page.route("**/api/overview",route=>{
    const data=projection();
    if(stale) {
      data.publishedAt=new Date(Date.now()-180000).toISOString();
      data.treasury.observedAt=data.publishedAt;
      data.treasury.history[0].evaluatedAt=data.publishedAt;
    }
    return route.fulfill({json:{mode:stale?"CONNECTED":"SNAPSHOT",data}});
  });
  await page.goto("/economy");
  await expect(page.locator(".iv-treasury")).toContainText("HISTORICAL");
  await expect(page.locator(".iv-cycle-status .iv-pair").filter({hasText:"Countdown"}).locator("dd")).toHaveText("—");
  stale=true;
  await page.reload();
  await expect(page.locator(".iv-treasury")).toContainText("UNAVAILABLE");
  await expect(page.locator(".iv-treasury")).not.toContainText("PAPER · CONTROLLED");
});
