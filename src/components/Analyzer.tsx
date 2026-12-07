"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MARKETPLACES } from "@/contract";

const STEPS = ["Reading the live listing from Amazon", "Running the rule checks", "Scoring title, bullets, description and images"];

/**
 * ASIN analyzer: posts to the existing /api/analyze route (free score meters), then opens the report.
 * The default marketplace is the one saved in Settings (this browser only).
 */
export default function Analyzer({ defaultAsin = "", defaultMarketplace, tone = "dark" }: { defaultAsin?: string; defaultMarketplace?: string; tone?: "dark" | "light" }) {
  const router = useRouter();
  const [asin, setAsin] = useState(defaultAsin);
  const [mk, setMk] = useState(defaultMarketplace ?? "amazon.in");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (defaultMarketplace) return;
    const saved = localStorage.getItem("lx-mk");
    if (saved && MARKETPLACES.some((m) => m.id === saved && m.asinLookup)) setMk(saved);
  }, [defaultMarketplace]);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 2500);
    return () => clearInterval(t);
  }, [busy]);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    const a = asin.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(a)) return setErr("An ASIN has 10 letters and numbers, for example B0HQ58TSJ3.");
    setBusy(true);
    setStep(0);
    setErr(null);
    try {
      const r = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source: "asin", listing: { marketplace: mk, asin: a } }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) return router.push("/login");
      if (!r.ok) throw new Error(j.error ?? "Something went wrong. Please try again.");
      router.push(`/app/reports/${j.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form className={`lx-af ${tone}`} onSubmit={go} noValidate>
      <input value={asin} onChange={(e) => setAsin(e.target.value)} aria-label="Amazon ASIN" placeholder="Enter Amazon ASIN (e.g. B0HQ58TSJ3)" maxLength={10} disabled={busy} autoComplete="off" spellCheck={false} />
      <select value={mk} onChange={(e) => setMk(e.target.value)} aria-label="Marketplace" disabled={busy}>
        {MARKETPLACES.filter((m) => m.asinLookup).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
      </select>
      <button disabled={busy} data-busy={busy || undefined}>{busy ? "Analyzing…" : "Analyze Listing"}</button>
      {busy && <div className="lx-progress" role="status"><span>{STEPS[step]}…</span><i /></div>}
      {err && <div className="err" role="alert">{err}</div>}
    </form>
  );
}
