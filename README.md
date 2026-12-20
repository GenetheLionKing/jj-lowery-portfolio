# JJ Lowery · Systems portfolio

JJ Lowery’s portfolio pairs a portrait and two roles with selected work, articles, an About page and a résumé. Published Posts control which work appears on the homepage. The case studies distinguish conceptual deliverables, AI-assisted development and helper-only performance measurements.

Start with [local review](#local-review). For a handback, see [publication and evidence](#publication-and-evidence) and the [cloud handoff guide](docs/cloud-handoff.md).

## Codex UI guidance

[Project instructions](AGENTS.md) require consultation of the [Portfolio UI skill](.agents/skills/portfolio-ui-design/SKILL.md) before UI changes and actual desktop/mobile screenshot review. Its concise original reference includes private-book page pointers; the purchased book is not included or required for a checkout.

## Stack

Next.js 16.5.2, React 19.2.8, strict TypeScript, plain CSS and system fonts. Sanity Studio 6.17.0 runs under `/studio/` through next-sanity 13.3.4. Public pages read published content on the server without a token. See [Analytics scope and verification](docs/analytics.md) for page views collected on Production after opt-in.

The App Router serves the homepage, indexes and singletons. The Pages Router serves article and case details with blocking fallback. Both use 60-second revalidation. Published edits can appear on subsequent requests without a rebuild. Missing details return a readable 404. Ordinary links and article text work without JavaScript.

## Local review

Use Node 26.x (`.node-version` and `engines.node`) and pnpm 10.30.3 (`packageManager`). The [Portfolio PR checks workflow](.github/workflows/pr-check.yml) runs the same commands on every pull request under the job name **Portfolio check**.

```sh
pnpm install --frozen-lockfile
pnpm check
```

`pnpm check` discovers `tests/**/*.test.ts` and runs optimized builds and HTTP checks for Preview and Production in separate temporary directories under `review/`. Local fixtures supply published records including an article and case studies. No Sanity project, mail credentials or other secrets are needed. The builds leave the site's `.next/` output separate.

### Local preview

For a quick development server, run `pnpm dev --hostname 127.0.0.1`. To preview an optimized build, use the following commands from the repository root. Stop any development server using the same build directory first.

```sh
pnpm build
PORT=3130 pnpm preview
```

Open [the loopback preview](http://127.0.0.1:3130). This serves the normal `.next/` build. Rebuild after changing public environment values.

- **Without CMS access**, leave both Sanity identifiers unset. The homepage and indexes render without published Posts. About, résumé and missing detail URLs return 404. Studio shows setup instructions. Use `/design-review/article/` to inspect the article template with local content.
- **With authorized published data**, set both `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` in an ignored `.env.local` using the approved values. Keep tokens out of public variables. Partial or invalid configuration fails. Vercel Production requires both identifiers. See [configuration validation](content/config.ts) and [published reads](content/read.ts).

### Contact verification

`/contact/` offers social links and an email form. Leave the contact variables unset for routine review. Run `pnpm check` to exercise field validation, failed verification and retained text without sending mail. The form can post without JavaScript, but sending requires the Turnstile widget. Local `pnpm preview` alone does **not** disable delivery. The [delivery guard](lib/contact-delivery.ts) blocks it when `VERCEL_ENV` is `preview`.

For an authorized deployment, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is public. The server uses `TURNSTILE_SECRET_KEY` and the exact, comma-separated `TURNSTILE_ALLOWED_HOSTNAMES` to [verify](lib/contact-turnstile.ts) the hostname and `contact` action before delivery.

Before releasing, configure the existing owner inbox privately in Production as `CONTACT_TO_EMAIL`. Use exactly one bare address. Missing, malformed or multiple recipients block the Resend request. Keep this value, `RESEND_API_KEY` and the verified sender `CONTACT_FROM_EMAIL` server-only. The visitor’s address is used for replies. Never commit values or use real submissions for routine testing. See the [contact verification record](docs/contact-turnstile.md).

### Commands

| Command                  | Purpose                                                    |
| ------------------------ | ---------------------------------------------------------- |
| `pnpm lint`              | ESLint, zero warnings                                      |
| `pnpm typecheck`         | App Router types and TypeScript                            |
| `pnpm build`             | Production Next build                                      |
| `pnpm check`             | Lint, types, content/Studio tests, build and HTTP routes   |
| `pnpm preview`           | Local production preview                                   |
| `pnpm test:content`      | Content boundaries, migration and native Studio validation |
| `pnpm test:routes`       | Check a built site with article, case and résumé content  |
| `pnpm content:seed`      | Generate local NDJSON only; does not import or publish     |
| `pnpm assets:build`      | Rebuild retained second-pass portraits and work images     |
| `pnpm portrait:build`    | Rebuild the retained first-pass portrait derivatives       |
| `pnpm portrait:shoulder` | Rebuild the approved complete-shoulder portrait            |

## Routes and content

| Route | What to expect |
| --- | --- |
| `/` | Analyst and builder introduction at `/#about`. The `/#work` section appears when Posts have Home placement. |
| `/about/`, `/about/story/` | Published About singleton and its story. An empty story returns 404 outside editorial review. |
| `/portfolio/`, `/learn/`, `/blog/` | Each index uses its own Post placement. Separate Resource records do not populate Learn. |
| `/blog/[slug]/`, `/work/[slug]/` | Published in-site articles and case studies. External or custom destinations link directly to their targets. |
| `/resume/` | Direct résumé URL with a print control. The shared navigation omits it. |
| `/contact/`, `/privacy/` | LinkedIn, X, Instagram and the [contact form](#contact-verification), plus a privacy disclosure linked after Contact in the footer. Visitors can change their analytics choice in **Cookie settings**. |
| `/studio/` | Setup instructions without configuration. With configuration, authorized editors can use the Post form and Preview. |

The existing case URLs are `/work/vector-income-architecture/`, `/work/vector-performance-investigation/`, `/work/portfolio-design/` and `/work/bgm-budget-pacing/`. Each requires its published record. The shared header and footer link to About, Portfolio, Learn, Blog and Contact.

### Search indexing

Production advertises `/sitemap.xml` in `/robots.txt`. The [sitemap](app/sitemap.ts) revalidates every 60 seconds and uses the same [published routes](content/indexing.ts) as the site. Public pages use absolute canonical URLs on `https://www.jjlowery.com/`. Studio and review paths stay out of the sitemap. Crawlers can read their noindex or 404 responses. Local and Preview builds request no indexing, disallow crawling and list no sitemap entries.

### Editorial review routes

The [review layout](app/%28site%29/design-review/layout.tsx) marks its pages noindex and returns 404 on Vercel Production. Use `/design-review/article/` for the local article example and `/design-review/about/` or `/design-review/about/story/` for proposed About sections. Both About examples require a published About record.

In development and Vercel Preview, the ordinary About and story pages also show an editorial notice and [fill selected missing sections](content/about-proposal.ts) from the proposal. This leaves the CMS unchanged. Production uses the published fields.

### Content sources

Original professional facts live in `data/profile.ts` and supporting evidence lives in `data/case-studies.ts`. A single Post editor supports ordinary writing and optional structured case layouts. The four active [Post placements](content/catalog.ts) are `home`, `portfolio`, `learn` and `blog`. Each controls a listing without duplicating a Post or changing its URL. Topic tags are editorial metadata.

Manage the [About gallery](components/about-gallery.tsx) on the About document. It holds up to six images in the order you choose. Each thumbnail links to the full image. The legacy `about-gallery` tag has no effect, and an [empty gallery stays empty](tests/about-gallery.test.ts) even when Posts have thumbnails.

Structured repository seeds are in `content/seed.ts`; schemas and validation are in `studio/` and `content/model.ts`. The migration preserves every existing case-study field. Proposed original articles, curated resources and expanded About are draft IDs in the generated import. No degree, certification, employer, testimonial, publication date or metric was invented. Guitar interest is supported by JJ's direct report, with no invented duration or ability rating. Historical documentation does not verify formal training. Keep the distinction between requirements and completed outcomes, and between measured helper time and end-to-end latency.

## Images and design

`assets/portrait-shoulder-approved.png` is the owner-approved version 2 portrait, with expanded shoulder contours, genuine transparency and unchanged original head pixels. `pnpm portrait:shoulder` validates its exact fingerprint and creates uncropped 320/640/960/1280px WebP and lossless PNG derivatives using Sharp already supplied by Next. The native `picture`/`srcset` keeps the full 1640×1294 aspect ratio, intrinsic dimensions and high-priority loading. Framing retains the previous portrait height where space permits.

`public/images/profile_smile.jpg`, `profile_serious.jpg`, the original matte and prior derivatives remain as source/history. The retained `portrait:build` and `assets:build` commands reproduce the earlier versions, rather than the newly approved portrait. See [portrait verification](docs/portrait-verification.md) for asset provenance, responsive framing and checks.

The Vector envelope image and validation artwork are existing public project marketing assets, copied into `assets/`. The envelope thumbnail illustrates the project; it does not claim that the conceptual income proposal is implemented. The validation illustration is not a screenshot or benchmark result. The portfolio thumbnail is an actual rendered screenshot of this site. The pipeline produces 640×480 WebP work images.

The second pass takes the broad composition of the owner's Adham Dannaway reference: compact dark masthead, white portrait hero, pale-gray work strip, three rounded image-led cards, and repeated footer navigation. It uses JJ's identity, photograph, work, and copy. Public Practical UI guidance informed restrained hierarchy, neutral surfaces, spacing, and concise text. No reference-site assets, code, copy, or professional claims were copied. CSS motion never hides content and is removed under reduced motion. All directional symbols and social marks are inline SVG.

## Publication and evidence

JJ’s existing explicit authorization covering the requested change through release is sufficient. No separate sign-off is needed for each commit within that scope. Read-only requests and backlog items do not authorize implementation or release. CMS publication, settings changes and live mail need separate authorization.

1. Confirm the scope, branch, base and exact commit with `git status -sb` and `git rev-parse HEAD`. Run `pnpm check` and `git diff --check`. Follow [the review requirements](AGENTS.md) for UI changes.
2. Push the feature branch and open a PR against `main` within the authorized scope. Match the Vercel Preview to the PR head SHA before reviewing it. Check [deployment exclusions](vercel.json) and report missing or inaccessible previews explicitly.
3. Require independent review of the exact PR head and passing checks, including **Portfolio check**. If the head changes, repeat review and checks on the new commit. For an authorized release, squash-merge the PR into `main`. Never push directly to `main`.
4. Match the resulting squash commit to the Vercel Production deployment and its assigned domain. Confirm the affected routes on the approved target before reporting it live. Record checks, evidence and remaining gaps. For cloud work, complete the [mandatory Mac handoff](docs/cloud-handoff.md#mandatory-cloud-to-mac-synchronization).

### Historical evidence

The redesign, page expansion and portrait shipped through PRs #2–4. The following records describe earlier checkpoints and do not confer release or publishing approval.

- [Second-pass verification](docs/second-pass-verification.md), [desktop](docs/design-review/home-desktop.webp) and [mobile](docs/design-review/home-mobile.webp) screenshots, [first pass](docs/redesign-verification.md) and [initial checks](docs/verification.md)
- [Local page verification](docs/local-pages-verification.md) and [whole-site design review](docs/publishing-design-review.md)
- [Publishing setup](docs/publishing-setup.md) and [publishing verification](docs/publishing-verification.md)
