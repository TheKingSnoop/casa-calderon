import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadContent } from "./loader";
import {
  contentStatus,
  formatStatus,
  placeholderLines,
  publishProblems,
} from "./status";

// content:status and the publish guard in content:check (M4)

const tempDirs: string[] = [];
afterEach(() => {
  for (const dir of tempDirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

/** Files are relative to the repo root, e.g. "content/members/ana.md" */
function makeRepo(files: Record<string, string>): string {
  const repo = mkdtempSync(path.join(tmpdir(), "status-test-"));
  tempDirs.push(repo);
  for (const [file, text] of Object.entries(files)) {
    const full = path.join(repo, file);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, text);
  }
  return path.join(repo, "content");
}

const md = (frontmatter: string, body: string) =>
  `---\n${frontmatter.trim()}\n---\n${body}`;

function statusOf(files: Record<string, string>) {
  const rootDir = makeRepo(files);
  return contentStatus(rootDir, loadContent(rootDir));
}

const FINISHED = md(
  `name: Ana Calderon
role: Dev
order: 1
tagline: Builds things
published: true
links:
  github: https://github.com/ana
skills:
  - category: Web
    items: [TypeScript]
experience:
  - title: Developer
    org: Acme
    kind: work
    start: 2024-01`,
  "A real bio.",
);

describe("placeholderLines", () => {
  it("finds the template markers, but not ordinary words", () => {
    expect(
      placeholderLines(
        [
          "_Placeholder: Ana will write this._",
          "I drafted the plan and the draft passed review.",
          "# PLACEHOLDER: replace the CV",
          "DRAFT, adapted from my CV",
          "Placeholders are fine inside a longer word",
        ].join("\n"),
      ),
    ).toEqual([1, 3, 4]);
  });
});

describe("contentStatus", () => {
  it("lists each member's drafts, placeholders and gaps, joint items under everyone", () => {
    const status = statusOf({
      "content/members/ana.md": FINISHED,
      "content/members/ben.md": md(
        "name: Ben Calderon\nrole: Student\norder: 2",
        "_Placeholder: Ben will write this bio._",
      ),
      "content/projects/joint.md": md(
        "title: Joint\nsummary: Placeholder.\nmembers: [ana, ben]\ntype: personal\ndate: 2026-01",
        "Body",
      ),
    });

    const [ana, ben] = status.members;
    expect(ana.profile).toMatchObject({ published: true, todo: [] });
    expect(ana.notFilledIn).toEqual(["avatar"]);
    expect(ana.projects[0]).toMatchObject({
      file: "content/projects/joint.md",
      published: false,
      todo: ["placeholder text on line 3"],
      with: ["ben"],
    });

    expect(ben.profile.todo).toEqual(["placeholder text on line 6"]);
    expect(ben.notFilledIn).toEqual([
      "tagline",
      "avatar",
      "links",
      "skills",
      "experience",
    ]);
    expect(ben.projects[0].with).toEqual(["ana"]);
  });

  it("spots a CV that's still the placeholder PDF", () => {
    const status = statusOf({
      "content/members/ana.md": md(
        "name: Ana\nrole: Dev\norder: 1\nlinks:\n  cv: /files/ana/cv.pdf",
        "Bio",
      ),
      "public/files/ana/cv.pdf": "%PDF-1.4 (Placeholder CV) Tj",
    });
    expect(status.members[0].profile.todo).toEqual([
      "the CV (public/files/ana/cv.pdf) is still the placeholder PDF",
    ]);
  });
});

describe("publishProblems", () => {
  it("allows placeholders in drafts, but never in anything published", () => {
    expect(
      publishProblems(
        statusOf({
          "content/members/ana.md": md(
            "name: Ana\nrole: Dev\norder: 1",
            "_Placeholder: bio._",
          ),
        }),
      ),
    ).toEqual([]);

    expect(
      publishProblems(
        statusOf({
          "content/members/ana.md": md(
            "name: Ana\nrole: Dev\norder: 1\npublished: true",
            "DRAFT bio",
          ),
        }),
      ),
    ).toEqual([
      "content/members/ana.md → published: true, but placeholder text on line 7. Finish it, or set published: false",
    ]);
  });

  it("reports a joint item once, not once per member", () => {
    expect(
      publishProblems(
        statusOf({
          "content/members/ana.md": FINISHED,
          "content/members/ben.md": md("name: Ben\nrole: Dev\norder: 2", "Bio"),
          "content/achievements/joint.md": md(
            "title: Joint\nmembers: [ana, ben]\ntype: award\npublished: true",
            "_Placeholder: the story._",
          ),
        }),
      ),
    ).toHaveLength(1);
  });
});

describe("formatStatus", () => {
  it("prints a to-do list, and says when everything is published", () => {
    const todo = formatStatus(
      statusOf({
        "content/members/ana.md": md(
          "name: Ana Calderon\nrole: Dev\norder: 1",
          "_Placeholder._",
        ),
      }),
    );
    expect(todo).toContain("Ana Calderon (ana)");
    expect(todo).toContain("○ Profile (draft)");
    expect(todo).toContain("○ No projects yet");
    expect(todo).toContain("1 file still to finish or publish.");

    expect(
      formatStatus(statusOf({ "content/members/ana.md": FINISHED })),
    ).toContain("Everything is published.");
  });
});
