import { expect, MEMBER_NAMES, test } from "../fixtures";

/**
 * Runs against a normal production build: exactly what gets deployed.
 * Only what members have published themselves may appear (NFR-6). Published
 * on 2026-12-11: Israel's profile, his two solo projects, and the joint
 * projects and achievements (everyone credited approved them). Cris's and
 * Marcy's own pages are still drafts, so the joint credits read "and 1 other"
 * and their full names must not appear. When members publish, update these
 * expectations on purpose.
 */

const PUBLISHED_NAMES = ["Israel Calderon"];
const DRAFT_NAMES = MEMBER_NAMES.filter((n) => !PUBLISHED_NAMES.includes(n));

const PUBLISHED_PROJECTS = {
  "casa-calderon-website": "Casa Calderon website",
  "patient-management-system": "Patient Management System",
  "seen-it": "Seen It",
  "invoice-generator": "Invoice Generator",
  "baby-tracker": "Baby Tracker",
};
const PUBLISHED_ACHIEVEMENTS = {
  "aws-ai-practitioner": "AWS Certified AI Practitioner",
  "aws-cloud-practitioner": "AWS Certified Cloud Practitioner",
};

test("home page shows 'Coming soon' until the family publishes it", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Casa Calderon",
  );
  await expect(page.getByText("Coming soon")).toBeVisible();
});

test("the header shows the logo; the home page doesn't use the cover yet", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("header svg[data-logo]")).toBeVisible();
  expect(await page.content()).not.toContain("/images/site/");
});

test("the browser tab icon is the site's own, not the Next.js default", async ({
  page,
}) => {
  await page.goto("/");
  const href = await page.locator('link[rel="icon"]').getAttribute("href");
  expect(href).toMatch(/^\/icon\.svg/);
  const icon = await page.request.get(href!);
  expect(icon.status()).toBe(200);
  expect(await icon.text()).toContain("Casa Calderon browser tab icon");
});

test("projects page lists only the published projects", async ({ page }) => {
  await page.goto("/projects/");
  for (const title of Object.values(PUBLISHED_PROJECTS)) {
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  }
  for (const title of ["my-GMZ", "C++ Platformer", "Minecraft Server"]) {
    await expect(page.getByText(title, { exact: true })).toHaveCount(0);
  }
});

test("achievements page lists only the published achievements", async ({
  page,
}) => {
  await page.goto("/achievements/");
  for (const title of Object.values(PUBLISHED_ACHIEVEMENTS)) {
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
  }
  await expect(page.getByText(/Mathematical Challenge/)).toHaveCount(0);
});

test("joint credits don't name members whose pages are still drafts", async ({
  page,
}) => {
  await page.goto("/projects/seen-it/");
  await expect(page.getByText("and 2 others").first()).toBeVisible();
  await page.goto("/achievements/aws-ai-practitioner/");
  await expect(page.getByText("and 1 other").first()).toBeVisible();
});

test("contact page says 'coming soon', with no shared email yet", async ({
  page,
}) => {
  await page.goto("/contact/");
  await expect(
    page.getByText("Contact details are coming soon."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Show email" })).toHaveCount(0);
});

const PUBLISHED_PAGES = [
  "/members/israel/",
  "/members/israel/projects/",
  "/members/israel/achievements/",
  "/projects/",
  "/achievements/",
  ...Object.keys(PUBLISHED_PROJECTS).map((slug) => `/projects/${slug}/`),
  ...Object.keys(PUBLISHED_ACHIEVEMENTS).map(
    (slug) => `/achievements/${slug}/`,
  ),
];

for (const path of PUBLISHED_PAGES) {
  test(`published page ${path} exists, with no draft names or placeholder text`, async ({
    page,
  }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    const html = await page.content();
    for (const name of [...DRAFT_NAMES, "Placeholder", "Draft"]) {
      expect(html, `"${name}" leaked into the live build`).not.toContain(name);
    }
  });
}

for (const path of ["/", "/contact/"]) {
  test(`no member names or placeholder text on ${path}`, async ({ page }) => {
    await page.goto(path);
    const html = await page.content();
    for (const name of [...MEMBER_NAMES, "Placeholder", "Draft"]) {
      expect(html, `"${name}" leaked into the live build`).not.toContain(name);
    }
  });
}

for (const path of [
  "/members/cris/",
  "/members/marcy/",
  "/members/benjamin/",
  "/members/israel/kitchen/korean-meatballs/",
  "/projects/my-gmz/",
  "/projects/cpp-platformer/",
  "/achievements/senior-maths-challenge-bronze/",
]) {
  test(`draft page ${path} doesn't exist on the live site`, async ({
    page,
  }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByText("This page could not be found")).toBeVisible();
  });
}

// Files in public/ are deployed even while their page is a draft, so anyone
// with the URL can download this CV. Israel signed off on this web version
// (2026-12-02): no phone number, and his email on purpose. Any other
// member's real CV needs the same sign-off before it's committed.
test("Israel's CV is his signed-off web version, not the placeholder", async ({
  page,
}) => {
  const pdf = await page.request.get("/files/israel/cv.pdf");
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toBe("application/pdf");
  expect((await pdf.body()).toString("latin1")).not.toContain("Placeholder CV");
});

test("responses carry the production security headers", async ({ page }) => {
  const response = await page.goto("/");
  const headers = response?.headers() ?? {};
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["strict-transport-security"]).toContain("max-age=31536000");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
});
