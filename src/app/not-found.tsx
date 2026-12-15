import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config } from "@/lib/public-config";
import Brand from "@/components/Brand";

export const metadata: Metadata = { title: `Page not found | ${config.appName}`, robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="h5" style={{ maxWidth: 640, margin: "0 auto", padding: "64px 20px" }}>
      <Brand name={config.appName} href="/" />
      <h1 style={{ marginTop: 32 }}>Page not found</h1>
      <p className="lead">This page doesn&apos;t exist or has moved.</p>
      <ul className="seo-ticks">
        <li><Link href="/amazon-listing-checker">Check an Amazon listing free</Link></li>
        <li><Link href="/fssai-label-checker">FSSAI Label Checker</Link></li>
        <li><Link href="/guides">Guides</Link></li>
        <li><Link href="/pricing">Pricing</Link></li>
      </ul>
    </main>
  );
}
