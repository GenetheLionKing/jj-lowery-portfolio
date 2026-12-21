import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { glob, readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

// Tests the built server's real HTTP/HTML, without executing hydration scripts.
// Published articles vary by dataset; proposed repository articles are not imports.
const manifest = JSON.parse(
  await readFile(".next/prerender-manifest.json", "utf8"),
);
const articleRoutes = Object.keys(manifest.routes).filter((route) =>
  /^\/blog\/[^/]+\/?$/.test(route),
);
const caseRoutes = Object.keys(manifest.routes).filter((route) =>
  /^\/work\/[^/]+\/?$/.test(route),
);
assert.ok(articleRoutes.length > 0, "Expected a prerendered article route");
assert.ok(caseRoutes.length > 0, "Expected a prerendered case route");
const socket = createServer();
await new Promise((resolve) => socket.listen(0, "127.0.0.1", resolve));
const port = socket.address().port;
await new Promise((resolve) => socket.close(resolve));
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    stdio: ["ignore", "pipe", "pipe"],
    // Route checks must never send real email, even in a configured environment.
    env: {
      ...process.env,
      RESEND_API_KEY: "",
      CONTACT_FROM_EMAIL: "",
      CONTACT_TO_EMAIL: "",
      TURNSTILE_SECRET_KEY: "",
    },
  },
);
let logs = "";
server.stdout.on("data", (data) => {
  logs += data;
});
server.stderr.on("data", (data) => {
  logs += data;
});
const base = `http://127.0.0.1:${port}`;
const production = process.env.VERCEL_ENV === "production";
const origin = "https://www.jjlowery.com";
const budgetPath = "/work/bgm-budget-pacing/";
const incomePath = "/work/vector-income-architecture/";
const heldPath = "/work/vector-performance-investigation/";
const articlePath = production
  ? "/blog/published-article/"
  : "/blog/fixture-article/";
const visibleHtml = (html) =>
  html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

function verifyHeaders(response, studio = false) {
  const { headers, url } = response;
  assert.equal(headers.get("referrer-policy"), "strict-origin", url);
  assert.equal(headers.get("x-content-type-options"), "nosniff", url);
  assert.equal(
    headers.get("permissions-policy"),
    studio ? null : "camera=(), microphone=(), geolocation=()",
    url,
  );
}

function verifyIndexing(html, canonical, route) {
  const links = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/gi)];
  assert.equal(links.length, canonical ? 1 : 0, route);
  const robots = [...html.matchAll(/<meta\b[^>]*name="robots"[^>]*>/gi)];
  if (canonical) {
    assert.equal(links[0][0].match(/href="([^"]+)"/)?.[1], canonical, route);
    assert.ok(robots.every(([tag]) => !tag.includes("noindex")), route);
  } else {
    assert.ok(robots.some(([tag]) => tag.includes("noindex")), route);
    assert.ok(robots.every(([tag]) => !/\bindex\b/.test(tag)), route);
  }
}

async function publicPage(route) {
  const response = await fetch(base + route);
  assert.equal(response.status, 200, route);
  const source = await response.text();
  const html = visibleHtml(source);
  if (process.env.PUBLISHED_FIXTURE) {
    if (route === "/about/") {
      assert.match(html, /Visible About fixture/);
      assert.equal((html.match(/class="about-section-divider"/g) ?? []).length, 1);
      assert.doesNotMatch(source, /Hidden About fixture|hidden-skills/);
      const flight = await fetch(base + route, { headers: { RSC: "1" } });
      assert.match(flight.headers.get("content-type") ?? "", /text\/x-component/);
      const payload = await flight.text();
      assert.match(payload, /Visible About fixture/);
      assert.doesNotMatch(payload, /Hidden About fixture|hidden-skills/);
    }
    assert.ok(!source.includes(heldPath), "Held work link on " + route);
    assert.doesNotMatch(source, /googletagmanager\.com|google-analytics\.com/, route);
    assert.match(
      html,
      /aria-label="Footer navigation"[^>]*>(?:(?!<\/nav>)[\s\S])*?href="\/contact\/">Contact<\/a><a[^>]*href="\/privacy\/">Privacy<\/a><\/nav>/,
      route,
    );
    verifyHeaders(response);
    const path = route.endsWith("/") ? route : route + "/";
    verifyIndexing(html, production ? origin + path : null, route);
  }
  assert.doesNotMatch(html, /class="studio-shell"|id="studio-title"/, route);
  return html;
}

