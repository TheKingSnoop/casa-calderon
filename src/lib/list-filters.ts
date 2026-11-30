/**
 * Member + type filters for the project and achievement lists (FR-20,
 * FR-51). Kept in the URL so a filtered view can be shared, e.g.
 * /achievements/?member=marcy&type=award
 * Pure functions, so they're unit-tested without a browser.
 */

export type ListFilters<T extends string = string> = {
  member?: string;
  type?: T;
};

/**
 * Reads filters from the URL. Unknown members or types (an old link, a typo)
 * are ignored rather than showing an empty page.
 */
export function parseListFilters<T extends string>(
  params: { get(name: string): string | null },
  validMembers: readonly string[],
  validTypes: readonly T[],
): ListFilters<T> {
  const member = params.get("member") ?? undefined;
  const type = params.get("type") ?? undefined;
  return {
    member: member && validMembers.includes(member) ? member : undefined,
    type: validTypes.find((t) => t === type),
  };
}

// The item type drives inference (not the filter), so a filter for one type
// still accepts a list that mixes several.
export function filterList<I extends { members: string[]; type: string }>(
  items: I[],
  filters: ListFilters<I["type"]>,
): I[] {
  return items.filter(
    (item) =>
      (!filters.member || item.members.includes(filters.member)) &&
      (!filters.type || item.type === filters.type),
  );
}

/** Builds the query string for the URL ("" when no filters are active). */
export function filtersToQuery(filters: ListFilters): string {
  const params = new URLSearchParams();
  if (filters.member) params.set("member", filters.member);
  if (filters.type) params.set("type", filters.type);
  const query = params.toString();
  return query ? `?${query}` : "";
}
