import "server-only";
import { cache } from "react";
import { loadSiteContent } from "./detail";

export const getPublicContent = cache(() => loadSiteContent());
