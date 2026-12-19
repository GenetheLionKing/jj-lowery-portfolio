import type { MetadataRoute } from "next";
import { getPublicContent } from "@/content/public";
import { siteOrigin, sitemapPaths } from "@/content/indexing";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.VERCEL_ENV !== "production") return [];
  const paths = sitemapPaths(await getPublicContent());
  return paths.map((path) => ({ url: siteOrigin + path }));
}
