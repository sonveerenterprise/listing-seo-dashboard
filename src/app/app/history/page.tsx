import Link from "next/link";
import AppShell from "@/components/AppShell";
import { Empty, Score, Thumb, rowScore } from "@/components/LxUi";
import { dateIST } from "@/components/format";
import { requireUserId } from "@/lib/session";
import { core } from "@/core";

export const metadata = { title: "Report History" };

/** Score history per ASIN: every check of the same listing, so changes over time are visible. */
export default async function History() {
  const userId = await requireUserId();
  const reports = (await core.listReports(userId, { doneOnly: true, take: 100 })).filter((r) => r.asin);
  const byAsin = new Map<string, typeof reports>();
  for (const r of reports) byAsin.set(`${r.asin}|${r.marketplace}`, [...(byAsin.get(`${r.asin}|${r.marketplace}`) ?? []), r]);
  return (
    <AppShell userId={userId} page="history">
      <div className="lx-head"><div><h1>Report History</h1><p>Every check of each ASIN, newest first, so you can see what changed after an edit.</p></div></div>
      {byAsin.size === 0 ? <div className="card"><Empty icon="clock" title="No history yet"><p className="small"><Link href="/app/new">Analyze a listing</Link>, edit it, then check it again to compare.</p></Empty></div> : [...byAsin.values()].map((list) => {
        const first = list[0];
        // Compare like with like: full-report scores and quick scores use different scales.
        const full = (r: (typeof list)[number]) => r.unlocked && r.totalScore !== null;
        const same = list.filter((r) => full(r) === full(list[0]));
        const a = rowScore(same[0]), b = same.length > 1 ? rowScore(same[same.length - 1]) : null;
        return (
          <div className="card" key={`${first.asin}${first.marketplace}`} style={{ marginBottom: 12 }}>
            <div className="lx-cardh">
              <div className="lx-prod"><Thumb src={first.image} /><div><b>{first.title || first.asin}</b><span className="muted small mono">{first.asin} · {first.marketplace} · {list.length} check{list.length === 1 ? "" : "s"}</span></div></div>
              {a !== null && b !== null && a !== b && <span className={`lx-pill ${a > b ? "ok" : "bad"}`}>{a > b ? "↑" : "↓"} {Math.abs(Math.round(a - b))} points since first {full(list[0]) ? "full report" : "check"}</span>}
            </div>
            <ul className="lx-list">{list.map((r) => (
              <li key={r.id}><span>{dateIST(r.createdAt)} <span className="muted small">· {r.unlocked && r.totalScore !== null ? "full report" : "quick score"}</span></span><span className="lx-actions"><Score n={rowScore(r)} /><Link href={`/app/reports/${r.id}`}>Open</Link></span></li>
            ))}</ul>
          </div>
        );
      })}
    </AppShell>
  );
}
