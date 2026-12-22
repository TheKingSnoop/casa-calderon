import { describe, expect, it } from "vitest";
import type { Wine } from "../../src/lib/content/schema";
import {
  CELLAR_COLUMNS,
  CellarSyncError,
  cellarDiff,
  cleanText,
  nextCellarFile,
  parseCsv,
  wineSlug,
  winesFromCsv,
} from "./cellar";

const HEADER = Object.keys(CELLAR_COLUMNS).join(",");

/** One CSV row in the column order above */
const row = (overrides: Partial<Record<string, string>> = {}) => {
  const values: Record<string, string> = {
    "Wine name": "Baron de Ley Reserva",
    Producer: "Baron de Ley",
    Vintage: "2021",
    "Colour/Type": "Red",
    "Drink from": "2026",
    "Drink by": "2031",
    "Grape(s)": "Tempranillo 100%",
    Country: "Spain",
    Region: "Rioja (Rioja Oriental, Mendavia)",
    "Bottle size": "750 ml",
    "Alcohol %": "14",
    "Style notes": "Full-bodied; cherry, vanilla",
    "Food pairing ideas": "Lamb, red meat",
    ...overrides,
  };
  return Object.keys(CELLAR_COLUMNS)
    .map((column) => {
      const value = values[column] ?? "";
      return /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
    })
    .join(",");
};

const csv = (...rows: string[]) => [HEADER, ...rows].join("\r\n") + "\r\n";

function problemsOf(fn: () => unknown): string[] {
  try {
    fn();
  } catch (error) {
    if (error instanceof CellarSyncError) return error.problems;
    throw error;
  }
  throw new Error("expected a CellarSyncError");
}

describe("parseCsv", () => {
  it("splits rows and fields", () => {
    expect(parseCsv("a,b\r\nc,d\r\n")).toEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
  });

  it("handles quotes, commas, quotes inside quotes and line breaks", () => {
    expect(
      parseCsv('name,notes\nx,"dry, crisp; ""fresh""\nsecond line"\n'),
    ).toEqual([
      ["name", "notes"],
      ["x", 'dry, crisp; "fresh"\nsecond line'],
    ]);
  });

  it("keeps empty fields, skips blank lines and a byte-order mark", () => {
    expect(parseCsv("\uFEFFa,,c\n\n,b,\n")).toEqual([
      ["a", "", "c"],
      ["", "b", ""],
    ]);
  });

  it("reads a last row without a line break", () => {
    expect(parseCsv("a,b\nc,d")).toEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
  });

  it("fails on an unclosed quote", () => {
    expect(() => parseCsv('a,"b\n')).toThrow(CellarSyncError);
  });
});

describe("cleanText and wineSlug", () => {
  it("swaps en and em dashes for hyphens and trims", () => {
    expect(cleanText("  serve 12–14°C — chilled ")).toBe(
      "serve 12-14°C - chilled",
    );
  });

  it("makes URL-safe slugs without accents", () => {
    expect(wineSlug("Cazal Viel Vieilles Vignes Rosé", 2025)).toBe(
      "cazal-viel-vieilles-vignes-rose-2025",
    );
    expect(wineSlug("Brut (Réserve)", "NV")).toBe("brut-reserve-nv");
  });
});

