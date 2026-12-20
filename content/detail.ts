import { applyWorkHold } from "./work-release";
import { getSanityPublicConfig, isDiscoveryPreview } from "./config";
import { readPublishedContent, decodePublishedContent } from "./read";

// Server components and Pages Router static functions must select the same
// records. Validate configuration first, including the Production requirement.
export async function loadSiteContent(
  env: Record<string, string | undefined> = process.env,
  transport: typeof fetch = fetch,
) {
  // Only this unconfigured PR Preview uses the public identifiers documented
  // in docs/publishing-setup.md. Both paths apply the same release rules.
  const config =
    getSanityPublicConfig(env) ??
    (isDiscoveryPreview(env)
      ? { projectId: "hi61zp16", dataset: "portfolio" }
      : null);
  if (!config) return decodePublishedContent([]);
  return applyWorkHold(await readPublishedContent(config, transport));
}

export function serializableProps<T>(props: T): T {
  return JSON.parse(JSON.stringify(props)) as T;
}
