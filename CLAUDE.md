# CLAUDE.md

Guidance for AI coding assistants working in this repository.

## Project

**Casa Calderon**: a portfolio site for the Calderon Patiño family (Israel, Cris, Marcy, Benjamin; parents possibly later). It has a collective "studio" page aimed mainly at freelance clients, individual member pages that also show personal side, and project pages. Start with [README.md](README.md) and [docs/](docs/).

## Current phase

**M0 to M3.6 are done** (the sibling showcase happened 2026-11-29; M3.6 added standard member tabs and Achievements, [ADR-0007](docs/decisions/0007-standard-member-tabs-and-achievements.md)). **Now: M4 (real content and publishing) with the whole family: the home page and all four members' pages were published on 2026-12-11; M5 is accessibility, SEO and the custom domain; visual identity and sibling AWS access are in the backlog (re-planned 2026-11-30)** (site live at https://d2ea5d75wlmb93.cloudfront.net, auto-deployed from `main`; content layer in `src/lib/content`, content in `content/`; Israel's page is the member-hub pilot). The siblings are now contributors (Cris and Marcy are org owners; Benjamin will be a member with Write). Repo: `TheKingSnoop/casa-calderon`, **public since 2026-11-26**: anything committed is visible to everyone, forever. `main` is protected by the "Protect main" ruleset (PR + the three CI checks; admins can bypass in an emergency). Secret scanning with push protection is on. Check [docs/04-roadmap.md](docs/04-roadmap.md) for the current milestone before starting work, and [docs/decisions/](docs/decisions/) for accepted decisions.

## Working agreements

- Work in small, reviewable steps that map to roadmap items. Explain the plan before large changes.
- Ask before adding new dependencies, services, or making architectural changes. Propose an ADR for significant decisions.
- Keep docs in sync: if a change affects requirements, architecture, or the roadmap, update the relevant doc in the same change.
- Explain _why_ when making non-obvious choices. Israel wants to learn from the process, especially the AWS parts.
- Follow [CONTRIBUTING.md](CONTRIBUTING.md) for branch names and Conventional Commits.

## Safety rules

- AWS: account `aws-calderon`, region `eu-west-2`. **Cost must stay at or near $0.** Flag anything that would add a recurring charge (WAF, KMS keys, NAT, Route 53 zones, logging, compute) before proposing it. Tag all resources `project=casa-calderon`.
- **Never run commands that change real AWS resources** (`cdk deploy`, `cdk destroy`, `aws s3 sync`, IAM changes, etc.) without explicit confirmation each time. `cdk synth` / `cdk diff` are fine.
- Never commit secrets, AWS credentials or `.env` files.
- Never add personal information about family members that isn't already in `content/`.

## Next.js version notes

This is **Next.js 16.4**, which has breaking changes compared with older versions. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. Constraints from static export (`output: "export"`): no server features (route handlers that use the request, server actions, cookies, rewrites/redirects/headers, ISR, default image optimisation, `cacheComponents`/PPR). Dynamic routes need `generateStaticParams()`.

@AGENTS.md

## Content rules

- Pages read content **only** via `src/lib/content` (`getCollective`, `getMembers`, `getMember`, `getProjects`, `getProject`, `getRecipes`, `getRecipe`, `getAchievements`, `getAchievement`, `getCellar`). Never read `content/` with `fs` in pages or components. Schemas live in `src/lib/content/schema.ts` ([ADR-0005](docs/decisions/0005-content-pipeline.md)).
- **Never set `published: true` on a member's page or project on their behalf.** Publishing is each member's own sign-off (NFR-6). Publishing `content/collective.md` (the home page) is a whole-family decision.
- Placeholder content may only contain what's already public in the repo (names, roles). Don't invent employers, schools, locations or other personal details.
- **Images:** always via `npm run images` (strips EXIF/GPS). Never commit original photos or photos of people without their consent: `public/` is reachable by URL even for drafts, and git history is permanent once the repo is public. The logo (a cauldron with a rubber duck and bubbles) lives in `src/components/logo.tsx` (full version from 64px, simplified version below that; the hero logo is switched off with `SHOW_HERO_LOGO` in `hero.tsx`) with its path data in `src/components/logo-path.ts`, and `src/app/icon.svg` (the small version as the tab icon); the original, minus its metadata, is `assets/logo/logo-cauldron.svg`. Change them together. If the logo, cover, name or tagline change, also run `npm run og-image` (the link-preview image, `public/og-image.png`).

