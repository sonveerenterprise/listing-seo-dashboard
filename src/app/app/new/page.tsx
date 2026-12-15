import Link from "next/link";
import AppShell from "@/components/AppShell";
import Analyzer from "@/components/Analyzer";
import Icon from "@/components/Icon";
import { requireUserId, meFor } from "@/lib/session";

export const metadata = { title: "Listing Analyzer" };

const STEPS = [
  ["find", "Check", "Enter an ASIN. ListNX reads the live listing and scores it with rule checks. Free."],
  ["lock", "Unlock", "The full report runs the AI analysis with live Amazon data: every problem, its fix and paste-ready rewrites."],
  ["pen", "Fix", "Copy the rewrites into Seller Central, then check the listing again to see the new score."],
];

export default async function NewAnalysis({ searchParams }: { searchParams: Promise<{ asin?: string }> }) {
  const q = await searchParams;
  const asin = /^[A-Za-z0-9]{10}$/.test(q.asin ?? "") ? q.asin!.toUpperCase() : undefined;
  const userId = await requireUserId();
  const me = await meFor(userId);
  return (
    <AppShell userId={userId} page="new">
      <div className="lx-head"><div><h1>Listing Analyzer</h1><p>Score any Amazon listing by ASIN{me.billing ? `. The score is free; the full report costs ${me.cost.unlock} credit.` : "."}</p></div></div>
      <div className="card lx-analyzer" style={{ marginBottom: 16 }}>
        <h2>Analyze a listing</h2>
        <p>Takes about 30 seconds. <Link href="/sample?tool=amazon">See a sample report</Link> first.</p>
        {me.asinEnabled ? <Analyzer defaultAsin={asin} /> : <p>ASIN checks are being set up. Please try again shortly.</p>}
      </div>
      <div className="lx-grid c3">
        {STEPS.map(([icon, t, d], i) => <div className="card lx-kpi" key={t}><span className="ic"><Icon name={icon} /></span><div><div className="l">Step {i + 1}</div><b>{t}</b><p className="small muted" style={{ margin: "4px 0 0" }}>{d}</p></div></div>)}
      </div>
    </AppShell>
  );
}
