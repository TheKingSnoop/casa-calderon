"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  filtersToQuery,
  parseListFilters,
  type ListFilters,
} from "@/lib/list-filters";

export type MemberOption = { slug: string; name: string };

/**
 * Member + type filters kept in the URL (?member=&type=), shared by the
 * project and achievement lists. Must render inside <Suspense> (it reads
 * useSearchParams in a static export).
 */
export function useUrlFilters<T extends string>(
  members: readonly MemberOption[],
  types: readonly T[],
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const slugs = members.map((m) => m.slug);

  // The filters live in component state, and the URL is updated from it.
  // Why not read them straight from the URL? router.replace() updates the
  // URL asynchronously: change "Member" then quickly "Type", and the second
  // change would be built from the old URL, silently dropping the member
  // (caught by the e2e tests on a busy machine).
  const query = searchParams.toString();
  const [syncedQuery, setSyncedQuery] = useState(query);
  const [filters, setFilters] = useState(() =>
    parseListFilters(searchParams, slugs, types),
  );
  // If the URL changes for any other reason (e.g. following a link to a
  // filtered view), adopt it: React's "adjust state when a prop changes" pattern.
  if (query !== syncedQuery) {
    setSyncedQuery(query);
    setFilters(parseListFilters(searchParams, slugs, types));
  }

  const update = (next: ListFilters<T>) => {
    setFilters(next);
    router.replace(`${pathname}${filtersToQuery(next)}`, { scroll: false });
  };

  return { filters, update, active: Boolean(filters.member || filters.type) };
}

export function ListFiltersForm<T extends string>({
  label,
  members,
  types,
  filters,
  update,
  active,
}: {
  /** e.g. "Filter projects" (the form's accessible name) */
  label: string;
  members: readonly MemberOption[];
  types: readonly { value: T; label: string }[];
} & ReturnType<typeof useUrlFilters<T>>) {
  return (
    <form
      aria-label={label}
      className="flex flex-wrap items-end gap-4"
      onSubmit={(e) => e.preventDefault()}
    >
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted">Member</span>
        <select
          className="rounded-md border border-border bg-background px-3 py-2"
          value={filters.member ?? ""}
          onChange={(e) =>
            update({ ...filters, member: e.target.value || undefined })
          }
        >
          <option value="">Everyone</option>
          {members.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted">Type</span>
        <select
          className="rounded-md border border-border bg-background px-3 py-2"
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
  );
}

/** "Showing 2 of 5 projects", announced to screen readers (WCAG 4.1.3) */
export function ResultCount({
  shown,
  total,
  noun,
}: {
  shown: number;
  total: number;
  noun: [singular: string, plural: string];
}) {
  return (
    <p className="text-sm text-muted" role="status" aria-live="polite">
      Showing {shown} of {total} {total === 1 ? noun[0] : noun[1]}
    </p>
  );
}

export function NoMatches({
  what,
  onReset,
}: {
  what: string;
  onReset: () => void;
}) {
  return (
    <p className="rounded-lg bg-surface p-6 text-muted">
      No {what} match these filters.{" "}
      <button
        type="button"
        className="cursor-pointer text-accent underline underline-offset-2"
        onClick={onReset}
      >
        Show all {what}
      </button>
    </p>
  );
}
