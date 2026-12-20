import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { choiceKey, readChoice } from "../content/cookie-choice";
import { gaMeasurementId, pagesAnalyticsPage } from "../content/analytics";
import {
  chooseCookies,
  trackPublicPage,
  watchCookieChoice,
} from "../components/analytics-client";

test("cookie choices gate the first view, sync tabs, and stop a loaded tag without a reload", (t) => {
  const production = process.env.NEXT_PUBLIC_ANALYTICS_PRODUCTION;
  const previousWindow = globalThis.window;
  const previousDocument = globalThis.document;
  const storage = new Map<string, string>();
  let blocked = false;
  let readOnly = false;
  const location = {
    hostname: "www.jjlowery.com",
    pathname: "/",
    search: "?private=discard",
  };
  const browser = Object.assign(new EventTarget(), {
    location,
    localStorage: {
      getItem(key: string) {
        if (blocked) throw Error("Storage blocked");
        return storage.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        if (blocked || readOnly) throw Error("Storage blocked");
        storage.set(key, value);
      },
      removeItem(key: string) {
        if (blocked || readOnly) throw Error("Storage blocked");
        storage.delete(key);
      },
    },
  });
  const scripts: unknown[] = [];
  const expired: string[] = [];
  let cookies = "";
  const doc = Object.assign(new EventTarget(), {
    referrer: "https://www.example.com/private",
    createElement: () => ({}),
    head: { appendChild: (script: unknown) => scripts.push(script) },
  });
  Object.defineProperty(doc, "cookie", {
    get: () => cookies,
    set: (value: string) => expired.push(value),
  });
  globalThis.window = browser as unknown as Window & typeof globalThis;
  globalThis.document = doc as unknown as Document;
  const disabled = () => window[`ga-disable-${gaMeasurementId}`];
  const views = () =>
    (window.dataLayer ?? [])
      .map((item) => Array.from(item as ArrayLike<unknown>))
      .filter((args) => args[0] === "event");
  const changed = (key: string | null) =>
    browser.dispatchEvent(Object.assign(new Event("storage"), { key }));
  const post = pagesAnalyticsPage("/work/[slug]", {
    study: { slug: "example", title: "private" },
  });
  const home = { path: "/", title: "private" };

  process.env.NEXT_PUBLIC_ANALYTICS_PRODUCTION = "true";
  const observed: (string | null)[] = [];
  const stop = watchCookieChoice((choice) => observed.push(choice));
  t.after(() => {
    stop();
    globalThis.window = previousWindow;
    globalThis.document = previousDocument;
    if (production === undefined)
      delete process.env.NEXT_PUBLIC_ANALYTICS_PRODUCTION;
    else process.env.NEXT_PUBLIC_ANALYTICS_PRODUCTION = production;
  });

  trackPublicPage(home);
  storage.set(choiceKey, "wrong");
  changed(choiceKey);
  assert.equal(readChoice(), null);
  assert.equal(chooseCookies("essential"), true);
  assert.equal(readChoice(), "essential");
  location.pathname = "/work/example/";
  trackPublicPage(post);
  assert.equal(typeof window.dataLayer, "undefined");
  assert.equal(scripts.length, 0);
  assert.equal(expired.length, 0);
  assert.equal(disabled(), true);

  assert.equal(chooseCookies("analytics"), true);
  assert.equal(readChoice(), "analytics");
  trackPublicPage(post);
  doc.dispatchEvent(new Event("visibilitychange"));
  browser.dispatchEvent(new Event("pageshow"));
  assert.equal(scripts.length, 1);
  assert.equal(views().length, 1);
  assert.equal(
    (views()[0][2] as { page_location: string }).page_location,
    "https://www.jjlowery.com/work/example/",
  );
  assert.doesNotMatch(JSON.stringify(window.dataLayer), /private|discard/);

  cookies = `_ga=a; _ga_${gaMeasurementId.slice(2)}=b; theme=keep; _ga_OTHER=keep`;
  storage.set(choiceKey, "essential");
  changed(choiceKey);
  assert.equal(observed.at(-1), "essential");
  assert.equal(disabled(), true);
  assert.equal(window.dataLayer?.length, 0);
  for (const key of ["_ga", "_ga_" + gaMeasurementId.slice(2)]) {
    assert.ok(expired.includes(key + "=; Max-Age=0; Path=/"));
    assert.ok(
      expired.includes(key + "=; Max-Age=0; Path=/; Domain=jjlowery.com"),
    );
  }
  assert.ok(
    expired.every((line) => !line.includes("theme") && !line.includes("OTHER")),
  );
  cookies = "";
  location.pathname = "/";
  trackPublicPage(home);
  assert.equal(views().length, 0);
  storage.set(choiceKey, "analytics");
  changed(choiceKey);
  assert.equal(observed.at(-1), "analytics");
  assert.equal(disabled(), false);
  assert.equal(views().length, 1);
  assert.equal(scripts.length, 1);
  assert.equal(chooseCookies("essential"), true);
  assert.equal(disabled(), true);
  assert.equal(views().length, 0);

  // Storage changes missed while suspended are applied on restoration.
  storage.set(choiceKey, "analytics");
  browser.dispatchEvent(new Event("pageshow"));
  assert.equal(views().length, 1);
  storage.clear();
  changed(null);
  assert.equal(disabled(), true);
  assert.equal(observed.at(-1), null);

  trackPublicPage(null);
  assert.equal(chooseCookies("analytics"), true);
  assert.equal(views().length, 0);
  location.pathname = "/studio/";
  trackPublicPage(home);
  assert.equal(disabled(), true);
  location.pathname = "/";
  trackPublicPage(home);
  assert.equal(views().length, 1);
  readOnly = true;
  assert.equal(chooseCookies("essential"), false);
  assert.equal(disabled(), true);
  assert.equal(readChoice(), null);
  trackPublicPage(home);
  assert.equal(views().length, 0);
  // Cross-router navigation starts a new document with fresh module state.
  // Give that process the exact values left behind by the failed withdrawal.
  assert.equal(storage.get(choiceKey), "analytics");
  execFileSync(
    process.execPath,
    ["--import", "tsx", "tests/fixtures/analytics-read-only.ts"],
    {
      input: JSON.stringify([...storage]),
      timeout: 15_000,
    },
  );
  blocked = true;
  assert.equal(chooseCookies("analytics"), false);
  assert.equal(disabled(), true);
  assert.equal(scripts.length, 1);
});
