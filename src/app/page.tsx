import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AchievementCard } from "@/components/achievement-card";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { Markdown } from "@/components/markdown";
import { MemberCard } from "@/components/member-card";
import { ProjectCard } from "@/components/project-card";
import {
  getAchievements,
  getCollective,
  getMembers,
  getProjects,
} from "@/lib/content";
import { toAchievementCard } from "@/lib/credits";
import { pageMetadata, siteConfig } from "@/lib/site";
import { organizationData } from "@/lib/structured-data";

export function generateMetadata(): Metadata {
  const collective = getCollective();
  return collective
    ? pageMetadata({ description: collective.pitch, path: "/" })
    : {};
}

/** How many achievements the home page shows (newest first) */
const RECENT_ACHIEVEMENTS = 3;

/**
 * The collective "studio" page (FR-1 to FR-7). Its text comes from
 * content/collective.md; until the family publishes that file, the live
 * site keeps showing "Coming soon".
 */
export default function HomePage() {
  const collective = getCollective();
  if (!collective) return <ComingSoon />;

  const team = getMembers().filter((m) => m.kind === "core");
  const projects = getProjects();
  const featured = projects.filter((p) => p.featured);
  // Newest first already; the home page shows the latest few
  const recentAchievements = getAchievements()
    .slice(0, RECENT_ACHIEVEMENTS)
    .map(toAchievementCard);

  return (
    <>
      {/* For search engines: the family and its (published) members */}
      <JsonLd data={organizationData(team)} />

      {/* FR-1: hero (full width when there's a cover photo) */}
      <Hero collective={collective} />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-6 py-16">
        {/* FR-4: what we offer. Hidden until we're ready for clients
            (`showServices` in content/collective.md) */}
        {collective.showServices && collective.services && (
          <Section id="services" title="What we offer">
            <ul className="grid gap-4 sm:grid-cols-3">
              {collective.services.map((service) => (
                <li
                  key={service.title}
                  className="flex flex-col gap-2 rounded-lg bg-surface p-5"
                >
                  <h3 className="font-semibold">{service.title}</h3>
                  <p className="text-muted">{service.description}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* FR-2: the team */}
        {team.length > 0 && (
          <Section id="team" title="Meet the team">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((member) => (
                <MemberCard key={member.slug} member={member} />
              ))}
            </div>
          </Section>
        )}

        {/* FR-3: featured work */}
        {featured.length > 0 && (
          <Section
            id="featured"
            title="Featured work"
            action={
              <Link
                href="/projects/"
                className="whitespace-nowrap text-accent underline underline-offset-2"
              >
                All projects
              </Link>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {featured.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </Section>
        )}

        {/* FR-54: the latest achievements (re-assessed in M4, 2026-12-18) */}
        {recentAchievements.length > 0 && (
          <Section
            id="achievements"
            title="Recent achievements"
            action={
              <Link
                href="/achievements/"
                className="whitespace-nowrap text-accent underline underline-offset-2"
              >
                All achievements
              </Link>
            }
          >
            {/* Two columns on tablets, three from lg: on a tablet an odd last
                card spans both columns instead of sitting alone */}
            <div className="grid gap-4 sm:grid-cols-2 sm:[&>:last-child:nth-child(odd)]:col-span-2 lg:grid-cols-3 lg:[&>:last-child:nth-child(odd)]:col-span-1">
              {recentAchievements.map((achievement) => (
                <AchievementCard
                  key={achievement.slug}
                  achievement={achievement}
                />
              ))}
            </div>
          </Section>
        )}

        {/* FR-7: our story */}
        {collective.story && (
          <Section id="story" title="Our story">
            <div className="max-w-2xl">
              <Markdown headingLevel={3}>{collective.story}</Markdown>
            </div>
          </Section>
        )}

        {/* FR-6: contact. The details live on /contact/ */}
        <Section id="contact" title="Get in contact">
          {collective.contact && (
            <p className="max-w-2xl text-lg">{collective.contact}</p>
          )}
          <p>
            <Link
              href="/contact/"
              className="inline-block rounded-md bg-accent px-5 py-2.5 font-medium text-accent-foreground"
            >
              Contact us
            </Link>
          </p>
        </Section>
      </div>
    </>
  );
}

function Section({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-8 flex-col gap-6"
    >
      {/* On narrow phones a long title and its link don't fit on one line:
          the link moves under the title instead of both wrapping */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id={`${id}-title`}
          className="text-2xl font-semibold tracking-tight"
        >
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Shown until content/collective.md is published (the live site today). */
function ComingSoon() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        {siteConfig.name}
      </h1>
      <p className="max-w-md text-lg text-muted">{siteConfig.description}</p>
      <p className="text-sm uppercase tracking-widest text-muted">
        Coming soon
      </p>
    </div>
  );
}
