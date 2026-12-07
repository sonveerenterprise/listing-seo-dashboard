import Link from "next/link";
import Icon from "./Icon";
import type { ReportSummary } from "@/contract/api";

/** Small shared pieces of the app UI. Server-safe (no hooks). */
export const bandOf = (n: number | null): "ok" | "warn" | "bad" | "na" => (n === null ? "na" : n >= 80 ? "ok" : n >= 60 ? "warn" : "bad");
export const BAND_LABEL = { ok: "Good", warn: "Needs improvement", bad: "Critical", na: "Not checked" } as const;

export function Kpi({ icon, tone = "", label, value, unit, note }: { icon: string; tone?: "" | "o" | "g" | "r"; label: string; value: React.ReactNode; unit?: string; note?: React.ReactNode }) {
  return (
    <div className="card lx-kpi">
      <span className={`ic ${tone}`}><Icon name={icon} /></span>
      <div><div className="l">{label}</div><div className="v">{value}{unit && <small> {unit}</small>}</div>{note && <div className="n">{note}</div>}</div>
    </div>
  );
}

export function Empty({ icon = "doc", title, children }: { icon?: string; title: string; children?: React.ReactNode }) {
  return <div className="lx-empty"><div className="ic"><Icon name={icon} /></div><b>{title}</b>{children}</div>;
}

export const Score = ({ n }: { n: number | null }) => <span className={`lx-score ${bandOf(n)}`}>{n === null ? "–" : Math.round(n)}</span>;

export function Thumb({ src, size = 40 }: { src?: string | null; size?: number }) {
  // Amazon image hosts only; anything else shows the placeholder.
  const ok = !!src && /^https:\/\/[a-z0-9.-]*(media-amazon|ssl-images-amazon|images-amazon)\.com\//i.test(src);
  return <span className="lx-thumb" style={{ width: size, height: size, ...(ok ? { backgroundImage: `url("${src}")` } : {}) }} aria-hidden="true">{!ok && <Icon name="image" />}</span>;
}

/** The score a report row shows: full report score, else the free quick score. */
export const rowScore = (r: ReportSummary) => (r.unlocked && r.totalScore !== null ? r.totalScore : r.quickScore);
export const isFull = (r: ReportSummary) => r.unlocked && r.totalScore !== null;

export function Status({ r }: { r: ReportSummary }) {
  if (r.status === "failed") return <span className="lx-pill bad" title={r.error ?? ""}>Failed</span>;
  if (r.status !== "done") return <span className="lx-pill info">Preparing</span>;
  return isFull(r) ? <span className="lx-pill ok">Full report</span> : <span className="lx-pill na">Score only</span>;
}

export function ReportRowLink({ r }: { r: ReportSummary }) {
  return <Link className="btn2" href={`/app/reports/${r.id}`}>{r.status === "done" && !r.unlocked ? "View & unlock" : "View report"}</Link>;
}
