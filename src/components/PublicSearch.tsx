"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MARKETPLACES } from "@/contract";
import AnalyzeProgress from "./AnalyzeProgress";
import { useSignedIn } from "./signed-in";

/**
 * Header search on public pages. Signed out: the ASIN is kept in this browser tab and the visitor signs in first (the
 * Guide then offers to check it). Signed in: checks it at once, or opens the paste form when ASIN lookup is off.
 */
export default function PublicSearch({ asinLookup, login = "/login" }: { asinLookup: boolean; login?: string }) {
  const router = useRouter();
  const signedIn = useSignedIn();
  const [asin, setAsin] = useState("");
  const [mk, setMk] = useState("amazon.in");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    const a = asin.trim().toUpperCase();
    if (!signedIn) {
      try { sessionStorage.setItem("lr_pending", JSON.stringify({ asin: a, mk })); } catch {}
      return router.push(login);
    }
    if (!asinLookup) return router.push(`/app/new?asin=${encodeURIComponent(a)}`);
    setBusy(true);
    setDone(false);
    setErr(null);
    const r = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source: "asin", listing: { marketplace: mk, asin: a } }) }).catch(() => null);
    const j = await r?.json().catch(() => ({}));
    if (r?.status === 401) return router.push(login);
    if (!r?.ok) { setErr(j?.error ?? "Something went wrong"); setBusy(false); return; }
    setDone(true);
    router.push(`/app/reports/${j.id}`);
  }

  return (
    <form className="pubsearch" onSubmit={go}>
      <select value={mk} onChange={(e) => setMk(e.target.value)} aria-label="Marketplace">
        {MARKETPLACES.filter((m) => m.asinLookup).map((m) => <option key={m.id} value={m.id}>{m.id}</option>)}
      </select>
      <input value={asin} onChange={(e) => setAsin(e.target.value)} aria-label="ASIN" placeholder="ASIN" pattern="[A-Za-z0-9]{10}" title="10-character ASIN" maxLength={10} required disabled={busy} />
      <button disabled={busy} data-busy={busy || undefined}>{busy ? "Checking…" : "Check score"}</button>
      <AnalyzeProgress busy={busy} done={done} />
      {err && <div className="error" role="alert">{err}</div>}
    </form>
  );
}
