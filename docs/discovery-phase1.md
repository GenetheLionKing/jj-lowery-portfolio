# Portfolio placement review

This PR previews where published Posts appear. **Sanity Studio is the authoring surface for Portfolio, Learn and Blog.** No CMS edit, upload, publication or release is part of this review.

## What changes in Preview

The [shared loader](../content/detail.ts) uses the [documented public project and dataset](publishing-setup.md) only when all three conditions hold.

- `VERCEL_ENV` is `preview`.
- `VERCEL_GIT_COMMIT_REF` is `feat/portfolio-discovery-phase1`.
- Both `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` are absent. Empty strings do not opt in.

Explicit configuration takes precedence. Both paths use the same [token-free published read](../content/read.ts). Invalid configuration, failed reads, empty results and missing Posts never trigger substitute content. The branch preview skips the About restoration proposal and returns 404 for unrelated design-review examples so only published content appears.

The labeled [preview grids](../content/discovery-review.ts) put the budget case first on Home and the three work Posts first in Portfolio. Each appears once per grid. Other selected Posts keep their relative order. Work cards use the existing **Title** and **Subtitle / short description**. Learn shows only Learn selections outside these three cases. An empty Learn page is expected when nothing qualifies.

Home keeps the spreadsheet article’s published logo and direct article link. Blog, recent links, dates, résumé and article text come from the published records. The budget case uses its published **Main image** on Home and Portfolio with the standard Studio crop and hotspot. The article keeps the full cover and both inline images in their original positions.

## Studio handoff for a later decision

If JJ authorizes edits later, open the existing **Posts** by slug. Check for pending drafts first. Preserve the URL type, slug, article text, dates, topic tags and all unrelated placements. Compare **Tags & placement** and **Display & search options → Display order** with this proposal.

| Existing Post | Home | Portfolio | Learn | Blog | Proposed order |
| --- | --- | --- | --- | --- | --- |
| `bgm-budget-pacing` | Yes | Yes | No | Keep | 10 |
| `vector-performance-investigation` | Keep | Yes | No | Keep | 20 |
| `vector-income-architecture` | Keep | Yes | No | Keep | 30 |
| `how-a-google-sheet-became-vector` | Keep selected | Keep | Keep | Keep selected | Unchanged |

Display order applies across every selected page. Check for collisions before changing it. For the three work Posts, compare **Archived source (existing Posts) → Card title** and **Card subtitle** with the full **Title** and **Subtitle / short description** used here. Keep the spreadsheet Post’s original image, body and destination. Confirm one click opens `/blog/how-a-google-sheet-became-vector/`.

Check the budget card’s [thumbnail framing](post-image-framing.md) on both grids. Open `/work/bgm-budget-pacing/` and verify the cover, both inline images and their published alternative text. No upload or media edit is needed.

The Portfolio and Learn introductions, listing metadata and résumé links belong to the site. Verify **View my résumé** appears only with a published résumé and **Back to portfolio** returns to `/portfolio/`. The placement preview does not transfer to Production.
