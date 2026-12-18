import Link from "next/link";
import type { ReactNode } from "react";
import { CREDIT_PACKS, rupees } from "@/lib/public-config";
import { Mark } from "@/components/Brand";
import { TOOLS } from "@/components/tool";

const price = (id: string) => rupees(CREDIT_PACKS.find((p) => p.id === id)?.pricePaise ?? 0);

/** The orange footer: links, prices and the independence note. children = what a page puts above the links. */
export default function FootPanel({ appName, children }: { appName: string; children?: ReactNode }) {
  return (
    <div className="x-fpanel">
      {children}
      <div className="x-fgrid">
        <nav aria-label="Tools"><p className="x-fh">Tools</p>{[...TOOLS.amazon.footer, ...TOOLS.fssai.footer].map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}</nav>
        <nav aria-label="Samples and guides"><p className="x-fh">See first</p><Link href="/sample">Sample listing report</Link><Link href="/sample/label">Sample label report</Link><Link href="/guides">Guides</Link><Link href="/pricing">Pricing</Link></nav>
        <nav aria-label="Legal"><p className="x-fh">{appName}</p><Link href="/about">About</Link><Link href="/methodology">How we score</Link><Link href="/contact">Contact</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/refund">Refunds</Link></nav>
        <div><p className="x-fh">Prices, including GST</p><p>Listing score: free</p><p>Full report: {price("single")} per ASIN</p><p>Label check: {price("label1")} per product label</p><p className="x-sm">No subscription.</p></div>
      </div>
      <p className="x-fnote">{appName} is an independent service and is not affiliated with Amazon or FSSAI. Scores measure the checks in a report. They are not a ranking guarantee or FSSAI approval.</p>
      <div className="x-fbase"><span className="x-wm"><Mark size={22} />© {new Date().getFullYear()} {appName}</span><a href="#top">Back to the top ↑</a></div>
    </div>
  );
}
