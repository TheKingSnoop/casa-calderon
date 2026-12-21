import { describe, expect, it } from "vitest";
import type { Member } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { organizationData, personData } from "./structured-data";

// Only the fields the structured data reads
const ana = {
  slug: "ana",
  name: "Ana Example",
  role: "Software developer",
  tagline: "Builds things.",
  avatar: "/images/ana/avatar-640.webp",
  links: {
    github: "https://github.com/ana",
    linkedin: "https://www.linkedin.com/in/ana",
    email: "ana@example.com",
  },
} as unknown as Member;

describe("personData", () => {
  const data = personData(ana);

  it("describes the member with absolute URLs", () => {
    expect(data).toMatchObject({
      "@type": "Person",
      name: "Ana Example",
      jobTitle: "Software developer",
      description: "Builds things.",
      url: `${siteConfig.url}/members/ana/`,
      image: `${siteConfig.url}/images/ana/avatar-640.webp`,
      sameAs: ["https://github.com/ana", "https://www.linkedin.com/in/ana"],
      memberOf: { "@id": `${siteConfig.url}/#organization` },
    });
  });

  it("never includes an email address", () => {
    expect(JSON.stringify(data)).not.toContain("@example.com");
  });

  it("leaves out what the member hasn't given", () => {
    const bare = personData({ ...ana, avatar: undefined, links: {} } as Member);
    expect(bare).not.toHaveProperty("image");
    expect(bare).not.toHaveProperty("sameAs");
  });
});

describe("organizationData", () => {
  it("lists the members it's given, linked to their pages", () => {
    const data = organizationData([ana]);
    expect(data["@id"]).toBe(`${siteConfig.url}/#organization`);
    expect(data.member).toEqual([
      {
        "@type": "Person",
        name: "Ana Example",
        jobTitle: "Software developer",
        url: `${siteConfig.url}/members/ana/`,
      },
    ]);
  });
});
