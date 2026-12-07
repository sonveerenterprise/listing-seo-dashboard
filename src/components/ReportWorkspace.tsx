"use client";
import { useEffect, useMemo, useState } from "react";
import type { SectionView } from "@/contract";
import Icon from "./Icon";
import SectionBlocks from "./SectionBlocks";
import { diffWords, model, SEV_BAND, SEV_LABEL, type Issue } from "./report-model";

const TABS = [
  ["overview", "Overview", "grid"], ["audit", "SEO Audit", "audit"], ["keywords", "Keyword Intelligence", "key"],
  ["recommendations", "Recommendations", "wand"], ["competitors", "Competitors", "scale"], ["full", "Detailed findings", "list"],
] as const;
export type Tab = (typeof TABS)[number][0];

const LOC: Record<string, string> = { title: "Title", hl: "Item Highlights", bullet: "Bullets", desc: "Description", backend: "Backend only", none: "Not used" };
const band = (p: number | null) => (p === null ? "na" : p >= 80 ? "ok" : p >= 50 ? "warn" : "bad");

function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(null), 2200); return () => clearTimeout(t); } }, [msg]);
  return [msg, setMsg] as const;
}
async function copy(text: string, done: (m: string) => void) {
  try { await navigator.clipboard.writeText(text); done("Copied to clipboard"); } catch { done("Copy failed: select the text and copy it"); }
}

/** The report as a workspace: overview, audit table with a detail panel, keywords, before/after rewrites, all sections. */
export default function ReportWorkspace({ reportId, sections, initialTab = "overview", downloadable }: { reportId: string; sections: SectionView[]; initialTab?: Tab; downloadable: boolean }) {
  const m = useMemo(() => model(sections), [sections]);
  const [tab, setTab] = useState<Tab>(TABS.some((t) => t[0] === initialTab) ? initialTab : "overview");
  const [open, setOpen] = useState<Issue | null>(null);
  const [toast, setToast] = useToast();
  const [openAll, setOpenAll] = useState(false);

  const go = (t: Tab) => { setTab(t); const u = new URL(location.href); u.searchParams.set("tab", t); history.replaceState(null, "", u); };
  const print = () => { setTab("full"); setOpenAll(true); setTimeout(() => window.print(), 300); };
  const allRecs = m.recs.map((r) => `${r.label.toUpperCase()}\n${r.after}`).join("\n\n");

  return (
    <>
      <div className="lx-actions" style={{ marginTop: 14 }}>
        {downloadable && <a className="btn2" href={`/api/reports/${reportId}/download`}><Icon name="download" />Download report</a>}
        <button className="btn2" onClick={print}><Icon name="printer" />Print / save as PDF</button>
        {m.recs.length > 0 && <button className="btn2" onClick={() => copy(allRecs, setToast)}><Icon name="copy" />Copy recommendations</button>}
      </div>
      <nav className="lx-tabs" role="tablist" aria-label="Report views">
        {TABS.map(([id, label, icon]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => go(id)}>
            <Icon name={icon} />{label}
            {id === "audit" && m.issues.length > 0 && <span className="n">{m.issues.length}</span>}
            {id === "recommendations" && m.recs.length > 0 && <span className="n">{m.recs.length}</span>}
          </button>
        ))}
      </nav>

      {tab === "overview" && <Overview m={m} onIssue={setOpen} go={go} />}
      {tab === "audit" && <Audit m={m} onIssue={setOpen} />}
      {tab === "keywords" && <Keywords m={m} />}
      {tab === "recommendations" && <Recs m={m} reportId={reportId} toast={setToast} />}
      {tab === "competitors" && (m.competitors ? <Accordion s={m.competitors} open /> : <div className="card"><Soon /></div>)}
      {tab === "full" && (
        <>
          <div className="lx-actions" style={{ marginBottom: 12 }}><button className="btn2" onClick={() => setOpenAll((o) => !o)}>{openAll ? "Collapse all" : "Expand all"}</button></div>
          {sections.map((s, i) => <Accordion key={`${s.id}-${openAll}`} s={s} open={openAll || i === 0} />)}
        </>
      )}

      {open && <Drawer issue={open} m={m} onClose={() => setOpen(null)} toast={setToast} />}
      {toast && <div className="lx-toast" role="status">{toast}</div>}
    </>
  );
}

