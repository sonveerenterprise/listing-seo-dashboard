"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Footer. The full SEO performance disclaimer shows only on the home page footer (disclaimer=true and path "/"). */
export default function SiteFooter({ appName, disclaimer = false }: { appName: string; disclaimer?: boolean }) {
  const path = usePathname();
  const showDisc = disclaimer && path === "/";
  return (
    <footer className="sitefoot">
      <div className="wrap">
        {showDisc && <section className="seodisc" aria-labelledby="seodisc-h">
          <h2 id="seodisc-h">SEO performance disclaimer</h2>
          <p><b>SEO is an optimization process, not a ranking guarantee.</b> {appName} helps identify opportunities to improve organic visibility. Search positions, sales and advertising costs depend on competition, product performance and Amazon&apos;s systems.</p>
          <p>Your {appName} score measures performance against the listing optimization checks included in a report. It is not an Amazon ranking prediction and does not guarantee first-page placement, sales, conversions or lower advertising costs. Organic search placement and sponsored advertising auctions are separate systems.</p>
        </section>}
        <nav aria-label="Legal">
          <Link href="/amazon-listing-optimization">Amazon listing optimization</Link>
          <Link href="/fssai-label-checker">FSSAI label checker</Link>
          <Link href="/about">About</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/refund">Refunds</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div style={{ marginTop: 8 }}>{appName} is an independent service and is not affiliated with Amazon.</div>
      </div>
    </footer>
  );
}
