import { notFound } from "next/navigation";
import { publicConfig as config, CREDIT_PACKS, rupees } from "@/lib/public-config";
import { requireUserId, meFor } from "@/lib/session";
import { core } from "@/core";
import AppShell from "@/components/AppShell";
import AutoRefresh from "@/components/AutoRefresh";
import Meters from "@/components/Meters";
import ReportWorkspace, { type Tab } from "@/components/ReportWorkspace";
import { ProductCard, ReportTop, ScoreCard, ScoreNote } from "@/components/ReportParts";
import Link from "next/link";
import UnlockButton from "@/components/UnlockButton";
import { dateIST } from "@/components/format";

export const metadata = { title: "Report" };

const INCLUDED = ["Every problem with its solution", "Paste-ready title, bullets and description", "Backend search terms", "A+ Basic and Premium plans", "Claims and compliance risks", "28-point Listing SEO Score"];

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ s?: string; tab?: string }> }) {
  const userId = await requireUserId();
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  // The core returns the report already gated: locked content never reaches this page.
  const res = await core.getReport(userId, id);
  if (!res.ok) notFound();
  const r = res.data;
  const me = await meFor(userId);
  const unlockBox = r.locked && config.billingEnabled && (
    <div className="card lock">
      <h2>🔒 Full report · {me.cost.unlock} credit{me.cost.unlock === 1 ? "" : "s"}</h2>
      <ul>{INCLUDED.map((t) => <li key={t}>{t}</li>)}</ul>
      {r.preparing ? (
        <><AutoRefresh seconds={10} /><b>Your report is being prepared.</b><p className="muted small">It takes 3–5 minutes and appears here by itself.</p></>
      ) : (
        <div className="row"><UnlockButton reportId={r.id} cost={me.cost.unlock} balance={me.credits ?? 0} runsAi={r.kind === "score"} />{(me.credits ?? 0) < me.cost.unlock && <span className="muted">From {rupees(CREDIT_PACKS[0].pricePaise)}</span>}</div>
      )}
    </div>
  );
  const product = { image: r.product?.image, title: r.product?.title || r.label, asin: r.asin, brand: r.product?.brand, marketplace: r.marketplace, date: dateIST(r.createdAt), badge: r.kind === "full" && !r.locked ? "Full report" : "Listing score" };
  const another = <Link className="btn" href="/app/new">Analyze another ASIN</Link>;
  return (
    <AppShell userId={userId} page={tab === "audit" || tab === "keywords" || tab === "competitors" ? tab : "reports"}>
      {r.kind === "score" ? (
        <div className="rp">
          <ReportTop eyebrow={`${config.appName} · Listing analysis`} title="Listing score preview" desc="Free score from rule checks. The full report adds the AI analysis, every fix and paste-ready rewrites.">{another}</ReportTop>
          <div className="rp-hero">
            <ProductCard p={product} />
            <ScoreCard score={r.quickScore} status={r.quickScore === null ? "Not scored" : "Quick score"} note="From rule checks only. Unlock the full report for the complete score." />
          </div>
          {r.quickScore !== null && <ScoreNote appName={config.appName} />}
          {r.meters && <div className="card"><div className="lx-cardh"><div><h2>Score meters</h2><p>What the rule checks found.</p></div></div><Meters meters={r.meters} /></div>}
          {unlockBox && <div style={{ marginTop: 16 }}>{unlockBox}</div>}
        </div>
      ) : (
        <>
          {unlockBox && <div style={{ marginBottom: 16 }}>{unlockBox}</div>}
          <ReportWorkspace reportId={r.id} sections={r.sections} initialTab={tab as Tab} downloadable={!r.locked} appName={config.appName}
            title="Listing report" desc="A clear view of listing health, issues and optimization opportunities." product={product} action={another} />
        </>
      )}
    </AppShell>
  );
}
