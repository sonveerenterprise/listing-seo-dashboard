import Link from "next/link";
import { requireUserId, meFor } from "@/lib/session";
import AppShell from "@/components/AppShell";
import Analyzer from "@/components/Analyzer";
import PendingCheck from "@/components/PendingCheck";
import Icon from "@/components/Icon";
import { Empty, Kpi, Score, Status, Thumb, ReportRowLink, bandOf, isFull, rowScore } from "@/components/LxUi";
import { dateIST, dayIST } from "@/components/format";
import { MARKETPLACES } from "@/contract";
import type { ReportSummary } from "@/contract/api";
import { core } from "@/core";

export const metadata = { title: "Overview" };

const DAY = 86_400_000;
const avg = (n: number[]) => (n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : null);

/** Overview. Every number comes from the user's own reports; nothing is a placeholder. */
export default async function Overview({ searchParams }: { searchParams: Promise<{ asin?: string; mk?: string }> }) {
  const userId = await requireUserId();
  const q = await searchParams;
  const asin = /^[A-Za-z0-9]{10}$/.test(q.asin ?? "") ? q.asin!.toUpperCase() : undefined;
  const marketplace = MARKETPLACES.some((m) => m.id === q.mk && m.asinLookup) ? q.mk : undefined;
  const [me, reports] = await Promise.all([meFor(userId), core.listReports(userId, { take: 100 })]);
  const done = reports.filter((r) => r.status === "done");
  const full = done.filter(isFull);
  const scored = done.map(rowScore).filter((n): n is number => n !== null);
  const fullScores = full.map((r) => r.totalScore!);
  const below = done.filter((r) => { const n = rowScore(r); return n !== null && n < 80; }).length;

  // Weakest score areas across full reports (real pillar percentages).
  const areas = new Map<string, number[]>();
  for (const r of full) for (const a of r.areas ?? []) if (a.percent !== null) areas.set(a.name, [...(areas.get(a.name) ?? []), a.percent]);
  const areaList = [...areas].map(([name, v]) => ({ name, percent: avg(v)! })).sort((a, b) => a.percent - b.percent);

  return (
    <AppShell userId={userId} page="dashboard">
      <div className="lx-head">
        <div><h1>Amazon Listing Intelligence</h1><p>Analyze, optimize, and improve your Amazon product listings.</p></div>
        <div className="lx-actions"><Link className="btn2" href="/sample?tool=amazon"><Icon name="eye" />Sample report</Link><Link className="btn2" href="/app/reports"><Icon name="doc" />All reports</Link></div>
      </div>

      <PendingCheck asinLookup={me.asinEnabled} />
      <div className="card lx-analyzer" style={{ marginBottom: 16 }}>
        <h2>Analyze a listing</h2>
        <p>Get the listing score free. {me.billing ? `The full report with fixes and paste-ready rewrites costs ${me.cost.unlock} credit.` : "Then open the full report."}</p>
        {me.asinEnabled ? <Analyzer defaultAsin={asin} defaultMarketplace={marketplace} /> : <p>ASIN checks are being set up. Please try again shortly.</p>}
      </div>

      <div className="lx-grid k4">
        <Kpi icon="doc" label="Total reports generated" value={done.length} note={`${full.length} full report${full.length === 1 ? "" : "s"}`} />
        <Kpi icon="target" tone="o" label="Average listing score" value={avg(scored) ?? "–"} unit={scored.length ? "/ 100" : undefined} note={scored.length ? `Across ${scored.length} scored listing${scored.length === 1 ? "" : "s"}` : "Appears after your first check"} />
        <Kpi icon="tri" tone="r" label="Listings below 80" value={below} note="Need improvement" />
        <Kpi icon="bolt" tone="g" label="Optimization opportunities" value={areaList.filter((a) => a.percent < 80).length} note={full.length ? "Score areas under 80%" : "From full reports"} />
      </div>

      <div className="lx-grid c21">
        <div className="card">
          <div className="lx-cardh"><div><h2>Listing score trend</h2><p>Full report scores, oldest to newest</p></div></div>
          {fullScores.length < 2 ? <Empty icon="chart" title="Not enough data yet"><p className="small">The trend appears after two full reports.</p></Empty> : <Trend reports={[...full].reverse()} />}
        </div>
        <div className="card">
          <div className="lx-cardh"><div><h2>SEO performance overview</h2><p>Average of each score area</p></div></div>
          {areaList.length === 0 ? <Empty icon="chart" title="No full reports yet"><p className="small">Unlock a report to see its score areas.</p></Empty> : areaList.map((a) => (
            <div className="lx-area" key={a.name}><span>{a.name}</span><div className="lx-bar"><i className={`bg-${bandOf(a.percent)}`} style={{ width: `${a.percent}%` }} /></div><b>{a.percent}%</b></div>
          ))}
        </div>
      </div>

      <div className="lx-grid c21">
        <div className="card">
          <div className="lx-cardh"><div><h2>Recent reports</h2><p>Your latest analyses</p></div><Link href="/app/reports">View all →</Link></div>
          {reports.length === 0 ? <Empty title="No reports yet"><p className="small">Enter an ASIN above to analyze your first listing.</p></Empty> : <RecentTable reports={reports.slice(0, 6)} />}
        </div>
        <div className="card">
          <div className="lx-cardh"><div><h2>Recent analysis activity</h2><p>Last 30 days</p></div></div>
          <Activity reports={reports} />
        </div>
      </div>
    </AppShell>
  );
}

