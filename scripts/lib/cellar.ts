/**
 * The logic behind `npm run cellar:sync` (ADR-0009): turns the CSV of a
 * member's "Public" sheet tab into the wines.json the site reads. Pure
 * functions, so they can be tested without the network.
 *
 * Relative imports only, so tsx can run this outside of Next.js.
 */
import { isDeepStrictEqual } from "node:util";
import {
  cellarSchema,
  wineSchema,
  type CellarFile,
  type Wine,
  type WineType,
} from "../../src/lib/content/schema";

/**
 * The only columns that may be published, and the field each one becomes.
 * This is the second safeguard after the Public tab's formula: a column that
 * isn't listed here stops the sync (see `wineRowsFromCsv`). Adding one means
 * changing the formula, this list and the schema, on purpose.
 */
export const CELLAR_COLUMNS = {
  "Wine name": "name",
  Producer: "producer",
  Vintage: "vintage",
  "Colour/Type": "type",
  "Drink from": "drinkFrom",
  "Drink by": "drinkBy",
  "Grape(s)": "grapes",
  Country: "country",
  Region: "region",
  "Bottle size": "bottleSize",
  "Alcohol %": "alcohol",
  "Style notes": "styleNotes",
  "Food pairing ideas": "foodPairing",
} as const satisfies Record<string, Exclude<keyof Wine, "slug">>;

type Column = keyof typeof CELLAR_COLUMNS;

/** The sheet's dropdown values → the site's wine types */
const TYPES: Record<string, WineType> = {
  red: "red",
  white: "white",
  rose: "rose",
  sparkling: "sparkling",
  fortified: "fortified",
  dessert: "dessert",
};

/** Thrown with every problem found, so one run shows everything to fix */
export class CellarSyncError extends Error {
  constructor(readonly problems: string[]) {
    super(
      [
        `The cellar sheet has ${problems.length} ${problems.length === 1 ? "problem" : "problems"}:`,
        ...problems.map((p) => `  - ${p}`),
      ].join("\n"),
    );
    this.name = "CellarSyncError";
  }
}

/**
 * Parses CSV as Google Sheets exports it (RFC 4180): commas between fields,
 * double quotes around fields that contain commas, quotes or line breaks,
 * and "" for a quote inside a quoted field. Blank lines are skipped.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; // skip a byte-order mark

  const endRow = () => {
    row.push(field);
    if (row.length > 1 || row[0] !== "") rows.push(row);
    row = [];
    field = "";
  };

  for (; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") endRow();
    else if (char !== "\r") field += char;
  }
  if (quoted) throw new CellarSyncError(["the CSV ends inside a quoted field"]);
  if (field !== "" || row.length > 0) endRow();
  return rows;
}

/**
 * Trims a cell and swaps en and em dashes for plain hyphens, the site's
 * style ("12–14°C" → "12-14°C", "Québec – Laurentides" → "Québec - Laurentides").
 */
export function cleanText(value: string): string {
  return value.replace(/[\u2013\u2014]/g, "-").trim();
}

