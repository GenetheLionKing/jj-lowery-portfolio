"use client";

import { createAnalyticsTracker } from "@/content/analytics-tracker";
import {
  analyticsAllowed,
  gaMeasurementId,
  isPublicAnalyticsPath,
  pageMatchesLocation,
  safeAnalyticsPage,
  type AnalyticsPage,
} from "@/content/analytics";
import {
  choiceKey,
  readChoice,
  saveChoice,
  type CookieChoice,
} from "@/content/cookie-choice";

declare global {
  interface Window {
    dataLayer?: unknown[];
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

let tracker: ReturnType<typeof createAnalyticsTracker> | undefined;
let tag: HTMLScriptElement | undefined;
let currentPage: AnalyticsPage | null = null;

function disable(disabled: boolean) {
  window[`ga-disable-${gaMeasurementId}`] = disabled;
}

function clearAnalyticsCookies() {
  try {
    const names = document.cookie
      .split(";")
      .map((part) => part.trim().split("=")[0]);
    for (const name of ["_ga", "_ga_" + gaMeasurementId.slice(2)]) {
      if (!names.includes(name)) continue;
      for (const domain of [
        "",
        "; Domain=" + window.location.hostname,
        "; Domain=jjlowery.com",
      ]) {
        document.cookie = name + "=; Max-Age=0; Path=/" + domain;
      }
    }
  } catch {
    // Cookie access can be blocked independently of local storage.
  }
}

function syncAnalytics(choice = readChoice()) {
  const production = process.env.NEXT_PUBLIC_ANALYTICS_PRODUCTION === "true";
  const hostname = window.location.hostname;
  if (!analyticsAllowed(production, hostname)) return;
  if (choice !== "analytics") {
    // Removing a script element cannot stop a tag that already ran. Disable
    // it first, including while in flight, then discard our queued commands.
    disable(true);
    if (tracker) {
      if (window.dataLayer) window.dataLayer.length = 0;
      tracker = undefined;
    }
    clearAnalyticsCookies();
    return;
  }
  if (
    !currentPage ||
    !pageMatchesLocation(currentPage, window.location.pathname)
  ) {
    disable(true);
    tracker?.page(null);
    return;
  }
  tracker ??= createAnalyticsTracker({
    production,
    hostname,
    pathname: () => window.location.pathname,
    acquisition: () => ({
      search: window.location.search,
      referrer: document.referrer,
    }),
    disable,
    command: function (...args: unknown[]) {
      void args;
      window.dataLayer ??= [];
      // Google tag's native queued command shape; never expose form event data.
      // eslint-disable-next-line prefer-rest-params -- Google's documented tag queue uses Arguments objects.
      window.dataLayer.push(arguments);
    },
    load: (failed) => {
      if (tag) {
        tag.onerror = failed;
        return;
      }
      tag = document.createElement("script");
      tag.id = "jj-google-analytics";
      tag.async = true;
      tag.referrerPolicy = "no-referrer";
      tag.src = `https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`;
      tag.onerror = failed;
      document.head.appendChild(tag);
    },
  });
  tracker.page(currentPage);
}

export function trackPublicPage(input: AnalyticsPage | null) {
  if (typeof window === "undefined" || !gaMeasurementId) return;
  const path = window.location.pathname;
  const page = safeAnalyticsPage(input);
  // Keep only the current successful route marker, never a backlog of views.
  if (!page || !isPublicAnalyticsPath(path)) currentPage = null;
  else if (pageMatchesLocation(page, path)) currentPage = page;
  else return;
  syncAnalytics();
}

export function chooseCookies(choice: CookieChoice) {
  const saved = saveChoice(choice);
  syncAnalytics();
  return saved;
}

export function watchCookieChoice(
  onChange: (choice: CookieChoice | null) => void,
) {
  function refresh() {
    const choice = readChoice();
    syncAnalytics(choice);
    onChange(choice);
  }
  function changed(event: StorageEvent) {
    if (event.key === choiceKey || event.key === null) refresh();
  }
  window.addEventListener("storage", changed);
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
  return () => {
    window.removeEventListener("storage", changed);
    window.removeEventListener("pageshow", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}
