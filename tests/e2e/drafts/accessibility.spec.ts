import { expectNoViolations } from "../axe";
import { DRAFTS_PAGES as PAGES } from "../built-pages";
import { expect, test } from "../fixtures";

/**
 * Automated accessibility checks (NFR-2, WCAG 2.2 AA) with axe-core, on
 * every page of the drafts build (it has every page, drafts included), in
 * both themes: the colours, and so the contrast, differ. axe finds about
 * half of all WCAG problems; the rest need the manual keyboard and screen
 * reader pass in docs/06-development-workflow.md.
 */

test("finds the pages to check", () => {
  // A guard: an empty list would make every check below pass silently
  expect(PAGES.length).toBeGreaterThan(30);
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} mode`, () => {
    test.use({ colorScheme: scheme });

    for (const route of PAGES) {
      test(`${route} has no detectable accessibility problems`, async ({
        page,
      }) => {
        await page.goto(route);
        await expectNoViolations(page);
      });
    }
  });
}

test.describe("states that only exist after a click", () => {
  test("the phone menu, open", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await expectNoViolations(page);
  });

  test("the contact page with the email shown", async ({ page }) => {
    await page.goto("/contact/");
    await page.getByRole("button", { name: "Show email" }).click();
    await expectNoViolations(page);
  });
});
