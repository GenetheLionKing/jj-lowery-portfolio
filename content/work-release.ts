import { caseItem, homeItems, portfolioItems } from "./catalog";
import type { PublicContent } from "./model";

// Site-only hold. Remove a slug to restore the published Post independently
// of the budget feature. Apply before either router builds paths or links.
const heldWork = new Set(["vector-performance-investigation"]);

export function applyWorkHold(content: PublicContent): PublicContent {
  const { about, resume } = content;
  const visible = (slug: string) => !heldWork.has(slug);
  return {
    ...content,
    cases: content.cases.filter((study) => visible(study.slug)),
    about: about && { ...about, builds: about.builds.filter(visible) },
    resume: resume && {
      ...resume,
      selectedProjects: resume.selectedProjects.filter(visible),
    },
  };
}

// Only supply a leading card until Studio chooses a placement. Keep the
// published Post itself unchanged, including its tags, order and media.
export function workItems(content: PublicContent, page: "home" | "portfolio") {
  const { cases, articles } = content;
  const items =
    page === "home"
      ? homeItems(cases, articles)
      : portfolioItems(cases, articles);
  const budget = cases.find((study) => study.slug === "bgm-budget-pacing");
  if (
    !budget ||
    budget.tags.some((tag) =>
      ["home", "portfolio", "learn", "blog"].includes(tag),
    )
  )
    return items;

  return [
    { ...caseItem(budget), title: budget.title, summary: budget.summary },
    ...items,
  ];
}
