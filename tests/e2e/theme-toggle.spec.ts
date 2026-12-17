import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("light is the unconditional default and the anatomy diagram inherits the theme",async({page})=>{
 await page.emulateMedia({colorScheme:"dark",reducedMotion:"reduce"});
 await page.goto("/");
 const header=page.locator(".iv-header");
 const dark=header.getByRole("button",{name:"Dark mode",exact:true});
 const light=header.getByRole("button",{name:"Light mode",exact:true});
 // Light is the unconditional first-visit default even under a dark OS preference.
 await expect(light).toHaveAttribute("aria-pressed","true");
 await expect(dark).toHaveAttribute("aria-pressed","false");
 const anatomy=page.locator(".iv-anatomy"),economy=page.locator("#flywheel");
 const policy=await economy.innerText();
 const heroBackground=await page.locator("#identity").evaluate(e=>getComputedStyle(e).backgroundColor);
 await light.focus();await page.keyboard.press("Enter");
 await expect(light).toHaveAttribute("aria-pressed","true");
 await expect(page.locator("html")).toHaveAttribute("data-theme","light");
 await expect(anatomy).toHaveCSS("background-color","rgb(244, 243, 239)");
 await expect(economy).toHaveCSS("background-color","rgb(244, 243, 239)");
 expect(await economy.innerText()).toBe(policy);
 // The landing and anatomy inherit the global theme on the current document.
 expect(await page.locator("#identity").evaluate(e=>getComputedStyle(e).backgroundColor)).toBe(heroBackground);
 await expect(page.locator(".iv-anatomy-visual")).toHaveCSS("background-color","rgb(244, 243, 239)");
 await dark.click();
 await expect(page.locator(".iv-anatomy-visual")).toHaveCSS("background-color","rgb(9, 9, 9)");
 await light.click();
 await expect(page.locator(".iv-anatomy-visual")).toHaveCSS("background-color","rgb(244, 243, 239)");
 await page.reload();await expect(light).toHaveAttribute("aria-pressed","true");
 await page.goto("/docs");await expect(light).toHaveAttribute("aria-pressed","true");
 await dark.click();await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
 await page.goto("/");await expect(anatomy).toHaveCSS("background-color","rgb(9, 11, 15)");
 await expect(economy).toHaveCSS("background-color","rgb(9, 11, 15)");
 await expect(page.locator(".iv-anatomy-visual")).toHaveCSS("background-color","rgb(9, 9, 9)");
 // The toggle is available on the operational routes too.
 await page.goto("/observatory");await expect(page.locator(".iv-header").getByRole("button",{name:"Dark mode",exact:true})).toHaveAttribute("aria-pressed","true");
 await page.goto("/economy");await expect(page.locator(".iv-header").getByRole("button",{name:"Dark mode",exact:true})).toHaveAttribute("aria-pressed","true");
});

test("system preference and mobile header do not overflow",async({page})=>{
 await page.emulateMedia({colorScheme:"light",reducedMotion:"reduce"});
 for(const width of [320,375,430,768,769,1024,1440]){
  await page.setViewportSize({width,height:844});await page.goto("/");
  const header=page.locator(".iv-header");
  await expect(header.getByRole("button",{name:"Light mode",exact:true})).toHaveAttribute("aria-pressed","true");
  expect(await header.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBeTruthy();
  if(width<=768)await expect(header.getByRole("button",{name:"Menu",exact:true})).toBeVisible();
 }
 const results=await new AxeBuilder({page}).include(".iv-header").include("#flywheel").analyze();
 expect(results.violations).toEqual([]);
});

test("unavailable localStorage still permits in-session theme selection",async({page})=>{
 await page.emulateMedia({colorScheme:"dark"});
 await page.addInitScript(()=>{Object.defineProperty(window,"localStorage",{get(){throw new Error("storage blocked")}})});
 await page.goto("/");
 const header=page.locator(".iv-header");
 // Without storage the unconditional light default applies.
 await expect(header.getByRole("button",{name:"Light mode",exact:true})).toHaveAttribute("aria-pressed","true");
 await header.getByRole("button",{name:"Light mode",exact:true}).click();
 await expect(page.locator("html")).toHaveAttribute("data-theme","light");
 await header.getByRole("button",{name:"Dark mode",exact:true}).click();
 await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
});
