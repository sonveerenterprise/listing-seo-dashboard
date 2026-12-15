import type { Block } from "@/contract";
import Icon from "@/components/Icon";
import Scribble from "./Scribble";

const Pill = ({ p }: { p: string }) => (/^P[012]$/.test(p) ? <span className={`pill ${p}`}>{p}</span> : <>{p}</>);

function Locked({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="lockedbox">
      <div className="blurlines" aria-hidden="true"><i /><i /><i /><i /></div>
      <div>🔒 <b>{title}</b> <span className="muted">— {detail}</span></div>
    </div>
  );
}

/** Score band of a pillar: drives its bar and number colour. */
const band = (pct: number | null) => (pct === null ? "na" : pct >= 80 ? "ok" : pct >= 50 ? "warn" : "bad");

/** Small symbol before a panel title, by what the panel holds. */
const H = ({ icon, children }: { icon: string; children: React.ReactNode }) => <h3><span className="hchip"><Icon name={icon} /></span>{children}</h3>;
const PILLAR_ICON: Record<string, string> = { "Search visibility": "key", "Rule compliance": "shield", "Conversion copy": "pen", "Catalogue completeness": "box", "Claims and trust": "star", "AI shopping readiness": "spark" };

const More = ({ n, one, many = one + "s" }: { n: number; one: string; many?: string }) =>
  n > 0 ? <div className="lockedbox slim">🔒 {n} more {n === 1 ? one : many} in the full report</div> : null;

/** Score ring: the arc's colour carries the band (green 80+, amber 60–79, red below). */
function Ring({ score }: { score: number }) {
  const c = 2 * Math.PI * 50, len = (Math.max(0, Math.min(100, score)) / 100) * c;
  const color = score >= 80 ? "var(--okdot)" : score >= 50 ? "var(--warndot)" : "var(--baddot)";
  return (
    <div className="ring">
      <svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label={`Listing SEO Score ${score} out of 100`}>
        <circle cx="56" cy="56" r="50" fill="none" stroke="var(--track)" strokeWidth="8" />
        <circle cx="56" cy="56" r="50" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${len} ${c}`} transform="rotate(-90 56 56)" />
      </svg>
      <div className="v"><div><b>{score}</b><span>of 100</span></div></div>
    </div>
  );
}

/** `fold`: names of count tables to fold away because the page shows their words elsewhere. */
export default function SectionBlocks({ blocks, fold = [] }: { blocks: Block[]; fold?: string[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "score":
            return (
              <div className="panel" key={i}>
                <div className="scorebig">
                  <Ring score={b.score} />
                  <div>
                    <span className={`status ${b.status.replace(/\s/g, "")}`}>{b.status}</span>
                    <div className="muted">Listing SEO Score{b.rawScore > b.score ? ` · capped from ${b.rawScore} by blockers` : ""}</div>
                  </div>
                </div>
                {b.summary && <p>{b.summary}</p>}
                {b.pillars ? (
                  <div className="pillars">
                    {b.pillars.map((p) => (
                      <div className={`pillar tile ${band(p.percent)}`} key={p.name}>
                        <div className="top"><b>{p.name}</b><span className="ichip w"><Icon name={PILLAR_ICON[p.name] ?? "chart"} /></span></div>
                        <div className="big"><strong>{p.earned}</strong><span>/ {p.available}{p.percent === null ? " · not checked" : ""}</span></div>
                        <div className="bar"><i style={{ width: `${p.percent ?? 0}%` }} /></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Locked title="Pillar scores" detail="search visibility, rule compliance, conversion copy, catalogue, claims and AI readiness" />
                )}
                {b.pillars && (() => {
                  const total = b.pillars.reduce((s, p) => s + p.earned, 0);
                  return <p className="sumline">{b.pillars.map((p) => p.earned).join(" + ")} = <b>{total}</b>. Data Amazon doesn&apos;t show is left out and never counts against you{b.rawScore > b.score ? `. A blocker caps the score at ${b.score} until it's fixed` : ""}</p>;
                })()}
              </div>
            );
          case "issues":
            return (
              <div className="panel" key={i}>
                <H icon="tri">{b.title}</H>
                {b.items.length === 0 && b.hidden === 0 && <p className="muted">No problems found here</p>}
                {b.items.map((it, j) => (
                  <div className={`issue ${/^P[012]$/.test(it.severity) ? it.severity : ""}`} key={j}>
                    <Pill p={it.severity} />
                    <div className="body">
                      <p className="prob">{it.problem}</p>
                      {it.solution && <p className="sol">{it.solution}</p>}
                    </div>
                  </div>
                ))}
                <More n={b.hidden} one="problem with its solution" many="problems with their solutions" />
              </div>
            );
          case "text":
            if (b.items.length === 0 && b.hidden === 0) return null;
            return (
              <div className="panel" key={i}>
                <H icon="clip">{b.title}</H>
                {b.items.map((t, j) => (
                  <div key={j} style={{ marginBottom: 10 }}>
                    {(t.label || t.meta) && <div className="muted small">{t.label}{t.label && t.meta ? " · " : ""}{t.meta}</div>}
                    <pre className={`copy ${b.tone === "current" ? "current" : ""}`}>{t.text}</pre>
                  </div>
                ))}
                {b.hidden > 0 && (b.items.length === 0 ? <Locked title={b.title} detail="unlock the full report to copy it" /> : <More n={b.hidden} one="rewritten item" />)}
              </div>
            );
          case "chips":
            return <div className="panel" key={i}><Scribble title={b.title} items={b.items} percent={b.percent} note={b.note} /></div>;
          case "table": {
            // A Words/Phrases count table that has a scribble list beside it folds away under a toggle.
            const name = b.title.replace(/\s*\(.*$/, "").toLowerCase();
            const scribbled = fold.includes(name) || blocks.some((x) => x.kind === "chips" && x.title.replace(/\s*\(.*$/, "").toLowerCase() === name);
            if (scribbled) return (
              <details className="panel scrib-table" key={i}>
                <summary>{b.title.replace(/\s*\(.*$/, "")}: counts by field</summary>
                <div className="tw"><table className="simple">
                  <thead><tr>{b.head.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                  <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} className={/^[–-]$/.test(c) ? "nil" : /^\d+$/.test(c) && c !== "0" ? "n" : undefined}><Pill p={c} /></td>)}</tr>)}</tbody>
                </table></div>
                <More n={b.hidden} one="row" />
              </details>
            );
            return (
              <div className="panel" key={i}>
                <H icon="chart">{b.title}</H>
                {b.rows.length === 0 ? <p className="muted">None found.</p> : (
                  <div className="tw">
                    <table className="simple">
                      <thead><tr>{b.head.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                      <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} className={/^[–-]$/.test(c) ? "nil" : /^\d+$/.test(c) && c !== "0" ? "n" : undefined}><Pill p={c} /></td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
                <More n={b.hidden} one="row" />
              </div>
            );
          }
          case "locked":
            return <div className="panel" key={i}><H icon="lock">{b.title}</H><Locked title={b.title} detail={b.detail} /></div>;
        }
      })}
    </>
  );
}
