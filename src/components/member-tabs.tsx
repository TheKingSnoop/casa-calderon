import Link from "next/link";
import { getCellar, getRecipes, type Member, type Space } from "@/lib/content";

/** Tabs every member has (ADR-0007); Projects only for developer members */
export type StandardTab = "profile" | "projects" | "achievements";

const SPACE_LABELS: Record<Space, string> = {
  kitchen: "Kitchen",
  cellar: "Cellar",
  photos: "Photos",
  training: "Training",
};

/**
 * Whether a space has anything to show. Drafts count in `npm run dev` and the
 * drafts build (getRecipes/getCellar decide), so members can preview them.
 */
export function hasContent(slug: string, space: Space): boolean {
  if (space === "kitchen") return getRecipes(slug).length > 0;
  if (space === "cellar") return Boolean(getCellar(slug));
  return true;
}

/**
 * Tabs across a member's hub (FR-42, ADR-0006/0007): the standard tabs
 * (Profile, Projects, Achievements), then any optional spaces they've
 * switched on. The Kitchen tab only appears once there's a recipe to show,
 * and the Cellar tab once there's a cellar (its own sign-off, ADR-0009), so
 * a tab never leads to an empty or missing page. Real links (each tab is its own page), so they work without
 * JavaScript and can be shared. On narrow screens, when the tabs don't fit,
 * the bar scrolls sideways and a shadow at the edge hints at more
 * (.scroll-hint-x in globals.css).
 */
export function MemberTabs({
  member,
  current,
}: {
  member: Member;
  current: StandardTab | Space;
}) {
  const base = `/members/${member.slug}`;
  const tabs = [
    { id: "profile", label: "Profile", href: `${base}/` },
    // Family members (kind: family) don't list projects
    ...(member.kind === "core"
      ? [{ id: "projects", label: "Projects", href: `${base}/projects/` }]
      : []),
    {
      id: "achievements",
      label: "Achievements",
      href: `${base}/achievements/`,
    },
    ...(member.spaces ?? [])
      .filter((space) => hasContent(member.slug, space))
      .map((space) => ({
        id: space,
        label: SPACE_LABELS[space],
        href: `${base}/${space}/`,
      })),
  ];
  const firstName = member.name.split(" ")[0];

  return (
    <nav
      aria-label={`${firstName}'s spaces`}
      className="scroll-hint-x mt-8 overflow-x-auto border-b border-border"
    >
      <ul className="flex gap-3 sm:gap-6">
        {tabs.map((tab) => {
          const isCurrent = tab.id === current;
          return (
            <li key={tab.id}>
              <Link
                href={tab.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`-mb-px inline-block border-b-2 px-0 py-3 text-sm font-medium sm:px-1 sm:text-base whitespace-nowrap ${
                  isCurrent
                    ? "border-accent text-foreground"
                    : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Compact member header for space pages (the profile has the full one) */
export function MemberMasthead({ member }: { member: Member }) {
  return (
    <p className="text-sm text-muted">
      <Link
        href={`/members/${member.slug}/`}
        className="font-medium text-foreground underline-offset-2 hover:underline"
      >
        {member.name}
      </Link>{" "}
      · {member.role}
    </p>
  );
}
