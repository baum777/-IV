import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ROUTES = ["/", "/docs", "/economy", "/research", "/impressum", "/privacy", "/system"];

test.describe("accessibility (axe) — IV-LP-012 §17", () => {
  for (const route of ROUTES) {
    test.describe(route, () => {
      test("desktop is free of axe violations", async ({ page }) => {
        await page.goto(route);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
      });

      test("mobile is free of axe violations", async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(route);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
      });
    });
  }
});
