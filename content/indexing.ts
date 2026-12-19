import { contentHref } from "./catalog";
import type { PublicContent } from "./model";

export const siteOrigin = "https://www.jjlowery.com";

// Build these on the server. Never derive a canonical from a request host.
export function canonicalUrl(path: string) {
  return process.env.VERCEL_ENV === "production" ? siteOrigin + path : null;
}

export function publicAlternates(path: string) {
  const canonical = canonicalUrl(path);
  return canonical ? { canonical } : undefined;
}

export function sitemapPaths(content: PublicContent) {
  const paths = ["/", "/portfolio/", "/learn/", "/blog/", "/contact/", "/privacy/"];
  if (content.mode !== "sanity") return paths;
  if (content.about) paths.push("/about/");
  if (content.about?.story.length) paths.push("/about/story/");
  if (content.resume) paths.push("/resume/");
  for (const article of content.articles) {
    if (article.destination === "article") {
      paths.push(contentHref("article", article.slug));
    }
  }
  for (const study of content.cases) {
    paths.push(contentHref("caseStudy", study.slug));
  }
  return paths;
}
