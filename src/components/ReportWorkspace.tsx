"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SectionView } from "@/contract";
import Icon from "./Icon";
import SectionBlocks from "./SectionBlocks";
import Scribble from "./Scribble";
import { diffWords, model, SEV_LABEL, withoutRepeats, type Issue } from "./report-model";
import { saveReportHtml } from "./report-html";
import { ProductCard, ReportTop, ScoreCard, ScoreNote, scoreColor, type ProductInfo } from "./ReportParts";

/** The report's sections, in page order. The sticky bar jumps to each one. */
const NAV = [
  ["overview", "Overview"], ["issues", "Issues"], ["audit", "SEO audit"], ["keywords", "Keywords"],
  ["recommendations", "AI recommendations"], ["detail", "Detailed analysis"],
] as const;
export type Tab = (typeof NAV)[number][0] | "competitors" | "full";

/** Findings shown as cards; the SEO audit lists the rest. */
const TOP = 6;

const LOC: Record<string, string> = { title: "Title", hl: "Item Highlights", bullet: "Bullets", desc: "Description", backend: "Backend terms", none: "Not detected" };

function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(null), 2200); return () => clearTimeout(t); } }, [msg]);
  return [msg, setMsg] as const;
}
async function copy(text: string, done: (m: string) => void) {
  try { await navigator.clipboard.writeText(text); done("Copied to clipboard"); } catch { done("Copy failed: select the text and copy it"); }
}

