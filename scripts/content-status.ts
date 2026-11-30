/**
 * `npm run content:status`: what each member still has to write or publish
 * (M4). Read-only; it never changes a file. Exits with code 1 only if the
 * content itself is invalid (run `npm run content:check` for the details).
 */
import * as path from "node:path";
import { ContentError, loadContent } from "../src/lib/content/loader";
import { contentStatus, formatStatus } from "../src/lib/content/status";

const rootDir = path.join(process.cwd(), "content");
try {
  console.log(formatStatus(contentStatus(rootDir, loadContent(rootDir))));
} catch (error) {
  if (error instanceof ContentError) {
    console.error(`✖ ${error.message}`);
    process.exit(1);
  }
  throw error;
}
