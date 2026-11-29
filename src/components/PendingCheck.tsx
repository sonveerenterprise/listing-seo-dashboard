"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AsinBox from "./AsinBox";

/** After sign-in: offers to check the ASIN the visitor typed on the home page (kept only in this browser tab). */
export default function PendingCheck({ asinLookup }: { asinLookup: boolean }) {
  const [p, setP] = useState<{ asin: string; mk: string } | null>(null);
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem("lr_pending") ?? "null");
      if (v && /^[A-Z0-9]{10}$/.test(v.asin)) setP(v);
    } catch {}
  }, []);
  if (!p) return null;
  const done = () => { try { sessionStorage.removeItem("lr_pending"); } catch {} };
  return (
    <div className="card pending" onSubmit={done}>
      <h2>Check {p.asin} now</h2>
      {asinLookup ? <AsinBox variant="card" defaultAsin={p.asin} defaultMarketplace={p.mk} /> : <p className="muted small">ASIN checks are being set up. Please try again shortly.</p>}
      <button type="button" className="linkbtn" onClick={() => { done(); setP(null); }}>Not now</button>
    </div>
  );
}
