# Contributing

How we work together on this repo.

## Team phases

- **Phase 1 (M0 to M3): solo build.** Israel builds the foundation alone. The workflow below still applies (branches, PRs, CI), so it's habit before others join. Israel can merge his own PRs once CI passes.
- **Public since 2026-11-26.** The repo is public, and the **"Protect main"** ruleset enforces it: changes to `main` go through a PR, and the three CI checks (verify, infra, end-to-end) must pass. Force-pushes and deleting `main` are blocked. Repo admins can bypass in an emergency, and GitHub records it when they do. Secret scanning with push protection blocks pushes that contain keys or tokens.
- **Everything you commit is public and permanent,** including old commits. Check what you stage, never commit photos of people without their consent, and read "Adding photos" before adding any image.
- **Phase 2 (M4 onward): family contributors.** After the showcase at the end of M3, Cris, Marcy and Benjamin are invited to the repo and the review rules below apply in full.

## Workflow

1. **Never commit directly to `main`.** `main` is protected and always deployable. Merging to `main` deploys to AWS.
2. Create a branch from `main`:
   - `feat/<short-description>`: new feature
   - `fix/<short-description>`: bug fix
   - `content/<member>-<description>`: content-only change (e.g. `content/marcy-add-weather-app`)
   - `infra/<description>`: AWS/CDK changes
   - `docs/<description>`: documentation only
   - `chore/<description>`: tooling, deps, config
3. Open a pull request. CI must pass (lint, type-check, tests, build).
4. Reviews (Phase 2):
   - Content PRs that only touch your own files can be approved by any member.
   - Changes to code, config, `infra/` or another member's content need Israel's review.
5. Squash-merge into `main`. The site deploys automatically.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(members): add experience timeline
fix(projects): correct filter when no tech selected
content(benjamin): add first project
infra: add security headers to CloudFront
docs: update roadmap for M2
```

## Adding your content

Everything about you lives in plain Markdown files. You don't need to touch any app code. The rules are enforced by [`src/lib/content/schema.ts`](src/lib/content/schema.ts), and `npm run content:check` tells you exactly what's wrong and where.

- **Your profile:** `content/members/<your-slug>.md` (`israel`, `cris`, `marcy`, `benjamin`). The file name is your URL: `/members/<your-slug>/`.
- **A project:** `content/projects/<project-slug>.md` (lowercase letters, numbers, hyphens). List every contributor's slug in `members`.
- **Images:** always prepare photos with `npm run images` (see "Adding photos" below). Every image needs meaningful `alt` text.
- **Check your work:** `npm run content:check` (fast), or `npm run dev` to see it in the browser. Drafts are visible locally with a "Draft" badge.

### Publishing = your sign-off

Every file starts as a **draft** (`published: false`). Drafts appear only on your own machine (`npm run dev`), **never on the live site**. When you're happy for your page (or a project) to be public, set `published: true` in your own file, in its own PR. That's your privacy sign-off (NFR-6). Nobody else should publish your page for you.

- **On joint projects**, you're only named once your own page is published. Until then the credit reads "and 1 other".
- **Your email** (if you add one under `links`) is never written into the page's HTML. Visitors see a "Show email" button, which keeps it away from simple scrapers.

### Ready to publish

Run `npm run content:status` first. It lists, for each of us, every file that is still a draft, every line that still has placeholder text (`Placeholder`, `PLACEHOLDER` or `DRAFT`), and the optional profile fields that aren't filled in. It only reads files, so run it as often as you like.

**1. Write your content** (in one or more PRs, all still `published: false`):

- [ ] **Profile** (`content/members/<you>.md`): role, tagline, bio, skills, experience, links. Avatar and status are optional. See the [member template](#member-template).
- [ ] **CV PDF** (optional): a web version without your phone number or address. It goes in at publish time (step 3), not before. See [Your CV as a PDF](#your-cv-as-a-pdf).
- [ ] **Projects**: one file each. Replace or delete the example projects. NDA work gets `confidential: true`.
- [ ] **Achievements**: certifications with a story, awards, sporting results. Replace or delete the example.
- [ ] **Extra tabs** (optional): `spaces: [kitchen]` and recipes, if you want them.

**2. Check it before you publish:**

- [ ] `npm run content:status` shows no placeholder text in your files. `content:check` (and so the build) **fails if anything published still has placeholder text**, so it can't reach the live site by accident.
- [ ] `npm run dev` and read your page as a stranger would, on a phone too.
- [ ] **Leave out:** phone number, home address, your exact location, your children, anyone else's details without their OK, and NDA specifics. Check photos for other people and (via `npm run images`) metadata.
- [ ] **Joint items:** everyone credited on a joint project or achievement agrees with the text before it's published.

**3. Publish (your sign-off), in its own PR:**

- [ ] Set `published: true` on your profile, and on each project, achievement or recipe you want live. Only ever on your own files.
- [ ] Add your real CV PDF here, if you have one.
- [ ] **Update the live tests** in `tests/e2e/live/live-site.spec.ts`. They check that nothing personal is on the live site, so they'll fail on purpose when you publish. Change them to expect your page; ask Israel (or the AI assistant) if you're unsure.
- [ ] After the merge, check your page on the live site.

**The home page** (`content/collective.md`) is published last, once the family agrees on its text. It's what replaces "Coming soon".

### Member template

```markdown
---
name: Your Name
role: Software engineer # shown under your name
order: 2 # position on the collective page (lower = first)
published: false # set to true when you're happy for this to go live
tagline: One sentence about what you do # optional
status: Available for freelance # optional badge
avatar: /images/your-slug/avatar-640.webp # optional; made with `npm run images`
links: # all optional
  github: https://github.com/your-username
  linkedin: https://www.linkedin.com/in/your-profile
  website: https://example.com
  email: you@example.com
  cv: /files/your-slug/cv.pdf # or a URL; see "Your CV as a PDF" below
