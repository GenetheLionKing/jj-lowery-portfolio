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
import { workItems } from "../content/work-release";
import { sitemapPaths } from "../content/indexing";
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
  assert.equal(content.mode, "sanity");
  assert.deepEqual(content.cases, []);
  assert.deepEqual(content.articles, []);
  assert.equal(content.resume, null);
  assert.equal(content.about, null);
  for (const page of ["home", "portfolio"] as const) {
    assert.deepEqual(workItems(content, page), []);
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

test("branch and configured sites feature only the published budget case and preserve Studio media", async () => {
  const records = decodePublishedContent(publishedRecords);
  const fixture = records.articles[0];
  const logo = {
    src: "/images/logo.webp",
    alt: "Logo",
    width: 640,
    height: 480,
  };
  const cover = {
    src: "https://cdn.sanity.io/images/validation/portfolio/cover-1200x800.jpg",
    alt: "Budget cover",
    width: 1200,
    height: 800,
    crop: { top: 0, bottom: 0.1, left: 0.1, right: 0 },
    hotspot: { x: 0.6, y: 0.4, width: 0.3, height: 0.2 },
  };
  const inline = [1, 2].map((index) => ({
    _type: "image",
    _key: `inline-${index}`,
    src: `https://cdn.sanity.io/images/validation/portfolio/inline${index}-640x480.png`,
    alt: `Budget figure ${index}`,
    width: 640,
    height: 480,
  }));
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
          tags: [],
          body: [inline[0], ...prose, inline[1]],
        };
      if (doc._id === "case-portfolio-design")
        return { ...doc, tags: ["home", "portfolio"] };
      if (doc._id === "case-" + performance)
        return { ...doc, tags: ["home", "portfolio", "learn", "blog"] };
      if (doc._id === "case-" + income) return { ...doc, tags: [] };
      if (doc._id === "about") return { ...doc, builds: [performance, income] };
      return doc;
    }),
    story,
  ];
  const transport: typeof fetch = async () => Response.json({ result });
  const normal = decodePublishedContent(result);
  const content = await loadSiteContent(preview, transport);
  const home = workItems(content, "home");
  const portfolio = workItems(content, "portfolio");
  assert.deepEqual(slugs(home), [budget, "portfolio-design", origin]);
  assert.deepEqual(slugs(portfolio), [budget, "portfolio-design"]);
  assert.deepEqual(slugs(learnItems(content.cases, content.articles)), [
    fixture.slug,
  ]);
  assert.deepEqual(slugs(blogItems(content.articles, content.cases)), [origin]);
  assert.deepEqual(home.at(-1)?.mainImage, logo);
  assert.equal(home.at(-1)?.href, "/blog/" + origin + "/");
  assert.deepEqual(content.articles, normal.articles);
  const article = content.articles.find((item) => item.slug === origin)!;
  assert.deepEqual(postArticle(article).body, story.body);
  assert.deepEqual(postArticle(article).image, logo);
  assert.equal(article.ctaUrl, undefined);
  const source = normal.cases.find((item) => item.slug === budget)!;
  const detail = content.cases.find((item) => item.slug === budget)!;
  assert.deepEqual(detail, source);
  assert.equal(portfolio[0].title, source.title);
  assert.equal(portfolio[0].summary, source.summary);
  assert.equal(portfolio[0].href, "/work/" + budget + "/");
  assert.deepEqual(home[0], portfolio[0]);
  assert.deepEqual(home[0].mainImage, cover);
  assert.deepEqual(caseArticle(detail).image, cover);
  assert.deepEqual(caseArticle(detail).body, [inline[0], ...prose, inline[1]]);

  assert.ok(normal.cases.some((item) => item.slug === performance));
  assert.ok(normal.resume?.selectedProjects.includes(performance));
  assert.deepEqual(content.resume?.selectedProjects, [income]);
  assert.deepEqual(content.about?.builds, [income]);
  assert.deepEqual(
    content.cases,
    normal.cases.filter((item) => item.slug !== performance),
  );
  const paths = sitemapPaths(content);
  assert.ok(paths.includes("/work/" + budget + "/"));
  assert.ok(paths.includes("/work/" + income + "/"));
  assert.ok(!paths.includes("/work/" + performance + "/"));
  const recent = recentArticles(content.cases, content.articles, "/");
  assert.ok(recent.some((item) => item.href === "/blog/" + origin + "/"));
  assert.ok(!recent.some((item) => item.href === "/work/" + performance + "/"));

  for (const VERCEL_ENV of ["preview", "production"]) {
    const actual = await loadSiteContent(
      { ...configured, VERCEL_ENV, VERCEL_GIT_COMMIT_REF: "main" },
      transport,
    );
    assert.deepEqual(actual, content);
    assert.deepEqual(workItems(actual, "home"), home);
    assert.deepEqual(workItems(actual, "portfolio"), portfolio);
  }
});

test("budget placement yields to Studio and cannot revive an unpublished Post", async () => {
  const load = (tags: string[] | null) =>
    loadSiteContent(configured, async () =>
      Response.json({
        result: publishedRecords.map((doc) =>
          doc._id !== "case-" + budget
            ? doc
            : tags
              ? { ...doc, tags, order: 99 }
              : { ...doc, _id: "drafts.case-" + budget },
        ),
      }),
    );
  for (const tags of [["home"], ["portfolio"], ["learn", "blog"], null]) {
    const content = await load(tags);
    const { cases, articles } = content;
    assert.deepEqual(workItems(content, "home"), homeItems(cases, articles));
    assert.deepEqual(
      workItems(content, "portfolio"),
      portfolioItems(cases, articles),
    );
    assert.equal(
      slugs(learnItems(cases, articles)).includes(budget),
      tags?.includes("learn") ?? false,
    );
    assert.equal(
      slugs(blogItems(articles, cases)).includes(budget),
      tags?.includes("blog") ?? false,
    );
    assert.equal(
      sitemapPaths(content).includes("/work/" + budget + "/"),
      tags !== null,
    );
  }
});
