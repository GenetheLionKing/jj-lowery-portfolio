# About section authoring

The About editor can compose its page body from an ordered list of sections. The author chooses a layout, supplies their own copy and image, repeats any layout and reorders sections with Sanity's native drag controls. This code change supplies no personal content, assets, migration or CMS writes.

## Layouts and fields

Open **Publish → About → About sections → Add item…**. Choose a layout, fill in the fields and drag the section into position. The list preview shows the headline, layout and thumbnail for each image-and-text section. Layouts can repeat. The existing hero and About image gallery stay above the list.

| Section layout | Editable content in reading order |
| --- | --- |
| Image left / copy right | Image, headline and rich body |
| Copy left / image / copy right | Left headline and rich body, image, right headline and rich body |
| Copy left / image right | Headline and rich body, then image |
| Title and text above image | Headline and rich body together above one image |
| Title and text below image | One image above the headline and rich body |
| Image only | Image and optional caption |
| Image carousel | Optional introduction and [ordered images](about-carousels.md) |
| Interactive skills carousel | Heading, optional introduction and [skill trees](about-carousels.md) |

The two stacked layouts keep the same order on desktop and mobile. Fill in **Headline**, **Body**, **Image** and **Alternative text**. Use **Headline alignment** and the paragraph controls independently. The text column is centered and up to 680 pixels wide. Leave **Image width (px)** blank for a centered image up to 800 pixels wide, or enter a whole number from 160 to 800. Images scale down to fit the screen and keep their proportions.

Every body uses the same native Portable Text configuration as Posts for paragraphs, headings, subheadings, quotes, bold, emphasis, links and lists, with inline images and captions. The two bodies in the three-column layout are separate fields. Resize the native editor vertically or use its expand control to gain writing space. These controls affect the editor only. About does not expose the Post's existing system illustrations.

Images require JPG, PNG or WebP with valid intrinsic dimensions up to 20,000 pixels and meaningful alternative text. The page displays the whole image. Standard Sanity uploads are public, including draft attachments; use images intended to be public. This implementation uploads nothing.

## Hide or restore a section

1. In **Publish → About → About sections**, open any section and turn on **Hide on website**. Its list entry shows **Hidden on website**. The section stays editable in its original position with its text, images and nested items intact.
2. Review the entire About draft before publishing. **Publishing About applies every pending change to that document**, including visibility switches. Hidden sections and their dividers are omitted from the website after the published page refreshes. The hero and gallery are independent.
3. To restore a section, turn off **Hide on website**, complete any required fields and review About again before publishing. Existing sections without the switch set remain visible.

For example, if a skill is unfinished, hide the **Interactive skills carousel** to keep working on it while publishing other About sections. Turning the switch off restores required checks for the skill, including its name, badge, state, description and ranks. Visible sections still need to pass validation. Limits and structural checks can still flag invalid data in a hidden section.

**Hidden content is still public in Sanity.** Anyone with access to the public dataset can read published hidden fields, and uploaded assets can be public even on drafts. Keep private material out of these fields.

## Existing content and empty state

- If `sections` is absent (or null), the existing About layout, portrait, gallery, strengths, facts, life, builds and story link continue to render.
- Once an ordered section list is saved, that list replaces only the lower About content after the independent hero and gallery, and renders in its stored order. On mobile, side-by-side layouts stack in source order.
- An explicitly empty list renders the existing hero and gallery, with no lower body sections. A small About-only input adapter sends `set([])` when the last item is removed because Sanity normally unsets an object array in that case. Other array operations remain native.
- Hiding every section also leaves the lower body empty. It keeps the original list saved and does not restore the legacy layout.
- Explicitly unsetting the field restores the existing lower content after the hero and gallery. No initial empty array is assigned to old documents.

**Existing About & story content** remains editable in a collapsed group. It is not converted, cleared or overwritten. `/about/story/` continues to read the existing story fields. Legacy lead and story labels are required when using the existing layout; they do not block a page composed solely from the new sections. No global navigation or canonical URL changes are included. Publishing an edited About document is a separate action; this PR does not publish anything.

## Registered components

The public renderer registers eight section types in [about-sections.tsx](../components/about-sections.tsx). Studio registers matching object schemas in [about-sections.ts](../studio/about-sections.ts), and the public model validates their discriminated types in [model.ts](../content/model.ts). Unknown component types fail validation.

