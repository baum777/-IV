import { expect, test } from "@playwright/test";

test("opener appears once per session and Enter restores the landing page", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Intelligence made matter." });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Enter" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".landing h1")).toBeFocused();
  await page.reload();
  await expect(dialog).toBeHidden();
});

test("Escape closes opener and releases scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
});

test("manifesto action closes opener and navigates to the real section", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Read manifesto" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page).toHaveURL(/#manifesto$/);
  await expect(page.locator("#manifesto")).toBeFocused();
});

test("direct links and desk routes are not intercepted", async ({ page }) => {
  await page.goto("/#manifesto");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.goto("/desk");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
