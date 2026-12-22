import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures";

/**
 * The Cellar space on Israel's hub (ADR-0009, FR-48): his 13 wines from
 * content/members/israel/cellar/wines.json, still a draft (so only in the
 * drafts build). If the sheet changes, update the counts here.
 */

const status = (page: Page) => page.getByRole("status");
// The wine cards (the page itself is an <article> too)
const cards = (page: Page) =>
  page.locator("main").getByRole("listitem").getByRole("article");

test("the Cellar tab opens the wine list, marked as a draft", async ({
  page,
}) => {
  await page.goto("/members/israel/");
  await page
    .getByRole("navigation", { name: "Israel's spaces" })
    .getByRole("link", { name: "Cellar" })
    .click();
  await expect(page).toHaveURL(/\/members\/israel\/cellar\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cellar");
  await expect(page.getByText("Draft", { exact: true })).toBeVisible();
  await expect(status(page)).toHaveText("Showing 13 of 13 wines");
  await expect(cards(page)).toHaveCount(13);
});

test("a wine card shows its details, and nothing private", async ({ page }) => {
  await page.goto("/members/israel/cellar/");
  const card = cards(page).filter({
    has: page.getByRole("heading", { name: "Baron de Ley Reserva" }),
  });
  await expect(card).toContainText("Baron de Ley · 2021");
  await expect(card).toContainText("Rioja (Rioja Oriental, Mendavia), Spain");
  await expect(card).toContainText("Red");
  await expect(card).toContainText("2026-2031");
  await expect(card).toContainText("Grapes: Tempranillo 100%");
  await expect(card).toContainText("Pairs with: Lamb");
  await expect(card).toContainText("750 ml · 14% alcohol");

  const html = await page.content();
  for (const secret of ["SAQ", "868729", "Price", "Quantity"]) {
    expect(html, `"${secret}" is on the Cellar page`).not.toContain(secret);
  }
});

test("filters by type and country, kept in the URL", async ({ page }) => {
  await page.goto("/members/israel/cellar/");
  await page.getByLabel("Type").selectOption({ label: "Red" });
  await expect(page).toHaveURL(/\?type=red$/);
  await expect(status(page)).toHaveText("Showing 6 of 13 wines");

  await page.getByLabel("Country").selectOption("Spain");
  await expect(page).toHaveURL(/\?type=red&country=Spain$/);
  await expect(cards(page)).toHaveCount(3);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/cellar\/$/);
  await expect(cards(page)).toHaveCount(13);
});

test("a shared filtered link opens filtered", async ({ page }) => {
  await page.goto("/members/israel/cellar/?type=rose&country=Greece");
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page)).toContainText("Lexis Gris Sur Lie");
  await expect(page.getByLabel("Type")).toHaveValue("rose");
});

test("members without a cellar have no Cellar page", async ({ page }) => {
  const response = await page.goto("/members/marcy/cellar/");
  expect(response?.status()).toBe(404);
});
