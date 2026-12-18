"use client";
import { useState } from "react";

type Chip = { text: string; cls: "title" | "hl" | "bullet" | "desc" | "backend" | "none" };
const NAMES: Record<Chip["cls"], string> = { title: "Title", hl: "Highlights", bullet: "Bullets", desc: "Description", backend: "Backend only", none: "Not used" };

/** A keyword list in "scribble" style: words inline, coloured by where they are used, with copy buttons. */
export default function Scribble({ title, items, percent, note }: { title: string; items: Chip[]; percent?: number; note?: string }) {
  const [msg, setMsg] = useState<string | null>(null);
  const words = items.map((c) => { const x = /^(.*?)\s*×\s*(\d+)$/.exec(c.text); return { ...c, word: x ? x[1] : c.text, n: x ? Number(x[2]) : 0 }; });
  const used = words.filter((w) => w.cls !== "none"), unused = words.filter((w) => w.cls === "none");
  const name = title.replace(/\s*\(.*$/, "");
  const pct = percent ?? (words.length ? Math.round((used.length / words.length) * 100) : 0);
  const copy = async (list: typeof words, label: string) => {
    try { await navigator.clipboard.writeText(list.map((w) => w.word).join(", ")); setMsg(`Copied ${list.length} ${label}`); } catch { setMsg("Copy failed"); }
    setTimeout(() => setMsg(null), 1800);
  };
  return (
    <div className="scrib">
      <div className="scrib-h"><b>{name} ({used.length} / {words.length})</b><span className="muted small">{pct}% used</span></div>
      <div className="scrib-bar" aria-hidden="true"><i style={{ left: `${pct}%` }} /></div>
      <p className="scrib-words">
        {words.map((w, i) => <span key={i}>{i > 0 && " "}<span className={`sw ${w.cls}`} title={`${NAMES[w.cls]}${w.n ? ` · used ${w.n}×` : ""}`}>{w.word}{w.n > 0 && <sup className="swn">×{w.n}</sup>}</span><i>•</i></span>)}
      </p>
      <div className="scrib-legend small">{(Object.keys(NAMES) as Chip["cls"][]).filter((k) => words.some((w) => w.cls === k)).map((k) => <span key={k}><i className={`sd ${k}`} />{NAMES[k]}</span>)}</div>
      {note && <p className="muted small" style={{ margin: "6px 0 0" }}>{note}</p>}
      <div className="scrib-copy">
        <button type="button" disabled={!used.length} onClick={() => copy(used, "used")}>⧉ Copy used ({used.length})</button>
        <button type="button" disabled={!unused.length} onClick={() => copy(unused, "unused")}>⧉ Copy unused ({unused.length})</button>
      </div>
      {msg && <div className="scrib-msg small" role="status">{msg}</div>}
    </div>
  );
}
