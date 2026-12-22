import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createContentStore } from "./index";
import { ContentError, loadContent } from "./loader";
import { contentStatus, formatStatus, publishProblems } from "./status";

// The Cellar space (ADR-0009): content/members/<slug>/cellar/wines.json

const tempDirs: string[] = [];
afterEach(() => {
  for (const dir of tempDirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

function makeContent(files: Record<string, string>): string {
  const root = path.join(
    mkdtempSync(path.join(tmpdir(), "cellar-test-")),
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

const member = (extra = "spaces: [cellar]\npublished: true") =>
  `---\nname: Ana Example\nrole: Dev\norder: 1\n${extra}\n---\nBio`;

const WINE = {
  slug: "baron-de-ley-reserva-2021",
  name: "Baron de Ley Reserva",
  producer: "Baron de Ley",
  vintage: 2021,
  type: "red",
  country: "Spain",
};

const cellar = (fields: Record<string, unknown> = {}) =>
  JSON.stringify({ syncedAt: "2026-12-21", wines: [WINE], ...fields });

const WINES = "members/ana/cellar/wines.json";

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

describe("cellar: loading", () => {
  it("loads a member's cellar as a draft by default", () => {
    const { cellars } = loadContent(
      makeContent({ "members/ana.md": member(), [WINES]: cellar() }),
    );
    expect(cellars).toEqual([
      {
        member: "ana",
        published: false,
        syncedAt: "2026-12-21",
        wines: [WINE],
      },
    ]);
  });

  it("isn't an error without spaces: [cellar] (it's a to-do instead)", () => {
    const rootDir = makeContent({
      "members/ana.md": member("published: true"),
      [WINES]: cellar({ published: true }),
    });
    const content = loadContent(rootDir);
    expect(content.cellars).toHaveLength(1);
    const status = contentStatus(rootDir, content);
    expect(status.members[0].cellar?.todo).toEqual([
      'not shown: add "cellar" to spaces in content/members/ana.md',
    ]);
    // Published but not switched on: content:check says so
    expect(publishProblems(status)).toHaveLength(1);
    expect(formatStatus(status)).toContain("Cellar (1 wine)");
  });

  it("reports bad wines, unknown fields and stray files", () => {
    const errors = errorsFor({
      "members/ana.md": member(),
      [WINES]: cellar({
        wines: [
          { ...WINE, type: "orange", price: 25 },
          { ...WINE, slug: "other-2020", drinkFrom: 2030, drinkBy: 2027 },
        ],
      }),
      "members/ana/cellar/notes.md": "hi",
    });
    expect(errors).toEqual([
      "content/members/ana/cellar/notes.md → unexpected file: a cellar only holds wines.json (made by npm run cellar:sync)",
      expect.stringMatching(/wines\.json → wines\[0\]\.type: Invalid option/),
      'content/members/ana/cellar/wines.json → wines[0]: Unrecognized key: "price"',
      "content/members/ana/cellar/wines.json → wines[1].drinkBy: drinkFrom must not be after drinkBy",
    ]);
  });

  it("rejects the same wine twice", () => {
    expect(
      errorsFor({
        "members/ana.md": member(),
        [WINES]: cellar({ wines: [WINE, WINE] }),
      }),
    ).toEqual([
      'content/members/ana/cellar/wines.json → wines[1].slug: "baron-de-ley-reserva-2021" appears twice: one row per wine (and vintage)',
    ]);
  });

  it("reports a broken JSON file and a missing one", () => {
    expect(
      errorsFor({ "members/ana.md": member(), [WINES]: "{ nope" }),
    ).toEqual([
      expect.stringMatching(
        /wines\.json → not valid JSON: .*cellar:sync -- ana again/,
      ),
    ]);
    expect(
      errorsFor({
        "members/ana.md": member(),
        "members/ana/cellar/.gitkeep": "",
      }),
    ).toEqual([
      "content/members/ana/cellar → missing wines.json. Run: npm run cellar:sync -- ana",
    ]);
  });
});

describe("cellar: getCellar visibility", () => {
  const store = (files: Record<string, string>, showDrafts = false) =>
    createContentStore({ rootDir: makeContent(files), showDrafts });

  it("hides a draft cellar on the live site and shows it with drafts", () => {
    const files = { "members/ana.md": member(), [WINES]: cellar() };
    expect(store(files).getCellar("ana")).toBeNull();
    expect(store(files, true).getCellar("ana")?.wines).toEqual([WINE]);
  });

  it("shows a published cellar only when the space is switched on", () => {
    const published = cellar({ published: true });
    expect(
      store({ "members/ana.md": member(), [WINES]: published }).getCellar("ana")
        ?.wines,
    ).toHaveLength(1);
    expect(
      store({
        "members/ana.md": member("published: true"),
        [WINES]: published,
      }).getCellar("ana"),
    ).toBeNull();
  });

  it("hides the cellar of a member whose page is a draft", () => {
    expect(
      store({
        "members/ana.md": member("spaces: [cellar]"),
        [WINES]: cellar({ published: true }),
      }).getCellar("ana"),
    ).toBeNull();
  });
});