## Commands

Node 26 (`.nvmrc`, managed with fnm). Details: [docs/06-development-workflow.md](docs/06-development-workflow.md).

- `npm run dev`: dev server on http://localhost:3000
- `npm run build`: static export to `out/`
- `npm run check`: format check + lint + type-check + tests + content check (run before opening a PR)
- `npm run content:check`: validate everything in `content/` (also runs automatically before `npm run build`); fails if anything published still has placeholder text
- `npm run content:status`: read-only per-member to-do list (drafts, placeholder lines, unfilled optional fields)
- `npm run cellar:sync`: pull a member's wines from the Public tab of their Google Sheet into `content/members/<slug>/cellar/wines.json` ([ADR-0009](docs/decisions/0009-cellar-space-from-google-sheets.md)). Only the columns in `CELLAR_COLUMNS` (`scripts/lib/cellar.ts`) are allowed; never add prices, quantities, where bought or who with
- **SEO:** pages set metadata only via `pageMetadata()` in `src/lib/site.ts` (title, description, canonical, link previews; Next.js merges metadata shallowly, so partial metadata drops tags). The site's address is `siteConfig.url`: the one value to change for the custom domain. `src/app/sitemap.ts` lists published pages; the live e2e tests check it
- `npm run e2e:all`: build the drafts + live test sites and run the Playwright tests (`tests/e2e/`), including axe accessibility checks on every page in both themes. Markdown headings are shifted to fit under the page's own heading (`src/lib/markdown-headings.ts`), so content can use `##` or `###`. The `live` tests assert that nothing personal is published; when a member publishes, update them in the same PR, deliberately
- Security headers (CSP etc.) are defined once in `infra/lib/security-headers.ts` and shared with the e2e test server. Never inline them
- **Colours/theme:** palettes are defined once in `src/app/globals.css` (`--light-*`, `--dark-*`); the theme follows the OS unless the header toggle set `<html data-theme>`. Never use Tailwind's `dark:` variant (it only follows the OS, not the toggle). Use the tokens, or the `only-light` / `only-dark` classes
- **Don't delete `.next/` while the user's `npm run dev` may be running** (check first). Next.js 16 allows one dev server per project; use theirs on :3000 for read-only checks
- `npm run format` / `npm run lint` / `npm run typecheck` / `npm test`

### Infrastructure (`infra/`, a separate npm package)

AWS CDK app; see [infra/README.md](infra/README.md) and CDK's assistant guidance in [infra/AGENTS.md](infra/AGENTS.md) (read the service README in `node_modules/aws-cdk-lib/<service>/` before writing constructs).

- From the repo root, the same commands exist as `npm run infra:<name>` (e.g. `infra:diff`).
- Site deploys happen automatically in CI (the `deploy` job in `.github/workflows/ci.yml`) on merge to `main`. Never run `aws s3 sync` / invalidations by hand without confirmation.
- Safe, no AWS: `npm run typecheck`, `npm test`, `npm run synth`
- Read-only AWS (read-only profile): `npm run whoami`, `npm run diff`
- Admin, read-only effect: `npm run whoami:admin`; `npm run diff:changeset` creates a temporary change set
- **Changes AWS, needs explicit confirmation each time:** `npm run bootstrap`, `npm run deploy`
- **Use the `casa-calderon-readonly` profile for every check** (`whoami`, `diff`, describe/list/get calls). Use the admin profile `casa-calderon` only for changes the user has explicitly confirmed (`deploy`, `bootstrap`) or for `diff:changeset` right before a deploy. Never rely on `[default]`, which holds an old long-lived key.
- If an SSO session has expired, ask the user to run `aws sso login --sso-session casa-calderon` (it opens a browser). Don't try to log in yourself.
