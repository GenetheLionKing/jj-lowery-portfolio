import type { PublicContent } from "./model";
import { getSanityPublicConfig, isDiscoveryPreview } from "./config";
import { readPublishedContent, decodePublishedContent } from "./read";

// Server components and Pages Router static functions must select the same
// records. Validate configuration first, including the Production requirement.
export async function loadSiteContent(
  env: Record<string, string | undefined> = process.env,
  transport: typeof fetch = fetch,
): Promise<PublicContent> {
  const config = getSanityPublicConfig(env);
  if (config) return readPublishedContent(config, transport);
  if (isDiscoveryPreview(env)) {
    // Public identifiers from docs/publishing-setup.md, for this PR only.
    const published = await readPublishedContent(
      { projectId: "hi61zp16", dataset: "portfolio" },
      transport,
    );
    return { ...published, mode: "discovery" };
  }
  return decodePublishedContent([]);
}

export function serializableProps<T>(props: T): T {
  return JSON.parse(JSON.stringify(props)) as T;
}
