import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { DiscoveryNote } from "@/components/discovery-note";
import { AppPageAnalytics } from "@/components/app-analytics";
import type { Metadata } from "next";
import { publicAlternates } from "@/content/indexing";
import { PortfolioGrid } from "@/components/portfolio-grid";
import { IndexHero } from "@/components/index-hero";
import { getPublicContent } from "@/content/public";
import { listingItems } from "@/content/discovery-review";
const introduction =
  "I’ve automated reporting for an advertising agency and helped build a budgeting app. Here’s how I figured out what needed to change and checked that it worked.";

export const metadata: Metadata = {
  alternates: publicAlternates("/portfolio/"),
  title: "Portfolio",
  description: introduction,
};
export default async function Page() {
  const content = await getPublicContent();
  const items = listingItems(content, "portfolio");
  return (
    <>
      {content.mode === "discovery" && <DiscoveryNote />}
      <AppPageAnalytics path="/portfolio/" />
      <IndexHero id="portfolio-title" title="portfolio" lead={introduction}>
        {content.resume && (
          <Link href="/resume/" className="text-link" prefetch={false}>
            View my résumé <ArrowIcon direction="right" />
          </Link>
        )}
      </IndexHero>
      <section
        className="portfolio-page index-content"
        aria-label="Portfolio posts"
      >
        <div className="container">
          {items.length ? (
            <PortfolioGrid items={items} />
          ) : (
            <p className="catalog-empty">No published work yet.</p>
          )}
        </div>
      </section>
    </>
  );
}
