import { AppPageAnalytics } from "@/components/app-analytics";
import type { Metadata } from "next";
import { publicAlternates } from "@/content/indexing";
import Link from "next/link";

export const metadata: Metadata = {
  alternates: publicAlternates("/privacy/"),
  title: "Privacy",
};

export default function PrivacyPage() {
  return (
    <div className="reading-article">
      <AppPageAnalytics path="/privacy/" />
      <article>
        <header className="reading-heading">
          <h1>Privacy</h1>
          <p className="reading-subtitle">
            Your cookie choices and how I handle messages.
          </p>
        </header>
        <div className="reading-body">
          <h2>Cookie choices</h2>
          <p>
            <strong>Accept cookies</strong> turns on Google Analytics. Closing
            the notice with the × saves <strong>Essential only</strong> and
            keeps analytics off. I don’t use marketing cookies. Either way, you
            can read the site, change the theme and use the contact form.
          </p>
          <p>
            If you keep browsing without choosing, analytics stays off. The
            notice disappears on the next page. A flag in session storage keeps
            it hidden for the rest of this tab’s session.
          </p>
          <p>
            You can choose <strong>Allow analytics</strong> or{" "}
            <strong>Essential only</strong> anytime in{" "}
            <strong>Cookie settings</strong> in the footer. Your browser’s local
            storage remembers your theme and any choice you make.
          </p>
          <p>
            If your browser can’t save a choice, analytics stays off while
            storage is blocked or read-only. An older choice may take effect
            again when storage becomes writable. To reset it, clear this site’s
            data in your browser, reload the page and choose again. This also
            resets your saved theme.
          </p>
          <p>
            Switching to Essential only stops further tracking and asks your
            browser to delete this site’s Google Analytics cookies. It can’t
            undo data already sent to Google.
          </p>
          <h2>Google Analytics</h2>
          <p>
            If you allow analytics, I use it to understand which pages people
            visit and how they move through the site. Google receives page-visit
            events and technical information from your browser, including
            browser and device details. Analytics can use first-party cookies to
            distinguish visits and maintain sessions. Google may also generate
            its standard session and engagement events. This is not anonymous
            browsing.
          </p>
          <p>
            The site sends known public page paths and general page labels. It
            removes URL query strings and fragments from page URLs. It keeps the
            available referring site’s origin, without its credentials, path or
            query, and validated public UTM source, medium and campaign labels.
            Contact-form contents and arbitrary URL parameters are not included
            in these Analytics events. Campaign links must use public labels,
            never personal information or secrets. Advertising features and
            Google Signals are disabled in the site’s tracking configuration.
          </p>
          <p>
            Studio, design previews and local development are excluded.
            Analytics does not load when JavaScript is disabled. Browser privacy
            tools may also block it.
          </p>
          <p>
            Read{" "}
            <a href="https://policies.google.com/privacy">
              Google’s privacy policy
            </a>{" "}
            for information about how Google processes data. Google also
            provides an{" "}
            <a href="https://tools.google.com/dlpage/gaoptout">
              Analytics opt-out browser add-on
            </a>
            .
          </p>
          <h2>Messages</h2>
          <p>
            The contact form uses Cloudflare Turnstile to help prevent spam.
            Cloudflare processes technical signals, including IP address and
            browser information, to detect bots and improve its protection. This
            site does not send your name, email address or message to Turnstile.
            Read the{" "}
            <a href="https://www.cloudflare.com/turnstile-privacy-policy/">
              Cloudflare Turnstile Privacy Addendum
            </a>{" "}
            for details.
          </p>
          <p>
            Information you enter in the contact form is handled separately to
            respond to your message. It is not sent to Google Analytics by this
            site. For questions about privacy,{" "}
            <Link href="/contact/">get in touch</Link>.
          </p>
        </div>
      </article>
    </div>
  );
}