function RecentTable({ reports }: { reports: ReportSummary[] }) {
  return (
    <div className="tw"><table className="simple">
      <thead><tr><th>Product</th><th>ASIN</th><th>Marketplace</th><th>Score</th><th>Date</th><th>Status</th><th></th></tr></thead>
      <tbody>{reports.map((r) => (
        <tr key={r.id}>
          <td><div className="lx-prod"><Thumb src={r.image} /><b title={r.title ?? ""}>{r.title || "Listing"}</b></div></td>
          <td className="mono small">{r.asin ?? "–"}</td>
          <td className="small">{r.marketplace}</td>
          <td><Score n={rowScore(r)} /></td>
          <td className="small">{dateIST(r.createdAt)}</td>
          <td><Status r={r} /></td>
          <td><ReportRowLink r={r} /></td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

/** Line of full-report scores (real values, in time order). */
function Trend({ reports }: { reports: ReportSummary[] }) {
  const pts = reports.slice(-20);
  const W = 640, H = 200, P = 28;
  const x = (i: number) => P + (i * (W - 2 * P)) / Math.max(1, pts.length - 1);
  const y = (v: number) => H - P - (v / 100) * (H - 2 * P);
  const d = pts.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(r.totalScore!).toFixed(1)}`).join(" ");
  return (
    <svg className="lx-trend" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Listing score trend">
      {[0, 50, 80, 100].map((g) => <g key={g}><line x1={P} x2={W - P} y1={y(g)} y2={y(g)} stroke="#EDF1F6" /><text x={4} y={y(g) + 4} fontSize="10" fill="#64748B">{g}</text></g>)}
      <path d={`${d} L${x(pts.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z`} fill="#146EB4" opacity=".08" />
      <path d={d} fill="none" stroke="#146EB4" strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map((r, i) => <circle key={r.id} cx={x(i)} cy={y(r.totalScore!)} r="4" fill="#fff" stroke="#146EB4" strokeWidth="2"><title>{`${r.asin ?? "Listing"} · ${Math.round(r.totalScore!)} · ${dateIST(r.createdAt)}`}</title></circle>)}
    </svg>
  );
}

/** Reports created per day over the last 30 days (real counts). */
function Activity({ reports }: { reports: ReportSummary[] }) {
  const now = Date.now(), start = now - 30 * DAY;
  const recent = reports.filter((r) => Date.parse(r.createdAt) >= start);
  if (recent.length === 0) return <Empty icon="clock" title="No activity in the last 30 days" />;
  const days = Array.from({ length: 30 }, (_, i) => recent.filter((r) => Math.floor((Date.parse(r.createdAt) - start) / DAY) === i).length);
  const max = Math.max(...days);
  return (
    <>
      <svg className="lx-trend" viewBox="0 0 300 110" role="img" aria-label="Reports per day">
        {days.map((c, i) => <rect key={i} x={i * 10 + 1} y={100 - (c / max) * 90} width="8" height={(c / max) * 90 || 1} rx="2" fill={c ? "#146EB4" : "#EDF1F6"}><title>{`${dayIST(start + i * DAY)}: ${c}`}</title></rect>)}
      </svg>
      <ul className="lx-list" style={{ marginTop: 10 }}>
        <li><span className="muted">Analyses</span><b>{recent.length}</b></li>
        <li><span className="muted">Full reports</span><b>{recent.filter(isFull).length}</b></li>
        <li><span className="muted">Last analysis</span><b>{dateIST(recent[0].createdAt)}</b></li>
      </ul>
    </>
  );
}
