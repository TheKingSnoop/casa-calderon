import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

// Built once, at build time: required by the static export
export const dynamic = "force-static";

/** /robots.txt: everything public may be crawled; points to the sitemap */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
