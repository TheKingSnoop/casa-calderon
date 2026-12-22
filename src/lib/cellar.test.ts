import { describe, expect, it } from "vitest";
import {
  cellarFilterOptions,
  cellarFiltersToQuery,
  drinkWindow,
  filterWines,
  parseCellarFilters,
} from "./cellar";

describe("drinkWindow", () => {
  it("is null without any years", () => {
    expect(drinkWindow({}, 2026)).toBeNull();
  });

  it("describes the window and where a wine is in it", () => {
    const window = (drinkFrom?: number, drinkBy?: number, year = 2026) =>
      drinkWindow({ drinkFrom, drinkBy }, year);
    expect(window(2026, 2031)).toEqual({
      status: "ready",
      label: "Ready now",
      years: "2026-2031",
    });
    expect(window(2027, 2030)).toMatchObject({
      status: "not-yet",
      label: "Not ready yet",
    });
    expect(window(2024, 2026)).toMatchObject({
      status: "this-year",
      label: "Drink this year",
    });
    expect(window(2020, 2025)).toMatchObject({
      status: "past",
      label: "Past its window",
    });
    expect(window(2027, 2027)?.years).toBe("2027");
    expect(window(2024)).toMatchObject({ status: "ready", years: "from 2024" });
    expect(window(undefined, 2026)).toMatchObject({
      status: "this-year",
      years: "by 2026",
    });
  });
});

describe("cellar filters", () => {
  const wines = [
    { type: "red" as const, country: "Spain" },
    { type: "white" as const, country: "New Zealand" },
    { type: "red" as const, country: "France" },
  ];
  const params = (query: string) => new URLSearchParams(query);

  it("reads known values from the URL and ignores unknown ones", () => {
    expect(
      parseCellarFilters(params("type=red&country=New+Zealand"), wines),
    ).toEqual({ type: "red", country: "New Zealand" });
    expect(
      parseCellarFilters(params("type=orange&country=Mars"), wines),
    ).toEqual({ type: undefined, country: undefined });
  });

  it("filters by type and country together", () => {
    expect(filterWines(wines, { type: "red" })).toHaveLength(2);
    expect(filterWines(wines, { type: "red", country: "France" })).toEqual([
      wines[2],
    ]);
    expect(filterWines(wines, {})).toEqual(wines);
  });

  it("round-trips through the query string", () => {
    const query = cellarFiltersToQuery({
      type: "white",
      country: "New Zealand",
    });
    expect(query).toBe("?type=white&country=New+Zealand");
    expect(parseCellarFilters(params(query.slice(1)), wines)).toEqual({
      type: "white",
      country: "New Zealand",
    });
    expect(cellarFiltersToQuery({})).toBe("");
  });

  it("offers only the types and countries in the cellar", () => {
    expect(cellarFilterOptions(wines)).toEqual({
      types: [
        { value: "red", label: "Red" },
        { value: "white", label: "White" },
      ],
      countries: ["France", "New Zealand", "Spain"],
    });
  });
});