/** "Cazal Viel Rosé" + 2025 → "cazal-viel-rose-2025" */
export function wineSlug(name: string, vintage: number | "NV"): string {
  return `${name} ${vintage}`
    .normalize("NFD")
    .replace(/\p{M}/gu, "") // drop accents: é → e
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Turns the CSV into wines, checking every row. Throws a CellarSyncError
 * listing all problems: an unexpected or missing column, or rows that
 * don't fit the schema.
 */
export function winesFromCsv(text: string): Wine[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) throw new CellarSyncError(["the CSV is empty"]);

  const columns = header.map(cleanText);
  const allowed = Object.keys(CELLAR_COLUMNS) as Column[];
  const unexpected = columns.filter(
    (c) => c !== "" && !allowed.includes(c as Column),
  );
  if (unexpected.length) {
    // By now the column is already in the published CSV, so say so loudly.
    throw new CellarSyncError(
      unexpected.map(
        (c) =>
          `unexpected column "${c}". It is already visible to anyone with the CSV link: remove it from the Public tab's formula, or, if it should be public, add it to CELLAR_COLUMNS in scripts/lib/cellar.ts and to the schema`,
      ),
    );
  }
  const missing = allowed.filter((c) => !columns.includes(c));
  if (missing.length) {
    throw new CellarSyncError(
      missing.map(
        (c) =>
          `missing column "${c}". Was it renamed in the sheet? Rename it back, or update CELLAR_COLUMNS in scripts/lib/cellar.ts`,
      ),
    );
  }

  const problems: string[] = [];
  const wines: Wine[] = [];
  rows.forEach((cells, index) => {
    const line = index + 2; // the header is row 1
    const cell = (column: Column) =>
      cleanText(cells[columns.indexOf(column)] ?? "");
    const name = cell("Wine name");
    if (!name) {
      if (cells.some((c) => c.trim())) {
        problems.push(`row ${line}: has no wine name`);
      }
      return;
    }
    const where = `row ${line} ("${name}")`;

    const rawVintage = cell("Vintage");
    const vintage = /^(nv|n\.v\.|non-vintage)$/i.test(rawVintage)
      ? ("NV" as const)
      : toNumber(rawVintage);
    const rawType = cell("Colour/Type");
    const type =
      TYPES[rawType.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()];
    if (!rawVintage)
      problems.push(`${where}: Vintage is empty (use a year, or NV)`);
    if (!type) {
      problems.push(
        `${where}: Colour/Type "${rawType}" isn't one of Red, White, Rosé, Sparkling, Fortified, Dessert`,
      );
    }
    if (!rawVintage || !type) return;

    const optional = (column: Column) => cell(column) || undefined;
    const number = (column: Column) => {
      const value = cell(column);
      return value ? toNumber(value.replace(/%$/, "")) : undefined;
    };
    // Empty optional cells are left out entirely (not `undefined`), so a
    // wine compares equal to the same wine read back from wines.json.
    const candidate = withoutUndefined({
      slug: wineSlug(name, typeof vintage === "number" ? vintage : "NV"),
      name,
      producer: cell("Producer"),
      vintage,
      type,
      drinkFrom: number("Drink from"),
      drinkBy: number("Drink by"),
      grapes: optional("Grape(s)"),
      country: cell("Country"),
      region: optional("Region"),
      bottleSize: optional("Bottle size"),
      alcohol: number("Alcohol %"),
      styleNotes: optional("Style notes"),
      foodPairing: optional("Food pairing ideas"),
    });
    const parsed = wineSchema.safeParse(candidate);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "");
        const column =
          (Object.keys(CELLAR_COLUMNS) as Column[]).find(
            (c) => CELLAR_COLUMNS[c] === field,
          ) ?? field;
        problems.push(`${where}: ${column}: ${issue.message}`);
      }
      return;
    }
    wines.push(parsed.data);
  });

  const seen = new Map<string, number>();
  wines.forEach((wine) => {
    seen.set(wine.slug, (seen.get(wine.slug) ?? 0) + 1);
  });
  for (const [slug, count] of seen) {
    if (count > 1) {
      problems.push(
        `"${slug}" is listed ${count} times: keep one row per wine and vintage`,
      );
    }
  }

  if (problems.length) throw new CellarSyncError(problems);
  return wines;
}

function withoutUndefined<T extends object>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined),
  ) as T;
}

/** "12.5" or "12,5" → 12.5; anything else → NaN, which the schema rejects */
function toNumber(value: string): number {
  return /^\d+([.,]\d+)?$/.test(value) ? Number(value.replace(",", ".")) : NaN;
}

/**
 * The file to write. Keeps `published` as it is (publishing is the member's
 * own sign-off), and only moves `syncedAt` when the wines changed, so a sync
 * with nothing new leaves the file untouched.
 */
export function nextCellarFile(
  existing: CellarFile | null,
  wines: Wine[],
  today: string,
): { file: CellarFile; changed: boolean } {
  if (existing && isDeepStrictEqual(existing.wines, wines)) {
    return { file: existing, changed: false };
  }
  const file = cellarSchema.parse({
    published: existing?.published ?? false,
    syncedAt: today,
    wines,
  });
  return { file, changed: true };
}

/** What changed, for the summary: names added and removed */
export function cellarDiff(
  before: Wine[],
  after: Wine[],
): { added: string[]; removed: string[]; updated: string[] } {
  const label = (w: Wine) => `${w.name} ${w.vintage}`;
  const old = new Map(before.map((w) => [w.slug, w]));
  const now = new Map(after.map((w) => [w.slug, w]));
  return {
    added: after.filter((w) => !old.has(w.slug)).map(label),
    removed: before.filter((w) => !now.has(w.slug)).map(label),
    updated: after
      .filter((w) => old.has(w.slug) && !isDeepStrictEqual(old.get(w.slug), w))
      .map(label),
  };
}
