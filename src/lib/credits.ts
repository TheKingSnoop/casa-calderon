import type { AchievementCardData } from "@/components/achievement-card";
import { getMember, type Achievement, type Member } from "./content";

// Server-only (reads content via the store): don't import from client
// components. Card data is computed here and passed down as props.

/**
 * Who to credit for joint work. Only members whose own pages are visible are
 * named; unpublished members haven't signed off, so they're counted, not
 * named (NFR-6).
 */
export function creditsFor(memberSlugs: string[]): {
  credited: Member[];
  hiddenCount: number;
  /** "Israel Calderon", "A and B", "A and 2 others" ("" if none visible) */
  text: string;
} {
  const credited = memberSlugs.map(getMember).filter((m) => m !== undefined);
  const hiddenCount = memberSlugs.length - credited.length;
  const names = credited.map((m) => m.name);
  const others =
    hiddenCount > 0
      ? [`${hiddenCount} other${hiddenCount > 1 ? "s" : ""}`]
      : [];
  const parts = [...names, ...others];
  const text =
    names.length === 0
      ? ""
      : parts.length === 1
        ? parts[0]
        : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
  return { credited, hiddenCount, text };
}

/** Card data for an achievement: no story body, plus the credit line */
export function toAchievementCard({
  body: _body,
  ...achievement
}: Achievement): AchievementCardData {
  return { ...achievement, credit: creditsFor(achievement.members).text };
}
