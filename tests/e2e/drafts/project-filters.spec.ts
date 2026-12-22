import path from "node:path";
import { loadContent } from "../../../src/lib/content/loader";
import { expect, test } from "../fixtures";

/**
 * /projects/ filters (FR-20), on the drafts build (which shows every project).
 * The expected numbers come from content/, so adding a project doesn't break
 * these tests; they check the filters, not how many projects we have.
 */
const { projects } = loadContent(path.join(process.cwd(), "content"));
const total = projects.length;
const crisCount = projects.filter((p) => p.members.includes("cris")).length;
const professional = projects.filter((p) => p.type === "professional");
const israelProfessional = professional.filter((p) =>
  p.members.includes("israel"),
);

const status = (page: import("@playwright/test").Page) =>
  page.getByRole("status");
const cards = (page: import("@playwright/test").Page) =>
  page.locator("main").getByRole("article");

test("the content has what these tests need", () => {
  // Filters that change nothing would prove nothing.
  expect(crisCount).toBeGreaterThan(0);
  expect(crisCount).toBeLessThan(total);
  expect(israelProfessional.length).toBeGreaterThan(0);
  expect(professional.length).toBeLessThan(total);
});

test("filters by member and keeps the choice in the URL", async ({ page }) => {
  await page.goto("/projects/");
  await expect(status(page)).toHaveText(
    `Showing ${total} of ${total} projects`,
  );

  await page.getByLabel("Member").selectOption({ label: "Cris Calderon" });
  await expect(page).toHaveURL(/\?member=cris$/);
  await expect(status(page)).toHaveText(
    `Showing ${crisCount} of ${total} projects`,
  );
  await expect(cards(page)).toHaveCount(crisCount);
});

test("combines member and type filters", async ({ page }) => {
  await page.goto("/projects/");
  await page.getByLabel("Member").selectOption("israel");
  await page.getByLabel("Type").selectOption("professional");
  await expect(page).toHaveURL(/\?member=israel&type=professional$/);
  await expect(cards(page)).toHaveCount(israelProfessional.length);
  for (const project of israelProfessional) {
    await expect(cards(page).filter({ hasText: project.title })).toHaveCount(1);
  }
});

test("'Clear filters' shows everything again and cleans the URL", async ({
  page,
}) => {
  await page.goto("/projects/?type=professional");
  await expect(cards(page)).toHaveCount(professional.length);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(cards(page)).toHaveCount(total);
});

test("a shared link opens with its filters applied", async ({ page }) => {
  await page.goto("/projects/?member=cris");
  await expect(page.getByLabel("Member")).toHaveValue("cris");
  await expect(status(page)).toHaveText(
    `Showing ${crisCount} of ${total} projects`,
  );
});

test("an invalid filter value is ignored", async ({ page }) => {
  await page.goto("/projects/?member=nobody&type=secret");
  await expect(status(page)).toHaveText(
    `Showing ${total} of ${total} projects`,
  );
});

test("a link typed without the trailing slash keeps its filters", async ({
  page,
}) => {
  await page.goto("/projects?member=cris");
  await expect(page).toHaveURL(/\/projects\/\?member=cris$/);
  await expect(status(page)).toHaveText(
    `Showing ${crisCount} of ${total} projects`,
  );
});
