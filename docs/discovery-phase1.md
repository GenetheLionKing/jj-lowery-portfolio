# Portfolio discovery review

This is a proposal for JJ’s review. No Sanity records have changed. Editing drafts, uploading assets and publishing each need separate authorization.

## What the Preview shows

The Portfolio introduction and description, the conditional **View my résumé** link and the résumé’s **Back to portfolio** destination are site changes. Navigation and the homepage introduction stay as they are. On the published site the résumé link depends on a published résumé.

Only a Preview built and served with `VERCEL_ENV=preview`, `VERCEL_GIT_COMMIT_REF=feat/portfolio-discovery-phase1` and both `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` absent uses the [review copy](../content/discovery-review.ts). Empty strings do not opt in. Configured sites read published content even when the result is empty. Invalid settings and failed reads cannot select this dataset.

The labeled pages show three proposed work articles, the repository résumé and an excerpt linking to the [full spreadsheet story](https://www.jjlowery.com/blog/how-a-google-sheet-became-vector/). There are no other Posts or About record in this sample. The Blog listing is empty. To keep the openings visible and avoid repeated links, the sample uses artwork on cards only and omits the recent list and publication dates. Normal published articles keep their covers, dates and recent links. Preview remains noindex.

## Proposed Studio changes

After draft approval, open each existing **Post** by slug. Check for pending edits before touching a draft. Keep the URL type, slug, dates, topic tags, Blog placement and archived article material. Use **Tags & placement** for the three discovery checkboxes below and **Display & search options → Display order** for the number. One Post supplies all its cards. The number affects every listing, including Blog, so review other placements for collisions before proceeding.

| Existing path | Show on homepage | Show in Portfolio | Show in Learn | Order |
| --- | --- | --- | --- | --- |
| `/work/bgm-budget-pacing/` | Yes | Yes | No | 10 |
| `/blog/how-a-google-sheet-became-vector/` | Yes | No | No | 20 |
| `/work/vector-performance-investigation/` | No | Yes | Yes | 20 |
| `/work/vector-income-architecture/` | No | Yes | Yes | 30 |

The two 20s occupy different discovery lists. Preserve the full spreadsheet article and its existing artwork. Only change its placement and order. The short description, substitute illustration, excerpt and outbound button on this Preview are stand-ins. Do not copy them into that Post. If any other Post already occupies a proposed slot, flag it for JJ before removing a placement.

### Work article fields

Use the corresponding `budget`, `performance` and `income` entries in the [review copy](../content/discovery-review.ts) for the exact text. The same paragraphs can be copied from each Preview article.

1. Put `title` in **Title** and **Archived source (existing Posts) → Card title**. Put `subtitle` in both **Subtitle** and **Subtitle / short description**. Put `cardSubtitle` in **Archived source (existing Posts) → Card subtitle**. Check any existing search overrides against the new copy.
2. If **Article** is hidden, use [Edit as article](../studio/edit-as-article.tsx) once to copy the archived material into the draft. Compare it with the proposed body, preserve prior work and resolve conflicts with JJ. Use the four proposed paragraphs as the draft body, without duplicating the title, subtitle or old introduction. Retain the original structured sections in the archive.
3. In **Are we on pace to spend the budget?**, keep the daily collection estimate, source checks, approximate meeting history and explicit made-up example. The team decides whether to adjust spending.
4. In **When Bank Activity wouldn’t load**, keep the AI role, synthetic rows, retained validation and helper-only timing together. In the last paragraph select “What should happen if the check comes in short?” and add a rich-text link to `/work/vector-income-architecture/`. Verify it opens the income article. No second button is needed.
5. In **What if the paycheck comes in short?**, retain the conceptual and AI qualifications. The $1,300 deposit replaces the $1,500 estimate, leaving $200 unfunded. Check that both Learn cards name a specific lesson.

### Images and final review

Use only approved public artwork. Draft uploads are public. Never upload a client screenshot. For **Main image → Alternative text**, use the matching description below. Check the [4:3 thumbnail crop and full cover](post-image-framing.md). A Main image also becomes a cover on a normal published page. Review that difference before approval.

| Post | Artwork | Alternative text |
| --- | --- | --- |
| Budget | [Fictional chart](../public/images/work/budget-pace.webp) | Example with $6,000 left for 10 days. Spending $500 a day falls $100 a day short of the $600 target. |
| Performance | [Validation illustration](../public/images/work/vector-validation.webp) | A purple shield with a check mark represents the validation kept in place. |
| Income | [Envelope view](../public/images/work/vector-income.webp) | Vector’s envelope view separates amounts assigned to bills from money still available. |

Review the signed-in **Preview** for each draft. Check reading order, crops, the income link and the résumé round trip on narrow and wide screens. Confirm the existing résumé is published and the income target is available before exposing links to them. Stop at draft review until JJ approves publication.
