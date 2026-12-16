"use client";
import { usePathname } from "next/navigation";
import { TOOLS } from "./tool";

/** The full SEO performance disclaimer, above the footer links. It shows only on the Amazon tool's page. */
export default function SeoDisclaimer({ appName }: { appName: string }) {
  if (usePathname() !== TOOLS.amazon.page) return null;
  return (
    <section className="x-disc" aria-labelledby="seodisc-h">
      <h2 id="seodisc-h">SEO performance disclaimer</h2>
      <p><b>SEO is an optimization process, not a ranking guarantee.</b> {appName} helps identify opportunities to improve organic visibility. Search positions, sales and advertising costs depend on competition, product performance and Amazon&apos;s systems.</p>
      <p>Your {appName} score measures performance against the listing optimization checks included in a report. It is not an Amazon ranking prediction and does not guarantee first-page placement, sales, conversions or lower advertising costs. Organic search placement and sponsored advertising auctions are separate systems.</p>
    </section>
  );
}
