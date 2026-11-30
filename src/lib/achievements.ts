import type { AchievementType } from "./content/schema";

/** Achievement helpers shared by server pages and the client-side list. */

export const ACHIEVEMENT_TYPE_LABELS: Record<AchievementType, string> = {
  certification: "Certification",
  award: "Award",
  sport: "Sport",
  academic: "Academic",
  other: "Other",
};

/**
 * Groups achievements by year, keeping their order (newest first).
 * Undated ones go last, under "Undated".
 */
export function groupByYear<T extends { date?: string }>(
  items: T[],
): { year: string; items: T[] }[] {
  const groups: { year: string; items: T[] }[] = [];
  for (const item of items) {
    const year = item.date?.slice(0, 4) ?? "Undated";
    const group = groups.find((g) => g.year === year);
    if (group) group.items.push(item);
    else groups.push({ year, items: [item] });
  }
  return groups;
}
