import type { Member } from "@/lib/content";
import { absoluteUrl, siteConfig } from "@/lib/site";

/**
 * Structured data (schema.org, as JSON-LD) for search engines (NFR-4).
 * Only what the page itself already shows. Never an email address: the
 * Contact page keeps the inbox out of the HTML on purpose (NFR-6).
 */

const ORGANIZATION_ID = absoluteUrl("/#organization");

const memberUrl = (member: Member) => absoluteUrl(`/members/${member.slug}/`);

/** The family as one organisation, with its (published) members */
export function organizationData(members: Member[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: siteConfig.name,
    url: absoluteUrl("/"),
    description: siteConfig.description,
    member: members.map((member) => ({
      "@type": "Person",
      name: member.name,
      jobTitle: member.role,
      url: memberUrl(member),
    })),
  };
}

/** One member, on their own page */
export function personData(member: Member) {
  const { github, linkedin, website } = member.links;
  const sameAs = [github, linkedin, website].filter(
    (url): url is string => !!url,
  );
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: member.name,
    jobTitle: member.role,
    ...(member.tagline && { description: member.tagline }),
    url: memberUrl(member),
    ...(member.avatar && { image: absoluteUrl(member.avatar) }),
    ...(sameAs.length > 0 && { sameAs }),
    memberOf: { "@id": ORGANIZATION_ID },
  };
}
