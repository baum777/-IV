// SC-08D local-only browser qualification. Copy into the isolated IV tests/e2e directory.
// All responses are synthetic or the local cross-contract fixture; never publish them.
// Owner terminal report 2026-12-08: at producer 233a31445b713f1ff3c69c7eecd2faf98b8ed831,
// consumer base 5ae045eba035bc80034bb70abd9f64216a8e0497: patch PASS, 3/3 new,
// 60/60 unit, tsc PASS, cross-contract COMPATIBLE, deploymentAttested false.
// Contract SHA256 7e28c135beaaff2c3c3f4c86dfcbbb1a55efa3afb0f11ec8ea71764e2ce0ab65.
// Backend at 7b2a3996: 88 scanner, 1627 full, 164 subtests, 7 optional skips.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const unavailable = {
  schema:"tatd.montra.public-scanner.v1",classification:"ENDPOINT_OBSERVATION",
  scope:"RESEARCH_ONLY",chainId:99901,venue:"MONTRA",state:"UNAVAILABLE",
  sourceQualification:"NOT_QUALIFIED",globalUniverseComplete:false,
  decisionEligible:false,strategyPromotion:"BLOCKED",discovery:[],
  opportunities:null,monitoring:null,outcomes:null,reports:[],
};
function base(now = Date.now()) {
  return {version:"tatd.public-observatory.v2",sourceRevision:"a".repeat(40),
    publishedAt:new Date(now).toISOString(),agents:[]};
}
function rich(now = Date.now(), age = 111, conflict = false) {
  const at=(n:number)=>new Date(now+n).toISOString();
  return {...base(now),scanner:{...unavailable,state:"PARTIAL",discovery:[
    {finality:"FINALIZED",state:conflict?"CONFLICTING":age>300?"STALE":"PARTIAL",
      captures:conflict?null:1,events:conflict?null:1,assets:conflict?null:1,
      marketAt:at(-age*1000),observedAt:at(-1000),ageSeconds:age,truncated:false},
    {finality:"SEQUENCER_HEAD",state:"UNAVAILABLE",captures:null,events:null,assets:null,
      marketAt:null,observedAt:null,ageSeconds:null,truncated:false}],
    opportunities:{records:2,assets:2,frozenWatchlist:1,quarantined:0,expired:1,
      reassessmentRequired:1,unknownRiskAtFreeze:2,qualified:0,latestFrozenAt:at(-50000),truncated:false},
    monitoring:{required:1,quarantined:0,unavailable:1},
    outcomes:{state:"PARTIAL",horizons:[{horizonSeconds:300,recorded:1,referenceObserved:1,incomplete:0}],
      truncated:false,executableReturnsAvailable:false},
    reports:[{reportRef:"b".repeat(64),recordedAt:at(-1000),horizonSeconds:300,sampleSize:2,
      referenceObserved:1,primaryReferences:1,incomplete:0,unrecorded:1,minimumSampleMet:false}]}};
}
const panel=(page:Page)=>page.getByRole("region",{name:"Market perception & scientific research"});
const metric=(page:Page,label:string)=>panel(page).locator(".iv-metric").filter({
  has:page.getByText(label,{exact:true})}).locator("strong");
