# Portfolio release and Studio handoff

Sanity Studio owns the Posts, media and placement choices for Portfolio, Learn and Blog. The [site release rules](../content/work-release.ts) only affect how the website displays already published content. They make no CMS changes.

## Budget feature

While the published `bgm-budget-pacing` Post has no active page selection, Home and Portfolio show it once, first. The card uses its **Title**, **Subtitle / short description** and **Main image**. Topic tags do not count as page selections. Other cards keep their existing order. Blog and Learn use only their own selections. An absent or unpublished budget Post gets no card or detail page.

To take over placement in Studio when authorized, open the existing Post and check for pending edits. Under **Tags & placement**, select each intended page. Any Home, Portfolio, Learn or Blog selection disables the automatic feature on both grids. With explicit placements the usual **Display order**, **Card title** and **Card subtitle** apply. Lower order numbers appear first across all selected pages. Review the card fields under **Archived source (existing Posts)** before switching. Preserve the slug, article, dates and images.

Clearing all four selections while the Post is published reactivates the feature. To leave the article available without any grid placement, retire the budget rule in `workItems` through a reviewed code change before clearing the selections.

## Performance hold

The [shared loader](../content/detail.ts) filters `vector-performance-investigation` before either router builds pages or links. Its detail and page-data URLs return 404. It is absent from the résumé, About builds, grids, recent links, generated paths and sitemap. The published Sanity record remains intact and may still be readable through the public dataset. The site hold does not remove earlier deployments or cached copies.

To lift only this hold after approval, remove that slug from `heldWork` in [work-release.ts](../content/work-release.ts). Update the [release tests](../tests/discovery-review.test.ts) and [HTTP checks](../scripts/verify-routes.mjs) to expect the restored published route, résumé link and sitemap entry. Run `pnpm check` and review the PR Preview before release. The budget feature is independent.

## Preview and verification

The [published read](../content/read.ts) uses no token. The exact `feat/portfolio-discovery-phase1` branch with `VERCEL_ENV=preview` and both public Sanity identifiers absent uses the [documented public dataset](publishing-setup.md). Explicit configuration takes precedence. Production requires its configured identifiers. Missing Posts, failed reads and empty results never trigger substitute content.

Check Home and Portfolio for the budget card, its [thumbnail framing](post-image-framing.md), full cover and both inline images at `/work/bgm-budget-pacing/`. Home should still open the complete spreadsheet story directly with its published logo. Follow **View my résumé** to the published résumé, verify the income case link and return via **Back to portfolio**. The income case gets no automatic feature. Verify the held URL returns 404 and that the Production sitemap omits it. Preview keeps its empty sitemap and noindex rules.
