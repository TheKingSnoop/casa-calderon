import { readdirSync } from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures";

/**
 * Automated accessibility checks (NFR-2, WCAG 2.2 AA) with axe-core, on
 * every page of the drafts build (it has every page, drafts included), in
 * both themes: the colours, and so the contrast, differ. axe finds about
 * half of all WCAG problems; the rest need the manual keyboard and screen
 * reader pass in docs/06-development-workflow.md.
 */

const WCAG_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/**
 * Every page in the build, so a new page is checked without anyone adding
 * it here. Skips the "_" pages, which only exist because a static export
 * needs at least one path per dynamic route.
 */
function builtPages(dir: string, route = "/"): string[] {
  const entries = readdirSync(path.join(dir, route), { withFileTypes: true });
  const pages = entries.some((e) => e.name === "index.html") ? [route] : [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    if (entry.name === "404") continue; // checked below, with a real 404
    pages.push(...builtPages(dir, `${route}${entry.name}/`));
  }
  return pages;
}

const PAGES = [
  ...builtPages(path.join(process.cwd(), "out-e2e/drafts")),
  "/no-such-page/", // the 404 page
];

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .analyze();
  // One readable line per problem: rule, impact, help, and where
  const summary = violations.flatMap((v) =>
    v.nodes.map(
      (node) => `${v.id} (${v.impact}): ${v.help} at ${node.target.join(" ")}`,
    ),
  );
  expect(summary).toEqual([]);
}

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
