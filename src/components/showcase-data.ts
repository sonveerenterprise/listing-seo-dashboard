import { cache } from "react";
import { core } from "@/core";

/** Showcase once per request (header and home page share it); a core outage never breaks the public pages. */
export const showcase = cache(() => core.showcase().catch(() => ({ count: 0, asinLookup: false, items: [] })));
