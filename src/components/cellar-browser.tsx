"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  cellarFilterOptions,
  cellarFiltersToQuery,
  filterWines,
  parseCellarFilters,
  type CellarFilters,
} from "@/lib/cellar";
import type { Wine } from "@/lib/content";
import { NoMatches, ResultCount } from "./list-filters-form";
import { WineGrid } from "./wine-card";

const SELECT = "rounded-md border border-border bg-background px-3 py-2";

/**
 * The Cellar's wines with type and country filters kept in the URL
 * (?type=red&country=Spain), so a filtered view can be shared. Rendered
 * inside <Suspense>; without JavaScript the fallback shows every wine.
 */
export function CellarBrowser({
  wines,
  year,
}: {
  wines: Wine[];
  /** The build's year, for the drinking windows (passed in, so the server
   * and the browser render the same thing) */
  year: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Same pattern as useUrlFilters (list-filters-form.tsx): the filters live
  // in state and the URL follows, because router.replace() updates the URL
  // asynchronously and two quick changes would otherwise lose the first.
  const query = searchParams.toString();
  const [syncedQuery, setSyncedQuery] = useState(query);
  const [filters, setFilters] = useState(() =>
    parseCellarFilters(searchParams, wines),
  );
  if (query !== syncedQuery) {
    setSyncedQuery(query);
    setFilters(parseCellarFilters(searchParams, wines));
  }
  const update = (next: CellarFilters) => {
    setFilters(next);
    router.replace(`${pathname}${cellarFiltersToQuery(next)}`, {
      scroll: false,
    });
  };

  const { types, countries } = cellarFilterOptions(wines);
  const visible = filterWines(wines, filters);
  const active = Boolean(filters.type || filters.country);

  return (
    <div className="flex flex-col gap-6">
      <form
        aria-label="Filter wines"
        className="flex flex-wrap items-end gap-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Type</span>
          <select
            className={SELECT}
            value={filters.type ?? ""}
            onChange={(e) =>
              update({
                ...filters,
                type: types.find((t) => t.value === e.target.value)?.value,
              })
            }
          >
            <option value="">All types</option>
            {types.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Country</span>
          <select
            className={SELECT}
            value={filters.country ?? ""}
            onChange={(e) =>
              update({ ...filters, country: e.target.value || undefined })
            }
          >
            <option value="">All countries</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </label>

        {active && (
          <button
            type="button"
            className="cursor-pointer py-2 text-sm text-accent underline underline-offset-2"
            onClick={() => update({})}
          >
            Clear filters
          </button>
        )}
      </form>

      <ResultCount
        shown={visible.length}
        total={wines.length}
        noun={["wine", "wines"]}
      />
      {visible.length > 0 ? (
        <WineGrid wines={visible} year={year} />
      ) : (
        <NoMatches what="wines" onReset={() => update({})} />
      )}
    </div>
  );
}
