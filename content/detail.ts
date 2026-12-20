import { getSanityPublicConfig } from "./config";
import { readPublishedContent, decodePublishedContent } from "./read";

// Server components and Pages Router static functions must select the same
// records. Validate configuration first, including the Production requirement.
export async function loadSiteContent(
  env: Record<string, string | undefined> = process.env,
  transport: typeof fetch = fetch,
) {
  const config = getSanityPublicConfig(env);
  if (config) return readPublishedContent(config, transport);
  if (
    env.VERCEL_ENV === "preview" &&
    env.VERCEL_GIT_COMMIT_REF === "feat/portfolio-discovery-phase1" &&
    env.NEXT_PUBLIC_SANITY_PROJECT_ID === undefined &&
    env.NEXT_PUBLIC_SANITY_DATASET === undefined
  ) {
    const { discoveryReview } = await import("./discovery-review");
    return discoveryReview;
  }
  return decodePublishedContent([]);
}

export function serializableProps<T>(props: T): T {
  return JSON.parse(JSON.stringify(props)) as T;
}