async function open(page:Page,response:unknown) {
  await page.route("**/api/overview",r=>r.fulfill({json:response}));
  await page.goto("/observatory");
  await expect(panel(page)).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
}
async function layout(page:Page) {
  await panel(page).scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(await panel(page).evaluate(n=>n.scrollWidth<=n.clientWidth+1)).toBe(true);
}
async function shot(page:Page,name:string) {
  await panel(page).screenshot({path:test.info().outputPath(name+".png"),animations:"disabled"});
}
test("legacy and explicit unavailable projections do not invent counts",async({page})=>{
  let data:unknown=base();
  await page.route("**/api/overview",r=>r.fulfill({json:{mode:"SNAPSHOT",data}}));
  await page.goto("/observatory");
  await expect(page.locator(".iv-status")).toContainText("SNAPSHOT");
  await expect(panel(page)).toContainText("Scanner evidence unavailable.");
  await expect(panel(page).locator(".iv-metric")).toHaveCount(0);
  data={...base(),scanner:unavailable};
  await page.reload();
  await expect(page.locator(".iv-status")).toContainText("SNAPSHOT");
  await expect(panel(page)).toContainText("Missing evidence does not mean zero launches or zero risk.");
  await layout(page);await shot(page,"unavailable");
});
test("actual local Python cross-contract fixture reaches the browser",async({page})=>{
  const file=process.env.SC08_FIXTURE ?? resolve(__dirname, "../fixtures/sc08-fixture.json");
  const data=JSON.parse(readFileSync(file,"utf8"));
  await open(page,{mode:"SNAPSHOT",data});
  await expect(page.locator(".iv-status")).toContainText("SNAPSHOT");
  await expect(panel(page)).toContainText("FINALIZED");
  await expect(panel(page)).toContainText("111s");
  await expect(metric(page,"Candidate / profile records")).toHaveText("—");
  await expect(panel(page)).toContainText("No terminal outcomes published.");
  await layout(page);await shot(page,"producer-fixture");
});
test("rich research snapshot preserves metrics, denominators and boundaries",async({page})=>{
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
  await open(page,{mode:"SNAPSHOT",data:rich()});
  await expect(page.locator(".iv-status")).toContainText("SNAPSHOT");
  await expect(metric(page,"Candidate / profile records")).toHaveText("2");
  await expect(metric(page,"Qualified for research ranking")).toHaveText("0");
  await expect(metric(page,"Unknown risk at freeze")).toHaveText("2");
  await expect(metric(page,"Monitoring evidence unavailable")).toHaveText("1");
  await expect(panel(page)).toContainText("1 reference observations · 0 incomplete");
  await expect(panel(page)).toContainText("0 incomplete · 1 unrecorded · minimum primary count not met");
  await expect(panel(page)).toContainText("Strategy promotion is blocked.");
  await expect(panel(page)).toContainText("no scanner candidate is authorized for execution");
  await expect(panel(page)).toContainText("Reference prices are not executable paper returns");
  const summary=panel(page).getByText("Discovery and evidence freshness",{exact:true});
  await summary.focus();await page.keyboard.press("Enter");
  await expect(summary.locator("..")).not.toHaveAttribute("open","");
  await page.keyboard.press("Enter");
  await expect(summary.locator("..")).toHaveAttribute("open","");
  await layout(page);await shot(page,"research");
  expect(errors).toEqual([]);
});
for(const conflict of [false,true])test(conflict?"conflicting evidence is unknown, not zero":"stale source is not current evidence",async({page})=>{
  await open(page,{mode:"SNAPSHOT",data:rich(Date.now(),401,conflict)});
  await expect(page.locator(".iv-status")).toContainText("SNAPSHOT");
  const finalized=panel(page).locator("dl").filter({has:page.getByText("FINALIZED",{exact:true})});
  await expect(finalized).toContainText(conflict?"CONFLICTING":"STALE");
  await expect(finalized.locator(".iv-pair").filter({hasText:"Launch events / distinct assets"}).locator("dd")).toHaveText(conflict?"— / —":"1 / 1");
  await expect(finalized).toContainText("401s");
  await layout(page);await shot(page,conflict?"conflicting":"stale-source");
});
test("stale connected publication fails closed",async({page})=>{
  await open(page,{mode:"CONNECTED",data:rich(Date.now()-180000)});
  await expect(page.locator(".iv-status")).toContainText("UNAVAILABLE · STALE");
  await expect(panel(page).locator(".iv-metric")).toHaveCount(0);
  await expect(panel(page)).toContainText("Scanner evidence unavailable.");
  await layout(page);
});
test("invalid authority fails closed and next valid polling response recovers",async({page})=>{
  await page.clock.install();
  let invalid=true;
  await page.route("**/api/overview",r=>{
    const data=rich();
    if(invalid) data.scanner.decisionEligible=true;
    return r.fulfill({json:{mode:"SNAPSHOT",data}});
  });
  await page.goto("/observatory");
  await expect(page.locator(".iv-status")).toContainText("UNAVAILABLE · INVALID");
  await expect(panel(page).locator(".iv-metric")).toHaveCount(0);
  invalid=false;await page.clock.fastForward(15000);
  await expect(page.locator(".iv-status")).toContainText("SNAPSHOT");
  await expect(metric(page,"Candidate / profile records")).toHaveText("2");
  await layout(page);
});
