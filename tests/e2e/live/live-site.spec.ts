import { expect, MEMBER_NAMES, test } from "../fixtures";

/**
 * Runs against a normal production build: exactly what gets deployed.
 * Only what members have published themselves may appear (NFR-6).
 * Published: Israel's page and the joint work (2026-12-11), then Cris's and
 * Marcy's pages and the home page (whole-family decision, 2026-12-11), then
 * Benjamin's page, projects and achievement (2026-12-11).
 * Israel published his "cellar" on 2026-12-21, and his two Niaxo projects
 * on 2026-12-22 (the Kitchen stays hidden until a recipe is published).
 * Israel published Rescued Screens on 2026-12-30, and Cris his Solutions
 * Architect achievement on 2026-12-30.
 * Still drafts: my-GMZ and the Korean meatballs recipe. When members publish,
 * update these expectations on purpose.
 */

const PUBLISHED_NAMES = [
  "Israel Calderon",
  "Cris Calderon",
  "Marcy Calderon",
  "Benjamin Calderon",
];
const DRAFT_NAMES = MEMBER_NAMES.filter((n) => !PUBLISHED_NAMES.includes(n));

const PUBLISHED_PROJECTS = {
  "casa-calderon-website": "Casa Calderon website",
  "patient-management-system": "Patient Management System",
  "seen-it": "Seen It",
  "invoice-generator": "Invoice Generator",
  "baby-tracker": "Baby Tracker",
  "cpp-platformer": "C++ Platformer",
  "minecraft-server": "Minecraft Server",
  "unity-shooter": "Unity Shooter",
  "scenario-planning-platform": "Scenario Planning for Safer Public Spaces",
  "rasso-evidence-analytics":
    "Digital Evidence Analytics for RASSO Investigations",
  "unesco-climate-heritage": "Climate and Heritage Dashboards for UNESCO Sites",
  "rescued-screens": "Rescued Screens",
};
const PUBLISHED_ACHIEVEMENTS = {
  "aws-ai-practitioner": "AWS Certified AI Practitioner",
  "aws-cloud-practitioner": "AWS Certified Cloud Practitioner",
  "aws-solutions-architect-associate":
    "AWS Certified Solutions Architect - Associate",
  "senior-maths-challenge-bronze":
    "Bronze award, Senior Mathematical Challenge",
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

test("home page shows all four members", async ({ page }) => {
  await page.goto("/");
  for (const name of PUBLISHED_NAMES) {
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
  }
});

// The home page shows the latest 3 published achievements: newest first,
// then by title when two share a month. Since the 4th was published
// (2026-12-30), the oldest one, Cloud Practitioner, is only on /achievements/.
// Update this list on purpose when another is published.
const HOME_ACHIEVEMENTS = [
  PUBLISHED_ACHIEVEMENTS["senior-maths-challenge-bronze"],
  PUBLISHED_ACHIEVEMENTS["aws-ai-practitioner"],
  PUBLISHED_ACHIEVEMENTS["aws-solutions-architect-associate"],
];
test("home page shows the latest 3 published achievements", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.locator("#achievements").getByRole("article");
  await expect(cards).toHaveCount(HOME_ACHIEVEMENTS.length);
  for (const [index, title] of HOME_ACHIEVEMENTS.entries()) {
    await expect(cards.nth(index)).toContainText(title);
  }
  await expect(
    cards.filter({ hasText: PUBLISHED_ACHIEVEMENTS["aws-cloud-practitioner"] }),
  ).toHaveCount(0);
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
  await expect(page.getByText("my-GMZ", { exact: true })).toHaveCount(0);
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
});

