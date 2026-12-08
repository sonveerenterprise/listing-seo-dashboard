"use client";
import { useEffect, useState } from "react";

const STEPS: [number, string][] = [
  [0, "Reading the live listing from Amazon"],
  [35, "Running the rule checks"],
  [65, "Scoring title, bullets, description and images"],
  [90, "Preparing your report"],
];

/**
 * Progress while an ASIN is being checked. The server sends no progress, so the percentage is an estimate from the
 * time elapsed: it rises quickly, slows as it nears 95%, and jumps to 100% when the check finishes.
 */
export default function AnalyzeProgress({ busy, done = false, tone = "light" }: { busy: boolean; done?: boolean; tone?: "light" | "dark" }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (!busy) { setPct(0); return; }
    const start = Date.now();
    const t = setInterval(() => setPct(Math.min(95, Math.round(95 * (1 - Math.exp(-(Date.now() - start) / 7000))))), 200);
    return () => clearInterval(t);
  }, [busy]);
  if (!busy) return null;
  const p = done ? 100 : pct;
  const label = done ? "Done. Opening your report" : [...STEPS].reverse().find(([at]) => p >= at)![1];
  return (
    <div className={`azp ${tone}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p} aria-label="Checking the listing">
      <div className="azp-top"><span>{label}…</span><b>{p}%</b></div>
      <div className="azp-bar"><i style={{ width: `${p}%` }} /></div>
      <small>Please keep this page open.</small>
    </div>
  );
}