async function verifyStudioIsolation() {
  const response = await fetch(base + "/studio/");
  assert.equal(response.status, 200);
  const studio = visibleHtml(await response.text());
  verifyHeaders(response, true);
  verifyIndexing(studio, null, "/studio/");
  assert.match(studio, /class="studio-shell"/);
  assert.match(studio, /name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(studio, /aria-label="Main navigation"/);

  // Check the built App Router client references as well as the HTML.
  // Require both sides so a Next manifest format change cannot silently pass.
  let studioFound = false;
  let homeFound = false;
  const manifests = glob(".next/server/app/**/page_client-reference-manifest.js");
  for await (const file of manifests) {
    const references = await readFile(file, "utf8");
    const path = file.replaceAll("\\", "/");
    if (path.includes("/app/studio/")) {
      assert.match(references, /\/studio\/loader\.tsx/, file);
      studioFound = true;
    } else {
      assert.doesNotMatch(references, /\/studio\/loader\.tsx/, file);
      if (path.endsWith("/(site)/page_client-reference-manifest.js")) {
        homeFound = true;
      }
    }
  }
  assert.ok(
    studioFound && homeFound,
    "Expected Studio and home client manifests",
  );
}

async function verifyNavigationWithoutJavaScript() {
  // Follow only expected local anchors in the HTML, never links from scripts.
  async function follow(html, destination) {
    const links = html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g);
    const link = Array.from(links).find((match) => match[1] === destination);
    assert.ok(link, `Missing anchor to ${destination}`);
    return publicPage(link[1]);
  }
  const home = await publicPage("/");
  const learn = await follow(home, "/learn/");
  assert.match(learn, /<p class="index-hero-lead">\S/);
  const article = await follow(learn, articlePath);
  assert.match(article, /<h1[^>]*>Local fixture article<\/h1>/);
  assert.match(article, /This article exists only during route checks\./);
  const portfolio = await follow(article, "/portfolio/");
  assert.match(portfolio, /<h1\b/);
  for (const grid of [home, portfolio]) {
    const cards = [...grid.matchAll(/<a class="work-card" href="([^"]+)"/g)];
    assert.deepEqual(cards.map((match) => match[1]), [
      budgetPath, "/work/portfolio-design/",
    ]);
    assert.doesNotMatch(grid, /Proposed placements for published posts/);
  }
  assert.doesNotMatch(learn, /href="\/work\/bgm-budget-pacing\/"/);
  await follow(home, budgetPath);
  assert.doesNotMatch(portfolio, /class="index-hero-lead"/);
  assert.match(
    portfolio,
    /<a\b(?=[^>]*class="button portfolio-resume")[^>]*href="\/resume\/"[^>]*>View résumé\s*<svg\b[^>]*class="arrow-icon"/,
  );
  const resume = await follow(portfolio, "/resume/");
  await follow(resume, incomePath);
  assert.match(
    resume.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g, ""),
    /<a\b[^>]*href="\/portfolio\/"[^>]*>\s*Back to portfolio<\/a>/,
  );
}

