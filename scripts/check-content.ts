/**
 * Validates every file in content/ (drafts included).
 * Runs automatically before `npm run build` (the "prebuild" script), and on
 * its own with `npm run content:check`. Exits with code 1 on any problem,
 * including placeholder text in anything published.
 */
import * as path from "node:path";
import { ContentError, loadContent } from "../src/lib/content/loader";
import { contentStatus, publishProblems } from "../src/lib/content/status";

try {
  const rootDir = path.join(process.cwd(), "content");
  const content = loadContent(rootDir);
  const { collective, members, projects, recipes, cellars, achievements } =
    content;

  // Published = live: no placeholder text may slip through (NFR-6)
  const problems = publishProblems(contentStatus(rootDir, content));
  if (problems.length) {
    console.error(
      [
        "✖ Published content isn't finished:",
        ...problems.map((p) => `  - ${p}`),
      ].join("\n"),
    );
    process.exit(1);
  }
  const items = [
    ...(collective ? [collective] : []),
    ...members,
    ...projects,
    ...recipes,
    ...cellars,
    ...achievements,
  ];
  const drafts = items.filter((item) => !item.published).length;
  const home = collective
    ? `home page${collective.published ? "" : " (draft)"}`
    : "no home page yet";
  console.log(
    `✔ Content OK: ${home}, ${members.length} members, ${projects.length} projects, ${recipes.length} recipe${recipes.length === 1 ? "" : "s"}, ${achievements.length} achievement${achievements.length === 1 ? "" : "s"}${cellars.length ? `, ${cellars.length} cellar${cellars.length === 1 ? "" : "s"}` : ""} (${drafts} unpublished drafts, hidden on the live site)`,
  );
} catch (error) {
  if (error instanceof ContentError) {
    console.error(`✖ ${error.message}`);
    process.exit(1);
  }
  throw error;
}
