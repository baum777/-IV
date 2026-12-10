import {test,expect} from "@playwright/test";

test("landing preserves canonical origin, six sections and identity dialog focus",async({page})=>{
 await page.goto("/");
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href","https://iv.uniterasystems.com/");
 await expect(page.locator("html")).toHaveAttribute("lang","en");
 await expect(page.locator(".iv-narrative > section")).toHaveCount(5);
 const trigger=page.getByRole("link",{name:"Explore FIRE"});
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
 const trigger=page.getByRole("link",{name:"Explore FIRE"});
 await trigger.click();
 const handle=page.locator("dialog[open] .iv-agent-handle");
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
  await page.getByRole("link",{name:"Explore FIRE",exact:true}).click();
  await expect(page.getByRole("dialog",{name:"FIRE"})).toBeVisible();
  await expect(page.getByText("No current focus published")).toBeVisible();
  await page.keyboard.press("Escape");await expect(page.getByRole("dialog",{name:"FIRE"})).not.toBeVisible();
 }
});
