import type { MetadataRoute } from "next";
import { siteOrigin } from "@/content/indexing";

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    // Crawlers must be able to see the Studio noindex and review-route 404s.
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}