type M = ReturnType<typeof model>;

function Ring({ score }: { score: number }) {
  const c = 2 * Math.PI * 58, len = (Math.max(0, Math.min(100, score)) / 100) * c;
  const col = score >= 80 ? "#16A34A" : score >= 50 ? "#F59E0B" : "#DC2626";
  return (
    <div className="rv">
      <svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="58" fill="none" stroke="#EDF1F6" strokeWidth="10" /><circle cx="66" cy="66" r="58" fill="none" stroke={col} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${len} ${c}`} transform="rotate(-90 66 66)" /></svg>
      <div><div><b>{score}</b><span>/ 100</span></div></div>
    </div>
  );
}

function Overview({ m, onIssue, go }: { m: M; onIssue: (i: Issue) => void; go: (t: Tab) => void }) {
  const crit = m.issues.filter((i) => i.severity === "P0");
  const imp = m.issues.filter((i) => i.severity !== "P0");
  const good = [...(m.pillars ?? []).filter((p) => p.percent !== null && p.percent >= 80).map((p) => `${p.name}: ${p.earned}/${p.available}`), ...m.clean.map((s) => `${s.label}: no problems found`)];
  const list = (items: Issue[]) => items.slice(0, 6).map((i) => (
    <button key={i.key} className="lx-hitem" onClick={() => onIssue(i)}><span className={`lx-sev ${i.severity}`}>{SEV_LABEL[i.severity]}</span><span><span className="where">{i.label}</span>{i.problem}</span></button>
  ));
  return (
    <>
      {m.score && (
        <div className="lx-grid c21">
          <div className="card">
            <div className="lx-ring">
              <Ring score={m.score.score} />
              <div>
                <div className="lbl">OVERALL LISTING SCORE</div>
                <div style={{ margin: "6px 0" }}><span className={`lx-pill ${band(m.score.score)}`}>{m.score.status}</span>{m.score.rawScore > m.score.score && <span className="muted small"> · capped from {m.score.rawScore} by blockers</span>}</div>
                {m.score.summary && <p className="small" style={{ margin: 0, color: "var(--ink2)", lineHeight: 1.6 }}>{m.score.summary}</p>}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="lx-cardh"><h2>Findings</h2></div>
            <ul className="lx-list">
              <li><span><span className="lx-sev P0">Critical</span></span><b>{crit.length}</b></li>
              <li><span><span className="lx-sev P1">High</span></span><b>{m.issues.filter((i) => i.severity === "P1").length}</b></li>
              <li><span><span className="lx-sev P2">Medium</span></span><b>{m.issues.filter((i) => i.severity === "P2").length}</b></li>
              <li><span className="muted">Paste-ready rewrites</span><b>{m.recs.length}</b></li>
            </ul>
            <button className="btn2" style={{ marginTop: 10 }} onClick={() => go("audit")}>Open SEO audit →</button>
          </div>
        </div>
      )}
      {m.pillars && (
        <div className="lx-grid k6">
          {m.pillars.map((p) => (
            <div className="card lx-pillar" key={p.name}>
              <div className="top"><span>{p.name}</span><span className={`lx-pill ${band(p.percent)}`}>{p.percent === null ? "Not checked" : `${p.percent}%`}</span></div>
              <div className="v">{p.earned}<small> / {p.available}</small></div>
              <div className="lx-bar"><i className={`bg-${band(p.percent)}`} style={{ width: `${p.percent ?? 0}%` }} /></div>
            </div>
          ))}
        </div>
      )}
      <div className="lx-grid c3 lx-health">
        <div className="card"><h2><i className="dot bg-bad" />Critical issues <span className="muted small">{crit.length}</span></h2>{crit.length ? list(crit) : <p className="muted small">No critical issues found.</p>}</div>
        <div className="card"><h2><i className="dot bg-warn" />Improvement opportunities <span className="muted small">{imp.length}</span></h2>{imp.length ? list(imp) : <p className="muted small">Nothing else to improve.</p>}{imp.length > 6 && <button className="btn2" onClick={() => go("audit")}>See all {imp.length}</button>}</div>
        <div className="card"><h2><i className="dot bg-ok" />What&apos;s working well <span className="muted small">{good.length}</span></h2>{good.length ? <ul className="lx-list">{good.map((g) => <li key={g}><span>✓ {g}</span></li>)}</ul> : <p className="muted small">No area is at 80% or more yet.</p>}</div>
      </div>
      {m.hidden > 0 && <div className="lx-note">{m.hidden} more finding{m.hidden === 1 ? "" : "s"} in the full report.</div>}
    </>
  );
}

function Audit({ m, onIssue }: { m: M; onIssue: (i: Issue) => void }) {
  const [sev, setSev] = useState("");
  const [area, setArea] = useState("");
  const [q, setQ] = useState("");
  const areas = [...new Set(m.issues.map((i) => i.label))];
  const rows = m.issues.filter((i) => (!sev || i.severity === sev) && (!area || i.label === area) && (!q || (i.problem + i.solution).toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="card">
      <div className="lx-cardh"><div><h2>SEO audit</h2><p>Every problem found, by listing element. Click a row for the detail and the fix.</p></div></div>
      <div className="lx-tools">
        <input type="search" placeholder="Search findings" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search findings" />
        <select value={area} onChange={(e) => setArea(e.target.value)} aria-label="Listing element"><option value="">All elements</option>{areas.map((a) => <option key={a}>{a}</option>)}</select>
        <select value={sev} onChange={(e) => setSev(e.target.value)} aria-label="Priority"><option value="">All priorities</option><option value="P0">Critical</option><option value="P1">High</option><option value="P2">Medium</option></select>
      </div>
      {rows.length === 0 ? <p className="muted">No findings match.</p> : (
        <div className="tw"><table className="simple">
          <thead><tr><th>Listing element</th><th>Audit result</th><th>Priority</th><th>Description</th><th>Action</th></tr></thead>
          <tbody>{rows.map((i) => (
            <tr key={i.key} className="lx-click" onClick={() => onIssue(i)}>
              <td><b>{i.label}</b></td>
              <td><span className={`lx-pill ${i.severity === "P0" ? "bad" : "warn"}`}>{i.severity === "P0" ? "Critical" : "Needs improvement"}</span></td>
              <td><span className={`lx-sev ${i.severity}`}>{SEV_LABEL[i.severity]}</span></td>
              <td>{i.problem}</td>
              <td><button className="btn2" onClick={(e) => { e.stopPropagation(); onIssue(i); }}>View fix</button></td>
            </tr>
          ))}
            {!sev && !q && !area && m.clean.map((s) => <tr key={s.id}><td><b>{s.label}</b></td><td><span className="lx-pill ok">Good</span></td><td>–</td><td className="muted">No problems found</td><td></td></tr>)}
          </tbody>
        </table></div>
      )}
    </div>
  );
}

function Drawer({ issue, m, onClose, toast }: { issue: Issue; m: M; onClose: () => void; toast: (s: string) => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  const cur = m.current(issue.section), fix = m.rewrite(issue.section);
  return (
    <div className="lx-drawer" onClick={onClose} role="dialog" aria-modal="true" aria-label={issue.problem}>
      <div onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close">✕</button>
        <span className={`lx-sev ${issue.severity}`}>{SEV_LABEL[issue.severity]}</span> <span className="muted small">{issue.label}</span>
        <h2 style={{ marginTop: 10, fontSize: 17, lineHeight: 1.4 }}>{issue.problem}</h2>
        {cur && <><h3>CURRENT LISTING CONTENT</h3><pre className="lx-box">{cur}</pre></>}
        <h3>DETECTED PROBLEM</h3><p style={{ margin: 0 }}>{issue.problem}</p>
        {issue.solution && <><h3>RECOMMENDED CORRECTION</h3><p style={{ margin: 0 }}>{issue.solution}</p><button className="btn2" style={{ marginTop: 8 }} onClick={() => copy(issue.solution, toast)}><Icon name="copy" />Copy correction</button></>}
        {fix && <><h3>PASTE-READY {issue.label.toUpperCase()}</h3><pre className="lx-box new">{fix}</pre><button className="btn2" style={{ marginTop: 8 }} onClick={() => copy(fix, toast)}><Icon name="copy" />Copy {issue.label}</button></>}
      </div>
    </div>
  );
}

function Keywords({ m }: { m: M }) {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [grp, setGrp] = useState("");
  if (!m.keywords) return <div className="card"><p className="muted">This report has no keyword section.</p></div>;
  const total = m.chips.length, unused = m.chips.filter((c) => c.cls === "none").length, backend = m.chips.filter((c) => c.cls === "backend").length;
  const groups = [...new Set(m.chips.map((c) => c.group))];
  const rows = m.chips.filter((c) => (!q || c.word.toLowerCase().includes(q.toLowerCase())) && (!loc || c.cls === loc) && (!grp || c.group === grp));
  const order = ["title", "hl", "bullet", "desc", "backend", "none"] as const;
  return (
    <>
      {total > 0 && (
        <>
          <div className="lx-grid k4">
            <div className="card lx-kpi"><span className="ic"><Icon name="key" /></span><div><div className="l">Total keywords checked</div><div className="v">{total}</div></div></div>
            <div className="card lx-kpi"><span className="ic g"><Icon name="tick" /></span><div><div className="l">Used in the listing</div><div className="v">{total - unused}<small> / {total}</small></div></div></div>
            <div className="card lx-kpi"><span className="ic r"><Icon name="tri" /></span><div><div className="l">Missing (not used)</div><div className="v">{unused}</div></div></div>
            <div className="card lx-kpi"><span className="ic o"><Icon name="lock" /></span><div><div className="l">Backend only</div><div className="v">{backend}</div></div></div>
          </div>
          <div className="lx-grid c11">
            <div className="card">
              <div className="lx-cardh"><div><h2>Keyword placement</h2><p>Where each keyword appears first</p></div></div>
              <div className="lx-dist">{order.map((k) => { const n = m.chips.filter((c) => c.cls === k).length; return n ? <i key={k} className={`c-${k}`} style={{ width: `${(n / total) * 100}%` }} title={`${LOC[k]}: ${n}`} /> : null; })}</div>
              <div className="lx-legend">{order.map((k) => <span key={k}><i className={`c-${k}`} />{LOC[k]} {m.chips.filter((c) => c.cls === k).length}</span>)}</div>
            </div>
            <div className="card">
              <div className="lx-cardh"><div><h2>Keyword coverage</h2><p>Share of checked keywords used anywhere</p></div></div>
              {groups.map((g) => { const list = m.chips.filter((c) => c.group === g); const used = list.filter((c) => c.cls !== "none").length; const p = Math.round((used / list.length) * 100); return (
                <div className="lx-area" key={g}><span>{g}</span><div className="lx-bar"><i className={`bg-${band(p)}`} style={{ width: `${p}%` }} /></div><b>{p}%</b></div>
              ); })}
            </div>
          </div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="lx-cardh"><div><h2>Keywords</h2><p>{rows.length} of {total}</p></div></div>
            <div className="lx-tools">
              <input type="search" placeholder="Search keywords" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search keywords" />
              <select value={grp} onChange={(e) => setGrp(e.target.value)} aria-label="Type"><option value="">Words and phrases</option>{groups.map((g) => <option key={g}>{g}</option>)}</select>
              <select value={loc} onChange={(e) => setLoc(e.target.value)} aria-label="Location"><option value="">All locations</option>{order.map((k) => <option key={k} value={k}>{LOC[k]}</option>)}</select>
            </div>
            <div className="tw"><table className="simple">
              <thead><tr><th>Keyword</th><th>Type</th><th>Location</th><th>Frequency</th><th>Status</th></tr></thead>
              <tbody>{rows.map((c, i) => (
                <tr key={i}><td><b>{c.word}</b></td><td className="small muted">{c.group}</td><td><span className="lx-legend"><span><i className={`c-${c.cls}`} />{LOC[c.cls]}</span></span></td><td>{c.count ?? "–"}</td>
                  <td>{c.cls === "none" ? <span className="lx-pill bad">Missing</span> : c.cls === "backend" ? <span className="lx-pill warn">Backend only</span> : <span className="lx-pill ok">Used</span>}</td></tr>
              ))}</tbody>
            </table></div>
          </div>
        </>
      )}
      <Accordion s={{ ...m.keywords, label: "Keyword rankings, coverage and negatives" }} open={total === 0} />
    </>
  );
}

function Recs({ m, reportId, toast }: { m: M; reportId: string; toast: (s: string) => void }) {
  const key = `lx-reviewed-${reportId}`;
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(key) ?? "[]")); } catch {} }, [key]);
  const mark = (id: string) => setDone((d) => { const n = d.includes(id) ? d.filter((x) => x !== id) : [...d, id]; localStorage.setItem(key, JSON.stringify(n)); return n; });
  if (m.recs.length === 0) return <div className="card"><p className="muted">This report has no rewrites yet. Unlock the full report to get paste-ready content.</p></div>;
  return (
    <>
      <div className="lx-note">Suggestions from this report&apos;s analysis. Review them before you paste into Seller Central: nothing is published to Amazon, and no ranking change is guaranteed. Reviewed marks are saved in this browser.</div>
      {m.recs.map((r) => (
        <div key={r.id} className={`card lx-rec${done.includes(r.id) ? " done" : ""}`}>
          <div className="lx-cardh">
            <div><h2>{r.label} {r.top && <span className={`lx-sev ${r.top}`} style={{ marginLeft: 6 }}>{SEV_LABEL[r.top]}</span>}</h2><p>{r.meta || r.title}</p></div>
            <div className="lx-actions">
              <button className="btn2" onClick={() => copy(r.after, toast)}><Icon name="copy" />Copy suggestion</button>
              <button className={`btn2${done.includes(r.id) ? " on" : ""}`} onClick={() => mark(r.id)}><Icon name="tick" />{done.includes(r.id) ? "Reviewed" : "Mark as reviewed"}</button>
            </div>
          </div>
          {r.issues.length > 0 && <><b className="small">Detected issues</b><ul>{r.issues.map((i) => <li key={i.key}><span className={`lx-sev ${i.severity}`}>{SEV_LABEL[i.severity]}</span> {i.problem}{i.solution && <span className="muted"> — {i.solution}</span>}</li>)}</ul></>}
          <div className="lx-cmp">
            <div><div className="h">CURRENT LISTING</div><pre className="lx-box">{r.before ? diffWords(r.before, r.after).filter((p) => p.k !== "ins").map((p, i) => (p.k === "del" ? <del key={i}>{p.t}</del> : <span key={i}>{p.t}</span>)) : <span className="muted">Not obtained from the listing</span>}</pre></div>
            <div><div className="h">SUGGESTED OPTIMIZED CONTENT</div><pre className="lx-box new">{r.before ? diffWords(r.before, r.after).filter((p) => p.k !== "del").map((p, i) => (p.k === "ins" ? <ins key={i}>{p.t}</ins> : <span key={i}>{p.t}</span>)) : r.after}</pre></div>
          </div>
          <p className="muted small" style={{ marginBottom: 0 }}>Improvement area: {r.label}{r.issues.length ? ` · fixes ${r.issues.length} finding${r.issues.length === 1 ? "" : "s"}` : ""}</p>
        </div>
      ))}
    </>
  );
}

function Accordion({ s, open }: { s: SectionView; open?: boolean }) {
  return (
    <details className="lx-acc" open={open}>
      <summary>{s.label}{s.count > 0 && <span className="lx-sev P1">{s.count}</span>}</summary>
      <div className="in"><SectionBlocks blocks={s.blocks} /></div>
    </details>
  );
}

export function Soon() {
  return (
    <div className="lx-empty">
      <div className="ic"><Icon name="scale" /></div>
      <b>Competitor comparison by ASIN is coming soon</b>
      <p className="small">Full reports already include a competitor snapshot from live Amazon data. Entering your own competitor ASINs needs a new core endpoint and is not available yet.</p>
    </div>
  );
}
