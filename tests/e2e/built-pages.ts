import { readdirSync } from "node:fs";
import path from "node:path";

/**
 * Every page in a build, as routes ("/", "/projects/", ...), so a new page
 * is tested without anyone adding it to a list. Skips the "_" pages, which
 * only exist because a static export needs at least one path per dynamic
 * route, and the 404 page (tests visit a missing URL for that).
 */
export function builtPages(dir: string, route = "/"): string[] {
  const entries = readdirSync(path.join(dir, route), { withFileTypes: true });
  const pages = entries.some((e) => e.name === "index.html") ? [route] : [];
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
    if (entry.name === "404") continue;
    pages.push(...builtPages(dir, `${route}${entry.name}/`));
  }
  return pages;
}

/** Every page of the drafts build (it has them all, drafts included), plus a
 * missing URL for the 404 page */
export const DRAFTS_PAGES = [
  ...builtPages(path.join(process.cwd(), "out-e2e/drafts")),
  "/no-such-page/",
];
