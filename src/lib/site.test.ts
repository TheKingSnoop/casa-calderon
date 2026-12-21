import { describe, expect, it } from "vitest";
import {
  absoluteUrl,
  OG_IMAGE,
  pageMetadata,
  pageTitle,
  siteConfig,
} from "@/lib/site";

describe("pageTitle", () => {
  it("returns just the site name when no title is given", () => {
    expect(pageTitle()).toBe(siteConfig.name);
  });

  it("appends the site name to a page title", () => {
    expect(pageTitle("Projects")).toBe("Projects · Casa Calderon");
  });

  it("ignores blank titles", () => {
    expect(pageTitle("   ")).toBe(siteConfig.name);
  });
});

describe("pageMetadata", () => {
  const meta = pageMetadata({
    title: "Projects",
    description: "What we've built.",
    path: "/projects/",
  });

  it("sets the title, description and canonical path together", () => {
    expect(meta.title).toBe("Projects · Casa Calderon");
    expect(meta.description).toBe("What we've built.");
    expect(meta.alternates?.canonical).toBe("/projects/");
  });

  it("repeats them in the link-preview tags", () => {
    expect(meta.openGraph).toMatchObject({
      title: "Projects · Casa Calderon",
      description: "What we've built.",
      url: "/projects/",
      siteName: "Casa Calderon",
      locale: "en_GB",
    });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("gives every page the preview image, with alt text", () => {
    expect(meta.openGraph?.images).toEqual([OG_IMAGE]);
    expect(meta.twitter?.images).toEqual([OG_IMAGE]);
    expect(OG_IMAGE.alt).not.toBe("");
  });
});

describe("absoluteUrl", () => {
  it("joins a path onto the site's address", () => {
    expect(absoluteUrl("/projects/")).toBe(`${siteConfig.url}/projects/`);
  });
});
