# 02 · Requirements

Priority uses **MoSCoW**: **M**ust / **S**hould / **C**ould / **W**on't (this release).

## Functional requirements

### Collective (home) page

| ID   | Requirement                                                                                                                                                                                                                                                                                                  | Priority |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-1 | Hero section introducing the family as a collective (name, tagline, short pitch)                                                                                                                                                                                                                             | M        |
| FR-2 | Member cards linking to each individual page                                                                                                                                                                                                                                                                 | M        |
| FR-3 | Featured projects (curated, chosen as a family)                                                                                                                                                                                                                                                              | M        |
| FR-4 | "What we offer": services/capabilities aimed at prospective clients (e.g. web apps, APIs, cloud on AWS). **Hidden since 2026-11-30** until we're ready for client work (`showServices` in `content/collective.md`; the services are in the M6+ backlog)                                                      | M        |
| FR-5 | Joint projects section (work done by 2+ members). **Dropped 2026-12-18:** the family prefers "Featured work", picked as a group (FR-3)                                                                                                                                                                       | S        |
| FR-6 | Contact: a `/contact/` page with the shared inbox (`email` in `content/collective.md`, behind "Show email" with a Copy button), and each member with their LinkedIn. A form that sends email comes with the custom domain (M5)                                                                               | M        |
| FR-7 | "Our story": short, human section about the family (where we're from, what drives us)                                                                                                                                                                                                                        | S        |
| FR-8 | Privacy page (`/privacy/`), linked from the footer: no cookies or tracking, the theme choice stays on the visitor's device, hosting, what we do with emails, links to other sites, UK data protection rights. Kept true of the code and infrastructure, and updated if a contact form or analytics are added | M        |

### Member pages

| ID    | Requirement                                                                                           | Priority                |
| ----- | ----------------------------------------------------------------------------------------------------- | ----------------------- |
| FR-10 | Bio, photo/avatar, role/title                                                                         | M                       |
| FR-11 | Skills (grouped, e.g. languages / frameworks / cloud / tools)                                         | M                       |
| FR-12 | Experience timeline (work, education, certifications, achievements)                                   | S                       |
| FR-13 | That member's projects, filterable professional vs personal                                           | M                       |
| FR-14 | Links (GitHub, LinkedIn, CV download, email)                                                          | M                       |
| FR-15 | Status badge, e.g. "Available for freelance" / "Starting university 2026"                             | C                       |
| FR-16 | "Beyond the code": personal interests, hobbies, fun facts                                             | S                       |
| FR-17 | Certifications with optional verification links (e.g. AWS Credly badges)                              | S                       |
| FR-18 | Support non-developer members (e.g. parents): skills/projects optional, personal sections still shown | W (model must allow it) |

### Member hub (pilot: Israel, [ADR-0006](decisions/0006-member-hubs-and-spaces.md))

| ID    | Requirement                                                                                                                                                                        | Priority |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-40 | Creative CV on the member page: experience timeline with location and highlights, education, languages, certifications                                                             | S        |
| FR-41 | "Download CV" and "View PDF" buttons for an ATS-friendly PDF the member uploads; a placeholder until they publish                                                                  | S        |
| FR-42 | A tab bar on every member page: standard tabs Profile, Projects, Achievements (ADR-0007), then optional spaces switched on per member (`/members/<slug>/<space>/`)                 | S        |
| FR-43 | Kitchen: recipe cards (ingredients, method, photos, date), own and family recipes. Tags, a servings scaler and recipe structured data later, once there are more recipes           | C        |
| FR-44 | Photos: a "photo of the week" series (metadata stripped, settings typed by hand)                                                                                                   | C        |
| FR-45 | Training: routine and progress charts, drawn at build time from a log in content                                                                                                   | C        |
| FR-46 | Family album: locked placeholder only; real access control later (no photos of the child in the repo or bucket)                                                                    | C        |
| FR-47 | English, Spanish and French versions of each page                                                                                                                                  | W        |
| FR-48 | Cellar: the wines a member has now, synced from a Google Sheet into content; no prices, quantities or where bought ([ADR-0009](decisions/0009-cellar-space-from-google-sheets.md)) | C        |

### Achievements ([ADR-0007](decisions/0007-standard-member-tabs-and-achievements.md))

| ID    | Requirement                                                                                                                                     | Priority |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-50 | One file per achievement (certification, award, sport, academic, other) with a story, date, issuer, optional link and image; joint achievements | S        |
| FR-51 | Family page `/achievements/` with filters by member and type in the URL, linked from the header                                                 | S        |
| FR-52 | A page per achievement, and an Achievements tab on every member's hub                                                                           | S        |
| FR-53 | A certification on the CV can link to its achievement story (`story:`), validated at build time                                                 | C        |
| FR-54 | "Recent achievements" on the home page: the latest 3 published, newest first, with a link to `/achievements/` (added 2026-12-18)                | S        |

### Projects

| ID    | Requirement                                                                          | Priority |
| ----- | ------------------------------------------------------------------------------------ | -------- |
| FR-20 | Project list with filters: member, type (professional/personal), tech                | M        |
| FR-21 | Project detail page: summary, problem, role, tech stack, outcome, links, images      | M        |
| FR-22 | A project can belong to multiple members (joint work)                                | M        |
| FR-23 | Professional projects can be marked "confidential" (description only, no code/links) | S        |

### Content management

| ID    | Requirement                                                                            | Priority |
| ----- | -------------------------------------------------------------------------------------- | -------- |
| FR-30 | Members add/edit content via files in the repo (Markdown/MDX + frontmatter)            | M        |
| FR-31 | Content is validated at build time; invalid content fails the build with a clear error | M        |
| FR-32 | Admin UI / headless CMS for non-code editing                                           | W        |

## Non-functional requirements

| ID    | Requirement                                                                                                                                                                                                                                                                                                                                                                                           |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-1 | **Performance:** Lighthouse ≥ 90 on Performance, Accessibility, Best Practices, SEO                                                                                                                                                                                                                                                                                                                   |
| NFR-2 | **Accessibility:** WCAG 2.2 AA (keyboard nav, contrast, alt text, semantic HTML)                                                                                                                                                                                                                                                                                                                      |
| NFR-3 | **Responsive:** works from 360px mobile to wide desktop                                                                                                                                                                                                                                                                                                                                               |
| NFR-4 | **SEO:** per-page titles/descriptions, Open Graph images, sitemap, structured data (Person/Organization)                                                                                                                                                                                                                                                                                              |
| NFR-5 | **Maintainability:** TypeScript strict mode, lint + format enforced in CI, tests for content validation and key components                                                                                                                                                                                                                                                                            |
| NFR-6 | **Privacy & consent:** each member signs off on their own page before launch; no home address, phone number or other sensitive data; emails obfuscated or via a contact alias; extra care for any member who is a student or not a developer                                                                                                                                                          |
| NFR-7 | **Security:** no secrets in the repo; GitHub → AWS via OIDC (no long-lived keys); least-privilege IAM; private S3 bucket behind CloudFront; security headers (CSP, HSTS, etc.); root account MFA'd and unused; secret scanning + push protection (on since 2026-11-26); Dependabot alerts (on since 2026-12-21) and monthly grouped version updates with a 14-day cooldown (`.github/dependabot.yml`) |
| NFR-8 | **Cost:** target **$0/month until launch**; AWS Budgets alert on any spend above $0.01 (in place since M1 start); only planned post-launch costs are the domain and Route 53 hosted zone (see ADR-0003 cost guardrails)                                                                                                                                                                               |
| NFR-9 | **Infrastructure as code:** all project resources defined in CDK (`infra/`); no manual console changes to them. Account-wide security settings (Identity Center, Budgets, Access Analyzer) are a documented **account baseline** set up in the console (see infra/README.md)                                                                                                                          |

## Example user stories

- _As a potential client_, I want to see what the family offers and projects they built together so I can judge whether they can deliver as a team.
- _As a potential client_, I want to get a sense of who they are as people so I feel comfortable reaching out.
- _As a recruiter_, I want to see a member's skills, certifications and experience on one page so I can decide quickly whether to reach out.
- _As a family member_, I want to add a new project by creating one file so that keeping my profile current takes minutes.
- _As the project lead_, I want the build to fail on malformed content so nobody accidentally breaks the live site.
