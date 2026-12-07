"use client";
import { useEffect, useState } from "react";
import { MARKETPLACES } from "@/contract";

/** Default marketplace for the ASIN analyzer. Saved in this browser only (no account setting exists on the server). */
export default function MarketplacePref() {
  const [mk, setMk] = useState("amazon.in");
  const [saved, setSaved] = useState(false);
  useEffect(() => { const v = localStorage.getItem("lx-mk"); if (v) setMk(v); }, []);
  return (
    <div className="lx-tools" style={{ marginBottom: 0 }}>
      <select value={mk} onChange={(e) => { setMk(e.target.value); localStorage.setItem("lx-mk", e.target.value); setSaved(true); }} aria-label="Default marketplace">
        {MARKETPLACES.filter((m) => m.asinLookup).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
      </select>
      {saved && <span className="ok small">Saved</span>}
    </div>
  );
}
