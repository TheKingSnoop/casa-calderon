import { expectNoViolations } from "../axe";
import { DRAFTS_PAGES } from "../built-pages";
import { expect, test } from "../fixtures";

/**
 * Phones (NFR-3): every page of the drafts build at 360px, the narrowest
 * width we support. Phones get a different layout (the menu, stacked
 * filters, the scrolling tab bar), so axe runs here too.
 */
test.use({ viewport: { width: 360, height: 640 } });

for (const route of DRAFTS_PAGES) {
  test(`${route} at 360px: no sideways scrolling, no accessibility problems`, async ({
    page,
  }) => {
    await page.goto(route);
    // Nothing may push the page wider than the phone (the header once did,
    // after a nav link was added). Sideways scrolling is only allowed
    // inside a component, like the member tab bar.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await expectNoViolations(page);
  });
}

test("home page section titles stay on one line, with their link below if needed", async ({
  page,
}) => {
  await page.goto("/");
  for (const name of ["Featured work", "Recent achievements"]) {
    const title = page.getByRole("heading", { level: 2, name });
    const { height, lineHeight } = await title.evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(el).lineHeight),
    }));
    expect(height, `"${name}" wrapped`).toBeLessThan(lineHeight * 1.5);
  }
});

test.describe("tablet", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("an odd last achievement card spans both columns instead of sitting alone", async ({
    page,
  }) => {
    await page.goto("/");
    const cards = page.locator("#achievements").getByRole("article");
    await expect(cards).toHaveCount(3);
    const first = await cards.nth(0).boundingBox();
    const last = await cards.nth(2).boundingBox();
    expect(last!.width).toBeGreaterThan(first!.width * 1.8);
  });
});
