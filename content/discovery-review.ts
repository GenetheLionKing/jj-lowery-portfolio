import { caseItem, homeItems, learnItems, portfolioItems } from "./catalog";
import type { PublicContent } from "./model";

const budget = "bgm-budget-pacing";
const work = [
  budget,
  "vector-performance-investigation",
  "vector-income-architecture",
];

// Leave the published text, dates and normal article renderer intact. Omit
// screenshots before the budget Post can reach HTML or Pages Router props.
export function discoveryReview(published: PublicContent): PublicContent {
  return {
    ...published,
    mode: "discovery",
    cases: published.cases.map((study) =>
      study.slug === budget
        ? {
            ...study,
            mainImage: undefined,
            image: undefined,
            thumbnail: undefined,
            body: study.body?.filter((block) => block._type !== "image"),
          }
        : study,
    ),
  };
}

const listings = {
  home: homeItems,
  portfolio: portfolioItems,
  learn: learnItems,
};

export function listingItems(
  content: PublicContent,
  page: keyof typeof listings,
) {
  const { cases, articles } = content;
  if (content.mode !== "discovery") return listings[page](cases, articles);

  if (page === "learn") {
    return learnItems(
      cases.filter((study) => !work.includes(study.slug)),
      articles,
    );
  }

  // Only these two grids simulate placement. Never edit the source Posts,
  // Blog order, recent links or detail pages to create a card.
  const slugs = page === "home" ? [budget] : work;
  const cards = slugs.flatMap((slug) => {
    const study = cases.find((item) => item.slug === slug);
    if (!study) return [];
    const card = caseItem(study);
    card.title = study.title;
    card.summary = study.summary;
    if (slug === budget) {
      card.mainImage = {
        src: "/images/work/budget-pace.webp",
        width: 960,
        height: 720,
        alt: "Example with $6,000 left for 10 days. Current spending is $500 a day against a $600 daily target.",
      };
    }
    return [card];
  });
  const remaining = listings[page](
    cases.filter((study) => !slugs.includes(study.slug)),
    articles,
  );
  return [...cards, ...remaining];
}
