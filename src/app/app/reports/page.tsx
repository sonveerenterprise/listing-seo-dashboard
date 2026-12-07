import Link from "next/link";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { Empty, Score, Status, Thumb, ReportRowLink, rowScore } from "@/components/LxUi";
import { dateIST } from "@/components/format";
import { requireUserId } from "@/lib/session";
import { MARKETPLACES } from "@/contract";
import { core } from "@/core";

export const metadata = { title: "Generated Reports" };
const PER = 15;
const RANGES: Record<string, number> = { "7": 7, "30": 30, "90": 90 };

/** All reports with search, filters, sorting and pages. Filtering runs on the server over the newest 100 reports. */
export default async function Reports({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const userId = await requireUserId();
  const q = await searchParams;
  const all = await core.listReports(userId, { take: 100 });
  const text = (q.q ?? "").trim().toLowerCase();
  const mk = MARKETPLACES.some((m) => m.id === q.mk) ? q.mk! : "";
  const days = RANGES[q.d ?? ""] ?? 0;
  const status = ["full", "score", "failed"].includes(q.st ?? "") ? q.st! : "";
  const sort = ["new", "old", "high", "low"].includes(q.sort ?? "") ? q.sort! : "new";
  const since = days ? Date.now() - days * 86_400_000 : 0;
  let rows = all.filter((r) =>
    (!text || (r.asin ?? "").toLowerCase().includes(text) || (r.title ?? "").toLowerCase().includes(text)) &&
    (!mk || r.marketplace === mk) && (!since || Date.parse(r.createdAt) >= since) &&
    (!status || (status === "failed" ? r.status === "failed" : status === "full" ? r.unlocked && r.totalScore !== null : r.status === "done" && !(r.unlocked && r.totalScore !== null))));
  const s = (r: (typeof rows)[number]) => rowScore(r) ?? -1;
  if (sort === "old") rows = [...rows].reverse();
  if (sort === "high") rows = [...rows].sort((a, b) => s(b) - s(a));
  if (sort === "low") rows = [...rows].sort((a, b) => s(a) - s(b));
  const pages = Math.max(1, Math.ceil(rows.length / PER));
  const page = Math.min(pages, Math.max(1, Number(q.p) || 1));
  const shown = rows.slice((page - 1) * PER, page * PER);
  const link = (p: number) => `/app/reports?${new URLSearchParams(Object.entries({ ...q, p: String(p) }).filter(([, v]) => v) as [string, string][])}`;

  return (
    <AppShell userId={userId} page="reports">
      <div className="lx-head">
        <div><h1>Generated Reports</h1><p>Every listing you analyzed. Open, download or re-check a report.</p></div>
        <div className="lx-actions"><Link className="cta" href="/app/new">New analysis</Link></div>
      </div>
      <div className="card">
        <form className="lx-tools" action="/app/reports">
          <input type="search" name="q" defaultValue={q.q ?? ""} placeholder="Search by ASIN or product name" aria-label="Search" />
          <select name="mk" defaultValue={mk} aria-label="Marketplace"><option value="">All marketplaces</option>{MARKETPLACES.filter((m) => m.id !== "other").map((m) => <option key={m.id} value={m.id}>{m.id}</option>)}</select>
          <select name="d" defaultValue={q.d ?? ""} aria-label="Date"><option value="">Any date</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>
          <select name="st" defaultValue={status} aria-label="Status"><option value="">Any status</option><option value="full">Full report</option><option value="score">Score only</option><option value="failed">Failed</option></select>
          <select name="sort" defaultValue={sort} aria-label="Sort"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="high">Highest score</option><option value="low">Lowest score</option></select>
          <button className="btn2">Apply</button>
          {(text || mk || days || status || sort !== "new") && <Link className="small" href="/app/reports">Clear</Link>}
        </form>
        {all.length === 0 ? <Empty title="No reports yet"><p className="small"><Link href="/app/new">Analyze your first listing</Link> to see it here.</p></Empty>
          : shown.length === 0 ? <Empty icon="find" title="No reports match these filters" />
          : (
            <div className="tw"><table className="simple">
              <thead><tr><th>Product</th><th>ASIN</th><th>Marketplace</th><th>Score</th><th>Date generated</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{shown.map((r) => (
                <tr key={r.id}>
                  <td><div className="lx-prod"><Thumb src={r.image} /><b title={r.title ?? ""}>{r.title || "Listing"}</b></div></td>
                  <td className="mono small">{r.asin ?? "–"}</td>
                  <td className="small">{r.marketplace}</td>
                  <td><Score n={rowScore(r)} /></td>
                  <td className="small">{dateIST(r.createdAt)}</td>
                  <td><Status r={r} /></td>
                  <td><div className="lx-actions" style={{ flexWrap: "nowrap" }}>
                    <ReportRowLink r={r} />
                    {r.unlocked && r.status === "done" && r.totalScore !== null && <a className="btn2" href={`/api/reports/${r.id}/download`} title="Download report (HTML)" aria-label="Download report"><Icon name="download" /></a>}
                    {r.asin && <Link className="btn2" href={`/app?asin=${r.asin}&mk=${r.marketplace}`} title="Check this ASIN again" aria-label="Check again"><Icon name="swap" /></Link>}
                  </div></td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        {rows.length > 0 && (
          <div className="lx-pager">
            <span>Showing {(page - 1) * PER + 1}–{Math.min(page * PER, rows.length)} of {rows.length}{all.length >= 100 ? " (newest 100 reports)" : ""}</span>
            <div className="lx-actions">{page > 1 ? <Link href={link(page - 1)}>← Previous</Link> : <span>← Previous</span>}<span style={{ opacity: 1, border: 0, background: "none" }}>Page {page} of {pages}</span>{page < pages ? <Link href={link(page + 1)}>Next →</Link> : <span>Next →</span>}</div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