skills: # optional
  - category: Languages
    items: [TypeScript, Python]
  - category: Cloud
    items: [AWS Lambda, S3]
experience: # optional, newest first; kind: work | education | achievement
  - title: Software Engineer
    org: Company
    kind: work
    start: 2024-09 # "YYYY-MM" or "YYYY-MM-DD"; optional if there's an end
    # end: 2025-06  # omit for "present"
    location: London, UK # optional
    summary: About the role or the organisation, in one line # optional
    highlights: # optional CV bullet points
      - What you did and achieved
languages: # optional
  - name: Spanish
    level: Native
certifications: # optional
  - name: AWS Certified Solutions Architect - Associate
    issuer: Amazon Web Services
    date: 2026-10 # optional
    url: https://www.credly.com/badges/... # optional verification link
    story: aws-solutions-architect # optional: an achievement telling the story (see "Achievements")
interests: [Football, Cooking] # "Beyond the code", optional
---

Your bio in Markdown. A few short paragraphs: who you are, what you enjoy
building, what you're looking for.
```

### Your CV as a PDF

`links.cv` adds "Download CV" and "View PDF" buttons to your page. Put the PDF in `public/files/<your-slug>/cv.pdf`.

- **Anything in `public/` is reachable by URL, even while your page is a draft.** Keep a placeholder there until you publish, and add your real CV in the same PR that sets `published: true` (update the live e2e test that checks for the placeholder at the same time).
- Use a web version without your phone number or home address (NFR-6), and check the PDF's properties (author, title) for anything you don't want public.
- If YAML lists contain commas inside an item, quote it: `["AWS (S3, Lambda)", Docker]`.

### Recipes (the Kitchen space)

Every member page has the standard tabs **Profile | Projects | Achievements**. You can add optional extra tabs ("spaces") after them, in the order you list them in `spaces:`: `kitchen` (recipes), `cellar` (wines, see "Wines" below), plus `photos` and `training`, which are "coming soon" pages for now ([ADR-0006](docs/decisions/0006-member-hubs-and-spaces.md), [ADR-0007](docs/decisions/0007-standard-member-tabs-and-achievements.md)). To add a Kitchen:

1. Add `spaces: [kitchen]` to your member file.
2. Add one file per recipe in `content/members/<your-slug>/kitchen/`. The file name becomes the URL, e.g. `korean-meatballs.md` → `/members/<your-slug>/kitchen/korean-meatballs/`.
3. Add photos with `npm run images -- <photo> <your-slug> <name>` (strips GPS and other metadata).

```markdown
---
title: Korean meatballs
date: 2026-11-25 # when you made it
summary: One line for the Kitchen page card # optional, 160 characters max
published: false # each recipe has its own sign-off
photos: # optional; the first one is the main photo
  - src: /images/your-slug/korean-meatballs-plate
    alt: What's in the photo, for screen readers
