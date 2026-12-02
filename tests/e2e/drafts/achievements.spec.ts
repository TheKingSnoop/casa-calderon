import { expect, test } from "../fixtures";

/** Achievements (ADR-0007, FR-50 to FR-53), on the drafts build. */

test("the header links to the achievements page, grouped by year", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Achievements" })
    .click();
  await expect(page).toHaveURL(/\/achievements\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Achievements",
  );
  // Grouped by year (undated ones would come last)
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["2026"]);
  await expect(page.getByRole("status")).toHaveText(
    "Showing 2 of 2 achievements",
  );
});

test("filters by type and member, kept in the URL", async ({ page }) => {
  await page.goto("/achievements/");
  await page.getByLabel("Type").selectOption("sport");
  await expect(page).toHaveURL(/\?type=sport$/);
  await expect(page.getByRole("status")).toHaveText(
    "Showing 0 of 2 achievements",
  );
  await page.getByLabel("Type").selectOption("certification");
  await expect(page).toHaveURL(/\?type=certification$/);
  await expect(page.getByRole("status")).toHaveText(
    "Showing 2 of 2 achievements",
  );
  await expect(
    page.getByRole("link", { name: "AWS Certified AI Practitioner" }),
  ).toBeVisible();

  // A member filter includes joint achievements
  await page.goto("/achievements/?member=cristhyan");
  await expect(page.getByLabel("Member")).toHaveValue("cristhyan");
  await expect(
    page.getByRole("link", { name: "AWS Certified Cloud Practitioner" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(
    "Showing 2 of 2 achievements",
  );
});

test("a joint achievement credits every member, linking to their tabs", async ({
  page,
}) => {
  await page.goto("/achievements/aws-cloud-practitioner/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "AWS Certified Cloud Practitioner",
  );
  await expect(page.getByText("Joint", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Cristhyan Calderon" }).click();
  await expect(page).toHaveURL(/\/members\/cristhyan\/achievements\/$/);
  await expect(
    page.getByRole("link", { name: "AWS Certified Cloud Practitioner" }),
  ).toBeVisible();
});

test("a certification on the CV links to its story", async ({ page }) => {
  await page.goto("/members/israel/");
  await page
    .getByRole("link", {
      name: "Read the story behind AWS Certified AI Practitioner",
    })
    .click();
  await expect(page).toHaveURL(/\/achievements\/aws-ai-practitioner\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "AWS Certified AI Practitioner",
  );
  await expect(page.getByText("Amazon Web Services")).toBeVisible();
});

test("every member has an Achievements tab, with an empty state", async ({
  page,
}) => {
  await page.goto("/members/benjamin/");
  await page
    .getByRole("navigation", { name: "Benjamin's spaces" })
    .getByRole("link", { name: "Achievements" })
    .click();
  await expect(page).toHaveURL(/\/members\/benjamin\/achievements\/$/);
  await expect(
    page.getByText("No achievements listed yet. Benjamin is working on it."),
  ).toBeVisible();
});

test("unknown achievements are a 404", async ({ page }) => {
  const response = await page.goto("/achievements/nope/");
  expect(response?.status()).toBe(404);
});

test("a certification's badge is shown small, not page-wide", async ({
  page,
}) => {
  await page.goto("/achievements/aws-ai-practitioner/");
  const badge = page.getByRole("img", { name: /badge/ });
  await expect(badge).toBeVisible();
  const { width } = (await badge.boundingBox())!;
  expect(width).toBeLessThanOrEqual(192);
});
