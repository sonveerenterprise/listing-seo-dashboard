import { appBase } from "@/lib/auth-cookies";
import { BRAND } from "@/components/SiteJsonLd";
import { GUIDES, GROUPS } from "../(site)/guides/data";

// A plain-text map of the public site for AI assistants (llmstxt.org). Optional: search engines do not rank by it.
export const dynamic = "force-dynamic";

const PAGES: [string, string, string][] = [
  ["Amazon listing checker", "/amazon-listing-checker", "Free listing score out of 100 for any ASIN, and a paid full report with paste-ready fixes."],
  ["Amazon listing optimization", "/amazon-listing-optimization", "What a full listing audit covers: title, bullets, backend keywords, images and listing rules."],
  ["FSSAI label checker", "/fssai-label-checker", "Checks food label photos against the FSSAI labelling and claims regulations, with a fix list."],
  ["How the score works", "/methodology", "The scoring model: six weighted groups, 28 checkpoints, nine blockers, data sources and limits."],
  ["Sample listing report", "/sample", "A complete Amazon listing report."],
  ["Sample label report", "/sample/label", "A complete FSSAI label report."],
  ["Pricing", "/pricing", "Pay per report in rupees including GST. No subscription."],
  ["About", "/about", "Who runs ListNX, and how it works."],
  ["Contact", "/contact", "Email, phone and business address."],
];

export function GET() {
  let origin = "https://listnx.com";
  try { origin = appBase().origin; } catch {}
  const line = (name: string, path: string, about: string) => `- [${name}](${origin}${path}): ${about}`;
  const text = [
    "# ListNX",
    "",
    `> ${BRAND}`,
    "",
    "ListNX is independent. It is not affiliated with, endorsed by or approved by Amazon or FSSAI. A listing score measures listing checks, not Amazon ranking; a label check is a review, not FSSAI approval.",
    "",
    "## Tools and pages",
    ...PAGES.map(([n, p, a]) => line(n, p, a)),
    ...(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).flatMap((g) => [
      "",
      `## Guides: ${GROUPS[g].name}`,
      ...GUIDES.filter((x) => x.group === g).map((x) => line(x.title, `/guides/${x.slug}`, x.description)),
    ]),
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
