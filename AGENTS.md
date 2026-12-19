# Portfolio working instructions

Use these instructions from any local or cloud checkout. Preserve existing project documentation and the user's current authorized scope; dated verification reports describe past checkpoints.

## Before UI changes

Read [the Portfolio UI skill](.agents/skills/portfolio-ui-design/SKILL.md) and consult the relevant sections of its [Practical UI reference](.agents/skills/portfolio-ui-design/references/practical-ui.md) before changing layout, styling, navigation, cards, articles, forms or Studio UI. Briefly identify the user task and the existing pattern to retain. This guidance supports JJ's approved direction; it does not authorize a redesign or CMS publication.

Preserve the simple editorial presentation, shared cards, centered article structure, rich-text Post editor, independent placement checkboxes and existing URLs. Retain JJ's identity, owner-approved portrait and factual qualifications, including conceptual work, AI assistance and helper-only measurements. Use the existing Next/React/TypeScript stack, plain CSS, system fonts and responsive assets; keep public reading available without JavaScript and Studio isolated from public pages.

## Five invariants

1. Public reads request only published content without a token. See [content tests](tests/content.test.ts), `mock transport observes token-free published reads, and errors fail closed`.
2. A configured CMS must never silently substitute seeds for missing records. See [content tests](tests/content.test.ts), `configured empty/unpublished content remains empty rather than resurrecting seed`. This checks the decoder. Verify real unpublishing and cache transitions separately.
3. Public pages must not load Studio. [Route checks](scripts/verify-routes.mjs) run `verifyStudioIsolation` against the Studio shell and App Router client manifests. Inspect browser requests separately for runtime loads, including Pages Router details.
4. Reading and navigation must work without JavaScript. [Route checks](scripts/verify-routes.mjs) run `verifyNavigationWithoutJavaScript` through server-rendered links and article text. Browser visibility and keyboard use still need manual review.
5. Failed or unavailable contact verification must block mail. See [contact tests](tests/contact.test.ts), `all verification failures preserve text and prevent delivery, including expired/replayed tokens and outages`. These use mocks and do not establish provider availability.

## Verification and handback

For UI changes, inspect the rendered result at 320, 390, 768 and 1440 CSS pixels. Capture and actually review desktop and mobile screenshots of affected pages and themes; fix visible hierarchy, wrapping, crop and overflow defects before handback. Exercise affected controls and keyboard focus. Check contrast, reduced motion, 200% zoom, no-JavaScript reading and résumé print behavior where the change affects them. Report the routes, widths, screenshot paths and verification limits. Screenshots alone do not prove functional or accessibility correctness.

Run `pnpm check` and `git diff --check` before a PR handback; use the repository's Node/pnpm versions. Documentation-only changes need scope, skill-format and relative-link checks rather than fresh UI screenshots. Keep purchased source material, extracted pages and OCR outside commits.

Preserve dirty files and use an isolated branch/worktree when needed. Honor the existing [cloud-to-Mac synchronization requirement](docs/cloud-handoff.md#mandatory-cloud-to-mac-synchronization): verify local readiness and preserve local changes; never reset or merge an unapproved PR to complete sync. Follow the current task's authorization for pushes, CMS actions and releases.
