import assert from "node:assert/strict";
import { test } from "node:test";
import { decodePublishedContent } from "../content/read";
import { publishedRecords } from "./fixtures/published";

test("published fixture has readable pages and excludes draft and release IDs", () => {
  for (const record of publishedRecords) {
    assert.doesNotMatch(String(record._id), /\./);
  }
  const content = decodePublishedContent(publishedRecords);
  assert.ok(content.about);
  assert.ok(content.resume);
  assert.ok(content.cases.some((study) => study.slug === "portfolio-design"));
  assert.deepEqual(
    content.articles.map(({ slug, destination }) => [slug, destination]),
    [["fixture-article", "article"]],
  );
});
