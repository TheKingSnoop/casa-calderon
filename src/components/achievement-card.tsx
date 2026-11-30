import Link from "next/link";
import type { Achievement } from "@/lib/content";
import { ACHIEVEMENT_TYPE_LABELS, groupByYear } from "@/lib/achievements";
import { formatMonth } from "@/lib/format";
import { Badge, DraftBadge } from "./badges";

/** What a card needs: no story body, plus who to credit (visible members only) */
export type AchievementCardData = Omit<Achievement, "body"> & {
  /** e.g. "Israel Calderon and 1 other"; empty when no member is visible */
  credit: string;
};

export function AchievementCard({
  achievement,
  showCredit = true,
}: {
  achievement: AchievementCardData;
  /** Hide "by …" on a member's own tab, where it's obvious */
  showCredit?: boolean;
}) {
  const details = [
    achievement.issuer,
    showCredit && achievement.credit ? `By ${achievement.credit}` : undefined,
  ].filter(Boolean);
  return (
    <article className="relative flex flex-col gap-2 rounded-lg border border-border p-5 transition-colors hover:border-accent">
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{ACHIEVEMENT_TYPE_LABELS[achievement.type]}</Badge>
        {achievement.members.length > 1 && <Badge>Joint</Badge>}
        <DraftBadge published={achievement.published} />
      </div>
      <h3 className="text-lg font-semibold">
        {/* The ::after overlay makes the whole card clickable */}
        <Link
          href={`/achievements/${achievement.slug}/`}
          className="after:absolute after:inset-0 after:content-['']"
        >
          {achievement.title}
        </Link>
      </h3>
      {achievement.summary && (
        <p className="text-muted">{achievement.summary}</p>
      )}
      <p className="mt-auto text-sm text-muted">
        {achievement.date && (
          <time dateTime={achievement.date}>
            {formatMonth(achievement.date)}
          </time>
        )}
        {achievement.date && details.length > 0 && " · "}
        {details.join(" · ")}
      </p>
    </article>
  );
}

/** Cards grouped under year headings, newest first */
export function AchievementTimeline({
  achievements,
  showCredit = true,
}: {
  achievements: AchievementCardData[];
  showCredit?: boolean;
}) {
  return (
    <div className="flex flex-col gap-10">
      {groupByYear(achievements).map((group) => (
        <section
          key={group.year}
          aria-label={group.year}
          className="flex flex-col gap-4"
        >
          <h2 className="text-sm font-semibold tracking-wider text-muted uppercase">
            {group.year}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {group.items.map((achievement) => (
              <AchievementCard
                key={achievement.slug}
                achievement={achievement}
                showCredit={showCredit}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
