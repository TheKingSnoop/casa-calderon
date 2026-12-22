import type { MetadataRoute } from "next";
import {
  getAchievements,
  getCellar,
  getCollective,
  getMembers,
  getProjects,
  getRecipes,
} from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

// Built once, at build time: required by the static export
export const dynamic = "force-static";

/**
 * /sitemap.xml (NFR-4): the pages search engines should find, built at
 * build time from the content layer, so only published pages are listed
 * (drafts are hidden on the live build). Left out: the "_" placeholder
 * routes (404s), spaces that are still "coming soon" pages, a Kitchen
 * with no published recipes yet, and an unpublished Cellar (which has no
 * page then).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Before the home page is published, the live site is "Coming soon"
  if (!getCollective()) return [{ url: absoluteUrl("/") }];

  const paths = ["/", "/projects/", "/achievements/", "/contact/", "/privacy/"];

  for (const member of getMembers()) {
    paths.push(`/members/${member.slug}/`);
    if (member.kind === "core") {
      paths.push(
        `/members/${member.slug}/projects/`,
        `/members/${member.slug}/achievements/`,
      );
    }
    const recipes = getRecipes(member.slug);
    if (recipes.length > 0) {
      paths.push(`/members/${member.slug}/kitchen/`);
      for (const recipe of recipes) {
        paths.push(`/members/${member.slug}/kitchen/${recipe.slug}/`);
      }
    }
  }
  for (const member of getMembers()) {
    if (getCellar(member.slug)) paths.push(`/members/${member.slug}/cellar/`);
  }
  for (const project of getProjects()) paths.push(`/projects/${project.slug}/`);
  for (const achievement of getAchievements()) {
    paths.push(`/achievements/${achievement.slug}/`);
  }

  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
