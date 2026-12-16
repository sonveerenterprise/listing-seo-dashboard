import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config } from "@/lib/public-config";
import SiteFrame from "@/components/SiteFrame";

// The header reads the address, so this page is made when asked for, like the other public pages.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: `Page not found | ${config.appName}`, robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <SiteFrame>
      <main>
        <div className="h5">
          <section className="hs-head"><div><h1>Page not found</h1><p className="lead">This page doesn&apos;t exist or has moved.</p></div></section>
          <ul className="hs-list">
            <li><Link href="/amazon-listing-checker">Check an Amazon listing free</Link></li>
            <li><Link href="/fssai-label-checker">FSSAI Label Checker</Link></li>
            <li><Link href="/guides">Guides</Link></li>
            <li><Link href="/pricing">Pricing</Link></li>
          </ul>
        </div>
      </main>
    </SiteFrame>
  );
}
