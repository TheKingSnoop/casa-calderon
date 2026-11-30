import type { ProjectType } from "./content/schema";
import { filterList, parseListFilters, type ListFilters } from "./list-filters";

/**
 * Project list filters (FR-20): the shared member + type filters
 * (./list-filters.ts) with the project types.
 */

export { filtersToQuery } from "./list-filters";

export type ProjectFilters = ListFilters<ProjectType>;

export const PROJECT_TYPES: readonly ProjectType[] = [
  "professional",
  "personal",
];

export function parseFilters(
  params: { get(name: string): string | null },
  validMembers: readonly string[],
): ProjectFilters {
  return parseListFilters(params, validMembers, PROJECT_TYPES);
}

export function filterProjects<
  T extends { members: string[]; type: ProjectType },
>(projects: T[], filters: ProjectFilters): T[] {
  return filterList(projects, filters);
}
