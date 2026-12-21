import type { Metadata } from "next";
import { Suspense } from "react";
import { AchievementBrowser } from "@/components/achievement-browser";
import { AchievementTimeline } from "@/components/achievement-card";
import { getAchievements, getMembers } from "@/lib/content";
import { toAchievementCard } from "@/lib/credits";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Achievements",
  description:
    "Certifications, awards and other milestones from the Calderon Patiño family, and the stories behind them.",
  path: "/achievements/",
});

/** The family's achievements (FR-51), filterable by member and type */
export default function AchievementsPage() {
  // Card-sized data only: the stories aren't sent to the browser.
  const achievements = getAchievements().map(toAchievementCard);
  // Filter options: visible members with at least one visible achievement.
  const members = getMembers()
    .filter((m) => achievements.some((a) => a.members.includes(m.slug)))
    .map((m) => ({ slug: m.slug, name: m.name }));

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12">
      <header className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Achievements
        </h1>
        <p className="text-lg text-muted">
          Certifications, awards and milestones, and the stories behind them.
        </p>
      </header>

      {achievements.length === 0 ? (
        <p className="text-muted">
          No achievements published yet. Check back soon.
        </p>
      ) : (
        // useSearchParams needs a Suspense boundary in a static export. The
        // fallback (also what you get without JavaScript) is the full list.
        <Suspense
          fallback={<AchievementTimeline achievements={achievements} />}
        >
          <AchievementBrowser achievements={achievements} members={members} />
        </Suspense>
      )}
    </div>
  );
}
