import assert from "node:assert/strict";
import { test } from "node:test";
import {
  homeItems,
  learnItems,
  portfolioItems,
  blogItems,
} from "../content/catalog";
import { isAboutEditorialReview } from "../content/about-proposal";
import { loadSiteContent } from "../content/detail";
import { listingItems } from "../content/discovery-review";
import { caseArticle, postArticle, recentArticles } from "../content/article";
import { publishedRecords } from "./fixtures/published";
import { decodePublishedContent } from "../content/read";

const offline: typeof fetch = async () =>
  assert.fail("Unexpected network read");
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
  assert.equal(
    isAboutEditorialReview({ ...preview, NODE_ENV: "production" }),
    false,
  );
  assert.equal(
    isAboutEditorialReview({ ...configured, NODE_ENV: "production" }),
    true,
  );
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
    assert.deepEqual(await loadSiteContent(env, offline), empty);
  }
  await assert.rejects(
    loadSiteContent({ ...preview, VERCEL_ENV: "production" }, offline),
    /Production/,
  );
  for (const env of [
    { ...preview, NEXT_PUBLIC_SANITY_PROJECT_ID: "testproject" },
    { ...preview, NEXT_PUBLIC_SANITY_DATASET: "test" },
    { ...configured, NEXT_PUBLIC_SANITY_DATASET: "!" },
  ]) {
    await assert.rejects(loadSiteContent(env, offline), /valid public Sanity/);
  }
});

test("configured published reads win even on this branch, including empty results and failures", async () => {
  for (const VERCEL_ENV of ["preview", "production"]) {
    const env = { ...configured, VERCEL_ENV };
    const content = await loadSiteContent(env, async (url) => {
      assert.equal(new URL(String(url)).hostname, "testproject.api.sanity.io");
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

const budget = "bgm-budget-pacing";
const performance = "vector-performance-investigation";
const income = "vector-income-architecture";
const origin = "how-a-google-sheet-became-vector";
const slugs = (items: { slug: string }[]) => items.map((item) => item.slug);

test("the discovery read is published-only and never fills missing or failed reads", async () => {
  const content = await loadSiteContent(preview, async (input, init) => {
    const url = new URL(String(input));
    assert.equal(url.origin, "https://hi61zp16.api.sanity.io");
    assert.ok(url.pathname.endsWith("/data/query/portfolio"));
    assert.equal(url.searchParams.get("perspective"), "published");
    assert.equal(init?.headers, undefined);
    assert.equal(init?.method, undefined);
    return Response.json({
      result: [{ _id: "drafts.case-" + budget, _type: "post" }],
    });
  });
  assert.equal(content.mode, "discovery");
  assert.deepEqual(content.cases, []);
  assert.deepEqual(content.articles, []);
  assert.equal(content.resume, null);
  assert.equal(content.about, null);
  for (const page of ["home", "portfolio", "learn"] as const) {
    assert.deepEqual(listingItems(content, page), []);
  }
  await assert.rejects(
    loadSiteContent(preview, async () => new Response(null, { status: 503 })),
    /unavailable/,
  );
  await assert.rejects(
    loadSiteContent(preview, async () => Response.json({ result: null })),
    /Invalid published/,
  );
});

test("the Preview keeps the complete Studio story, logo, dates and work prose", async () => {
  const records = decodePublishedContent(publishedRecords);
  const fixture = records.articles[0];
  const logo = {
    src: "/images/logo.webp",
    alt: "Logo",
    width: 640,
    height: 480,
  };
  const cover = { ...logo, src: "/images/cover.webp" };
  const prose = fixture.body;
  const story = {
    ...fixture,
    _type: "post",
    kind: "article",
    _id: "story",
    slug: origin,
    mainImage: logo,
    tags: ["home", "blog"],
    publishedAt: "2026-01-15T00:00:00Z",
    body: [...prose, { ...prose[0], _key: "last-block" }],
  };
  const result = [
    ...publishedRecords.map((doc) => {
      if (doc._id === "case-" + budget)
        return {
          ...doc,
          mainImage: cover,
          tags: ["home", "portfolio"],
          body: [...prose, { ...cover, _type: "image", _key: "inline" }],
        };
      if (doc._id === "case-portfolio-design")
        return { ...doc, tags: ["home", "portfolio"] };
      if (doc._id === "case-" + performance || doc._id === "case-" + income)
        return { ...doc, tags: ["portfolio", "learn"] };
      return doc;
    }),
    story,
  ];
  const transport: typeof fetch = async () => Response.json({ result });
  const normal = decodePublishedContent(result);
  const content = await loadSiteContent(preview, transport);
  const home = listingItems(content, "home");
  const portfolio = listingItems(content, "portfolio");
  assert.deepEqual(slugs(home), [budget, "portfolio-design", origin]);
  assert.deepEqual(slugs(portfolio), [
    budget,
    performance,
    income,
    "portfolio-design",
  ]);
  assert.deepEqual(slugs(listingItems(content, "learn")), [fixture.slug]);
  assert.deepEqual(home.at(-1)?.mainImage, logo);
  assert.equal(home.at(-1)?.href, "/blog/" + origin + "/");
  assert.deepEqual(content.articles, normal.articles);
  const article = content.articles.find((item) => item.slug === origin)!;
  assert.deepEqual(postArticle(article).body, story.body);
  assert.deepEqual(postArticle(article).image, logo);
  assert.equal(article.ctaUrl, undefined);
  assert.deepEqual(content.about, normal.about);
  assert.deepEqual(content.resume, normal.resume);
  assert.deepEqual(
    blogItems(content.articles, content.cases),
    blogItems(normal.articles, normal.cases),
  );
  assert.deepEqual(
    recentArticles(content.cases, content.articles, "/"),
    recentArticles(normal.cases, normal.articles, "/"),
  );
  for (const card of portfolio.slice(0, 3)) {
    const source = normal.cases.find((item) => item.slug === card.slug)!;
    const detail = content.cases.find((item) => item.slug === card.slug)!;
    assert.equal(card.title, source.title);
    assert.equal(card.summary, source.summary);
    if (card.slug === budget) {
      assert.deepEqual(home[0], card);
      assert.equal(card.mainImage?.src, "/images/work/budget-pace.webp");
      assert.equal(caseArticle(detail).image, undefined);
      assert.deepEqual(caseArticle(detail).body, prose);
      assert.ok(!JSON.stringify(detail).includes(cover.src));
    } else {
      assert.equal(card.image, source.thumbnail);
      assert.deepEqual(detail, source);
    }
  }
  for (const VERCEL_ENV of ["preview", "production"]) {
    const actual = await loadSiteContent(
      { ...configured, VERCEL_ENV },
      transport,
    );
    assert.deepEqual(actual, normal);
    assert.deepEqual(
      listingItems(actual, "home"),
      homeItems(normal.cases, normal.articles),
    );
    assert.deepEqual(
      listingItems(actual, "portfolio"),
      portfolioItems(normal.cases, normal.articles),
    );
    assert.deepEqual(
      listingItems(actual, "learn"),
      learnItems(normal.cases, normal.articles),
    );
  }
});
