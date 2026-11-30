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
  // Dated ones by year, undated last
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "2026",
    "Undated",
  ]);
  await expect(page.getByRole("status")).toHaveText(
    "Showing 2 of 2 achievements",
  );
});

test("filters by type and member, kept in the URL", async ({ page }) => {
  await page.goto("/achievements/");
  await page.getByLabel("Type").selectOption("certification");
  await expect(page).toHaveURL(/\?type=certification$/);
  await expect(page.getByRole("status")).toHaveText(
    "Showing 1 of 2 achievements",
  );
  await expect(
    page.getByRole("link", { name: "AWS Certified AI Practitioner" }),
  ).toBeVisible();

  // A member filter includes joint achievements
  await page.goto("/achievements/?member=marcy");
  await expect(page.getByLabel("Member")).toHaveValue("marcy");
  await expect(
    page.getByRole("link", { name: "Example joint achievement" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(
    "Showing 1 of 2 achievements",
  );
});

test("a joint achievement credits every member, linking to their tabs", async ({
  page,
}) => {
  await page.goto("/achievements/example-joint-achievement/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Example joint achievement",
  );
  await expect(page.getByText("Joint", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Marcy Calderon" }).click();
  await expect(page).toHaveURL(/\/members\/marcy\/achievements\/$/);
  await expect(
    page.getByRole("link", { name: "Example joint achievement" }),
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
