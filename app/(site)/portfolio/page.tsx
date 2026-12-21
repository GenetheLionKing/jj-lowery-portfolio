import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { AppPageAnalytics } from "@/components/app-analytics";
import type { Metadata } from "next";
import { publicAlternates } from "@/content/indexing";
import { PortfolioGrid } from "@/components/portfolio-grid";
import { IndexHero } from "@/components/index-hero";
import { getPublicContent } from "@/content/public";
import { workItems } from "@/content/work-release";

export const metadata: Metadata = {
  alternates: publicAlternates("/portfolio/"),
  title: "Portfolio",
  description: "Selected projects and case studies by JJ Lowery.",
};
export default async function Page() {
  const content = await getPublicContent();
  const items = workItems(content, "portfolio");
  return (
    <>
      <AppPageAnalytics path="/portfolio/" />
      <IndexHero id="portfolio-title" title="portfolio">
        {content.resume && (
          <Link
            href="/resume/"
            className="button portfolio-resume"
            prefetch={false}
          >
            View résumé <ArrowIcon direction="right" />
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