async function verifyWorkData() {
  const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
  const paths = caseRoutes.map((route) => route.replace(/\/?$/, "/"));
  assert.ok(!paths.includes(heldPath));
  for (const path of [budgetPath, incomePath, heldPath]) {
    const data = await fetch(base + "/_next/data/" + build + path.slice(0, -1) + ".json");
    if (path === heldPath) {
      assert.equal(data.status, 404, path);
      continue;
    }
    assert.ok(paths.includes(path), "Expected static work route " + path);
    assert.equal(data.status, 200, path);
    const { pageProps } = await data.json();
    assert.equal("/work/" + pageProps.study.slug + "/", path);
    assert.ok(pageProps.recent.every((item) => item.href !== heldPath));
  }
}

async function verifySearchRoutes() {
  const robots = await fetch(base + "/robots.txt");
  const sitemap = await fetch(base + "/sitemap.xml");
  for (const response of [robots, sitemap]) {
    assert.equal(response.status, 200, response.url);
    verifyHeaders(response);
  }
  const rules = await robots.text();
  const xml = await sitemap.text();
  const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
  assert.match(rules, /^User-Agent: \*$/im);
  const reviews = [
    "/design-review/article/",
    "/design-review/about/",
    "/design-review/about/story/",
  ];
  if (production) {
    assert.match(rules, /^Allow: \/$/im);
    assert.doesNotMatch(rules, /^Disallow:/im);
    assert.match(rules, /^Sitemap: https:\/\/www\.jjlowery\.com\/sitemap\.xml$/im);
    // The published About fixture has no story. Preview supplies a proposal.
    const paths = [
      "/", "/about/", "/portfolio/", "/learn/", "/blog/", "/resume/",
      "/contact/", "/privacy/", articlePath,
      ...caseRoutes.map((route) => route.replace(/\/?$/, "/")),
    ];
    assert.deepEqual(urls.sort(), paths.map((path) => origin + path).sort());
    assert.ok(urls.includes(origin + budgetPath));
    assert.ok(urls.includes(origin + incomePath));
    assert.ok(!urls.includes(origin + heldPath));
    // These App Router notFound() responses have no initial error-page body.
    // Check status and indexing separately from the readable 404 suite.
    for (const route of ["/about/story/", ...reviews]) {
      for (const method of ["GET", "HEAD"]) {
        const response = await fetch(base + route, { method });
        assert.equal(response.status, 404, route);
        verifyHeaders(response);
        if (method === "GET") {
          verifyIndexing(visibleHtml(await response.text()), null, route);
        }
      }
    }
  } else {
    assert.match(rules, /^Disallow: \/$/im);
    assert.doesNotMatch(rules, /^Sitemap:/im);
    assert.deepEqual(urls, []);
    await publicPage("/about/story/");
    for (const route of reviews) {
      const review = await fetch(base + route);
      assert.equal(review.status, 200, route);
      verifyIndexing(visibleHtml(await review.text()), null, route);
    }
  }
  await publicPage("/privacy/");
  const asset = await fetch(base + "/images/profile-shoulder-320.webp");
  assert.equal(asset.status, 200);
  verifyHeaders(asset);
  await asset.arrayBuffer();
  const nestedStudio = await fetch(base + "/studio/structure/");
  assert.equal(nestedStudio.status, 200);
  verifyHeaders(nestedStudio, true);
  verifyIndexing(visibleHtml(await nestedStudio.text()), null, "nested Studio");
  console.log("Crawler rules, published sitemap, canonicals and response headers PASS");
}

