import { defineField, type ValidationContext } from "sanity";
import { isHiddenAboutSection } from "../content/about-presentation";

export const hideOnWebsite = defineField({
  name: "hiddenOnSite",
  type: "boolean",
  title: "Hide on website",
  description:
    "Keep this section here and leave it off the website. Publishing About applies all changes, including this switch. Hidden content is still public in Sanity. Turn this off to restore the section and check required fields.",
});

export function sectionSubtitle(hidden: unknown, layout: string) {
  return hidden === true ? `Hidden on website · ${layout}` : layout;
}

// Sanity validates every descendant independently. Match the actual owning
// section by its stable key, including for nested rank and Portable Text fields.
export function inHiddenSection(context?: ValidationContext) {
  const { document, path } = context ?? {};
  if (document?._type !== "about" || path?.[0] !== "sections") return false;
  const item = path[1];
  if (!item || typeof item !== "object" || !("_key" in item) || !item._key)
    return false;
  if (!Array.isArray(document.sections)) return false;
  const matches = document.sections.filter((s) => s?._key === item._key);
  return matches.length === 1 && isHiddenAboutSection(matches[0]);
}
