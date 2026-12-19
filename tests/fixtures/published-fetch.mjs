import { readFileSync } from "node:fs";

// Only preloaded for the isolated build and its loopback HTTP checks.
const originalFetch = globalThis.fetch;
const records = readFileSync(process.env.PUBLISHED_FIXTURE, "utf8");
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.protocol === "http:" && url.hostname === "127.0.0.1") {
    return originalFetch(input, init);
  }
  if (
    url.origin === "https://cachefixture.api.sanity.io" &&
    url.pathname === "/v2026-10-01/data/query/portfolio" &&
    url.searchParams.get("perspective") === "published" &&
    url.searchParams.has("query") &&
    !(input instanceof Request) &&
    (init?.method ?? "GET") === "GET" &&
    !init?.headers
  ) {
    return new Response(records, {
      headers: { "Content-Type": "application/json" },
    });
  }
  throw new Error("External fetch is disabled during route checks");
};
