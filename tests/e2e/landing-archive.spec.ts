import { expect, test } from "@playwright/test";

test("landing distinguishes cognitive identity, venue candidate and historical configuration", async ({ page }) => {
  await page.goto("/#instances");
  const identities = page.locator("#instances");
  await expect(identities).toContainText("M01 / FIRE");
  await expect(identities).toContainText("M02 / WATER");
  await expect(identities).toContainText("M03 / AIR");
  await expect(identities).toContainText("M04 / EARTH");
  await expect(identities).toContainText("Published snapshot role");
  await expect(page.locator("#architecture")).toContainText("Operational Montra integration and live autonomy are not established");
  await expect(page.locator("#metabolism")).toContainText("NOT_ADOPTED");
  await expect(page.locator("#evidence")).toContainText("activation not eligible");
  await expect(page.locator("#evidence")).toContainText("0 in candidate verification");
});

test("whitepaper preserves the candidate boundary", async ({ page }) => {
  await page.goto("/docs#elysium");
  await expect(page.getByRole("heading", { name: "Elysium / Montra Candidate" })).toBeVisible();
  await expect(page.getByText("Independent registry, finality, cost and operational checks remain necessary.", { exact: false })).toBeVisible();
});
