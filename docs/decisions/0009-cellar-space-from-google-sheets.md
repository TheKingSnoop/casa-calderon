# 0009 · Cellar space, synced from a Google Sheet

- **Status:** Accepted
- **Date:** 2026-12-21
- **Deciders:** Israel
- **Builds on:** [ADR-0005](0005-content-pipeline.md) (content in Git), [ADR-0006](0006-member-hubs-and-spaces.md) (optional spaces)

## Context

Israel has started a small wine collection and wants a "little digital cellar": a page that shows what he has right now, which he can share with friends and update about once a month. It is a catalogue, not an app: no logins, no checking bottles in and out on the site.

He already keeps the collection in a Google Sheet ("Wine cellar", tab "Cellar"), one row per wine with 24 columns. Some are fine to publish (name, producer, vintage, grapes, region, style and food pairing notes). Others are private:

- **Price paid, quantity and storage location** say what is in the house and what it is worth.
- **Where bought and the retailer's product code** reveal the province he lives in, which nothing else on the site says (NFR-6).
- **Occasion / who with** names other people.
- **Rating, tasting notes and "buy again?"** are personal for now; they may be shown later, in a "Tasted" section.

Constraints: the site is a static export with content in Git (ADR-0002, ADR-0005), the repo is public (anything committed stays in its history), the CSP only allows images from the site itself (`img-src 'self' data:`), and cost stays at $0.

## Options considered

### Where the data comes from

1. **Sync script into the repo:** `npm run cellar:sync` downloads the sheet as CSV, validates it and writes a JSON file in `content/`. Israel opens a PR; merging deploys it. One manual step per update, but Git stays the record of what is published, every change is visible in a diff, and `content:check` catches mistakes before they go live.
2. **Scheduled sync:** a GitHub Action runs option 1 on a schedule and opens a PR when the sheet changed. Hands-off, but more moving parts for a monthly update.
3. **Fetch the sheet during the build:** every build depends on Google being reachable, a sheet edit doesn't deploy until something else triggers a build, and nothing reviews the data before it goes live.
4. **Fetch in the browser:** loosens the CSP (`connect-src`), makes every visitor's browser call Google, and breaks the static, no-third-party model.
5. **Drop the sheet:** one Markdown file per wine, like recipes. Fits the pipeline but means giving up the sheet Israel already keeps.

### How the script reads the sheet

1. **A "Public" tab, published to the web as CSV:** one formula in the same spreadsheet copies only the allowed columns of wines still in the cellar, and only that tab is published. No credentials or secrets; the private columns are never online, even for someone with the link.
2. **The Sheets API with a service account:** works with a private sheet, but needs a Google Cloud project, a key stored as a secret, and key rotation, for the same result.

### Bottle images

1. **Images from the internet** (retailer, Vivino, producer sites): the photos belong to them, so copying them into a public repo isn't ours to do; hotlinking them means loosening the CSP, sending every visitor's browser to those sites, and links that break without warning.
2. **A drawn bottle, coloured by type:** no rights questions, nothing to download, consistent in both themes.
3. **Israel's own photos:** the best result, via `npm run images`, but not taken yet.

## Decision

- **A `cellar` space on Israel's page** (`spaces: [kitchen, cellar]`), at `/members/israel/cellar/`. No separate site: it costs nothing extra and reuses the hosting, tests and design. Any member can switch it on later.
- **Data: sync script (option 1) from the Public tab (option 1).** Option 2 (a scheduled sync) can be added later if the monthly step gets tedious.
  - The **Public tab** holds one formula that keeps only wines with a quantity above 0 (or blank) and only these 13 columns: Wine name, Producer, Vintage, Colour/Type, Drink from, Drink by, Grape(s), Country, Region, Bottle size, Alcohol %, Style notes, Food pairing ideas. Only that tab is published to the web as CSV. Its link is in the repo, which is fine because it only contains these columns.
  - The **script has its own allowlist** of the same 13 columns, as a second safeguard. If the CSV has a column that isn't on the list, the script **stops with an error** rather than ignoring it: by then the column is already in the published CSV, and Israel should know.
  - It writes `content/members/israel/cellar/wines.json`, validated by a schema in `src/lib/content/schema.ts` and read only through `getCellar()` in `src/lib/content`, like every other content type.
  - It replaces en and em dashes with plain hyphens, to match the site's style.
  - No new dependencies: Node's built-in `fetch` and a small CSV parser with tests (quoted fields, commas and line breaks inside quotes).
- **Drawn bottles for now:** an SVG bottle coloured by type (red, white, rosé, sparkling, fortified, dessert). Israel's own photos can replace them later, wine by wine, through `npm run images`. Images from other sites are not used.
- **Publishing is Israel's sign-off,** as for the rest of his page: the cellar file has a `published` flag, which the sync script keeps as it is, and a live e2e test keeps it unpublished until he decides.

## Consequences

- Updating the cellar is: edit the sheet, run `npm run cellar:sync`, open a PR, merge. The site never changes on its own.
- Two places decide what is public (the Public tab formula and the script's allowlist). That is deliberate; adding a column means changing both, plus the schema.
- The sheet's column names become part of the contract. Renaming a column in the sheet makes the sync fail until the script is updated.
- If the Public tab is unpublished or the link changes, the sync fails, but the site keeps the last committed data.
- Not yet: a "Tasted" history (rating, tasting notes, never "who with"), a page per wine, own photos, filters beyond type and country, and the scheduled sync. Each one is a small follow-up, not a new architecture.
