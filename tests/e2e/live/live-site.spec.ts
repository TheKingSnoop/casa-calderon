import { expect, MEMBER_NAMES, test } from "../fixtures";

/**
 * Runs against a normal production build: exactly what gets deployed.
 * Only what members have published themselves may appear (NFR-6).
 * Published: Israel's page and the joint work (2026-12-11), then Cris's and
 * Marcy's pages and the home page (whole-family decision, 2026-12-11).
 * Still drafts: Benjamin's page, projects and achievement, my-GMZ and the
 * Korean meatballs recipe. When members publish, update these expectations
 * on purpose.
 */

const PUBLISHED_NAMES = ["Israel Calderon", "Cris Calderon", "Marcy Calderon"];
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

test("home page is published: the hero, the cover and no 'Coming soon'", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Casa Calderon",
  );
  await expect(page.getByText("Coming soon")).toHaveCount(0);
  await expect(page.locator("header svg[data-logo]")).toBeVisible();
  expect(await page.content()).toContain("/images/site/sajama-");
});

test("home page shows only the published members", async ({ page }) => {
  await page.goto("/");
  for (const name of PUBLISHED_NAMES) {
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
  }
  await expect(page.locator('a[href^="/members/benjamin"]')).toHaveCount(0);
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

test("joint credits name everyone now that their pages are published", async ({
  page,
}) => {
  await page.goto("/projects/seen-it/");
  for (const name of PUBLISHED_NAMES) {
    await expect(page.getByText(name).first()).toBeVisible();
  }
  await expect(page.getByText(/and \d other/)).toHaveCount(0);
});

test("contact page shows the shared inbox behind 'Show email'", async ({
  page,
}) => {
  await page.goto("/contact/");
  // The address is never written into the HTML, only revealed on click
  expect(await page.content()).not.toContain("calderons.code@gmail.com");
  await page.getByRole("button", { name: "Show email" }).click();
  await expect(page.getByText("calderons.code@gmail.com")).toBeVisible();
});

const PUBLISHED_PAGES = [
  "/",
  "/contact/",
  "/projects/",
  "/achievements/",
  ...["israel", "cris", "marcy"].flatMap((slug) => [
    `/members/${slug}/`,
    `/members/${slug}/projects/`,
    `/members/${slug}/achievements/`,
  ]),
  ...Object.keys(PUBLISHED_PROJECTS).map((slug) => `/projects/${slug}/`),
  ...Object.keys(PUBLISHED_ACHIEVEMENTS).map(
    (slug) => `/achievements/${slug}/`,
  ),
];

// Benjamin's first name is in "Our story" on the home page (agreed by the
// family); his full name and draft pages must not appear anywhere.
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

for (const path of [
  "/members/benjamin/",
  "/members/israel/kitchen/korean-meatballs/",
  "/projects/my-gmz/",
  "/projects/cpp-platformer/",
  "/projects/minecraft-server/",
  "/projects/unity-shooter/",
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