describe("winesFromCsv", () => {
  it("turns rows into wines, leaving empty optional cells out", () => {
    const [wine] = winesFromCsv(
      csv(row({ Region: "", "Alcohol %": "13,5%", "Colour/Type": "Rosé" })),
    );
    expect(wine).toEqual({
      slug: "baron-de-ley-reserva-2021",
      name: "Baron de Ley Reserva",
      producer: "Baron de Ley",
      vintage: 2021,
      type: "rose",
      drinkFrom: 2026,
      drinkBy: 2031,
      grapes: "Tempranillo 100%",
      country: "Spain",
      bottleSize: "750 ml",
      alcohol: 13.5,
      styleNotes: "Full-bodied; cherry, vanilla",
      foodPairing: "Lamb, red meat",
    });
    expect(wine).not.toHaveProperty("region");
  });

  it("accepts NV and columns in any order", () => {
    const columns = Object.keys(CELLAR_COLUMNS).reverse();
    const values = row({ Vintage: "NV" }).split(",");
    // Rebuild the row in reverse order (no quoted commas in this row)
    const text = `${columns.join(",")}\n${[...values].reverse().join(",")}\n`;
    expect(winesFromCsv(text)[0]).toMatchObject({
      vintage: "NV",
      slug: "baron-de-ley-reserva-nv",
    });
  });

  it("skips empty rows", () => {
    expect(winesFromCsv(csv(row(), ",,,,,,,,,,,,"))).toHaveLength(1);
  });

  it("stops on a column that isn't allowed, naming it", () => {
    const problems = problemsOf(() =>
      winesFromCsv(`${HEADER},Price paid\n${row()},25\n`),
    );
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('unexpected column "Price paid"');
  });

  it("stops on a missing column", () => {
    const header = HEADER.replace(",Producer", "");
    expect(problemsOf(() => winesFromCsv(`${header}\n`))[0]).toContain(
      'missing column "Producer"',
    );
  });

  it("lists every bad row at once", () => {
    const problems = problemsOf(() =>
      winesFromCsv(
        csv(
          row({ "Colour/Type": "Orange" }),
          row({ "Wine name": "Second", Vintage: "" }),
          row({ "Wine name": "Third", "Drink from": "2032" }),
          row({ "Wine name": "Fourth", "Alcohol %": "strong" }),
          row({ "Wine name": "", Producer: "Someone" }),
        ),
      ),
    );
    expect(problems).toEqual([
      expect.stringMatching(/row 2 .*Colour\/Type "Orange"/),
      expect.stringMatching(/row 3 \("Second"\): Vintage is empty/),
      expect.stringMatching(/row 4 \("Third"\): Drink by: drinkFrom must not/),
      expect.stringMatching(/row 5 \("Fourth"\): Alcohol %/),
      "row 6: has no wine name",
    ]);
  });

  it("rejects the same wine and vintage twice", () => {
    expect(problemsOf(() => winesFromCsv(csv(row(), row())))).toEqual([
      expect.stringContaining('"baron-de-ley-reserva-2021" is listed 2 times'),
    ]);
  });
});

describe("nextCellarFile and cellarDiff", () => {
  const [wine] = winesFromCsv(csv(row()));
  const other: Wine = {
    ...wine,
    slug: "other-2020",
    name: "Other",
    vintage: 2020,
  };

  it("starts as a draft", () => {
    expect(nextCellarFile(null, [wine], "2026-12-21")).toEqual({
      file: { published: false, syncedAt: "2026-12-21", wines: [wine] },
      changed: true,
    });
  });

  it("leaves the file alone when nothing changed", () => {
    const existing = { published: true, syncedAt: "2026-11-01", wines: [wine] };
    // As read back from JSON, so a real round trip is compared
    const roundTrip = JSON.parse(JSON.stringify(existing));
    expect(nextCellarFile(roundTrip, [wine], "2026-12-21")).toEqual({
      file: existing,
      changed: false,
    });
  });

  it("keeps published and moves syncedAt when the wines change", () => {
    const existing = { published: true, syncedAt: "2026-11-01", wines: [wine] };
    expect(nextCellarFile(existing, [wine, other], "2026-12-21").file).toEqual({
      published: true,
      syncedAt: "2026-12-21",
      wines: [wine, other],
    });
  });

  it("reports added, removed and updated wines", () => {
    const changed = { ...wine, alcohol: 14.5 };
    expect(cellarDiff([wine], [other])).toEqual({
      added: ["Other 2020"],
      removed: ["Baron de Ley Reserva 2021"],
      updated: [],
    });
    expect(cellarDiff([wine], [changed]).updated).toEqual([
      "Baron de Ley Reserva 2021",
    ]);
  });
});
