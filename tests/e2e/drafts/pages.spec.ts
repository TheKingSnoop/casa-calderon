import { expect, test } from "../fixtures";

/** Runs against the drafts build: every page exists, with placeholder content. */

test.describe("home page", () => {
  test("shows every section in order", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Casa Calderon",
    );
    const sections = page.getByRole("heading", { level: 2 });
    // "What we offer" is hidden until we're ready for clients (showServices)
    await expect(sections).toHaveText([
      "Meet the team",
      "Featured work",
      "Recent achievements",
      "Our story",
      "Get in contact",
    ]);
  });

  test("shows the 3 latest achievements, newest first, and links to them all", async ({
    page,
  }) => {
    await page.goto("/");
    const section = page.locator("#achievements");
    const cards = section.getByRole("article");
    await expect(cards).toHaveCount(3);
    // Newest first: Ben's bronze (Nov 2026) leads the October certifications
    await expect(cards.first()).toContainText("Senior Mathematical Challenge");
    await section.getByRole("link", { name: "All achievements" }).click();
    await expect(page).toHaveURL(/\/achievements\/$/);
  });

  for (const [scheme, image, alt] of [
    [
      "light",
      "sajama-day",
      /volcanoes rising above the Bolivian altiplano, seen/,
    ],
    ["dark", "sajama-dusk", /at sunset/],
  ] as const) {
    test(`shows the ${image} cover in ${scheme} mode, in a modern format, with alt text`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      // Each version has its own description (alt / altDark)
      const cover = page.getByRole("img", { name: alt });
      await expect(cover).toBeVisible();
      // Actually decoded (not a broken image), the right version for the
      // theme, and AVIF/WebP was chosen
      const { naturalWidth, currentSrc } = await cover.evaluate(
        (img: HTMLImageElement) => ({
          naturalWidth: img.naturalWidth,
          currentSrc: img.currentSrc,
        }),
      );
      expect(naturalWidth).toBeGreaterThan(0);
      expect(currentSrc).toMatch(
        new RegExp(`/images/site/${image}-\\d+\\.(avif|webp)$`),
      );
    });
  }

  test("shows the logo in the header only (hero logo switched off), hidden from screen readers", async ({
    page,
  }) => {
    await page.goto("/");
    // SHOW_HERO_LOGO = false in src/components/hero.tsx
    const logos = page.locator("svg[data-logo]");
    await expect(logos).toHaveCount(1);
    for (const logo of await logos.all()) {
      await expect(logo).toHaveAttribute("aria-hidden", "true");
    }
  });

  test("'Get in contact' and 'Contact us' lead to the contact page", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Get in contact" }).click();
    await expect(page).toHaveURL(/\/contact\/$/);
    await page.goto("/");
    await page.getByRole("link", { name: "Contact us" }).click();
    await expect(page).toHaveURL(/\/contact\/$/);
  });

  test("member cards link to member pages", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Marcy Calderon" }).click();
    await expect(page).toHaveURL(/\/members\/marcy\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Marcy Calderon",
    );
  });
});

test.describe("member pages", () => {
  test("every developer member has Profile, Projects and Achievements tabs", async ({
    page,
  }) => {
    await page.goto("/members/cris/");
    const tabs = page.getByRole("navigation", { name: "Cris's spaces" });
    await expect(tabs.getByRole("link")).toHaveText([
      "Profile",
      "Projects",
      "Achievements",
    ]);
    // Projects live in their tab, not on the profile
    await expect(page.getByRole("region", { name: "Projects" })).toHaveCount(0);
  });

  test("the Projects tab shows the member's projects", async ({ page }) => {
    await page.goto("/members/cris/");
    await page
      .getByRole("navigation", { name: "Cris's spaces" })
      .getByRole("link", { name: "Projects" })
      .click();
    await expect(page).toHaveURL(/\/members\/cris\/projects\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Projects",
    );
    // Project cards are <article>s inside the page's own <article>
    await expect(page.locator("main article article")).toHaveCount(4);
  });

  test("Israel's photo replaces his initials on his page and the home page", async ({
    page,
  }) => {
    for (const path of ["/members/israel/", "/"]) {
      await page.goto(path);
      const avatar = page.locator('img[src="/images/israel/avatar-640.webp"]');
      await expect(avatar).toBeVisible();
      expect(
        await avatar.evaluate((img: HTMLImageElement) => img.naturalWidth),
      ).toBeGreaterThan(0);
    }
    // Members without a photo still show initials
    await page.goto("/members/marcy/");
    await expect(page.getByText("MC", { exact: true })).toBeVisible();
  });

  test("Israel's page shows his CV as a timeline, in CV order", async ({
    page,
  }) => {
    await page.goto("/members/israel/");
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      "About",
      "Experience",
      "Education",
      "Skills",
      "Languages",
      "Certifications",
      "Beyond the code",
    ]);
    const experience = page.getByRole("list", { name: "Experience" });
    await expect(experience.getByRole("heading", { level: 3 })).toHaveCount(5);
    await expect(
      experience.getByRole("heading", { level: 3 }).first(),
    ).toContainText("Volunteer Software Developer");
    // A graduation has a single date, not "- Present"
    await expect(
      page.getByRole("list", { name: "Education" }).getByText("Jul 2015"),
    ).toBeVisible();
    await expect(page.getByText(/- Present/)).toHaveCount(0);
  });

  for (const [slug, name] of [
    ["israel", "Israel-Calderon"],
    ["cris", "Cris-Calderon"],
  ]) {
    test(`${slug}'s CV buttons download and open the PDF`, async ({ page }) => {
      await page.goto(`/members/${slug}/`);
      const download = page.getByRole("link", {
        name: "Download CV as a PDF",
      });
      await expect(download).toHaveAttribute("href", `/files/${slug}/cv.pdf`);
      await expect(download).toHaveAttribute("download", `${name}-CV.pdf`);
      const view = page.getByRole("link", { name: /View PDF/ });
      await expect(view).toHaveAttribute("target", "_blank");

      const pdf = await page.request.get(`/files/${slug}/cv.pdf`);
      expect(pdf.status()).toBe(200);
      expect(pdf.headers()["content-type"]).toBe("application/pdf");
    });
  }

  test("members without a CV have no CV buttons", async ({ page }) => {
    await page.goto("/members/benjamin/");
    await expect(page.getByRole("link", { name: /Download CV/ })).toHaveCount(
      0,
    );
  });

  test("unknown members are a 404", async ({ page }) => {
    const response = await page.goto("/members/nobody/");
    expect(response?.status()).toBe(404);
  });
});

