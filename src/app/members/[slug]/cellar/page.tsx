import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DraftBadge } from "@/components/badges";
import { CellarBrowser } from "@/components/cellar-browser";
import { MemberMasthead, MemberTabs } from "@/components/member-tabs";
import { WineGrid } from "@/components/wine-card";
import { getCellar, getMember, getMembers } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/site";
import { withPlaceholder } from "@/lib/static-params";

// Only members with a cellar to show have this page (static export). Unlike
// the Kitchen, there's no empty page: until the member publishes their
// cellar (published: true in wines.json), the page and tab don't exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return withPlaceholder(
    getMembers()
      .filter((m) => getCellar(m.slug))
      .map((m) => ({ slug: m.slug })),
  );
}

function cellarOf(slug: string) {
  const member = getMember(slug);
  const cellar = member && getCellar(member.slug);
  return member && cellar ? { member, cellar } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/members/[slug]/cellar">): Promise<Metadata> {
  const found = cellarOf((await params).slug);
  if (!found) return {};
  const firstName = found.member.name.split(" ")[0];
  return pageMetadata({
    title: `${firstName}'s "cellar"`,
    description: `The wines in ${firstName}'s "cellar" right now: ${found.cellar.wines.length} of them, with tasting notes and food pairings.`,
    path: `/members/${found.member.slug}/cellar/`,
  });
}

/** The Cellar space (FR-48, ADR-0009): the wines a member has right now */
export default async function CellarPage({
  params,
}: PageProps<"/members/[slug]/cellar">) {
  const found = cellarOf((await params).slug);
  if (!found) notFound();
  const { member, cellar } = found;
  const firstName = member.name.split(" ")[0];
  // The drinking windows are worked out for the year of the build
  const year = new Date().getFullYear();

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-12">
      <MemberMasthead member={member} />
      <MemberTabs member={member} current="cellar" />

      <header className="mt-10 mb-8 flex flex-col gap-2">
        <div>
          <DraftBadge published={cellar.published} />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Cellar
        </h1>
        <p className="text-muted">
          The wines in {firstName}&apos;s &quot;cellar&quot; right now. Updated{" "}
          <time dateTime={cellar.syncedAt}>{formatDate(cellar.syncedAt)}</time>.
        </p>
      </header>

      {cellar.wines.length > 0 ? (
        // useSearchParams needs a Suspense boundary in a static export. The
        // fallback (also what you get without JavaScript) is every wine.
        <Suspense fallback={<WineGrid wines={cellar.wines} year={year} />}>
          <CellarBrowser wines={cellar.wines} year={year} />
        </Suspense>
      ) : (
        <p className="text-muted">
          The cellar is empty right now. Time for a shopping trip.
        </p>
      )}
    </article>
  );
}
