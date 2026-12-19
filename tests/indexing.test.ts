import assert from "node:assert/strict";
import { test } from "node:test";
import { sitemapPaths } from "../content/indexing";
import { decodePublishedContent } from "../content/read";
import { seedContent } from "../content/seed";
import { publishedRecords } from "./fixtures/published";

test("sitemap includes singleton URLs only while their published content exists", () => {
  const empty = decodePublishedContent([]);
  const published = decodePublishedContent(publishedRecords);
  const always = ["/", "/portfolio/", "/learn/", "/blog/", "/contact/", "/privacy/"];
  assert.deepEqual(sitemapPaths(empty), always);
  assert.deepEqual(sitemapPaths(seedContent), always);
  assert.ok(published.about);
  assert.ok(published.resume);
  assert.deepEqual(sitemapPaths({ ...empty, resume: published.resume }), [
    ...always, "/resume/",
  ]);
  assert.deepEqual(sitemapPaths({ ...empty, about: published.about }), [
    ...always, "/about/",
  ]);
  const about = { ...published.about, story: ["Published background"] };
  assert.deepEqual(sitemapPaths({ ...empty, about }), [
    ...always, "/about/", "/about/story/",
  ]);
});

test("sitemap lists internal details once and skips drafts, releases and link cards", () => {
  const post = publishedRecords.find((item) => item._id === "fixture-article");
  assert.ok(post);
  const content = decodePublishedContent([
    { ...post, _id: "public", slug: "public-article" },
    { ...post, _id: "drafts.hidden", slug: "hidden" },
    { ...post, _id: "versions.future.post", slug: "future" },
    {
      ...post, _id: "outbound", slug: "outbound",
      destination: "external", externalUrl: "https://example.org/",
    },
    {
      ...post, _id: "custom", slug: "custom",
      destination: "custom", customPage: "/contact/",
    },
    publishedRecords.find((item) => item._id === "case-portfolio-design"),
  ]);
  assert.deepEqual(sitemapPaths(content), [
    ...sitemapPaths(decodePublishedContent([])),
    "/blog/public-article/",
    "/work/portfolio-design/",
  ]);
});
