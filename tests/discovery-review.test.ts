import assert from "node:assert/strict";
import { test } from "node:test";
import {
  homeItems,
  learnItems,
  portfolioItems,
  blogItems,
} from "../content/catalog";
import { loadSiteContent } from "../content/detail";
import { sitemapPaths } from "../content/indexing";
import { decodePublishedContent } from "../content/read";

const preview = {
  VERCEL_ENV: "preview",
  VERCEL_GIT_COMMIT_REF: "feat/portfolio-discovery-phase1",
};
const configured = {
  ...preview,
  NEXT_PUBLIC_SANITY_PROJECT_ID: "testproject",
  NEXT_PUBLIC_SANITY_DATASET: "test",
};

test("only the exact discovery Preview without Sanity identifiers opts in", async () => {
  const empty = decodePublishedContent([]);
  for (const env of [
    {},
    { VERCEL_ENV: "preview" },
    { ...preview, VERCEL_ENV: "development" },
    {
      ...preview,
      VERCEL_GIT_COMMIT_REF: preview.VERCEL_GIT_COMMIT_REF + "-other",
    },
    { ...preview, NEXT_PUBLIC_SANITY_DATASET: "" },
    { ...preview, NEXT_PUBLIC_SANITY_PROJECT_ID: " " },
  ]) {
    assert.deepEqual(await loadSiteContent(env), empty);
  }
  await assert.rejects(
    loadSiteContent({ ...preview, VERCEL_ENV: "production" }),
    /Production/,
  );
  for (const env of [
    { ...preview, NEXT_PUBLIC_SANITY_PROJECT_ID: "testproject" },
    { ...preview, NEXT_PUBLIC_SANITY_DATASET: "test" },
    { ...configured, NEXT_PUBLIC_SANITY_DATASET: "!" },
  ]) {
    await assert.rejects(loadSiteContent(env), /valid public Sanity/);
  }
});

test("configured published reads win even on this branch, including empty results and failures", async () => {
  for (const VERCEL_ENV of ["preview", "production"]) {
    const env = { ...configured, VERCEL_ENV };
    const content = await loadSiteContent(env, async (url) => {
      assert.equal(
        new URL(String(url)).searchParams.get("perspective"),
        "published",
      );
      return Response.json({ result: [] });
    });
    assert.deepEqual(content, decodePublishedContent([]));
    await assert.rejects(
      loadSiteContent(env, async () => new Response(null, { status: 503 })),
      /unavailable/,
    );
    await assert.rejects(
      loadSiteContent(env, async () => Response.json({ result: null })),
      /Invalid published/,
    );
  }
});

test("the review shares ordered posts across placements and links the examples once", async () => {
  const content = await loadSiteContent(preview);
  assert.equal(content.mode, "discovery");
  const { cases, articles, resume } = content;
  const budget = "/work/bgm-budget-pacing/";
  const performance = "/work/vector-performance-investigation/";
  const income = "/work/vector-income-architecture/";
  const origin = "/blog/how-a-google-sheet-became-vector/";
  const hrefs = (items: { href: string }[]) => items.map((item) => item.href);
  assert.deepEqual(hrefs(homeItems(cases, articles)), [budget, origin]);
  assert.deepEqual(hrefs(portfolioItems(cases, articles)), [
    budget,
    performance,
    income,
  ]);
  assert.deepEqual(hrefs(learnItems(cases, articles)), [performance, income]);
  assert.deepEqual(blogItems(articles, cases), []);
  assert.equal(cases.length, 3);
  assert.equal(articles.length, 1);
  assert.equal(articles[0].ctaUrl, "https://www.jjlowery.com" + origin);
  assert.ok(resume);
  assert.ok(
    resume.selectedProjects.every((slug) =>
      cases.some((study) => study.slug === slug),
    ),
  );
  assert.ok(cases.every((study) => study.mainImage?.alt && study.body?.length));
  assert.deepEqual(
    sitemapPaths(content),
    sitemapPaths(decodePublishedContent([])),
  );
  const links = cases[1].body!.flatMap((block) =>
    block._type === "block"
      ? block.markDefs.filter((link) =>
          block.children.some((span) => span.marks.includes(link._key)),
        )
      : [],
  );
  assert.deepEqual(
    links.map((link) => link.href),
    [income],
  );
  assert.match(JSON.stringify(cases[1].body), /synthetic data/);
  assert.match(JSON.stringify(cases[1].body), /just the helper/);
  assert.match(JSON.stringify(cases[2].body), /conceptual model/);
  assert.match(JSON.stringify(cases[0].body), /made-up numbers/);
});
