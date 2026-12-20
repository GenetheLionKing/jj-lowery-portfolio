# Portfolio Analytics

Public production pages collect GA4 page views only after the visitor chooses **Allow analytics**. The owner-approved destination is **G-YRGF46MB1T**, in the JJ Lowery account (411410489), web stream 16081799346, for `https://www.jjlowery.com`. No API key, Measurement Protocol secret, service account or CMS setting is involved.

## Cookie choices

The shared footer on both public routers puts **Privacy** after **Contact**. Its JavaScript controls offer **Essential only** and **Allow analytics** with equal emphasis. **Cookie settings** reopens the choices. The site has no marketing tags. Theme preferences and contact verification work independently. Without JavaScript, Privacy remains readable and analytics stays off. Studio has no cookie panel.

The [choice store](../content/cookie-choice.ts) accepts only `essential` or `analytics` at `jj-lowery-cookie-choice-v1` in local storage for this origin. Choices last until changed or cleared. Same-origin tabs synchronize through storage events. Page restoration and visibility changes recheck storage.

A missing or invalid value, blocked storage or a failed write leaves collection off. Before honoring an analytics grant, each document writes, verifies and removes a separate temporary key, then reads the choice again. The probe never writes to the shared choice key. A failed save keeps this document opted out without removing a concurrent decision from another tab.

Analytics stays off while storage is blocked or read-only, including across page loads. If the browser could not save a withdrawal, an old grant may return once storage becomes writable. To reset it, clear this site’s data in the browser, reload and select **Essential only**. Clearing site data also resets the saved theme.

