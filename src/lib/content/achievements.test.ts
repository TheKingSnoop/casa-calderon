import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { groupByYear } from "../achievements";
import { filterList, parseListFilters } from "../list-filters";
import { createContentStore } from "./index";
import { ContentError, coverFiles, loadContent } from "./loader";

// Achievements (ADR-0007): content/achievements/<slug>.md

const tempDirs: string[] = [];
afterEach(() => {
  for (const dir of tempDirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

function makeContent(files: Record<string, string>): string {
  const root = path.join(
    mkdtempSync(path.join(tmpdir(), "achievements-test-")),
    "content",
  );
  tempDirs.push(path.dirname(root));
  for (const [file, text] of Object.entries(files)) {
    const full = path.join(root, file);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, text);
  }
  return root;
}

const md = (frontmatter: string, body = "") =>
  `---\n${frontmatter.trim()}\n---\n${body}`;

const member = (slug: string, extra = "") =>
  md(`name: ${slug}\nrole: Dev\norder: 1\npublished: true\n${extra}`, "Bio");

const achievement = (frontmatter: string, body = "The story.") =>
  md(frontmatter, body);

const CERT = `
certifications:
  - name: AWS Certified AI Practitioner
    issuer: Amazon Web Services
    story: ai-cert
`;

function errorsFor(files: Record<string, string>): string[] {
  try {
    loadContent(makeContent(files));
  } catch (error) {
    if (error instanceof ContentError) {
      return error.issues.map((i) => `${i.file} → ${i.message}`);
    }
    throw error;
  }
  throw new Error("expected loadContent to throw a ContentError");
}

describe("achievements: valid content", () => {
  it("loads achievements newest first, undated last, with the story as the body", () => {
    const { achievements } = loadContent(
      makeContent({
        "members/ana.md": member("ana"),
        "members/ben.md": member("ben"),
        "achievements/old.md": achievement(
          "title: Old\nmembers: [ana]\ntype: sport\ndate: 2020-05",
        ),
        "achievements/new.md": achievement(
          "title: New\nmembers: [ana, ben]\ntype: award\ndate: 2026-01",
        ),
        "achievements/undated.md": achievement(
          "title: Undated\nmembers: [ben]\ntype: academic",
        ),
      }),
    );
    expect(achievements.map((a) => a.slug)).toEqual(["new", "old", "undated"]);
    expect(achievements[0]).toMatchObject({
      members: ["ana", "ben"],
      published: false,
      body: "The story.",
    });
  });

  it("links a certification to its story", () => {
    const content = loadContent(
      makeContent({
        "members/ana.md": member("ana", CERT),
        "achievements/ai-cert.md": achievement(
          "title: AI Practitioner\nmembers: [ana]\ntype: certification",
        ),
      }),
    );
    expect(content.members[0].certifications?.[0].story).toBe("ai-cert");
  });

  it("accepts an image whose generated files exist", () => {
    const rootDir = makeContent({
      "members/ana.md": member("ana"),
      "achievements/medal.md": achievement(
        "title: Medal\nmembers: [ana]\ntype: sport\nimage:\n  src: /images/ana/medal\n  alt: A gold medal",
      ),
    });
    for (const file of coverFiles("/images/ana/medal")) {
      const full = path.join(rootDir, "..", "public", file);
      mkdirSync(path.dirname(full), { recursive: true });
      writeFileSync(full, "");
    }
    expect(loadContent(rootDir).achievements[0].image?.alt).toBe(
      "A gold medal",
    );
  });
});

describe("achievements: invalid content", () => {
  it("rejects unknown members and types", () => {
    const errors = errorsFor({
      "members/ana.md": member("ana"),
      "achievements/x.md": achievement(
        "title: X\nmembers: [ana, nobody]\ntype: trophy",
      ),
    });
    expect(errors.join("\n")).toMatch(/achievements\/x\.md → type: /);
  });

  it("reports members that don't exist", () => {
    const errors = errorsFor({
      "members/ana.md": member("ana"),
      "achievements/x.md": achievement(
        "title: X\nmembers: [ana, nobody]\ntype: award",
      ),
    });
    expect(errors).toEqual([
      expect.stringContaining('members[1]: unknown member "nobody"'),
    ]);
  });

  it("reports a missing image, with the fix", () => {
    const errors = errorsFor({
      "members/ana.md": member("ana"),
      "achievements/x.md": achievement(
        "title: X\nmembers: [ana]\ntype: sport\nimage:\n  src: /images/ana/nope\n  alt: Medal",
      ),
    });
    expect(errors).toEqual([
      expect.stringMatching(/image\.src: missing .*Run: npm run images/),
    ]);
  });

  it("checks a certification's story exists, is a certification, and is theirs", () => {
    expect(errorsFor({ "members/ana.md": member("ana", CERT) })).toEqual([
      expect.stringContaining(
        'certifications[0].story: no achievement "ai-cert"',
      ),
    ]);
    expect(
      errorsFor({
        "members/ana.md": member("ana", CERT),
        "achievements/ai-cert.md": achievement(
          "title: X\nmembers: [ana]\ntype: award",
        ),
      }),
    ).toEqual([expect.stringContaining('"ai-cert" has type "award"')]);
    expect(
      errorsFor({
        "members/ana.md": member("ana", CERT),
        "members/ben.md": member("ben"),
        "achievements/ai-cert.md": achievement(
          "title: X\nmembers: [ben]\ntype: certification",
        ),
      }),
    ).toEqual([expect.stringContaining('"ai-cert" doesn\'t list ana')]);
  });
});

describe("content store: achievements", () => {
  const files = {
    "members/ana.md": member("ana"),
    "members/ben.md": member("ben"),
    "achievements/joint.md": achievement(
      "title: Joint\nmembers: [ana, ben]\ntype: award\ndate: 2026-02\npublished: true",
    ),
    "achievements/cert.md": achievement(
      "title: Cert\nmembers: [ben]\ntype: certification\ndate: 2026-01\npublished: true",
    ),
    "achievements/draft.md": achievement(
      "title: Draft\nmembers: [ana]\ntype: sport",
    ),
  };

  it("hides drafts on the live site and filters by member (incl. joint) and type", () => {
    const store = createContentStore({
      rootDir: makeContent(files),
      showDrafts: false,
    });
    const slugs = (filter?: Parameters<typeof store.getAchievements>[0]) =>
      store.getAchievements(filter).map((a) => a.slug);
    expect(slugs()).toEqual(["joint", "cert"]);
    expect(slugs({ member: "ana" })).toEqual(["joint"]);
    expect(slugs({ type: "certification" })).toEqual(["cert"]);
    expect(store.getAchievement("draft")).toBeUndefined();
  });
});

describe("groupByYear", () => {
  it("groups in order, with undated ones last", () => {
    expect(
      groupByYear([
        { id: 1, date: "2026-05" },
        { id: 2, date: "2026-01" },
        { id: 3, date: "2024-12" },
        { id: 4 },
      ]).map((g) => [g.year, g.items.map((i) => i.id)]),
    ).toEqual([
      ["2026", [1, 2]],
      ["2024", [3]],
      ["Undated", [4]],
    ]);
  });
});

describe("list filters (shared by projects and achievements)", () => {
  const types = ["award", "sport"] as const;
  it("reads valid filters from the URL and ignores unknown ones", () => {
    expect(
      parseListFilters(
        new URLSearchParams("member=ana&type=sport"),
        ["ana"],
        types,
      ),
    ).toEqual({ member: "ana", type: "sport" });
    expect(
      parseListFilters(
        new URLSearchParams("member=zed&type=trophy"),
        ["ana"],
        types,
      ),
    ).toEqual({ member: undefined, type: undefined });
  });

  it("filters by member (including joint items) and type", () => {
    const items = [
      { id: 1, members: ["ana", "ben"], type: "award" as const },
      { id: 2, members: ["ben"], type: "sport" as const },
    ];
    expect(filterList(items, { member: "ana" }).map((i) => i.id)).toEqual([1]);
    expect(filterList(items, { type: "sport" }).map((i) => i.id)).toEqual([2]);
  });
});
