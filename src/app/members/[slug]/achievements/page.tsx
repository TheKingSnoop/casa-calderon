import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AchievementTimeline } from "@/components/achievement-card";
import { MemberMasthead, MemberTabs } from "@/components/member-tabs";
import { getAchievements, getMember, getMembers } from "@/lib/content";
import { toAchievementCard } from "@/lib/credits";
import { pageMetadata } from "@/lib/site";
import { withPlaceholder } from "@/lib/static-params";

// A standard tab for every member (ADR-0007), family members included.
export const dynamicParams = false;

export function generateStaticParams() {
  return withPlaceholder(getMembers().map((m) => ({ slug: m.slug })));
}

export async function generateMetadata({
  params,
}: PageProps<"/members/[slug]/achievements">): Promise<Metadata> {
  const member = getMember((await params).slug);
  if (!member) return {};
  return pageMetadata({
    title: `Achievements · ${member.name}`,
    description: `Certifications, awards and milestones from ${member.name}.`,
    path: `/members/${member.slug}/achievements/`,
  });
}

/** A member's achievements, as a standard tab (FR-52) */
export default async function MemberAchievementsPage({
  params,
}: PageProps<"/members/[slug]/achievements">) {
  const member = getMember((await params).slug);
  if (!member) notFound();

  const achievements = getAchievements({ member: member.slug }).map(
    toAchievementCard,
  );
  const firstName = member.name.split(" ")[0];

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-12">
      <MemberMasthead member={member} />
      <MemberTabs member={member} current="achievements" />

      <header className="mt-10 mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Achievements
        </h1>
        <p className="text-muted">
          Certifications, awards and milestones, and the stories behind them.
        </p>
      </header>

      {achievements.length > 0 ? (
        <AchievementTimeline achievements={achievements} showCredit={false} />
      ) : (
        <p className="text-muted">
          No achievements listed yet. {firstName} is working on it.
        </p>
      )}
    </article>
  );
}
