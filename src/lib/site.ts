import type { Metadata } from "next";

export const siteConfig = {
  name: "Casa Calderon",
  description:
    "A family of software developers building web apps, APIs and cloud solutions together.",
  /**
   * Where the site lives. The one place to change when it moves to the
   * custom domain (M5): canonical links, link previews, the sitemap,
   * robots.txt and the structured data all build on it.
   */
  url: "https://d2ea5d75wlmb93.cloudfront.net",
  locale: "en_GB",
} as const;

/**
 * The link-preview image for every page (made by `npm run og-image`). Named
 * on each page rather than via Next.js's opengraph-image file, which a
 * page's own openGraph metadata would replace.
 */
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Casa Calderon: mountains silhouetted against a sunset sky in Bolivia, with the words: a family of software developers building web apps, APIs and cloud solutions together.",
};

/**
 * Builds a consistent browser-tab / SEO title.
 * pageTitle("Projects") → "Projects · Casa Calderon"
 * pageTitle()           → "Casa Calderon"
 */
export function pageTitle(title?: string): string {
  const trimmed = title?.trim();
  return trimmed ? `${trimmed} · ${siteConfig.name}` : siteConfig.name;
}

/**
 * Everything a page tells search engines and link previews (NFR-4): title,
 * description, canonical URL and the Open Graph / Twitter tags. Next.js
 * merges metadata shallowly, so a page that set only some of these would
 * drop the rest; building them all here keeps every page complete.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: {
  /** Without the site name; omit for the home page */
  title?: string;
  description: string;
  /** The page's path, with the trailing slash, e.g. "/projects/" */
  path: string;
  /** "profile" for a member's page */
  type?: "website" | "profile";
}): Metadata {
  const fullTitle = pageTitle(title);
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}

/** A path on the site as a full URL: absoluteUrl("/projects/") */
export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString();
}
