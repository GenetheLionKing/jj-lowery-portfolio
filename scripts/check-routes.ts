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
  writeFileSync(records, JSON.stringify({ result: publishedRecords }));
  const preload = pathToFileURL(resolve("tests/fixtures/published-fetch.mjs"));
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: "production",
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    TMPDIR: process.env.TMPDIR,
    NEXT_TELEMETRY_DISABLED: "1",
    SANITY_CLI_TELEMETRY_DISABLED: "1",
    VERCEL_ENV: "preview",
    NEXT_PUBLIC_SANITY_PROJECT_ID: "cachefixture",
    NEXT_PUBLIC_SANITY_DATASET: "portfolio",
    PUBLISHED_FIXTURE: records,
    NODE_OPTIONS: `--import=${preload.href}`,
  };
  for (const script of ["build", "test:routes"]) {
    execFileSync("pnpm", [script], { cwd, env, stdio: "inherit" });
  }
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