A future code component should be added by name to this registry, with a matching schema and explicitly typed settings. Its implementation belongs in the repository. Do not store executable JavaScript, arbitrary HTML or a general code editor in Sanity. No chart content or extra component type has been added here.

## Verification and limits — 2026-10-07

Verified on this Mac with Node 26.7.0 and pnpm 10.30.3, from remote main `1922fd80b4953bf04cc8b3dda2781782f301c8eb`, in the isolated `codex/about-sections` checkout. Dependencies and lockfile are unchanged.

- `pnpm check` passes with the already approved public Sanity identifiers (`hi61zp16`, `portfolio`): lint, route type generation/TypeScript, 48 tests, production build and built HTTP route regressions. Reads are token-free and published-only. Contact route checks disable delivery.
- Nine new regression tests cover absent versus empty sections, legacy rendering/story preservation, more than six repeated layouts, stable ordering, all four server-rendered layouts, independent rich bodies, inline media/captions/alt, invalid content and URLs, native image adaptation, actual GROQ parsing/evaluation, draft exclusion and the last-item removal adapter. The existing Post and placement regressions continue to pass.
- Native Sanity schema compilation confirms the four object types, sortable list, input adapter and independent `leftBody`/`rightBody` block arrays. Installed Sanity 6.17.0 source confirms its bottom add/type picker, generated stable keys, vertical Portable Text resize and fullscreen controls. These are source and callback checks, not live interaction tests.
- `git diff --check` passes. The canonical Mac checkout is unchanged. No CMS migration, write, publish, merge or manual deployment has been performed.

**No browser was opened or used.** Accordingly, no screenshots, visual desktop/mobile/theme review, live Studio add/drag/edit/save/reload checks, focus/screen-reader checks, actual zoom, print rendering or browser performance measurements are claimed. The current About document was read for the existing published route checks; new section content was tested with local fixtures, not saved to CMS. PR #19 was subsequently merged. The hero preservation fix is proposed separately with the same browser verification limits.

The original local About copy/concept draft is separate from this implementation. Its personal copy and missing-hobby placeholders have not been imported into this editor or public site.

## Hero preservation fix

The first saved section exposed a renderer regression: PR #19 replaced the entire About layout, including the existing hero. The correction always renders the original hero and tagged gallery before the section list. It leaves the user-created sections and every CMS field unchanged. The absent-section path still renders the original lower content; explicit empty sections leave that lower area empty.

Two focused server-rendering regressions verify identical hero markup with absent, empty and populated section lists, one page heading/portrait, hero → tagged gallery → authored section order, independent gallery placement and source preservation. No browser or CMS writes are involved. The existing section, rich-text and content regressions remain in place.

The fix passes `pnpm check`: lint, TypeScript, all 50 tests, production build and built HTTP route checks, plus `git diff --check`. A server HTML check using the unchanged published About snapshot restores the hero above the user's existing first section, retains its stable key and content hash, and confirms that rendering does not mutate the snapshot. Visual layouts and live Studio controls remain unverified under the explicit no-browser constraint.

## Section dividers — 2026-10-08

Each authored section has one decorative horizontal rule before it: one after the hero/gallery and one between successive sections. There is no extra rule after the final section, and absent or empty section lists add none. The gallery retains its existing independent rule. A one-pixel `--line` border reuses the site's light/dark neutral tokens; fluid spacing ranges from 28 to 48 pixels on each side of interior rules. Copy, images, section keys and order are unchanged.

This applies the Practical UI reference's grouping, spacing and semantic-color guidance. The three user-supplied screenshot references could not be downloaded through the supported Library route after one fresh-preparation retry; no readable image bytes were available and their pixels were not inspected. An exact match to those references is not claimed. No browser rendering or visual screenshot review was performed.

Divider verification passes `pnpm check` (lint, TypeScript, 52 tests, production build and HTTP regressions) and `git diff --check`. Two boundary regressions cover zero, one and multiple authored sections, no trailing rule, hero/gallery ordering, independent gallery separation and unchanged source. Built HTML confirms the current published first section remains below the hero and its one divider. Theme-token and fluid-spacing checks inspect source only; they do not certify rendered appearance.

The follow-up [About authoring controls draft](about-authoring-controls.md) documents per-paragraph alignment, independent headline alignment, optional responsive image widths and the requested desktop positioning of image-left copy. It preserves the native rich text and requires no CMS migration.
