import { DiscoveryNote } from "@/components/discovery-note";
import { AppPageAnalytics } from "@/components/app-analytics";
import type { Metadata } from "next";
import { publicAlternates } from "@/content/indexing";
import { PortfolioGrid } from "@/components/portfolio-grid";
import { IndexHero } from "@/components/index-hero";
import { getPublicContent } from "@/content/public";
import { listingItems } from "@/content/discovery-review";
const introduction =
  "Practical guides, tools and resources to help you learn a skill or work through a problem.";

export const metadata: Metadata = {
  alternates: publicAlternates("/learn/"),
  title: "Learn",
  description: introduction,
};
export default async function Page() {
  const content = await getPublicContent();
  const items = listingItems(content, "learn");
  return (
    <>
      {content.mode === "discovery" && <DiscoveryNote />}
      <AppPageAnalytics path="/learn/" />
      <IndexHero id="learn-title" title="learn" lead={introduction} />
      <section
        className="portfolio-page index-content"
        aria-label="Learn posts"
      >
        <div className="container">
          {items.length ? (
            <PortfolioGrid items={items} />
          ) : (
            <p className="catalog-empty">No published items yet.</p>
          )}
        </div>
      </section>
    </>
  );
}
