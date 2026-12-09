import { expect, test } from "../fixtures";

/** The contact page (FR-6), step 1: shared inbox + each of us. */

test("the header links to the contact page", async ({ page }) => {
  await page.goto("/projects/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Contact" })
    .click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Get in contact",
  );
});

test("the shared email is only in the page after 'Show email', and can be copied", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/contact/");
  // Not in the HTML, so scrapers never see it (NFR-6)
  expect(await page.content()).not.toContain("calderons.code@gmail.com");

  await page.getByRole("button", { name: "Show email" }).click();
  await expect(
    page.getByRole("link", { name: "calderons.code@gmail.com" }),
  ).toHaveAttribute("href", "mailto:calderons.code@gmail.com");

  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "calderons.code@gmail.com",
  );
});

test("lists each of us, with LinkedIn where we've added it", async ({
  page,
}) => {
  await page.goto("/contact/");
  const team = page.getByRole("region", { name: "The team" });
  await expect(team.getByRole("listitem")).toHaveCount(4);
  await expect(
    team.getByRole("link", { name: "Israel Calderon on LinkedIn" }),
  ).toHaveAttribute("href", /linkedin\.com\/in\//);
  await expect(
    team.getByRole("link", { name: "Marcy Calderon on LinkedIn" }),
  ).toHaveAttribute("href", /linkedin\.com\/in\/marcy-calderon$/);
  // exact: "Marcy Calderon on LinkedIn" also contains her name
  await team.getByRole("link", { name: "Marcy Calderon", exact: true }).click();
  await expect(page).toHaveURL(/\/members\/marcy\/$/);
});