The [browser client](../components/analytics-client.ts) sends no consent ping, creates no Google queue and requests no tag before permission. It retains only the current successful page marker. Opting in starts with one sanitized view of that page. Earlier navigation is never replayed. Choosing Essential only sets [Google’s disable flag](https://developers.google.com/tag-platform/security/guides/privacy#turn_off_google_analytics), clears the site’s queued commands and discards the tracker state. It expires the [GA4 cookies](https://support.google.com/analytics/answer/11397207) `_ga` and `_ga_YRGF46MB1T` at the root path for the current host and parent domain when accessible. The loaded script stays disabled until another explicit opt-in. The page stays open and form inputs are preserved. Revocation cannot retract earlier transmissions.

## Collection scope

After opt-in the shared tracker loads Google's asynchronous tag only when the build target is Vercel Production and the current hostname is exactly `jjlowery.com` or `www.jjlowery.com`. App Router pages and Pages Router articles use thin adapters to the same browser-scoped instance. Successful App pages render a tracking marker after their server checks; the root guard and not-found components only pause collection. A known URL that returns a 404 cannot initialize the tag, and a stale page marker cannot count a different current path. Stale non-null callbacks on a recognized public URL leave the current dedupe/referrer state and any existing pause untouched. Only a matching successful marker can resume tracking; explicit private/404 signals still pause and reset. The URL shape alone never initializes tracking or proves a dynamic post is published. StrictMode/repeated effects, same-URL marker remounts and query/hash-only changes do not create duplicate views. A new document counts its initial view; navigation to another public path counts a new view. Later config commands use `update: true` to update safe parameters without reinitializing the tag.

Known public pages and published Post props supply canonical paths. Fixed general labels replace document/CMS titles in Analytics. Every global set/config/view overrides `page_location`, `page_title`, `page_referrer` and the six documented campaign fields. Page URLs exclude all query strings and fragments. Form fields, arbitrary URL parameters, search text, user IDs and custom user properties are not supplied by this application.

## Acquisition attribution

After opt-in, the first eligible public view captures acquisition once the production, hostname and route checks pass. Revocation resets that state. The tracker keeps an available external HTTP(S) referrer's origin, dropping credentials, path, query and fragment. Self-referrers, malformed URLs, local/private hostnames, IP addresses, nonstandard ports and unsupported domains are omitted. Later views use only the previously tracked canonical internal URL; a return from an excluded route does not replay the external referral. Browsers and apps can suppress referrers; the site cannot reconstruct a missing source or promise that every visit has one.

A complete, valid `utm_source` / `utm_medium` / `utm_campaign` triple becomes `campaign_source` / `campaign_medium` / `campaign_name`, independent of the canonical page URL. Labels preserve case and must contain only ASCII letters/numbers separated by hyphens, underscores or dots: maximum 64 characters, 16 per segment, no five-digit run, at most six digits, and no contact/identity/credential-like segments. Medium must also match the conventional channel list in `content/analytics-acquisition.ts`, such as `social`, `email`, `referral` or `organic`. A duplicate, missing or rejected field drops the whole triple; the referrer can still provide attribution. Query-only changes do not create a new view or replace the captured landing campaign. Campaign IDs, search terms, content labels and advertising click IDs are not copied. No acquisition data is stored by application code beyond the current document's memory.

Use public campaign labels, never personal information or secrets. Lexical validation rejects common unsafe forms; it cannot determine every label's meaning. For example, an innocuous-looking personal name would still be an inappropriate campaign label. Supported mocked examples:

| Input                                                                 | Data supplied to Analytics                                                               |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `https://www.linkedin.com/in/example?private=value` referrer          | `page_referrer: https://www.linkedin.com` on the initial view                            |
| `?utm_source=linkedin&utm_medium=social&utm_campaign=portfolio_share` | `campaign_source: linkedin`, `campaign_medium: social`, `campaign_name: portfolio_share` |
| `?utm_source=newsletter&utm_medium=email&utm_campaign=autumn-2026`    | `campaign_source: newsletter`, `campaign_medium: email`, `campaign_name: autumn-2026`    |
| No usable referrer or valid campaign                                  | Blank overrides; Google applies its attribution rules                                    |
| Email, token, duplicate or incomplete campaign fields                 | Campaign triple omitted; raw values are not queued                                       |

Google documents that `campaign_source`, `campaign_medium` and `campaign_name` override their corresponding UTMs, and that event parameters take precedence over config/global parameters. See [GA4 configuration](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) and [parameter scope](https://developers.google.com/tag-platform/gtagjs/reference#parameter_precedence). All six campaign fields are set explicitly on every set/config/view; unused or rejected fields are empty strings, avoiding stale configuration merges. Google describes URL-based campaign/click-ID processing from the document-location field in [Campaigns and traffic sources](https://support.google.com/analytics/answer/11242841). Canonical `page_location` plus the explicit campaign overrides therefore preserves validated campaign values without forwarding raw query data. This is a source-supported design inference: Google's documentation does not define every empty-string fallback or guarantee that its SDK never independently reads the real URL. Mock/source checks do not establish the SDK's actual network payload.

Google processes available referral domains and UTM fields under its own acquisition/session rules. The site does not invent a source when it is missing. Link shorteners and apps may supply their own referral domain; deeper referral paths, search keywords, rejected campaign labels and unsupported attribution parameters remain unavailable. Origin-only referrals omit search-engine path/query clues, which may reduce detailed channel classification even when the referring domain is available. View processed results in **Reports → Acquisition → Traffic acquisition** using Session source / medium and Session campaign; see [Google's campaign URL guidance](https://support.google.com/analytics/answer/10917952).

Studio, design review, unknown/404 paths, local development and Vercel previews cannot initialize the tag. An in-app transition to an excluded path sets Google's `ga-disable-…` flag; returning to a valid public path resumes collection if permission remains enabled. Script loading failures disable further commands without interrupting the site.

The only application-generated event is `page_view`. Google's tag may also generate its standard session/engagement events and use first-party cookies. Google Signals and advertising personalization are disabled in the global and destination config. A `strict-origin` HTTP referrer policy and a `no-referrer` tag script policy prevent full URLs from leaking through the corresponding HTTP referrer headers.

The [public privacy page](<../app/(site)/privacy/page.tsx>) describes the choices and is linked from the shared footer and notice. This implementation is not a legal-compliance certification or a claim that a portfolio is exempt from privacy/consent requirements.

## Destination setting prerequisite

The owner confirmed **Enhanced measurement is OFF** for the new web stream. Keep it off. Every config sets `send_page_view: false`, and the router adapters explicitly issue views after opt-in. Google's independent enhanced-history measurement can still produce duplicate/unredacted views if enabled; `send_page_view: false` alone does not disable it. See [Google's pageview guidance](https://developers.google.com/analytics/devguides/collection/ga4/views).

The owner should also verify that the Google tag's destination list contains only the intended portfolio GA4 destination, that Google Signals/advertising integrations are not enabled in the property, and that the stream's email redaction is enabled as defense in depth. These are account settings; this change does not inspect or modify them. See [GA4 configuration](https://developers.google.com/analytics/devguides/collection/ga4/reference/config) and [data redaction](https://support.google.com/analytics/answer/13544947).

## Verification and owner handoff

Run `pnpm check` and `git diff --check`. The [router tests](../tests/analytics.test.ts) exercise real Next contexts and mocked commands, including production React, acquisition sanitization, duplicate effects, missing pages and script failures. The [cookie tests](../tests/cookie-choices.test.ts) cover consent, storage failures, tab changes, cookie cleanup, withdrawal and re-enabling without another script. Both use in-memory substitutes without sending Google traffic. The built-server tests check footer links and the absence of Google Analytics URLs in initial markup. These checks cannot verify browser cookie policies, actual SDK traffic or Google’s ingestion.

In a fresh browser profile, verify no Analytics requests or cookies before a choice and after **Essential only**. Check keyboard focus, short landscape screens, print and the contact form with the notice open. Use **Cookie settings** to change a choice and verify the result persists in another tab. Preview and local builds should stay quiet even after opt-in.

After deployment, the owner can validate real traffic with the following steps.

1. Select the **JJ Lowery** account and the portfolio property with web stream **16081799346 / G-YRGF46MB1T**.
2. Open the public production site yourself with JavaScript enabled. Choose **Allow analytics**, then visit About and a Blog article. A blocker or privacy extension can prevent collection.
3. Check the property's **Reports → Realtime** for that visit and `page_view` activity. Check page locations are canonical URLs without query strings or fragments. A query/hash-only change should not add a view; Studio and preview visits should not appear. For naturally arriving referral/tagged visits, check processed **Traffic acquisition** source/medium and campaign results; Realtime's active-user count alone does not prove those dimensions.
4. Reopen **Cookie settings**, choose **Essential only** and confirm new views stop, Analytics cookies clear and an open form retains its input.
5. If nothing arrives, confirm the selected destination and Enhanced measurement state first, then check whether your browser blocked the Google tag. Source/build checks alone do not prove a received event.

This procedure uses the owner's real visit. Do not send artificial Measurement Protocol events to create a false verification result.