/** The report as one page: overview, priority findings, SEO audit, keywords, AI recommendations and the detailed analysis. */
export default function ReportWorkspace({ reportId, sections, initialTab = "overview", downloadable, appName, product, title, desc, action }: {
  reportId: string; sections: SectionView[]; initialTab?: Tab; downloadable: boolean;
  appName: string; product: ProductInfo; title: string; desc: string; action?: React.ReactNode;
}) {
  const m = useMemo(() => model(sections), [sections]);
  const rest = useMemo(() => withoutRepeats(sections, m), [sections, m]);
  const [active, setActive] = useState<string>("overview");
  const [open, setOpen] = useState<Issue | null>(null);
  const [toast, setToast] = useToast();
  const [openAll, setOpenAll] = useState(false);
  const deep = initialTab === "competitors" ? "competitors" : null;

  const jump = (id: string) => { setActive(id); document.getElementById(`r-${id}`)?.scrollIntoView({ block: "start" }); };
  useEffect(() => {
    const t = initialTab === "competitors" || initialTab === "full" ? "detail" : initialTab;
    if (t && t !== "overview" && NAV.some(([id]) => id === t)) setTimeout(() => jump(t), 100);
    // Highlight the section at the top of the screen.
    const onScroll = () => {
      let cur: string = NAV[0][0];
      for (const [id] of NAV) { const el = document.getElementById(`r-${id}`); if (el && el.getBoundingClientRect().top <= 160) cur = id; }
      setActive(cur);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const root = useRef<HTMLDivElement>(null);
  const print = () => { setOpenAll(true); setTimeout(() => window.print(), 300); };
  // Saves what is on screen, with every section open, so the file has the same look as the report.
  const saveHtml = () => {
    setOpenAll(true);
    setTimeout(() => {
      if (!root.current) return;
      const name = (product.asin || reportId).replace(/[^A-Za-z0-9_-]/g, "_");
      saveReportHtml(root.current, `${appName} listing report${product.asin ? ` · ${product.asin}` : ""}`, `${appName.toLowerCase()}-report-${name}.html`);
    }, 300);
  };

  return (
    <div className="rp" ref={root}>
      <ReportTop eyebrow={`${appName} · Listing analysis`} title={title} desc={desc} h1={reportId === "sample"}>
        <button className="btn2" onClick={print}>↓ Download PDF</button>
        {downloadable && <button className="btn2" onClick={saveHtml}>↓ Download HTML</button>}
        {action}
      </ReportTop>
      <nav className="rp-nav" aria-label="Report sections">
        {NAV.map(([id, label]) => <a key={id} href={`#r-${id}`} className={active === id ? "active" : ""} onClick={(e) => { e.preventDefault(); jump(id); }}>{label}</a>)}
      </nav>

      <section id="r-overview"><Overview m={m} product={product} appName={appName} /></section>
      <section className="rp-sec" id="r-issues"><Issues m={m} onIssue={setOpen} /></section>
      <section className="rp-sec" id="r-audit"><Audit m={m} onIssue={setOpen} expand={openAll} /></section>
      <section className="rp-sec" id="r-keywords"><Keywords m={m} section={rest.keywords} expand={openAll} /></section>
      <section className="rp-sec" id="r-recommendations"><Recs m={m} reportId={reportId} toast={setToast} /></section>
      <section className="rp-sec" id="r-detail">
        <div className="card">
          <div className="lx-cardh"><div><h2>Detailed technical analysis</h2><p>Everything not shown above, section by section.</p></div><div className="lx-actions"><button className="btn2" onClick={() => setOpenAll((o) => !o)}>{openAll ? "Collapse all" : "Expand all"}</button><span className="pill">Full detail</span></div></div>
          <div className="rp-acc">{rest.detail.map((s, i) => <Accordion key={`${s.id}-${openAll}`} s={s} open={openAll || (deep ? s.id === deep : i === 0)} />)}</div>
        </div>
      </section>

      {open && <Drawer issue={open} m={m} onClose={() => setOpen(null)} toast={setToast} />}
      {toast && <div className="lx-toast" role="status">{toast}</div>}
    </div>
  );
}

type M = ReturnType<typeof model>;

function Overview({ m, product, appName }: { m: M; product: ProductInfo; appName: string }) {
  const crit = m.issues.filter((i) => i.severity === "P0").length;
  const attn = m.issues.length - crit;
  const checked = new Set(m.issues.map((i) => i.section).filter((s) => s !== "overview")).size + m.clean.length;
  const sc = m.score;
  const note = !sc ? "This report has no overall score." : sc.rawScore > sc.score ? `Capped from ${sc.rawScore} by blockers. Review the priority findings below.` : m.issues.length ? "Review the priority findings below." : "No problems were found in the checked areas.";
  return (
    <>
      <div className="rp-hero">
        <ProductCard p={product} />
        <ScoreCard score={sc?.score ?? null} status={sc?.status ?? "Not scored"} note={note} />
      </div>
      {sc && <ScoreNote appName={appName} />}
      {sc?.summary && <div className="card"><p style={{ margin: 0 }}>{sc.summary}</p></div>}
      <div className="rp-kpis">
        <div className="card rp-kpi"><small>Areas checked</small><strong>{checked}</strong><span className="st good">Analysis complete</span></div>
        <div className="card rp-kpi"><small>Critical findings</small><strong style={{ color: "#C83232" }}>{crit}</strong><span className={`st ${crit ? "bad" : "good"}`}>{crit ? "High priority" : "None found"}</span></div>
        <div className="card rp-kpi"><small>Needs attention</small><strong style={{ color: "#A96500" }}>{attn}</strong><span className={`st ${attn ? "warn" : "good"}`}>{attn ? "Review suggested" : "None found"}</span></div>
        <div className="card rp-kpi"><small>Passed areas</small><strong style={{ color: "#16834A" }}>{m.clean.length}</strong><span className="st good">Looking good</span></div>
      </div>
      {m.pillars && (
        <div className="card">
          <div className="lx-cardh"><div><h2>Score breakdown</h2><p>Six analysis categories used in the {appName} report</p></div><span className="pill">{m.pillars.length} categories · {m.pillars.reduce((n, p) => n + p.available, 0)} points</span></div>
          <div className="rp-break">
            {m.pillars.map((p) => (
              <div key={p.name}>
                <div className="t"><strong>{p.name}</strong><b>{p.percent === null ? "Not checked" : `${p.earned}/${p.available}`}</b></div>
                <div className="rp-line"><span style={{ width: `${p.percent ?? 0}%`, background: p.percent === null ? "#EDF1F5" : scoreColor(p.percent) }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function Issues({ m, onIssue }: { m: M; onIssue: (i: Issue) => void }) {
  const top = m.issues.slice(0, TOP);
  return (
    <div className="card">
      <div className="lx-cardh"><div><h2>Priority findings</h2><p>Start with the issues most likely to need your attention.</p></div><span className="pill">Action centre</span></div>
      {top.length === 0 ? <p className="muted small">No problems were found.</p> : (
        <div className="rp-issues">
          {top.map((i) => (
            <button key={i.key} className="rp-issue" onClick={() => onIssue(i)}>
              <span className={`st ${i.severity === "P0" ? "bad" : "warn"}`}>{i.blocker ? "Blocker" : i.severity === "P0" ? "Critical" : i.severity === "P1" ? "Needs review" : "Opportunity"}</span>
              <h3>{i.label}</h3><p>{i.problem}</p>{i.solution && <p><b>Fix:</b> {i.solution}</p>}
            </button>
          ))}
        </div>
      )}
      {m.hidden > 0 && <p className="muted small" style={{ margin: "12px 0 0" }}>{m.hidden} more finding{m.hidden === 1 ? "" : "s"} in the full report.</p>}
    </div>
  );
}

function Audit({ m, onIssue, expand }: { m: M; onIssue: (i: Issue) => void; expand: boolean }) {
  const [all, setAll] = useState(false);
  const rows: { key: string; label: string; st: "good" | "warn" | "bad"; stl: string; desc: string; issue?: Issue }[] = [
    ...m.issues.slice(TOP).map((i) => ({ key: i.key, label: i.label, st: (i.severity === "P0" ? "bad" : "warn") as "bad" | "warn", stl: i.blocker ? "Blocker" : i.severity === "P0" ? "Issue" : "Review", desc: i.problem, issue: i })),
    ...m.clean.map((s) => ({ key: s.id, label: s.label, st: "good" as const, stl: "Passed", desc: "No problems found." })),
  ];
  const shown = all || expand ? rows : rows.slice(0, 8);
  const more = m.issues.length > TOP;
  return (
    <div className="card">
      <div className="lx-cardh"><div><h2>SEO audit</h2><p>{more ? "The remaining findings, then the areas that passed." : "Areas that passed. All findings are listed above."}</p></div>{rows.length > 8 && <button className="btn2" onClick={() => setAll((a) => !a)}>{all ? "Show fewer" : `View all checks (${rows.length})`}</button>}</div>
      <div className="rp-ctx"><span className="ic">i</span><span>SEO recommendations identify optimization opportunities; they do not guarantee ranking improvements or first-page placement.</span></div>
      {shown.length === 0 ? <p className="muted small">{m.issues.length ? "All findings are listed above." : "No checks in this report."}</p> : shown.map((r) => (
        <div className="rp-arow" key={r.key}>
          <strong>{r.label}</strong><span><span className={`st ${r.st}`}>{r.stl}</span></span><span className="d">{r.desc}{r.issue?.solution && <><br /><b>Fix:</b> {r.issue.solution}</>}</span>
          <span>{r.issue && <button className="btn2" onClick={() => onIssue(r.issue!)}>Details</button>}</span>
        </div>
      ))}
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
        {issue.solution && <><h3>RECOMMENDED CORRECTION</h3><p style={{ margin: 0 }}>{issue.solution}</p><button className="btn2" style={{ marginTop: 8 }} onClick={() => copy(issue.solution, toast)}><Icon name="copy" />Copy correction</button></>}
        {fix && <><h3>PASTE-READY {issue.label.toUpperCase()}</h3><pre className="lx-box new">{fix}</pre><button className="btn2" style={{ marginTop: 8 }} onClick={() => copy(fix, toast)}><Icon name="copy" />Copy {issue.label}</button></>}
      </div>
    </div>
  );
}

function Keywords({ m, section, expand }: { m: M; section?: SectionView; expand: boolean }) {
  const [all, setAll] = useState(false);
  if (!m.keywords) return <div className="card"><div className="lx-cardh"><div><h2>Keyword intelligence</h2><p>This report has no keyword section.</p></div></div></div>;
  const rows = all || expand ? m.rows : m.rows.slice(0, 12);
  return (
    <div className="card">
      <div className="lx-cardh"><div><h2>Keyword intelligence</h2><p>Where each keyword is in your listing now{m.merged && m.coverage ? ", and after the suggested rewrite" : ""}.{m.merged && m.coverage ? ` ${m.coverage}. "–" means the word is counted inside a longer keyword.` : ""}</p></div><span className="pill">Keyword analysis</span></div>
      {m.keywords.blocks.some((b) => b.kind === "chips") && (
        <div className="lbl-grid" style={{ marginBottom: 16 }}>
          {m.keywords.blocks.flatMap((b, i) => (b.kind === "chips" ? [<div className="panel" key={i}><Scribble title={b.title} items={b.items} percent={b.percent} note={b.note ?? "Colour = where it is used now. ×n = times used in your listing."} /></div>] : []))}
        </div>
      )}
      {m.rows.length > 0 && (
        <div className="tw"><table className="rp-table">
          <thead><tr><th>KEYWORD</th><th>FOUND IN</th><th>TOTAL USES</th>{m.merged && m.coverage && <th>AFTER THE REWRITE</th>}<th>STATUS</th></tr></thead>
          <tbody>{rows.map((c, i) => (
            <tr key={i}><td>{c.word}</td><td>{c.fields || LOC[c.cls]}</td><td>{c.count ?? "–"}</td>{m.merged && m.coverage && <td>{c.after === "❌" ? "Not used" : c.after ?? "–"}</td>}
              <td>{c.cls === "none" ? <span className="st warn">Review</span> : c.cls === "backend" ? <span className="st warn">Backend only</span> : <span className="st good">Found</span>}</td></tr>
          ))}</tbody>
        </table></div>
      )}
      {m.rows.length > 12 && <button className="btn2" style={{ marginTop: 10 }} onClick={() => setAll((a) => !a)}>{all ? "Show fewer" : `Show all ${m.rows.length} keywords`}</button>}
      {section && <div className="rp-acc" style={{ marginTop: 12 }}><Accordion key={String(expand)} s={{ ...section, label: section.blocks.some((b) => /^rank by/i.test("title" in b ? b.title ?? "" : "")) ? "Keyword rankings and negatives" : "Keyword details", count: m.merged ? 0 : section.count }} open /></div>}
    </div>
  );
}

function Recs({ m, reportId, toast }: { m: M; reportId: string; toast: (s: string) => void }) {
  const key = `lx-reviewed-${reportId}`;
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(key) ?? "[]")); } catch {} }, [key]);
  const mark = (id: string) => setDone((d) => { const n = d.includes(id) ? d.filter((x) => x !== id) : [...d, id]; localStorage.setItem(key, JSON.stringify(n)); return n; });
  return (
    <div className="card">
      <div className="lx-cardh"><div><h2>AI recommendations</h2><p>Turn findings into practical listing improvements.</p></div><span className="pill">Optimization workspace</span></div>
      {m.recs.length === 0 ? <p className="muted small">This report has no rewrites yet. Unlock the full report to get paste-ready content.</p> : m.recs.map((r) => (
        <div key={r.id} className={`rp-rec${done.includes(r.id) ? " done" : ""}`}>
          {r.top && <span className={`st ${r.top === "P0" ? "bad" : "warn"}`}>{SEV_LABEL[r.top]} priority</span>}
          <h3>{r.label}</h3>
          <p>{r.meta || r.title}</p>
          <Compare before={r.before} after={r.after} />
          <div className="lx-actions" style={{ marginTop: 12 }}>
            <button className="btn" onClick={() => copy(r.after, toast)}>Copy suggestion</button>
            <button className={`btn2${done.includes(r.id) ? " on" : ""}`} onClick={() => mark(r.id)}><Icon name="tick" />{done.includes(r.id) ? "Reviewed" : "Mark as reviewed"}</button>
          </div>
        </div>
      ))}
    </div>
  );
}

const EMPTY = /^\s*(not (provided|obtained)|none|[–-])?\s*\.?\s*$/i;

/** Current listing text beside the suggested rewrite, with removed words struck through and new words highlighted. */
function Compare({ before, after, label }: { before: string; after: string; label?: string }) {
  const has = !!before && !EMPTY.test(before);
  const d = has ? diffWords(before, after) : [];
  return (
    <div className="rp-cmp">
      <div><strong>Current content{label ? ` · ${label}` : ""}</strong><pre>{has ? d.filter((p) => p.k !== "ins").map((p, i) => (p.k === "del" ? <del key={i}>{p.t}</del> : <span key={i}>{p.t}</span>)) : <span className="muted">Not obtained from the listing</span>}</pre></div>
      <div className="sug"><strong>Suggested content{label ? ` · ${label}` : ""}</strong><pre>{has ? d.filter((p) => p.k !== "del").map((p, i) => (p.k === "ins" ? <ins key={i}>{p.t}</ins> : <span key={i}>{p.t}</span>)) : after}</pre></div>
    </div>
  );
}

type TextB = Extract<SectionView["blocks"][number], { kind: "text" }>;

/** A section with its "Your current …" and "… ready to paste" blocks shown side by side, item by item where they line up. */
function Accordion({ s, open }: { s: SectionView; open?: boolean }) {
  const cur = s.blocks.findIndex((b) => b.kind === "text" && b.tone === "current" && /^your current/i.test(b.title));
  const rew = s.blocks.findIndex((b) => b.kind === "text" && b.tone !== "current" && /ready to paste|optimi[sz]ed/i.test(b.title) && b.items.length > 0);
  const paired = cur >= 0 && rew >= 0;
  const c = paired ? (s.blocks[cur] as TextB) : null, r = paired ? (s.blocks[rew] as TextB) : null;
  const rest = paired ? s.blocks.filter((_, i) => i !== cur && i !== rew) : s.blocks;
  const first = Math.min(cur, rew);
  const byItem = !!c && !!r && c.items.length === r.items.length && c.items.length > 1;
  return (
    <details className="lx-acc" open={open}>
      <summary>{s.label}{s.count > 0 && <span className="lx-sev P1">{s.count}</span>}</summary>
      <div className="in">
        {paired && <SectionBlocks blocks={rest.slice(0, first)} />}
        {c && r && (
          <div className="rp-pair">
            <div className="h"><b>{r.title.replace(/\s*—\s*ready to paste/i, "")}</b>{r.items.some((t) => t.meta) && !byItem && <span className="muted small">{r.items.map((t) => t.meta).filter(Boolean).join(" · ")}</span>}</div>
            {byItem
              ? r.items.map((t, i) => <div key={i}><Compare before={c.items[i].text} after={t.text} label={t.label ?? c.items[i].label} />{t.meta && <p className="muted small" style={{ margin: "6px 0 0" }}>{t.meta}</p>}</div>)
              : <Compare before={c.items.map((t) => t.text).join("\n\n")} after={r.items.map((t) => t.text).join("\n\n")} />}
            {r.hidden > 0 && <p className="muted small" style={{ margin: "8px 0 0" }}>{r.hidden} more in the full report.</p>}
          </div>
        )}
        <SectionBlocks blocks={paired ? rest.slice(first) : rest} />
      </div>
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
