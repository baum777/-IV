import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("the identity topology exposes all eleven families and both independent D03 lanes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#identity-topology");
  const topology = page.getByRole("region", { name: "Identity topology" });
  const four = topology.getByRole("region", { name: "The Four", exact: true });
  const becoming = topology.getByRole("region", { name: "The Becoming" });
  await expect(four.locator("summary")).toHaveCount(4);
  await expect(becoming.locator("summary")).toHaveCount(5);
  await expect(topology.locator("summary > svg.iv-identity-art")).toHaveCount(11);
  const fire = four.locator("summary").filter({ hasText: "FIRE" });
  await fire.focus();
  await fire.press("Enter");
  await expect(four.getByText("The initiative to test a possibility before certainty arrives.")).toBeVisible();
  await becoming.getByText("CONVERGENCE", { exact: true }).click();
  await expect(becoming.getByText(/Independent perspectives can converge/)).toBeVisible();
  await expect(fire.locator("..")).not.toHaveAttribute("open", "");
  await topology.getByText("THE FOURTH", { exact: true }).click();
  await expect(topology.getByText(/Recovered original conceptual IV sigil from IV-Assets\.zip/)).toBeVisible();
  const reflection = topology.getByRole("region", { name: "Independent associated layer" });
  await reflection.getByText("REFLECTION", { exact: true }).click();
  await expect(reflection.getByText("Scientific SHADOW", { exact: true })).toBeVisible();
  await expect(reflection.getByText("Treasury Intelligence", { exact: true })).toBeVisible();

  for (const theme of ["Light mode", "Dark mode"]) {
    await page.getByRole("button", { name: theme, exact: true }).click();
    const results = await new AxeBuilder({ page }).include("#identity-topology").analyze();
    expect(results.violations).toEqual([]);
  }

  await page.setViewportSize({ width: 320, height: 780 });
  expect(await topology.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(await topology.evaluate(node => node.clientWidth));
  await page.goto("/observatory");
  await expect(page.locator("[data-observatory-module]")).toHaveCount(7);
  await expect(page.locator("#entities summary svg.iv-identity-art")).toHaveCount(4);
});

test("stored dark theme paints before hydration and default light ignores OS preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.route("**/_next/static/chunks/**", route => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".iv-anatomy-visual")).toHaveCSS("background-color", "rgb(244, 243, 239)");
  await page.evaluate(() => localStorage.setItem("iv-theme", "dark"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".iv-anatomy-visual")).toHaveCSS("background-color", "rgb(9, 9, 9)");
});

test("recovered original identity artwork is served and switches immediately in both themes", async ({ page }) => {
  await page.goto("/#identity-topology");
  const topology = page.getByRole("region", { name: "Identity topology" });
  const expected = ["M01", "M02", "M03", "M04", "incision", "convergence", "obsidian", "veil", "genesis", "fourth", "D03"];
  await expect(topology.locator("summary > svg[data-identity]")).toHaveCount(expected.length);
  for (const id of expected) await expect(topology.locator(`summary > svg[data-identity="${id}"]`)).toHaveCount(1);
  for (const [mode, selector, hidden, suffix] of [
    ["Light mode", ".iv-identity-image-light", ".iv-identity-image-dark", "-transparent-light.svg"],
    ["Dark mode", ".iv-identity-image-dark", ".iv-identity-image-light", "-transparent.svg"],
  ]) {
    await page.getByRole("button", { name: mode, exact: true }).click();
    const images = topology.locator("summary > svg " + selector);
    await expect(images).toHaveCount(11);
    for (const image of await images.all()) {
      await expect(image).toHaveCSS("display", "inline");
      const href = await image.getAttribute("href");
      expect(href).toMatch(/^\/identity\/v1\//);
      expect(href?.endsWith(suffix)).toBe(true);
      const response = await page.request.get(href!);
      expect(response.ok()).toBe(true);
      expect(response.headers()["content-type"]).toContain("image/svg+xml");
      expect(await page.evaluate(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image.naturalWidth > 0 && image.naturalHeight > 0;
      }, href!)).toBe(true);
    }
    for (const image of await topology.locator("summary > svg " + hidden).all()) await expect(image).toHaveCSS("display", "none");
  }
});
