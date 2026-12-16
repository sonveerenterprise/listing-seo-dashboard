import { Thumb } from "./LxUi";

/** Shared pieces of the report layout (sample report, full report and the score preview). Server-safe. */

/** Report heading. h1 = the page has no other main heading (public samples). */
export function ReportTop({ eyebrow, title, desc, h1 = false, children }: { eyebrow: string; title: string; desc: string; h1?: boolean; children?: React.ReactNode }) {
  const H = h1 ? "h1" : "h2";
  return (
    <div className="rp-top">
      <div><div className="eyebrow">{eyebrow}</div><H>{title}</H><p>{desc}</p></div>
      {children && <div className="rp-acts">{children}</div>}
    </div>
  );
}

export type ProductInfo = { image?: string | null; title: string; asin?: string | null; brand?: string | null; marketplace: string; date: string; badge?: string };

export function ProductCard({ p }: { p: ProductInfo }) {
  return (
    <div className="card rp-product">
      <Thumb src={p.image} size={79} />
      <div style={{ minWidth: 0 }}>
        <span className="pill">{p.marketplace}</span>{p.badge && <span className="pill" style={{ marginLeft: 6 }}>{p.badge}</span>}
        <h3>{p.title}</h3>
        {(p.asin || p.brand) && <p>{p.asin && <>ASIN: <b className="mono">{p.asin}</b></>}{p.asin && p.brand && " · "}{p.brand && <>Brand: <b>{p.brand}</b></>}</p>}
        <p>Report generated: {p.date}</p>
      </div>
    </div>
  );
}

export const scoreColor = (n: number) => (n >= 80 ? "#16834A" : n >= 50 ? "#FF9900" : "#C83232");

export function ScoreCard({ score, status, note }: { score: number | null; status: string; note: string }) {
  const s = score === null ? 0 : Math.max(0, Math.min(100, Math.round(score)));
  return (
    <div className="card rp-overall">
      <div className="rp-big" style={{ background: `conic-gradient(${score === null ? "#EDF1F5" : scoreColor(s)} 0 ${s}%, #EDF1F5 ${s}% 100%)` }}><b>{score === null ? "–" : s}</b></div>
      <div><small>OVERALL LISTING SCORE</small><h3>{status}</h3><p>{note}</p></div>
    </div>
  );
}

export function ScoreNote({ appName }: { appName: string }) {
  return (
    <div className="rp-note"><span className="ic">i</span><div><strong>How to interpret this score:</strong> your {appName} score measures the listing optimization checks in this report. It does not predict or guarantee Amazon search rankings.</div></div>
  );
}
