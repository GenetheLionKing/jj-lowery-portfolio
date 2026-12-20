// A fresh document receives the previous tab's retained storage, never a real SDK.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { trackPublicPage } from "../../components/analytics-client";
import { choiceKey, readChoice } from "../../content/cookie-choice";
import { gaMeasurementId, pagesAnalyticsPage } from "../../content/analytics";

const retained = new Map<string, string>(JSON.parse(readFileSync(0, "utf8")));
assert.equal(retained.get(choiceKey), "analytics");
let mode = "read-only";
let scripts = 0;
const touched = new Set<string>();
const storage = {
  getItem: (key: string) => retained.get(key) ?? null,
  setItem(key: string, value: string) {
    touched.add(key);
    if (mode === "read-only") throw Error("Read-only storage");
    if (mode === "silent") return;
    retained.set(key, value);
    if (mode === "concurrent") retained.set(choiceKey, "essential");
  },
  removeItem(key: string) {
    touched.add(key);
    if (mode === "read-only") throw Error("Read-only storage");
    retained.delete(key);
  },
};
process.env.NEXT_PUBLIC_ANALYTICS_PRODUCTION = "true";
globalThis.window = {
  location: {
    hostname: "www.jjlowery.com",
    pathname: "/work/example/",
    search: "",
  },
  localStorage: storage,
} as unknown as Window & typeof globalThis;
globalThis.document = {
  cookie: "",
  referrer: "",
  createElement: () => ({}),
  head: { appendChild: () => scripts++ },
} as unknown as Document;

const page = pagesAnalyticsPage("/work/[slug]", { study: { slug: "example" } });
for (mode of ["read-only", "silent", "concurrent"]) {
  trackPublicPage(page);
  assert.equal(scripts, 0, mode);
  assert.equal(typeof window.dataLayer, "undefined", mode);
  assert.equal(window[`ga-disable-${gaMeasurementId}`], true, mode);
  assert.equal(touched.has(choiceKey), false, mode);
  assert.deepEqual(
    [...retained],
    [[choiceKey, mode === "concurrent" ? "essential" : "analytics"]],
  );
}
assert.equal(readChoice(), "essential");

// Positive control: a genuine grant in writable storage still works.
mode = "writable";
retained.set(choiceKey, "analytics");
trackPublicPage(page);
assert.equal(scripts, 1);
assert.equal(touched.has(choiceKey), false);
assert.deepEqual([...retained], [[choiceKey, "analytics"]]);
