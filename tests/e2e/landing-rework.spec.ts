import {test,expect} from "@playwright/test";

test("landing preserves canonical origin, existing sections, topology and identity dialog focus",async({page})=>{
 await page.goto("/");
 // D13: the canonical root is emitted without a trailing slash; Next normalizes it.
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href","https://iv.uniterasystems.com");
 await expect(page.locator("html")).toHaveAttribute("lang","en");
 const sections = page.locator(".iv-narrative > section");
 await expect(sections).toHaveCount(6);
 expect(await sections.evaluateAll(nodes => nodes.map(node => node.id))).toEqual([
   "cognition", "identity-topology", "organism", "flywheel", "expansion", "proof",
 ]);
 const trigger=page.locator("article.iv-landing-agent").first().locator("a:has-text('View identity →')");
 await trigger.click();
 const dialog=page.getByRole("dialog",{name:"FIRE"});
 await expect(dialog).toBeVisible();
 await expect(dialog.getByText("No current focus published")).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(dialog).not.toBeVisible();
 await expect(trigger).toBeFocused();
});

test("mobile navigation and agent dialogs remain accessible at target widths",async({page})=>{
 for(const width of [375,430,768,1024,1440]){
  await page.setViewportSize({width,height:844});
  await page.goto("/");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  if(width<=768){
   const menu=page.getByRole("button",{name:"Menu",exact:true});
   await menu.click();
   const nav=page.getByRole("dialog",{name:"Navigation"});
   await expect(nav.getByRole("link",{name:"Observatory"})).toBeVisible();
   await page.keyboard.press("Escape");
   await expect(nav).not.toBeVisible();
   await expect(menu).toBeFocused();
  }
 }
});

test("mobile sheet distance dismissal and reduced-motion close",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.goto("/");
 const trigger=page.locator("article.iv-landing-agent").first().locator("a:has-text('View identity →')");
 await trigger.click();
 const handle=page.locator("dialog[open] .iv-agent-handle");
 // The sheet is translated while it opens. Wait for pointer actionability before measuring it.
 await handle.hover();
 const box=await handle.boundingBox();
 if(!box)throw Error("Handle not visible");
 const x=box.x+box.width/2,y=box.y+box.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+280,{steps:10});await page.mouse.up();
 await expect(page.getByRole("dialog",{name:"FIRE"})).not.toBeVisible();
 await expect(trigger).toBeFocused();
 await page.emulateMedia({reducedMotion:"reduce"});
 await trigger.click();
 await page.getByRole("button",{name:"Close agent details"}).click();
 await expect(page.getByRole("dialog",{name:"FIRE"})).not.toBeVisible();
});


test("reference visual system is responsive and reduced motion remains usable",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 for(const width of [375,430,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.goto("/");
  await expect(page.locator("#identity-title")).toContainText("FOURTH");
  await expect(page.locator(".iv-reference .iv-genesis-figure svg")).toHaveCount(1);
  await expect(page.locator(".iv-reference .iv-landing-agent")).toHaveCount(4);
  expect(await page.locator(".iv-reference-minds-heading").evaluate(e=>getComputedStyle(e).position)).toBe(width>=1024?"sticky":"static");
  expect(await page.locator(".iv-narrative-minds").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length)).toBe(width<=768?1:2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await page.locator("article.iv-landing-agent").first().locator("a:has-text('View identity →')").click();
  await expect(page.getByRole("dialog",{name:"FIRE"})).toBeVisible();
  await expect(page.getByRole("dialog",{name:"FIRE"}).getByText("No current focus published")).toBeVisible();
  await page.keyboard.press("Escape");await expect(page.getByRole("dialog",{name:"FIRE"})).not.toBeVisible();
 }
});


test("failed projection settles honestly across hero, domains and public evidence",async({page})=>{
 await page.route("**/api/overview",route=>route.fulfill({status:503,body:"Unavailable"}));
 await page.goto("/");
 await expect(page.locator("#identity .iv-status b")).toHaveText("UNAVAILABLE");
 await expect(page.locator("#identity .iv-status")).toContainText("could not be retrieved");
 await expect(page.locator("#proof .iv-proof-grid strong")).toHaveText(["UNAVAILABLE","UNAVAILABLE","UNAVAILABLE","UNAVAILABLE"]);
 await expect(page.locator("#organism [data-domain]")).toHaveCount(7);
 for(const chip of await page.locator("#organism [data-domain]").all())await expect(chip).not.toContainText("CHECKING");
 await expect(page.locator(".iv-reference-card-sub")).toHaveText(["Asymmetric angular network","Flowing curvilinear network","Open radial network","Closed crystalline lattice"]);
 await expect(page.locator("#expansion .iv-audit-disclosure").last()).not.toHaveAttribute("open","");
 await page.getByText("Venue scope and evidence boundaries",{exact:true}).click();
 await expect(page.locator(".iv-landing-venues")).toBeVisible();
});

test("historical projection preserves original timestamp with European display",async({page})=>{
 const at="2026-01-15T12:00:00.000Z";
 await page.route("**/api/overview",route=>route.fulfill({json:{mode:"SNAPSHOT",data:{version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision:"a".repeat(40)}}}));
 await page.goto("/");
 await expect(page.locator("#identity .iv-status b")).toHaveText("HISTORICAL SNAPSHOT");
 const time=page.locator("#identity time");
 await expect(time).toHaveAttribute("datetime",at);
 await expect(time).toContainText("13:00:00");
 await expect(time).toContainText("12:00:00 UTC");
});

test.describe("static landing",()=>{
 test.use({javaScriptEnabled:false});
 test("no JavaScript never implies a running verification",async({page})=>{
  await page.goto("/");
  await expect(page.locator("#identity .iv-status b")).toHaveText("NOT VERIFIED");
  await expect(page.locator("#proof .iv-proof-grid strong")).toHaveText(["NOT VERIFIED","NOT VERIFIED","NOT VERIFIED","NOT VERIFIED"]);
  for(const chip of await page.locator("#organism [data-domain]").all())await expect(chip).toContainText("NOT VERIFIED");
  await expect(page.locator("#identity .iv-status")).toContainText("JavaScript-enabled browser");
  await expect(page.getByRole("heading",{name:"How the system works"})).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang","en");
 });
});
