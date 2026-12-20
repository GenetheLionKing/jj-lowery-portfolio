import { DiscoveryNote } from "@/components/discovery-note";
import { AppPageAnalytics } from "@/components/app-analytics";
import type { Metadata } from "next";
import { publicAlternates } from "@/content/indexing";
import { ProfileImage } from "@/components/profile-image";
import { PortfolioGrid } from "@/components/portfolio-grid";
import { getPublicContent } from "@/content/public";
import { listingItems } from "@/content/discovery-review";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  alternates: publicAlternates("/"),
  title: { absolute: "JJ Lowery" },
  description: profile.description,
  openGraph: {
    title: "JJ Lowery",
    description: profile.description,
    type: "website",
    locale: "en_US",
    siteName: "JJ Lowery",
  },
  twitter: {
    card: "summary",
    title: "JJ Lowery",
    description: profile.description,
  },
};

export default async function Home() {
  const content = await getPublicContent();
  const items = listingItems(content, "home");
  return (
    <>
      {content.mode === "discovery" && <DiscoveryNote />}
      <AppPageAnalytics path="/" />
      <section id="about" className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="sr-only">
          JJ Lowery — business systems analyst and software builder
        </h1>
        <div className="container hero-stage">
          <div className="competency competency-analysis">
            <h2>analyst</h2>
            <p>
              I turn business problems into clear requirements, workflows, and
              rules.
            </p>
          </div>
          <ProfileImage />
          <div className="competency competency-building">
            <h2>builder</h2>
            <p>
              I build and improve software with AI assistance, then test that it
              works.
            </p>
          </div>
        </div>
      </section>
      {items.length > 0 && (
        <section
          id="work"
          className="selected-work"
          aria-labelledby="work-title"
        >
          <div className="container">
            <h2 id="work-title" className="work-heading">
              <span>Some of my work</span>
            </h2>
            <PortfolioGrid items={items} headingLevel="h3" />
          </div>
        </section>
      )}
    </>
  );
}
