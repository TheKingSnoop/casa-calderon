import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, DraftBadge } from "@/components/badges";
import { Markdown } from "@/components/markdown";
import {
  fullSizeSrc,
  ResponsivePicture,
} from "@/components/responsive-picture";
import { ACHIEVEMENT_TYPE_LABELS } from "@/lib/achievements";
import { getAchievement, getAchievements } from "@/lib/content";
import { creditsFor } from "@/lib/credits";
import { displayHost, formatMonth } from "@/lib/format";
import { pageMetadata } from "@/lib/site";
import { withPlaceholder } from "@/lib/static-params";

// Only achievements from content/ exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return withPlaceholder(getAchievements().map((a) => ({ slug: a.slug })));
}

export async function generateMetadata({
  params,
}: PageProps<"/achievements/[slug]">): Promise<Metadata> {
  const achievement = getAchievement((await params).slug);
  if (!achievement) return {};
  return pageMetadata({
    title: achievement.title,
    description:
      achievement.summary ??
      [ACHIEVEMENT_TYPE_LABELS[achievement.type], achievement.issuer]
        .filter(Boolean)
        .join(" · "),
    path: `/achievements/${achievement.slug}/`,
  });
}

/** One achievement and its story (FR-52) */
export default async function AchievementPage({
  params,
}: PageProps<"/achievements/[slug]">) {
  const achievement = getAchievement((await params).slug);
  if (!achievement) notFound();

  const { credited, hiddenCount } = creditsFor(achievement.members);
  const facts = [
    achievement.issuer,
    achievement.date && formatMonth(achievement.date),
  ].filter(Boolean);

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-12">
      <p className="text-sm">
        <Link
          href="/achievements/"
          className="text-accent underline underline-offset-2"
        >
          ← All achievements
        </Link>
      </p>

      <header className="mt-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{ACHIEVEMENT_TYPE_LABELS[achievement.type]}</Badge>
          {achievement.members.length > 1 && <Badge>Joint</Badge>}
          <DraftBadge published={achievement.published} />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {achievement.title}
        </h1>
        {achievement.summary && (
          <p className="text-lg text-muted">{achievement.summary}</p>
        )}
        <p className="text-sm text-muted">
          {facts.join(" · ")}
          {credited.length > 0 && (
            <>
              {facts.length > 0 ? " · By " : "By "}
              {credited.map((member, i) => (
                <span key={member.slug}>
                  {i > 0 &&
                    (i === credited.length - 1 && hiddenCount === 0
                      ? " and "
                      : ", ")}
                  <Link
                    href={`/members/${member.slug}/achievements/`}
                    className="text-accent underline underline-offset-2"
                  >
                    {member.name}
                  </Link>
                </span>
              ))}
              {hiddenCount > 0 &&
                ` and ${hiddenCount} other${hiddenCount > 1 ? "s" : ""}`}
            </>
          )}
        </p>
        {achievement.url && (
          <p className="text-sm">
            <a
              href={achievement.url}
              className="text-accent underline underline-offset-2"
            >
              {achievement.type === "certification"
                ? "Verify this certificate"
                : "More details"}
            </a>
            {/* Just the site: a badge's long path (an ID) means nothing to read */}
            <span className="text-muted">
              {" "}
              ({displayHost(achievement.url)})
            </span>
          </p>
        )}
      </header>

      {/* A certification's image is its badge: shown small, not as a
          page-wide photo (a square badge at 720px is overwhelming) */}
      {achievement.image && achievement.type === "certification" && (
        <ResponsivePicture
          src={achievement.image.src}
          alt={achievement.image.alt}
          sizes="(min-width: 640px) 192px, 160px"
          priority
          className="mt-8 block w-40 sm:w-48"
          imgClassName="h-auto w-full"
        />
      )}

      {achievement.image && achievement.type !== "certification" && (
        <a
          href={fullSizeSrc(achievement.image.src)}
          className="mt-8 block overflow-hidden rounded-xl border border-border"
        >
          <ResponsivePicture
            src={achievement.image.src}
            alt={achievement.image.alt}
            sizes="(min-width: 768px) 720px, 100vw"
            priority
            imgClassName="w-full object-cover"
          />
          <span className="sr-only"> (open full size)</span>
        </a>
      )}

      {achievement.body && (
        <div className="mt-10">
          <Markdown>{achievement.body}</Markdown>
        </div>
      )}
    </article>
  );
}
