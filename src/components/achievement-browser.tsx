"use client";

import { ACHIEVEMENT_TYPE_LABELS } from "@/lib/achievements";
import type { AchievementType } from "@/lib/content";
import { filterList } from "@/lib/list-filters";
import {
  AchievementTimeline,
  type AchievementCardData,
} from "./achievement-card";
import {
  ListFiltersForm,
  NoMatches,
  ResultCount,
  useUrlFilters,
  type MemberOption,
} from "./list-filters-form";

const TYPES = Object.keys(ACHIEVEMENT_TYPE_LABELS) as AchievementType[];
const TYPE_OPTIONS = TYPES.map((value) => ({
  value,
  label: ACHIEVEMENT_TYPE_LABELS[value],
}));

/**
 * Filterable achievements, grouped by year (FR-51). Same URL filters as the
 * projects list (?member=&type=). Rendered inside <Suspense>; without
 * JavaScript the fallback shows everything.
 */
export function AchievementBrowser({
  achievements,
  members,
}: {
  achievements: AchievementCardData[];
  members: MemberOption[];
}) {
  const state = useUrlFilters(members, TYPES);
  const visible = filterList(achievements, state.filters);

  return (
    <div className="flex flex-col gap-6">
      <ListFiltersForm
        label="Filter achievements"
        members={members}
        types={TYPE_OPTIONS}
        {...state}
      />
      <ResultCount
        shown={visible.length}
        total={achievements.length}
        noun={["achievement", "achievements"]}
      />
      {visible.length > 0 ? (
        <AchievementTimeline achievements={visible} />
      ) : (
        <NoMatches what="achievements" onReset={() => state.update({})} />
      )}
    </div>
  );
}
