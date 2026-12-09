import {test,expect} from "@playwright/test";

test.describe("IV-LP-011 living economy structural baseline",()=>{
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
   await expect(scene.getByText(id+" · W-"+id,{exact:true})).toBeVisible();
   await expect(scene.getByText(name,{exact:true})).toBeVisible();
  }
  const a=scene.getByRole("region",{name:"Eligible creator revenue"});
  const b=scene.getByRole("region",{name:"Qualified external net profit"});
  await expect(a).toContainText("Total allocation: 100%");
  await expect(b).toContainText("Total allocation: 100%");
  for(const p of ["20%","56%","16%","8%"])await expect(a.getByText(p,{exact:true})).toBeVisible();
  for(const p of ["40%","10%","35%","15%"])await expect(b.getByText(p,{exact:true})).toBeVisible();
  await expect(b).toContainText("Paper PnL never qualifies.");
  await expect(scene).toContainText("L1 REPLAY: inactive");
  await expect(scene).toContainText("L2 EVENT MOTION: inactive");
  await expect(scene.getByRole("img")).toHaveAccessibleName("Six organs of the cognitive economy");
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
  await expect(scene).toContainText("UNAVAILABLE · INTERRUPTED");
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
