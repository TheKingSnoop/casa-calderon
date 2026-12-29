# 04 · Roadmap

Every milestone has **exit criteria**. We don't move on until they're met. Each milestone ends in something deployable (from M1 onward).

**Team phases:** Israel builds M0 to M3 solo. At the end of M3 the working site is **showcased to Cris, Marcy and Benjamin**, and they join as contributors from M4.

| Milestone | Theme                           | Who    | Status         |
| --------- | ------------------------------- | ------ | -------------- |
| M0        | Planning & Foundations          | Israel | ✅ Done        |
| M1        | Scaffold, Tooling & AWS Hosting | Israel | ✅ Done        |
| M2        | Content Model & Data Layer      | Israel | ✅ Done        |
| M3        | Core Pages + sibling showcase   | Israel | ✅ Done        |
| M3.5      | Member hub pilot (Israel)       | Israel | ✅ Done        |
| M3.6      | Standard tabs + Achievements    | Israel | ✅ Done        |
| M4        | Real content & publishing       | Family | 🟡 In progress |
| M5        | Launch essentials & domain      | Family | ⚪ Not started |
| M6+       | Post-launch Enhancements        | Family | ⚪ Backlog     |

---

### M0: Planning & Foundations

- [x] Vision, requirements, architecture draft, roadmap
- [x] Stack decision ([ADR-0002](decisions/0002-static-site-nextjs-git-content.md))
- [x] AWS hosting approach ([ADR-0003](decisions/0003-hosting-on-aws.md)): `aws-calderon`, `eu-west-2`
- [x] Brand name: **Casa Calderon**
- [x] First commit; GitHub repo created: [TheKingSnoop/casa-calderon](https://github.com/TheKingSnoop/casa-calderon) (**private**)
- [x] Branch protection deferred: not available on private repos on GitHub Free; enabled when the repo went public (2026-11-26, see M3)

**Exit:** all _blocking_ open questions answered; repo on GitHub with these docs on `main`. ✅

### M1: Scaffold, Tooling & AWS Hosting

**App & tooling**

- [x] Initialise Next.js app (static export), TypeScript strict, Tailwind ([ADR-0004](decisions/0004-toolchain-and-quality-gates.md))
- [x] ESLint, Prettier, pre-commit hooks (Husky + lint-staged), Vitest, `.gitattributes`
- [x] CI workflow: format, lint, type-check, test, build on every PR
- [x] Onboarding docs: README "Getting started", [Development Workflow](06-development-workflow.md)

**AWS foundation** (do these in order)

- [x] **AWS Budgets alert** on `aws-calderon`: $1/month budget, email alert on any actual spend above $0.01 (set up first, before anything else)
- [x] Account hygiene: root MFA, IAM Identity Center (org instance, eu-west-2) user `israel`, AWS CLI profile `casa-calderon` via SSO
- [x] CSP check in the browser: no Content Security Policy errors in the console (2026-11-23)
- [x] Least privilege for daily use: `ReadOnlyAccess` permission set + `casa-calderon-readonly` profile (default for checks); admin only for deploys (2026-11-23)
- [x] IAM Access Analyzer (external access, free) in eu-west-2: 0 findings (2026-11-23)
- [ ] **Follow-up, not blocking M1:** retire the 2022 `[default]` access key (`calderon-aws-admin`) once the other project that uses it is moved to SSO
- [x] CDK app in [`infra/`](../infra/README.md), with tests and `cdk synth` in CI
- [x] Stack code: private S3 bucket + CloudFront (OAC) + security headers + URL-rewrite function
- [x] Stack code: GitHub OIDC provider + least-privilege deploy role (5 actions, `main` only)
- [x] `cdk bootstrap` in `eu-west-2` (2026-11-20)
- [x] `cdk deploy` the `CasaCalderonSite` stack (2026-11-20): https://d2ea5d75wlmb93.cloudfront.net
- [x] Deploy job in CI: on merge to `main`, after all checks → OIDC → S3 sync → CloudFront invalidation
- [x] First automatic deploy succeeds (2026-11-20, after the OIDC immutable-subject fix in #7; confirmed again on the #7 merge, 2026-11-23)

**Exit:** merging a PR to `main` automatically deploys a "hello world" page to the CloudFront URL, with no AWS keys stored in GitHub. ✅

**Deferred hardening (decided 2026-11-23):** scope down the CDK bootstrap CloudFormation execution role (currently `AdministratorAccess`, the CDK default) **before anyone else gets infrastructure-deploy access** (now in the backlog, see M6+). Today only Israel (already admin) can deploy infrastructure, so it adds no extra risk yet.

### M2: Content Model & Data Layer

- [x] Decision: Markdown + own loader + `published` flag ([ADR-0005](decisions/0005-content-pipeline.md))
- [x] Zod schemas for `Member` and `Project` (incl. `kind`, `interests`, `certifications`, `published`)
- [x] Content loader + store in `src/lib/content` (drafts hidden on the live site)
- [x] Build gate: `prebuild` → `npm run content:check`
- [x] Unit tests: valid content passes, invalid content fails with clear messages (23 tests)
- [x] Placeholder content: 4 members (names + roles only), 3 projects (this website, a joint example, a confidential example). All `published: false`

**Exit:** `npm run build` fails on bad content and succeeds on good content. ✅ (verified on PR #9: bad file → exit 1 with a located message; good content → exit 0)

### M3: Core Pages + sibling showcase

Decisions (2026-11-23): clean baseline design with tokens in `globals.css` (identity in M4); home text in `content/collective.md`; per-member contact for now (shared address with the domain at M5, resolves Q8 for M3); client-side project filters with shareable URLs.

- [x] Site shell: header, footer, skip link, design tokens, Markdown renderer, Draft badge
- [x] Member page `/members/[slug]/` (FR-10 to FR-17), incl. "no projects yet" state and email behind "Show email"
- [x] Project detail `/projects/[slug]/` (FR-21 to FR-23): joint credits (unpublished members counted, not named), confidential notice
- [x] Projects list + filters `/projects/` (FR-20): member + type filters in the URL (`?member=&type=`), full list without JavaScript, result count announced to screen readers; "Projects" in the header nav
- [x] Collective landing page (FR-1 to FR-7) from `content/collective.md`: hero, "What we offer", team, featured work, "Built together", "Our story", "Work with us" (per-member). "Coming soon" until the family publishes it
- [x] E2E smoke tests (Playwright, Chromium): 24 tests on a drafts build + the live build, served like CloudFront with the production CSP; deploys wait for them
- [x] Light/dark toggle in the header (remembers the choice, no flash on load; follows the OS setting until used)
- [x] Personal touch before the showcase: full-width, theme-aware cover hero (Israel's own photos of the Bolivian altiplano from Sajama: by day in light mode, at sunset in dark mode; they replaced the earlier Adobe Stock images on 2026-11-26), logo (Israel's geometric dog badge) in the header + hero, with a simplified variant as the browser tab icon, `npm run images` (resize to AVIF/WebP, strip EXIF/GPS). Fonts: compared Google Fonts pairings incl. Latin American designers; **kept Geist for now**, to revisit after the showcase
- [x] Deploy the CloudFront URL-function fix (keep the query string on trailing-slash redirects; found while building the test server). Deployed 2026-11-24; verified `/projects?member=marcy` → `/projects/?member=marcy`
- [x] Make the repo **public** and enable a branch ruleset on `main` (2026-11-26):
  - **History scan first:** every version of every file on all branches. No secrets or credentials files, no image metadata in any committed image, no original photos, and the only PDF is the CV placeholder. The AWS account ID is in the infra code; that's not a secret. Israel's Gmail address appears in 18 web-merge commits, which he's happy with; "Keep my email addresses private" is now on.
  - **"Protect main" ruleset:** PR required (0 approvals), the three CI checks required, no force-push or deletion; admins can bypass.
  - **Secret scanning and push protection** on. Dependabot alerts were enabled later, in M5 (see NFR-7).
- [x] **Showcase to siblings** (2026-11-29): everyone is on board. Feedback: the same tabs for every member, and an Achievements page (→ M3.6). Access: Israel, Cris and Marcy are owners of the `TheKingSnoop` org (admins on the repo; decided to keep it that way, 2026-11-30). Benjamin joins as an org member with **Write** on this repo once he shares his GitHub username

**Exit:** all _Must_ requirements work with placeholder content; siblings onboarded via CONTRIBUTING.md.

### M3.5: Member hub pilot (Israel)

Before going public and the showcase, Israel's page becomes a "hub" showing what a member page can be ([ADR-0006](decisions/0006-member-hubs-and-spaces.md), FR-40 to FR-47). One space per PR. The last two M3 items (go public, showcase) follow this milestone.

- [x] Creative CV from Israel's CV (timeline, education, languages, certifications) + "Download CV" / "View PDF" buttons with a placeholder PDF (live e2e test keeps it a placeholder until Israel publishes)
- [x] Kitchen space + tab bar: recipe cards from Markdown files (ingredients, method, photos, date), first recipe from Israel's notes. Kept simple on purpose: tags, a servings scaler and recipe structured data wait for a larger catalogue
- [x] Photos space: tab + "coming soon" page (2026-11-26). Content (a "photo of the week" series) later
- [x] Training space: tab + "coming soon" page (2026-11-26). Content (routine + build-time charts) later
- [x] Projects tab: a member's projects move from the profile into their own tab (first as an optional space; a standard tab for everyone since M3.6). The tabs fit on a 360px phone
- [ ] Family album: locked placeholder only (deferred; not needed for the showcase)

**Exit:** the hub works with placeholder content where real content isn't ready; nothing personal on the live site until Israel publishes.

### M3.6: Standard tabs + Achievements

From the showcase feedback ([ADR-0007](decisions/0007-standard-member-tabs-and-achievements.md), FR-42, FR-50 to FR-53).

- [x] Standard tabs for every developer member: Profile | Projects (projects move off the profile); `spaces:` is optional extras only. "Built together" removed from the home page (FR-5, re-assess in M4)
- [x] Achievements: content model, `/achievements/` with filters (shared with Projects), a page per achievement, the Achievements tab for every member, CV certification story links, header link. Plus: the tab bar scrolls with an edge shadow when tabs don't fit, and the header shows just the logo below 480px (it overflowed at 360px)

**Exit:** every member page has Profile | Projects | Achievements; nothing personal on the live site until each member publishes.

### M4: Real content & publishing

**Re-planned 2026-11-30.** After the showcase the family agreed to keep the current design and focus on getting real profiles, projects and achievements in so the site can be published. Content collection moved here from M5; the launch essentials from the old M4 moved to M5; visual identity and sibling AWS access moved to the backlog.

- [x] A "ready to publish" checklist in CONTRIBUTING: what to fill in (profile, CV, projects, achievements), what to leave out (phone, home address), and how sign-off works (each member sets their own `published: true` in their own PR)
- [x] `npm run content:status`: a read-only report of what's still placeholder or draft, per member (a to-do list for everyone). Plus a guard: `content:check` fails if anything published still has placeholder text
- [ ] Each member writes their real content (via PR): profile, projects, achievements, and spaces if they want any
- [ ] Israel: ~~the real CV as a web version without the phone number~~ (in, signed off 2026-12-02: no phone, email on purpose), ~~the AI Practitioner date and story~~ (plus Cloud Practitioner, both with Cris), ~~real projects~~ (Baby Tracker, a patient management system, this site; the example projects and achievement are gone), ~~the final bio~~. **Published 2026-12-11:** his profile, his two solo projects (this site, the patient management system), and the joint projects (Seen It, Invoice Generator, Baby Tracker) and AWS certifications, approved by everyone credited. Until Cris and Marcy publish their own pages, the joint credits read "and 1 other". The Kitchen recipe is still a draft, so the Kitchen tab and page are hidden on the live site until a recipe is published (2026-12-22). **Published 2026-12-22:** two Niaxo projects (the scenario-planning platform and the RASSO evidence analytics prototype). **Published 2026-12-28:** the UNESCO climate and heritage project; one more Niaxo project to follow
- [ ] Cris: profile drafted from his CV and old portfolio (logo as avatar for now), ~~review the bio~~ and ~~the Loughborough month~~ (approved 2026-12-09), ~~Seen It and Invoice Generator write-ups~~; **published 2026-12-11**; ~~a web version of his CV to view and download, like Israel's~~ (added 2026-12-17, with his email by his choice; his page's dates updated to match it); still to do: the my-GMZ write-up and the Solutions Architect Associate write-up (first draft added 2026-12-17; both stay drafts)
- [x] Marcy: profile from her consultant profile, approved 2026-12-09 and **published 2026-12-11** (initials instead of an avatar for now, by choice)
- [x] Benjamin: profile, three projects and the Maths Challenge achievement drafted from his personal statement; approved by Ben and **published 2026-12-11** (initials instead of an avatar for now)
- [x] New logo (2026-12-09, family decision): Israel's cauldron with a rubber duck and bubbles replaces the dog badge, with a simplified small version for the header and browser tab
- [x] **Each member signs off on their own page** (NFR-6): all four published 2026-12-11
- [x] Re-assess "Built together" (FR-5) and a "Recent achievements" home page section (2026-12-18): "Built together" dropped, the family keeps "Featured work" and picks the featured projects as a group; "Recent achievements" added (the latest 3, FR-54)
- [x] Hide "What we offer" until we're ready for clients (`showServices: false`); the contact section becomes "Get in contact". The site is a showcase first. Its draft services were removed on 2026-12-02 so they don't block publishing (now in the backlog)
- [x] Contact, step 1: a `/contact/` page (header link) with the shared inbox `calderons.code@gmail.com` behind "Show email" + Copy, and each member with their LinkedIn. Hidden on the live site until the home page is published
- [x] **Publish the home page** (`content/collective.md`): a whole-family decision, and the step that replaces "Coming soon" (published 2026-12-11)
- [x] Phone menu (family feedback, 2026-12-18): below tablet width the header links move into a "Menu" button (hamburger) that opens them as a list under the header, so the bar isn't squashed; the site name shows on phones again
- [x] Israel: a Cellar space for his wine collection ([ADR-0009](decisions/0009-cellar-space-from-google-sheets.md), FR-48), synced from a Google Sheet with `npm run cellar:sync`. One PR per step: ~~the ADR~~, ~~the schema, `getCellar()` and the sync script (first sync: 13 wines, a draft)~~, ~~the Cellar tab (2026-12-21): wine cards with a drawn bottle per type, the drinking window ("Ready now", worked out for the build's year), filters by type and country in the URL; no tab or page on the live site until `wines.json` is published~~. **Published 2026-12-21** (Israel's sign-off). Updating it: edit the sheet, `npm run cellar:sync`, PR

**Exit:** every member who wants to be on the site has signed off on their own page, and the home page is published (on the CloudFront URL).

### M5: Launch essentials & domain

Kept small: what matters for a public launch, not a redesign.

- [ ] Accessibility (WCAG 2.2 AA, NFR-2): ~~axe checks (`@axe-core/playwright`) in the e2e tests, so CI fails on new WCAG issues~~ (2026-12-18: every page, both themes; the only problem found was skipped heading levels, fixed); still to do: the manual pass (keyboard, zoom, screen reader), checklist in docs/06-development-workflow.md
- [x] SEO basics (NFR-4, 2026-12-21): every page gets its title, description, canonical URL and link-preview tags from one helper (`pageMetadata()` in `src/lib/site.ts`); a link-preview image (`npm run og-image` → `public/og-image.png`); `/sitemap.xml` of published pages only and `/robots.txt`; Organization (home) and Person (member pages) structured data, never with emails. The site URL is one value, `siteConfig.url`, so moving to the domain is one change
- [x] Responsive check from 360px up (NFR-3, 2026-12-19): every page is tested at 360px (no sideways scrolling, plus axe, as phones get a different layout), and a screenshot review at 360, 768 and 1280px. Fixed: home page section titles wrapping beside their links, a lone third achievement card on tablets, and a long Credly address under "Verify this certificate" (now just the site name)
- [x] Dependabot (NFR-7, 2026-12-21): alerts turned on; the 9 open alerts fixed by updating the lockfiles only, with versions at least two weeks old (`npm audit fix --before=<date>`). The last low alert (the minimatch copy bundled in aws-cdk-lib) was fixed by aws-cdk-lib 2.279.0 on 2026-12-28; 0 open alerts. `.github/dependabot.yml` opens monthly, grouped update PRs (site, infra, GitHub Actions) with a 14-day cooldown; majors get their own PR. **Next.js 16.5 on hold** (2026-12-28): two client-side navigation e2e tests fail intermittently on 16.5.1, so `next` and `eslint-config-next` minor updates are ignored for now
- [ ] Next.js 16.5: find why the Achievements-tab and project-filter e2e tests sometimes don't see the new content after navigating (a Playwright trace of a failing run), fix the site or the tests, then remove the two Next.js `ignore` entries in `.github/dependabot.yml`
- [ ] TypeScript 7 in the site (root package): on hold since 2026-12-29 because typescript-eslint, which `eslint-config-next` uses, doesn't support TS 7 yet (its issue #10940). When it does, remove the `typescript` `ignore` entry in `.github/dependabot.yml`. `infra/` has no ESLint and moved to TS 7 on 2026-12-29
- [ ] Domain in Route 53, ACM certificate, DNS → CloudFront ([ADR-0008](decisions/0008-custom-domain.md)): **`casacalderon.dev`**, chosen 2026-12-21. **The first recurring cost:** $17/year plus $0.50/month for the hosted zone, about $23/year. CDK code ready (switched on in three steps, see infra/README.md); still to do: register the domain, deploy the certificate, deploy the domain, then change `siteConfig.url` and the live tests, and set up Google Search Console
- [ ] Contact form, step 2 (API Gateway + Lambda + SES, needs an ADR): send from the custom domain (sending "from" a Gmail address via SES fails Gmail's DMARC checks), with spam protection (honeypot, API throttling, probably Cloudflare Turnstile; not AWS WAF, which costs money)
- [ ] Privacy-friendly analytics (or CloudFront logs; check the cost first)
- [x] Privacy page, linked from the footer (agreed 2026-12-09; `/privacy/` added 2026-12-18, wording approved by the family): no cookies or tracking, the theme choice is stored only on the visitor's device, what we do with emails people send us, hosted on AWS in London, plus one line on links to other sites. No cookie banner or terms and conditions needed while the site sets no cookies and sells nothing. Update the page if the contact form or analytics above go ahead (a form or analytics make a privacy notice required, not just good practice)
- [ ] Launch 🚀

**Exit:** Lighthouse ≥ 90 across the board on key pages (NFR-1), live on the custom domain with all members' approval.

### M6+: Backlog (unprioritised)

- Parent pages (`kind: "family"`)
- "What we offer" (FR-4), when we're ready for client work: write the services together, then set `showServices: true` in `content/collective.md`. The page code is still in place
- Visual identity (wordmark, palette, typography). The family is happy with the current design (Geist, the starter palette) for now; the logo changed to the cauldron on 2026-12-09; revisit after launch (Q10)
- AWS access for siblings, Cris first (he knows AWS and can help administer it). Before anyone gets access: their own permission sets (read-only by default, **never admin by default**), and the deferred bootstrap hardening from M1 if they'll deploy infrastructure. Until then Israel alone runs the infrastructure
- "Ask the family" AI assistant on Amazon Bedrock (AI Practitioner practice)
- PR preview environments on AWS
- CloudWatch monitoring & alarms
- Optional Dev Container (`.devcontainer/`) for a one-click dev environment, also usable with GitHub Codespaces (Codespaces on org repos bills the org; keep the spending limit at $0). See ADR-0004.
- English / Spanish / French versions of every page (FR-47); until then, visitors use their browser's translation
- Private family album with real access control (e.g. Cognito + CloudFront signed cookies on a private bucket; needs an ADR)
- Hub spaces that need writes: photo uploads from a phone, logging workouts
- Blog, case-study templates, testimonials

---

## AI-assistant efficiency log

Since one goal (G8) is to learn how an AI coding assistant affects delivery, keep a short note at the end of each milestone:

| Milestone | What the assistant did well                                                                                                                                                                                                                                                                              | Where it needed correction                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Rough time saved/lost |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| M0        | Laying out a clear temmplate for execution of the first steps of the project. Provided options and made sure to ask for feedback before carrying out any changes.                                                                                                                                        | Some additional information from my part was needed to help configure some account and preference settings.                                                                                                                                                                                                                                                                                                                                                                                  | Two hours saved       |
| M1        | Simple, efficient and secure way of deploying this first version on AWS. Carefully and systematically configured the AWS account to have a live version of the site up. Very much appreciated the step by step approach, as it gave space to learn from the design and catch any potential overstepping. | -the OIDC subject format Claude didn't anticipate; the architecture doc's wrong claim about the rewrite function; -not saying whoami had to run from infra/; -switching branches without telling me.                                                                                                                                                                                                                                                                                         | 5 hours saved         |
| M2        | Great at getting together the skeleton of the site ready, with placeholders for now. All while running appropriate tests.                                                                                                                                                                                | When updating the architecture doc, Claude put Markdown text inside a shell command. The shell ran the backtick fragments as commands and created 6 empty junk files in the repo root. No harm done: the fragments it tried to run (npm run dev\" and similar) all failed with "Missing script" or "not found". The six files were empty, and Claude caught them in the staging check before committing. Claude restored the doc from Git, redid the edit safely, and deleted the six files. | 3 hours saved         |
