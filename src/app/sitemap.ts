import type { MetadataRoute } from "next";
import { appBase } from "@/lib/auth-cookies";
import { BIZ, POLICY_UPDATED } from "@/components/Legal";
import { GUIDES } from "./(site)/guides/data";

export const dynamic = "force-dynamic";

// When each page's content last changed. Update the date with the page; never use the build date, or Google stops trusting it.
const PAGES: [string, string][] = [
  ["/", "2026-12-16"], ["/amazon-listing-checker", "2026-12-16"], ["/amazon-listing-optimization", "2026-12-13"], ["/fssai-label-checker", "2026-12-16"],
  ["/pricing", "2026-12-15"], ["/sample", "2026-12-16"], ["/sample/label", "2026-12-16"],
  ["/guides", "2026-12-16"], ...GUIDES.map((g): [string, string] => [`/guides/${g.slug}`, isoDay(g.updated)]),
  ["/about", "2026-12-18"], ["/methodology", "2026-12-18"], ["/terms", isoDay(POLICY_UPDATED)], ["/privacy", isoDay(POLICY_UPDATED)], ["/refund", isoDay(BIZ.updated)], ["/contact", "2026-12-13"],
];

/** "13 December 2026" (as shown on the page) to "2026-12-13". */
function isoDay(shown: string): string {
  return new Date(`${shown} UTC`).toISOString().slice(0, 10);
}

export default function sitemap(): MetadataRoute.Sitemap {
  let origin = "https://listnx.com";
  try { origin = appBase().origin; } catch {}
  return PAGES.map(([path, lastModified]) => ({ url: origin + path, lastModified }));
}
