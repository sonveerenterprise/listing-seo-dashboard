import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUserId } from "@/lib/session";
import { core } from "@/core";
import AppShell from "@/components/AppShell";
import Analyzer from "@/components/Analyzer";
import { Empty } from "@/components/LxUi";
import { Soon } from "@/components/ReportWorkspace";

/** Sidebar workspaces (SEO Audit, Keywords, Competitors) open the matching view of the newest full report. */
export async function latestFullReport(page: string, tab: string, title: string, blurb: string) {
  const userId = await requireUserId();
  const reports = await core.listReports(userId, { doneOnly: true, take: 100 });
  const r = reports.find((x) => x.unlocked && x.totalScore !== null);
  if (r) redirect(`/app/reports/${r.id}?tab=${tab}`);
  return (
    <AppShell userId={userId} page={page}>
      <div className="lx-head"><div><h1>{title}</h1><p>{blurb}</p></div></div>
      <div className="card">
        <Empty icon={page === "competitors" ? "scale" : page === "keywords" ? "key" : "audit"} title="No full report yet">
          <p className="small">This view uses your newest full report. Analyze a listing and unlock its report, or <Link href="/sample?tool=amazon">open the sample report</Link>.</p>
        </Empty>
        <div style={{ maxWidth: 720, margin: "0 auto 12px" }}><Analyzer tone="light" /></div>
      </div>
      {page === "competitors" && <div className="card" style={{ marginTop: 16 }}><Soon /></div>}
    </AppShell>
  );
}
