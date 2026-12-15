"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePageTool } from "./SiteHeader";
import { TOOLS, type Tool } from "./tool";

/** Footer. The full SEO performance disclaimer shows only on the home page footer (disclaimer=true and path "/"). */
export default function SiteFooter({ appName, disclaimer = false, tool: appTool, cookieTool }: { appName: string; disclaimer?: boolean; tool?: Tool; cookieTool?: Tool }) {
  const path = usePathname();
  const pageTool = usePageTool(cookieTool);
  const tool = appTool ?? pageTool; // one tool's pages link only to that tool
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
          {(tool ? [tool] : (["amazon", "fssai"] as const)).flatMap((t) => TOOLS[t].footer).map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          {!tool && <><Link href="/about">About</Link><Link href="/guides">Guides</Link></>}
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/refund">Refunds</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div style={{ marginTop: 8 }}>{appName} is an independent service and is not affiliated with {tool === "fssai" ? "FSSAI" : tool === "amazon" ? "Amazon" : "Amazon or FSSAI"}.</div>
      </div>
    </footer>
  );
}
