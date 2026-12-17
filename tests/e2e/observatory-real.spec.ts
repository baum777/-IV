// IV observatory UI/UX audit, Patch 1 acceptance: reliable numbers and time reference.
// REAL is a read filter: a PAPER amount must never render under a REAL label, and an
// observatory panel receives its scope from the shared, validated selection.
// Before/after captures with identical fixtures: OBSERVATORY_EVIDENCE=<dir> npx playwright test tests/e2e/observatory-real.spec
import { expect, test, type Page } from "@playwright/test";

const overview = (page: Page) => page.getByRole("region", { name: "At a glance" });
const metric = (page: Page, label: string) =>
  overview(page).locator(".iv-metric").filter({ has: page.getByText(label, { exact: true }) }).locator("strong");

function fixture(scope: "both" | "paper-only" | "paper-m04-missing", marketAgeSeconds = 0, publishAgeSeconds = 0) {
  const base = Date.now() - publishAgeSeconds * 1000, at = (n: number) => new Date(base + n).toISOString();
  const book = (n: number) => ({ equityAtomic: String(BigInt(n) * 10n ** 18n), netPnlAtomic: String(BigInt(n) * 10n ** 18n) });
  const agent = (id: string, paper: number | null, real: number | null) => ({
    id, qualification: "QUALIFIED",
    ...(paper != null ? { paper: book(paper) } : {}),
    ...(real != null ? { real: book(real) } : {}),
  });
  const agents =
    scope === "both" ? [agent("M01", 1, 5), agent("M02", 2, 6), agent("M03", 3, 7), agent("M04", 4, 8)] :
    scope === "paper-only" ? [agent("M01", 1, null), agent("M02", 2, null), agent("M03", 3, null), agent("M04", 4, null)] :
    [agent("M01", 1, null), agent("M02", 2, null), agent("M03", 3, null), { id: "M04", qualification: "QUALIFIED" }];
  return {
    mode: "CONNECTED",
    data: {
      version: "tatd.public-observatory.v2",
      publishedAt: at(0), sourceRevision: "a".repeat(40),
      agents,
      session: { id: "fixture", mode: "PAPER_ONLY", state: "EXPIRED", startedAt: at(-3600000), heartbeatAt: at(-60000), endsAt: at(-30000) },
      lifecycles: {
        market: { state: "LIVE", observedAt: at(0) }, cognition: { state: "HISTORICAL", observedAt: at(0) },
        economy: { state: "WAITING", observedAt: at(0) }, publication: { state: "LIVE", observedAt: at(0) },
      },
      market: { observedAt: at(-marketAgeSeconds * 1000), acquisition: { observations: 727626, lanes: 3, degradedLanes: 0, kinds: [], laneDetail: [] } },
    },
  };
}

test("REAL scope renders no PAPER amount under a REAL label", async ({ page }) => {
  await page.route("**/api/overview", r => r.fulfill({ json: fixture("paper-only") }));
  await page.goto("/observatory");
  await expect(overview(page)).toBeVisible();
  // PAPER keeps its label, its four-book rule and its sum.
  await expect(metric(page, "Combined paper net PnL")).toHaveText("10 HYPE");
  await expect(page.locator(".iv-scope-note")).toContainText("Simulation only");
  await page.getByRole("button", { name: "REAL", exact: true }).click();
  // An unevidenced REAL total is named with its reason, never a guessed number.
  await expect(metric(page, "Combined real net PnL")).toHaveText("Real net P&L unavailable");
  await expect(overview(page)).not.toContainText("10 HYPE");
  // Switching back restores the PAPER presentation unchanged.
  await page.getByRole("button", { name: "PAPER", exact: true }).click();
  await expect(metric(page, "Combined paper net PnL")).toHaveText("10 HYPE");
});

test("REAL with all four real books renders the comparable REAL total", async ({ page }) => {
  await page.route("**/api/overview", r => r.fulfill({ json: fixture("both") }));
  await page.goto("/observatory");
  await expect(overview(page)).toBeVisible();
  await expect(metric(page, "Combined paper net PnL")).toHaveText("10 HYPE");
  await page.getByRole("button", { name: "REAL", exact: true }).click();
  await expect(metric(page, "Combined real net PnL")).toHaveText("26 HYPE");
  await expect(overview(page)).toContainText("Verified real books");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("a missing book keeps the four-book rule: incomplete is never zero", async ({ page }) => {
  await page.route("**/api/overview", r => r.fulfill({ json: fixture("paper-m04-missing") }));
  await page.goto("/observatory");
  await expect(overview(page)).toBeVisible();
  await expect(metric(page, "Combined paper net PnL")).toHaveText("—");
  await page.getByRole("button", { name: "REAL", exact: true }).click();
  await expect(metric(page, "Combined real net PnL")).toHaveText("Real net P&L unavailable");
});

test("old market source at fresh publication shows the concrete source time at the measure", async ({ page }) => {
  await page.route("**/api/overview", r => r.fulfill({ json: fixture("both", 180) }));
  await page.goto("/observatory");
  await expect(overview(page)).toBeVisible();
  await expect(metric(page, "Market observations")).toHaveText("727,626 recorded observations");
  await expect(overview(page)).toContainText("Last observation");
  await expect(overview(page)).toContainText("UTC · freshness unverified");
});

test("archived snapshot status line names state, time, session and market freshness", async ({ page }) => {
  const stale = fixture("both", 0, 300);
  stale.mode = "SNAPSHOT";
  await page.route("**/api/overview", r => r.fulfill({ json: stale }));
  await page.goto("/observatory");
  const status = page.locator(".iv-status");
  await expect(status).toContainText("SNAPSHOT");
  await expect(status).toContainText("Archived snapshot · ");
  await expect(status).toContainText("Session expired · Market freshness unverified");
});
