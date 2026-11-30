import { expect, test } from "../fixtures";

/**
 * Spaces that only have a "coming soon" page so far (ADR-0006). Nobody has
 * switched them on at the moment, so there are no pages; when a member adds
 * `photos` or `training` to `spaces:`, add a test that the tab opens it.
 */

for (const space of ["photos", "training"]) {
  for (const member of ["israel", "marcy"]) {
    test(`/members/${member}/${space}/ is a 404 while the space is off`, async ({
      page,
    }) => {
      const response = await page.goto(`/members/${member}/${space}/`);
      expect(response?.status()).toBe(404);
    });
  }
}