---

An optional story or tip.

## Ingredients

### Meatballs

- 60% pork, 40% beef

## Method

1. Fry and brown the meatballs.

## To serve

- Any other `##` sections go full width under the card
```

`## Ingredients` and `## Method` are required; they sit side by side on wide screens. Write both units for oven temperatures, e.g. 350°F (175°C). A recipe only appears on the live site when both it **and** your page are published.

### Wines (the Cellar space)

The Cellar shows the wines you have right now, synced from a Google Sheet rather than written by hand ([ADR-0009](docs/decisions/0009-cellar-space-from-google-sheets.md)). Israel's is set up; to add your own, ask Israel, as it needs a line in the sync script.

1. Keep your collection in the sheet as usual. A **Public** tab in the same spreadsheet copies only the columns we publish (name, producer, vintage, type, drinking window, grapes, country, region, bottle size, alcohol, style notes, food pairing). Prices, quantities, where you bought it and who you drank it with stay on your private tab.
2. Publish **only the Public tab** to the web as CSV (File > Share > Publish to web).
3. Run `npm run cellar:sync` (or `npm run cellar:sync -- <your-slug>`). It writes `content/members/<your-slug>/cellar/wines.json` and lists what was added, removed or changed. Open a PR with it; merging updates the site.

Don't edit the wines in `wines.json` by hand: the next sync overwrites them. Only `published` is yours to change, and the sync keeps it as it is. The sync **stops** if the Public tab has a column that isn't on the list (that column is already visible to anyone with the link, so take it out of the tab), or if a column was renamed. The Cellar tab and page (`/members/<your-slug>/cellar/`) appear on the live site only when `wines.json` **and** your page are published and `cellar` is in your `spaces:`. Until then they exist only in local development, with a Draft badge. When you publish it, update the live e2e test that checks it stays hidden (`tests/e2e/live/live-site.spec.ts`) in the same PR.

### Achievements

Certifications, awards, sporting results, academic milestones: one file each in `content/achievements/`, with the story as the body ([ADR-0007](docs/decisions/0007-standard-member-tabs-and-achievements.md)). They appear on the family page `/achievements/` (filters by member and type), on their own page, and in each member's **Achievements** tab. The file name becomes the URL, e.g. `aws-solutions-architect.md` → `/achievements/aws-solutions-architect/`.

```markdown
---
title: AWS Certified Solutions Architect - Associate
members: [your-slug] # 2+ for a joint achievement, e.g. a team award
type: certification # certification | award | sport | academic | other
issuer: Amazon Web Services # optional: the organisation, event or university
date: 2026-10 # optional: "YYYY-MM"; undated ones are listed last
summary: One line for the cards # optional, 160 characters max
url: https://www.credly.com/badges/... # optional: verify it, or see the results
image: # optional: a medal, certificate or event photo (npm run images)
  src: /images/your-slug/medal
  alt: What's in the photo, for screen readers
published: false
---

The story: why you did it, what was hard, what's next.
```

- **Certifications on your CV** stay in your member file (the simple list). To link one to its story, add `story: <achievement-file-name>` to that certification; the build checks that it's one of your certification achievements.
- **Sporting results** can reveal a club, a town or a regular schedule: share what you're comfortable with, and only use photos with other people in them if they agree.

### Project template

