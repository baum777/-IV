import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("reference anatomy nodes and inspector stay synchronized",async({page})=>{
 await page.route("**/api/overview",r=>r.fulfill({status:503,body:"Unavailable"}));
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/#organism");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 const inspector=scene.getByRole("complementary",{name:"Context inspector"});
 await expect(scene.locator("svg.iv-anatomy-svg")).toHaveCount(1);
 await expect(scene.locator("[data-organ]")).toHaveCount(6);
 for(const id of ["perception","cognition","authority","execution","learning","economy"]){
  const node=scene.locator('[data-organ="'+id+'"]');await node.focus();await page.keyboard.press("Enter");
  await expect(node).toHaveAttribute("aria-pressed","true");
  await expect(inspector.locator(".iv-anatomy-organ-name")).toHaveText(id[0].toUpperCase()+id.slice(1));
  for(const field of ["Inputs","Processes","Outputs","Relationships","Qualification boundary"])await expect(inspector.getByRole("heading",{name:field,exact:true})).toBeVisible();
 }
 await expect(scene.locator(".iv-anatomy-domains")).not.toBeVisible();
 await scene.getByRole("navigation",{name:"System explorer"}).getByRole("button",{name:"Evidence",exact:true}).click();
 await expect(scene.locator(".iv-anatomy-domains")).toBeVisible();
 await expect(scene).toHaveAttribute("data-replay-state","inactive");
 await expect(scene).toHaveAttribute("data-current-motion-state","inactive");
 await expect(scene.locator("[data-evidence-impulse]")).toHaveCount(0);
 await expect(scene.locator("[data-policy-motion]")).toHaveCount(0);
});
test("anatomy paper diagram and mobile zoom do not change evidence",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/#organism");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 const figure=scene.locator(".iv-anatomy-visual");await expect(figure).toHaveCSS("background-color","rgb(244, 243, 239)");
 const zoom=figure.getByRole("button",{name:"Zoom diagram"});
 if(test.info().project.name==="mobile"){
  await zoom.click();
  await expect(figure.getByRole("button",{name:"Fit diagram"})).toHaveAttribute("aria-pressed","true");
  await expect(figure.locator(".iv-anatomy-scroll")).toHaveAccessibleName("Scrollable enlarged diagram");
  await figure.getByRole("button",{name:"Fit diagram"}).click();
  await expect(zoom).toHaveAttribute("aria-pressed","false");
  await expect(scene).toHaveAttribute("data-current-motion-state","inactive");
 }
 const results=await new AxeBuilder({page}).include("#organism").analyze();expect(results.violations).toEqual([]);
});
test.describe("static anatomy",()=>{test.use({javaScriptEnabled:false});test("all organs remain readable without JavaScript",async({page})=>{
 await page.goto("/#engine");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
  const summary=scene.getByText("Read the complete architecture / six-organ text alternative",{exact:true});
  await summary.focus();
  await summary.press("Enter");
  await expect(summary.locator("..")).toHaveAttribute("open","");
 await expect(scene.locator(".iv-anatomy-text-grid article")).toHaveCount(6);
 for(const article of await scene.locator(".iv-anatomy-text-grid article").all())await expect(article.getByRole("heading",{name:"Qualification boundary"})).toBeVisible();
});});


test("decorative anatomy labels and identity artwork do not intercept organ selection",async({page})=>{
 await page.route("**/api/overview",r=>r.fulfill({status:503,body:"Unavailable"}));
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/#organism");
 const scene=page.getByRole("region",{name:"The cognitive organism"});
 const svg=scene.locator("svg.iv-anatomy-svg");
 const inspector=scene.getByRole("complementary",{name:"Context inspector"});
 // Click the visible SVG label or artwork itself, not just an empty corner.
 // A keyboard focus test alone cannot detect an overlay intercepting pointers.
 for(const [id,overlay] of [["authority","[data-organ=authority] + g .iv-anatomy-node-name"],["cognition",".iv-anatomy-disc"],["learning","[data-organ=learning] + g .iv-anatomy-node-name"]]){
  const target=svg.locator(overlay).first();
  await expect(target).toHaveCSS("pointer-events","none");
  await target.scrollIntoViewIfNeeded();
  const box=await target.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x+box!.width/2,box!.y+box!.height/2);
  await expect(svg.locator('[data-organ="'+id+'"]')).toHaveAttribute("aria-pressed","true");
  await expect(inspector.locator(".iv-anatomy-organ-name")).toHaveText(id[0].toUpperCase()+id.slice(1));
 }
});
