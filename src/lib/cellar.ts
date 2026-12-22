/**
 * The Cellar space (ADR-0009, FR-48): labels, the drinking window, and the
 * type + country filters kept in the URL (?type=red&country=Spain).
 * Pure functions, so they're unit-tested without a browser.
 */
import type { Wine, WineType } from "./content/schema";

export const WINE_TYPE_LABELS: Record<WineType, string> = {
  red: "Red",
  white: "White",
  rose: "Rosé",
  sparkling: "Sparkling",
  fortified: "Fortified",
  dessert: "Dessert",
};

export type DrinkStatus = "not-yet" | "ready" | "this-year" | "past";

export type DrinkWindow = {
  status: DrinkStatus;
  /** e.g. "Ready now" */
  label: string;
  /** e.g. "2026-2031", "from 2026", "by 2027" */
  years: string;
};

const STATUS_LABELS: Record<DrinkStatus, string> = {
  "not-yet": "Not ready yet",
  ready: "Ready now",
  "this-year": "Drink this year",
  past: "Past its window",
};

/**
 * Where a wine is in its drinking window, as of `year`. Pages pass the year
 * of the build: the site is rebuilt at least on every monthly sync, and the
 * windows are whole years, so it can only be behind until the next deploy
 * after New Year.
 */
export function drinkWindow(
  wine: Pick<Wine, "drinkFrom" | "drinkBy">,
  year: number,
): DrinkWindow | null {
  const { drinkFrom: from, drinkBy: by } = wine;
  if (from === undefined && by === undefined) return null;

  const years =
    from !== undefined && by !== undefined
      ? from === by
        ? String(from)
        : `${from}-${by}`
      : from !== undefined
        ? `from ${from}`
        : `by ${by}`;
  const status: DrinkStatus =
    from !== undefined && year < from
      ? "not-yet"
      : by !== undefined && year > by
        ? "past"
        : by === year
          ? "this-year"
          : "ready";
  return { status, label: STATUS_LABELS[status], years };
}

export type CellarFilters = { type?: WineType; country?: string };

/**
 * Reads filters from the URL. Unknown values (an old link, a wine that's
 * gone) are ignored rather than showing an empty page.
 */
export function parseCellarFilters(
  params: { get(name: string): string | null },
  wines: readonly Pick<Wine, "type" | "country">[],
): CellarFilters {
  const type = params.get("type");
  const country = params.get("country");
  return {
    type: wines.find((w) => w.type === type)?.type,
    country: wines.find((w) => w.country === country)?.country,
  };
}

export function filterWines<W extends Pick<Wine, "type" | "country">>(
  wines: W[],
  filters: CellarFilters,
): W[] {
  return wines.filter(
    (wine) =>
      (!filters.type || wine.type === filters.type) &&
      (!filters.country || wine.country === filters.country),
  );
}

/** "" when no filters are active, else e.g. "?type=red&country=Spain" */
export function cellarFiltersToQuery(filters: CellarFilters): string {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.country) params.set("country", filters.country);
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** The filter choices: only types and countries the cellar actually has */
export function cellarFilterOptions(
  wines: readonly Pick<Wine, "type" | "country">[],
) {
  const types = (Object.keys(WINE_TYPE_LABELS) as WineType[])
    .filter((type) => wines.some((w) => w.type === type))
    .map((value) => ({ value, label: WINE_TYPE_LABELS[value] }));
  const countries = [...new Set(wines.map((w) => w.country))].sort((a, b) =>
    a.localeCompare(b),
  );
  return { types, countries };
}