```markdown
---
title: Project name
summary: One line for cards, 160 characters max.
members: [your-slug] # two or more slugs = joint project
type: personal # personal | professional
date: 2026-11 # when it was built or launched; sorts newest first
published: false
tech: [Next.js, TypeScript, AWS]
featured: false # true = show on the collective page
links: # optional; NOT allowed when confidential: true
  repo: https://github.com/...
  live: https://...
images: # optional
  - src: /images/your-slug/project-screenshot.webp
    alt: Dashboard showing weekly habit streaks
# confidential: true  # NDA work: no links, describe at a high level
---

## Problem

What problem did it solve, and for whom?

## Approach

What you built and the interesting decisions.

## Outcome

Results, what you learned, what you'd do next.
```

### The home page (`content/collective.md`)

The collective page's text lives in one shared file. It's validated the same way, so a typo fails the build.

```markdown
---
tagline: One-line headline (max 120 characters)
pitch: One or two sentences introducing us (max 300 characters)
published: false # a FAMILY decision: only when everyone agrees on this text
showServices: false # show "What we offer"? Off until we're ready for clients
services: # "What we offer" (optional while hidden), at least one
  - title: Web applications
    description: Full-stack web apps, from idea to deployed product.
contact: Text for "Get in contact" (optional)
email: our-shared-inbox@example.com # optional: on /contact/, behind "Show email"
cover: # optional full-width hero photo, made with `npm run images`
  src: /images/site/sajama-day # base path: no width or extension
  srcDark: /images/site/sajama-dusk # optional: shown in dark mode
  alt: Describe the photo for screen readers
  altDark: Describe the dark-mode photo # optional: only if it's a different scene
---

"Our story" in Markdown.
```

Until it's published, the live site shows "Coming soon". The team, featured work and recent achievements sections fill themselves from member, project and achievement files: set `featured: true` on a project to show it on the home page (the family picks these together). The home page shows the latest 3 published achievements.

### Adding photos

```bash
npm run images -- <path-to-photo> <folder> <name>
# e.g. npm run images -- ~/Pictures/me.jpg marcy avatar
#   → public/images/marcy/avatar-{640,1280,1920}.{avif,webp}
```

The script resizes the photo to three widths in modern formats (AVIF and WebP) and **strips all metadata, including the GPS location** phones embed in photos. Then:

- **Commit only the files in `public/images/`, never the original photo.**
- **Only add photos of people who've agreed to be online.** Anything in `public/` is reachable by its URL once deployed, even on a draft page, and the repo's history keeps every committed file, even after it's deleted.
- Reference a **cover** by its base path (`/images/site/cover`); the build checks every size exists. Reference an **avatar** by one file (`/images/marcy/avatar-640.webp`).

### Common errors

| Message                                      | Fix                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------ |
| `links: Unrecognized key: "linkdin"`         | Typo in a field name. Check the template above                                 |
| `links.github: Invalid URL`                  | URLs need `https://`                                                           |
| `date: Use "YYYY-MM" or "YYYY-MM-DD"`        | Write dates like `2026-11` or `2026-11-01`                                     |
| `members[1]: unknown member "benjy"`         | Use the member's file name, e.g. `benjamin`                                    |
| `bio: add a short bio below the frontmatter` | Write something after the closing `---`                                        |
| `could not read frontmatter`                 | YAML syntax error between the `---` lines: check indentation, brackets, quotes |

## Privacy rules

- Only publish information about **yourself**. Don't add details about another member (or our parents) without their OK.
- No home addresses, phone numbers, or private employer information.
- Professional projects under NDA: set `confidential: true` and describe them at a high level only.

## AWS rules

- All AWS changes go through CDK in `infra/` and a PR. No manual console changes to production.
- Never commit AWS keys or `.env` files. CI authenticates with OIDC.
- Use your own IAM Identity Center user, never the root account.

## Working with the AI assistant

AI-generated code is reviewed like any other code. The PR author is responsible for understanding and testing everything they submit. Project-specific guidance for the assistant lives in [CLAUDE.md](CLAUDE.md).
