/**
 * `npm run cellar:sync` (ADR-0009): downloads each member's cellar from the
 * "Public" tab of their Google Sheet (published to the web as CSV), checks
 * it, and writes content/members/<slug>/cellar/wines.json. Commit the result
 * in a PR; merging it updates the site.
 *
 *   npm run cellar:sync            every cellar listed below
 *   npm run cellar:sync -- israel  just one member's
 *
 * Read-only on the sheet. Keeps the file's `published` flag as it is.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { CELLAR_FILE } from "../src/lib/content/loader";
import { cellarSchema, type CellarFile } from "../src/lib/content/schema";
import {
  CellarSyncError,
  cellarDiff,
  nextCellarFile,
  winesFromCsv,
} from "./lib/cellar";

/**
 * Member slug → the published CSV link of their Public tab (File > Share >
 * Publish to web > the "Public" tab > CSV). The link is public by design:
 * that tab only holds the columns in CELLAR_COLUMNS.
 */
const SOURCES: Record<string, string> = {
  israel:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vS6XINT13LKvtJW2Xh1-wh_0jvzeNnEKitbwXyDnovqUgHV7J3gjuNc85xqYUt6Eet1C7cOxUYtdnAC/pub?gid=390898705&single=true&output=csv",
};

async function download(url: string): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.includes("text/csv")) {
    // An unpublished tab answers with an HTML page, not an error code.
    throw new CellarSyncError([
      `the sheet didn't return CSV (HTTP ${response.status}, ${type || "no content type"}). Is the Public tab still published to the web as CSV?`,
    ]);
  }
  return response.text();
}

function readExisting(file: string): CellarFile | null {
  if (!existsSync(file)) return null;
  return cellarSchema.parse(JSON.parse(readFileSync(file, "utf8")));
}

/** Today in the local time zone, e.g. "2026-12-21" */
function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

async function sync(member: string, url: string): Promise<void> {
  const file = path.join(
    process.cwd(),
    "content",
    "members",
    member,
    "cellar",
    CELLAR_FILE,
  );
  const relative = path.relative(process.cwd(), file).replaceAll("\\", "/");
  const existing = readExisting(file);
  const wines = winesFromCsv(await download(url));
  const next = nextCellarFile(existing, wines, today());

  if (!next.changed) {
    console.log(`✔ ${member}: no changes (${wines.length} wines)`);
    return;
  }
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(next.file, null, 2)}\n`);

  const { added, removed, updated } = cellarDiff(existing?.wines ?? [], wines);
  const lines = [
    `✔ ${member}: wrote ${relative} (${wines.length} wines${next.file.published ? "" : ", draft"})`,
    ...added.map((w) => `    + ${w}`),
    ...removed.map((w) => `    - ${w}`),
    ...updated.map((w) => `    ~ ${w}`),
  ];
  console.log(lines.join("\n"));
}

async function main(only: string | undefined) {
  if (only && !SOURCES[only]) {
    console.error(
      `✖ No cellar sheet for "${only}". Known: ${Object.keys(SOURCES).join(", ")} (see SOURCES in scripts/cellar-sync.ts)`,
    );
    process.exit(1);
  }

  let failed = false;
  for (const [member, url] of Object.entries(SOURCES)) {
    if (only && member !== only) continue;
    try {
      await sync(member, url);
    } catch (error) {
      failed = true;
      console.error(
        `✖ ${member}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  if (failed) {
    console.error(
      "Nothing was written for the cellars above. Fix the sheet and run it again.",
    );
    process.exit(1);
  }
}

main(process.argv[2]).catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
