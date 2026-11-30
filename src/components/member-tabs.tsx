import Link from "next/link";
import type { Member, Space } from "@/lib/content";

/** Tabs every developer member has (ADR-0007) */
export type StandardTab = "profile" | "projects";

const SPACE_LABELS: Record<Space, string> = {
  kitchen: "Kitchen",
  photos: "Photos",
  training: "Training",
};

/**
 * Tabs across a member's hub (FR-42, ADR-0006/0007): the standard tabs every
 * developer member has (Profile, Projects), then any optional spaces they've
 * switched on. Real links (each tab is its own page), so they work without
 * JavaScript and can be shared. Hidden when there's only one tab (e.g. a
 * family member without spaces).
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
    ...(member.kind === "core"
      ? [{ id: "projects", label: "Projects", href: `${base}/projects/` }]
      : []),
    ...(member.spaces ?? []).map((space) => ({
      id: space,
      label: SPACE_LABELS[space],
      href: `${base}/${space}/`,
    })),
  ];
  if (tabs.length < 2) return null;
  const firstName = member.name.split(" ")[0];

  return (
    <nav
      aria-label={`${firstName}'s spaces`}
      className="mt-8 overflow-x-auto border-b border-border"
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