test.describe("project pages", () => {
  test("credit every member of a joint project", async ({ page }) => {
    await page.goto("/projects/baby-tracker/");
    await expect(
      page.getByRole("link", { name: "Cris Calderon" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Israel Calderon" }),
    ).toBeVisible();
    await expect(
      page.getByText("Joint project", { exact: true }),
    ).toBeVisible();
  });

  test("confidential projects show the NDA notice and no code or demo links", async ({
    page,
  }) => {
    await page.goto("/projects/patient-management-system/");
    await expect(
      page.getByText("under a non-disclosure agreement"),
    ).toBeVisible();
    // No code or demo links, even if the project lists some
    await expect(page.getByRole("list", { name: "Project links" })).toHaveCount(
      0,
    );
  });

  test("URLs without a trailing slash redirect to the canonical one", async ({
    page,
  }) => {
    await page.goto("/projects/baby-tracker");
    await expect(page).toHaveURL(/\/projects\/baby-tracker\/$/);
  });
});

// NFR-3: nothing may push the page wider than a 360px phone (the header
// once did, after a nav link was added). Sideways scrolling is only allowed
// inside a component, like the member tab bar.
for (const path of [
  "/",
  "/projects/",
  "/achievements/",
  "/contact/",
  "/privacy/",
  "/members/israel/",
  "/members/israel/kitchen/korean-meatballs/",
  "/achievements/aws-cloud-practitioner/",
]) {
  test(`${path} fits a 360px phone without sideways scrolling`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
  });
}

// Fonts render a few px wider on Linux (CI) than on Windows, so "just fits"
// locally can overflow in CI. Demand real spare room instead.
test("the header has room to spare on a 360px phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/achievements/");
  const spare = await page
    .getByRole("navigation", { name: "Main" })
    .evaluate((nav) => {
      // Flexbox squeezes and spreads the items to fill the bar, so measure
      // their natural width: no shrinking, packed to the left
      const style = getComputedStyle(nav);
      const inner =
        nav.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      nav.style.justifyContent = "flex-start";
      for (const child of nav.querySelectorAll<HTMLElement>("*")) {
        child.style.flexShrink = "0";
      }
      const first = nav.firstElementChild!.getBoundingClientRect();
      const last = nav.lastElementChild!.getBoundingClientRect();
      return inner - (last.right - first.left);
    });
  // Measured 2026-11-30: about 16px spare on Windows, 6px on Linux (CI)
  expect(spare).toBeGreaterThanOrEqual(4);
});

test("on small phones the header shows the name, the theme toggle and a menu button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/projects/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByText("Casa Calderon")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Dark mode" }),
  ).toBeInViewport();
  await expect(page.getByRole("button", { name: "Menu" })).toBeInViewport();
  // The links have moved into the menu
  await expect(nav.getByRole("link", { name: "Contact" })).toBeHidden();
});

test.describe("the phone menu", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
  });

  test("opens to the header links and closes after following one", async ({
    page,
  }) => {
    await page.goto("/projects/");
    const menu = page.getByRole("button", { name: "Menu" });
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    const nav = page.getByRole("navigation", { name: "Main" });
    // The current section is marked in the menu too
    await expect(nav.getByRole("link", { name: "Projects" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await nav.getByRole("link", { name: "Achievements" }).click();
    await expect(page).toHaveURL(/\/achievements\/$/);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("link", { name: "Contact" })).toBeHidden();
  });

  test("Escape closes it and returns focus to the button", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeFocused();
  });

  test("a tap outside closes it", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();
    // Low on the screen, well below the open menu
    await page.mouse.click(180, 600);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  test("isn't shown from tablet width up, where the links sit in the bar", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    await expect(
      page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name: "Contact" }),
    ).toBeVisible();
  });
});

test("the footer links to the privacy page", async ({ page }) => {
  await page.goto("/projects/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Privacy" })
    .click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy");
  await expect(
    page.getByRole("heading", { name: "Cookies and tracking" }),
  ).toBeVisible();
});

test.describe("keyboard and navigation", () => {
  test("the skip link is the first thing you tab to, and jumps to the content", async ({
    page,
  }) => {
    await page.goto("/members/israel/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("the header marks the current section", async ({ page }) => {
    await page.goto("/projects/baby-tracker/");
    await expect(
      page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name: "Projects" }),
    ).toHaveAttribute("aria-current", "page");
  });
});
