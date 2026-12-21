import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { publishedRecords } from "../tests/fixtures/published";

// Keep .env files out of the test build and fixture HTML out of the site's
// .next directory. The parent lockfile keeps Turbopack rooted at the repo.
mkdirSync("review", { recursive: true });
// A separate directory per target prevents Next's fetch cache from carrying
// Preview responses into the production-mode assertions.
for (const target of ["preview", "production"]) {
  console.log(`Checking ${target} with local published records`);
  const cwd = mkdtempSync(resolve("review/route-check-"));
  try {
    for (const path of [
      "app",
      "components",
      "content",
      "data",
      "lib",
      "pages",
      "studio",
      "styles",
      "next.config.ts",
      "next-env.d.ts",
      "package.json",
      "tsconfig.json",
      "scripts/verify-routes.mjs",
    ]) {
      cpSync(path, join(cwd, path), { recursive: true });
    }
    for (const path of ["node_modules", "public"]) {
      symlinkSync(resolve(path), join(cwd, path), "dir");
    }
    const records = join(cwd, "published.json");
    const preload = pathToFileURL(resolve("tests/fixtures/published-fetch.mjs"));
    const env: NodeJS.ProcessEnv = {
      NODE_ENV: "production",
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      TMPDIR: process.env.TMPDIR,
      NEXT_TELEMETRY_DISABLED: "1",
      SANITY_CLI_TELEMETRY_DISABLED: "1",
      // Configured builds must use the fixture even on the review branch.
      VERCEL_GIT_COMMIT_REF: "feat/portfolio-discovery-phase1",
      NEXT_PUBLIC_SANITY_PROJECT_ID: "cachefixture",
      NEXT_PUBLIC_SANITY_DATASET: "portfolio",
      PUBLISHED_FIXTURE: records,
      NODE_OPTIONS: `--import=${preload.href}`,
    };
    const result = publishedRecords.map((record) => {
      // The fixture transport returns raw results. Exercise filtering even
      // before the GROQ change has reached a cached response.
      if (record._id === "about") {
        return {
          ...record,
          sections: [
            {
              _type: "aboutSkillsCarousel",
              _key: "hidden-skills",
              hiddenOnSite: true,
              headline: "Hidden About fixture",
              trees: [{ nodes: [{ tier: 1 }] }],
            },
            {
              _type: "aboutImageOnly",
              _key: "shown-image",
              caption: "Visible About fixture",
              image: {
                src: "/images/profile-shoulder-640.webp",
                alt: "Fixture portrait",
                width: 1640,
                height: 1294,
              },
            },
          ],
        };
      }
      // Income is published and linked from the résumé without a grid placement.
      if (record._id === "case-vector-income-architecture") {
        return { ...record, tags: [] };
      }
      if (target === "production" && record._id === "fixture-article") {
        return { ...record, slug: { current: "published-article" } };
      }
      return record;
    });
    writeFileSync(records, JSON.stringify({ result }));
    for (const script of ["build", "test:routes"]) {
      execFileSync("pnpm", [script], {
        cwd,
        env: { ...env, VERCEL_ENV: target },
        stdio: "inherit",
      });
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}
