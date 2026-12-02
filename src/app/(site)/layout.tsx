import Link from "next/link";
import { publicConfig as config } from "@/lib/public-config";
import { currentUserId } from "@/lib/session";
import Brand from "@/components/Brand";
import PublicSearch from "@/components/PublicSearch";
import { showcase } from "@/components/showcase-data";

// Public pages (home, pricing, legal, check, login): header with the ASIN search, and the footer.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [userId, data] = await Promise.all([currentUserId().catch(() => null), showcase()]);
  return (
    <>
      <header className="pubtop">
        <Brand name={config.appName} href="/" />
        <PublicSearch signedIn={Boolean(userId)} asinLookup={data.asinLookup} />
        <nav>
          <Link href="/sample">Sample report</Link>
          {config.billingEnabled && <Link href="/pricing">Pricing</Link>}
          {userId ? <Link className="strong" href="/app">Open app</Link> : <Link className="strong" href="/login">Sign in</Link>}
        </nav>
      </header>
      {children}
      <footer>
        <div className="wrap">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/refund">Refunds</Link>
          <Link href="/contact">Contact</Link>
          <div style={{ marginTop: 8 }}>{config.appName} is an independent service and is not affiliated with Amazon.</div>
        </div>
      </footer>
    </>
  );
}