try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(base + "/")).ok) break;
    } catch {}
    if (i === 79) throw Error("Built server did not become ready: " + logs);
    await delay(125);
  }
  if (process.env.PUBLISHED_FIXTURE) {
    await verifyStudioIsolation();
    await verifyNavigationWithoutJavaScript();
    await verifyWorkData();
    console.log("Budget placement, résumé and held work page data PASS");
    await verifySearchRoutes();
    console.log("Studio isolation and no-script article navigation PASS");
  }
  for (const route of [
    ...(production && process.env.PUBLISHED_FIXTURE
      ? ["/blog/fixture-article/"]
      : []),
    "/blog/does-not-exist/",
    "/work/does-not-exist/",
    heldPath,
    "/blog/drafts.secret/",
    "/work/versions.secret/",
    "/missing/",
  ]) {
    for (const method of ["GET", "HEAD"]) {
      const response = await fetch(base + route, { method });
      assert.equal(response.status, 404, route + " " + method);
      if (method === "HEAD") continue;
      const html = visibleHtml(await response.text());
      verifyIndexing(html, null, route);
      assert.match(html, /<h1\b/, route);
      assert.match(html, /This path doesn’t lead to a page\./, route);
      assert.match(html, /<main\b/, route);
      assert.match(html, /href="\/portfolio\/"/, route);
      assert.match(
        html,
        /name="robots" content="noindex(?:, nofollow)?"/,
        route,
      );
    }
  }
  for (const route of [...articleRoutes, ...caseRoutes, "/resume/"]) {
    assert.match(await publicPage(route), /<h1\b/, route);
  }
  for (const route of ["/about/", "/portfolio/", "/learn/", "/blog/"]) {
    const html = await publicPage(route);
    assert.equal(
      (html.match(/href="\/blog\/"[^>]*>Blog<\/a>/g) ?? []).length,
      2,
      "Blog appears in header/footer: " + route,
    );
    assert.ok(
      !html.includes("Filter by topic") &&
        !html.includes("Filter by content type"),
      route,
    );
  }
  const contactHtml = await publicPage("/contact/");
  assert.match(contactHtml, /<h1\b[^>]*>contact\.<\/h1>/);
  const form = contactHtml.match(
    /<form\b[^>]*class="contact-form"[^>]*>([\s\S]*?)<\/form>/,
  );
  assert.ok(form, "Contact form is present before hydration");
  assert.match(form[0], /action="\/contact\/"/);
  assert.match(form[0], /method="POST"/);
  const decodeAttribute = (value) =>
    value
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, "&");
  const postContact = async (values) => {
    const data = new FormData();
    for (const input of form[1].matchAll(/<input\b[^>]*type="hidden"[^>]*>/g)) {
      const name = input[0].match(/name="([^"]*)"/);
      const value = input[0].match(/value="([^"]*)"/);
      if (name)
        data.append(
          decodeAttribute(name[1]),
          decodeAttribute(value?.[1] ?? ""),
        );
    }
    for (const [name, value] of Object.entries(values)) data.set(name, value);
    const response = await fetch(base + "/contact/", {
      method: "POST",
      body: data,
      headers: { Origin: base },
    });
    assert.equal(response.status, 200);
    return visibleHtml(await response.text());
  };
  const invalidContact = await postContact({
    name: " ",
    email: "invalid",
    message: " ",
    website: "",
  });
  assert.match(invalidContact, /Check the fields below and try again\./);
  assert.match(invalidContact, /Enter your name\./);
  assert.match(invalidContact, /Enter a valid email address\./);
  assert.match(invalidContact, /Enter a message\./);
  assert.match(invalidContact, /aria-invalid="true"/);
  const unavailableContact = await postContact({
    name: "Contact verification",
    email: "visitor@example.com",
    message: "No-JavaScript test message",
    website: "",
  });
  assert.match(
    unavailableContact,
    /Verification couldn’t be completed\. Your text is still here\./,
  );
  assert.match(unavailableContact, /value="Contact verification"/);
  assert.match(unavailableContact, /value="visitor@example.com"/);
  assert.match(unavailableContact, /No-JavaScript test message<\/textarea>/);
  assert.ok(
    !unavailableContact.includes("Thanks — your message has been sent."),
  );
  console.log(
    "Contact without JavaScript: local form POST, field errors, failed verification, retained values and no false success PASS",
  );
  console.log(
    "Built HTTP routes: readable GET/HEAD 404s, draft-like URLs, canonical pages, shared Blog navigation and no public filters PASS",
  );
} finally {
  server.kill("SIGTERM");
  await new Promise((resolve) => server.once("exit", resolve));
}
