import AppShell from "@/components/AppShell";
import AsinBox from "@/components/AsinBox";
import Link from "next/link";
import { requireUserId, meFor } from "@/lib/session";
import { publicConfig as config } from "@/lib/public-config";

export const metadata = { title: "Listing Analyzer" };

export default async function NewAnalysis({ searchParams }: { searchParams: Promise<{ asin?: string }> }) {
  const q = await searchParams;
  const asin = /^[A-Za-z0-9]{10}$/.test(q.asin ?? "") ? q.asin!.toUpperCase() : undefined;
  const userId = await requireUserId();
  const me = await meFor(userId);
  return (
    <AppShell userId={userId} page="new">
      <div className="pagehead"><div><h1>Listing Analyzer</h1><p className="muted">Enter your ASIN. See the score meters first{config.billingEnabled ? ` (no charge). The full report costs ${config.cost.unlock} credit.` : "."}</p></div></div>
      <div className="card narrow">
        <h2>Check an ASIN</h2>
        {me.asinEnabled ? <AsinBox variant="card" defaultAsin={asin} /> : <p className="muted">ASIN checks are being set up. Please try again shortly.</p>}
        <p className="muted small">Want to see what you get first? <Link href="/sample">Open the sample report</Link>.</p>
      </div>
    </AppShell>
  );
}
