/// <reference types="next/image-types/global" />
"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { StaticImageData } from "next/image";
import score from "../shots/home-score.webp";
import findings from "../shots/home-findings.webp";
import keywords from "../shots/home-keywords.webp";
import rewrite from "../shots/home-rewrite.webp";
import verdict from "../shots/home-verdict.webp";
import fixList from "../shots/home-fix-list.webp";
import rules from "../shots/home-rules.webp";
import claims from "../shots/home-claims.webp";

type Part = { name: string; what: string; tool: "Amazon" | "FSSAI"; img: StaticImageData; look: string };
/** Close-ups of the public sample reports (/sample and /sample/label). Retake them when the report layout changes. */
const PARTS: Part[] = [
  { name: "Score breakdown", what: "Six areas · 100 points", tool: "Amazon", img: score, look: "x-wide x-short x-c1" },
  { name: "Priority findings", what: "What blocks the listing · How to fix it", tool: "Amazon", img: findings, look: "x-c2" },
  { name: "Keyword intelligence", what: "Words used · Words missing", tool: "Amazon", img: keywords, look: "x-c4" },
  { name: "Paste-ready text", what: "Title · Bullets · Description", tool: "Amazon", img: rewrite, look: "x-wide x-c3" },
  { name: "Label verdict", what: "Overall result · Checks passed", tool: "FSSAI", img: verdict, look: "x-wide x-short x-c2" },
  { name: "Fix list", what: "Numbered, for your designer", tool: "FSSAI", img: fixList, look: "x-c3" },
  { name: "Rule-wise findings", what: "Regulation · Status · Fix", tool: "FSSAI", img: rules, look: "x-c1" },
  { name: "Claims check", what: "Allowed or not allowed", tool: "FSSAI", img: claims, look: "x-wide x-short x-c4" },
];
const link = (p: Part) => (p.tool === "Amazon" ? "/sample" : "/sample/label");
const no = (i: number) => String(i + 1).padStart(2, "0");

/** What the reports contain, as a picture grid or a plain list. */
export default function HomeWork() {
  const [list, setList] = useState(false);
  const [peek, setPeek] = useState<Part | null>(null);
  const box = useRef<HTMLDivElement>(null);
  return (
    <section className={list ? "x-work x-list" : "x-work"} id="reports">
      <div className="x-whead">
        <h2 className="x-rv"><span className="x-ln"><span>Inside the reports</span></span></h2>
        <div className="x-r">
          <p className="x-blurb">Eight sections from our public sample reports: four for a listing, four for a label.</p>
          <div className="x-tog" role="group" aria-label="View">
            <span className="x-kn" style={{ width: 70, transform: list ? "translateX(70px)" : "none" }} />
            <button type="button" className={list ? "" : "x-on"} aria-pressed={!list} onClick={() => setList(false)}>Grid</button>
            <button type="button" className={list ? "x-on" : ""} aria-pressed={list} onClick={() => setList(true)}>List</button>
          </div>
        </div>
      </div>
      <div className="x-grid">
        {PARTS.map((p, i) => (
          <Link className={`x-pc ${p.look}`} href={link(p)} key={p.name}>
            <div className="x-im">
              <img src={p.img.src} width={p.img.width} height={p.img.height} alt={`${p.name}: section from the ${p.tool} sample report`} loading="lazy" decoding="async" />
              <span className="x-idx x-mono">{no(i)} / 08</span><span className="x-chip" aria-hidden="true">↗</span>
            </div>
            <div className="x-tags"><span>{p.what}</span><span>{p.tool}</span></div>
            <h3><span className="x-ar" aria-hidden="true">→</span>{p.name}</h3>
          </Link>
        ))}
      </div>
      {list && (
        <div className="x-index" onPointerMove={(e) => { if (box.current) box.current.style.translate = `${e.clientX + 24}px ${e.clientY - 110}px`; }} onPointerLeave={() => setPeek(null)}>
          {PARTS.map((p, i) => <Link className="x-irow" href={link(p)} key={p.name} onPointerEnter={(e) => setPeek(e.pointerType === "mouse" ? p : null)}><span>{no(i)}</span><b>{p.name}</b><span className="x-disc">{p.what}</span><span>{p.tool}</span></Link>)}
        </div>
      )}
      <div className={peek && list ? "x-peek x-on" : "x-peek"} ref={box} aria-hidden="true">{peek && <img src={peek.img.src} alt="" />}</div>
      <div className="x-wfoot"><Link href="/sample" className="x-pill"><i />Open the full sample report</Link></div>
    </section>
  );
}