test("joint credits name everyone now that their pages are published", async ({
  page,
}) => {
  await page.goto("/projects/seen-it/");
  for (const name of ["Israel Calderon", "Cris Calderon", "Marcy Calderon"]) {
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
  "/privacy/",
  "/projects/",
  "/achievements/",
  ...["israel", "cris", "marcy", "benjamin"].flatMap((slug) => [
    `/members/${slug}/`,
    `/members/${slug}/projects/`,
    `/members/${slug}/achievements/`,
  ]),
  "/members/israel/cellar/",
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

for (const path of [
  "/members/israel/kitchen/",
  "/members/israel/kitchen/korean-meatballs/",
  "/projects/my-gmz/",
]) {
  test(`draft page ${path} doesn't exist on the live site`, async ({
    page,
  }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByText("This page could not be found")).toBeVisible();
  });
}

// The Cellar (ADR-0009) has its own sign-off: Israel published it on
// 2026-12-21. Only the 13 public columns may reach the page: never prices,
// quantities, SAQ codes (they reveal the province) or who with.
test("Israel's cellar is published, with nothing private", async ({ page }) => {
  await page.goto("/members/israel/");
  const tabs = page.getByRole("navigation", { name: "Israel's spaces" });
  await expect(tabs.getByRole("link")).toHaveText([
    "Profile",
    "Projects",
    "Achievements",
    // No Kitchen: it stays hidden until a recipe is published
    "Cellar",
  ]);
  await tabs.getByRole("link", { name: "Cellar" }).click();
  await expect(page).toHaveURL(/\/members\/israel\/cellar\/$/);
  await expect(page.getByRole("status")).toHaveText("Showing 13 of 13 wines");
  await expect(
    page.getByRole("heading", { name: "Baron de Ley Reserva" }),
  ).toBeVisible();
  const html = await page.content();
  for (const secret of ["SAQ", "868729", "Price", "Quantity"]) {
    expect(html, `"${secret}" is on the live Cellar page`).not.toContain(
      secret,
    );
  }
});

// Files in public/ are deployed even while their page is a draft, so anyone
// with the URL can download these CVs. Each was signed off by its owner: no
// phone number, and their email on purpose (Israel 2026-12-02, Cris
// 2026-12-17). Any other member's CV needs the same sign-off before it's
// committed.
for (const slug of ["israel", "cris"]) {
  test(`${slug}'s CV is the signed-off version, linked from the page`, async ({
    page,
  }) => {
    const pdf = await page.request.get(`/files/${slug}/cv.pdf`);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toBe("application/pdf");
    expect((await pdf.body()).toString("latin1")).not.toContain(
      "Placeholder CV",
    );
    await page.goto(`/members/${slug}/`);
    await expect(
      page.getByRole("link", { name: "Download CV as a PDF" }),
    ).toHaveAttribute("href", `/files/${slug}/cv.pdf`);
  });
}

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

// SEO basics (NFR-4). The site's address comes from siteConfig.url.
test.describe("search engines and link previews", () => {
  test("the sitemap lists exactly the published pages", async ({ page }) => {
    const response = await page.request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const paths = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((match) => new URL(match[1]).pathname)
      .sort();
    // No drafts, no "_" placeholders, and no Kitchen until a recipe is
    // published. Update PUBLISHED_PAGES when someone publishes
    expect(paths).toEqual([...PUBLISHED_PAGES].sort());
  });

  test("robots.txt allows crawling and points to the sitemap", async ({
    page,
  }) => {
    const text = await (await page.request.get("/robots.txt")).text();
    expect(text).toContain("Allow: /");
    expect(text).toMatch(/Sitemap: https:\/\/.+\/sitemap\.xml/);
  });

  for (const path of PUBLISHED_PAGES) {
    test(`${path} has a canonical URL and link-preview tags`, async ({
      page,
    }) => {
      await page.goto(path);
      const head = page.locator("head");
      await expect(head.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`^https://[^/]+${path.replace(/\//g, "\\/")}$`),
      );
      for (const property of ["og:title", "og:description", "og:url"]) {
        await expect(
          head.locator(`meta[property="${property}"]`),
        ).toHaveAttribute("content", /.+/);
      }
      await expect(head.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        /^https:\/\/.+\/og-image\.png$/,
      );
      await expect(head.locator('meta[property="og:image:alt"]')).toHaveCount(
        1,
      );
    });
  }

  test("the preview image is served", async ({ page }) => {
    const response = await page.request.get("/og-image.png");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });

  test("structured data describes the family and each member, without emails", async ({
    page,
  }) => {
    const readJsonLd = async () =>
      JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent()) ?? "{}",
      );
    await page.goto("/");
    const family = await readJsonLd();
    expect(family["@type"]).toBe("Organization");
    expect(family.member.map((m: { name: string }) => m.name)).toEqual(
      PUBLISHED_NAMES,
    );
    for (const slug of ["israel", "cris", "marcy", "benjamin"]) {
      await page.goto(`/members/${slug}/`);
      const person = await readJsonLd();
      expect(person["@type"]).toBe("Person");
      expect(JSON.stringify(person)).not.toMatch(/@[a-z0-9-]+\.[a-z]/i);
    }
  });
});
