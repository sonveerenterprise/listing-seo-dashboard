"use client";
import { useState } from "react";
import Link from "next/link";

type Pack = { id: string; name: string; credits: number; pricePaise: number; note: string };
const inr = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");

/** Home page pricing with − / + per pack. The real order (and its price) is made on the billing page by the core. */
export default function PricingCards({ packs, max, live = true }: { packs: readonly Pack[]; max: number; live?: boolean }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  return (
    <div className="plans">
      {packs.map((p, i) => {
        const n = qty[p.id] ?? 1;
        const set = (v: number) => setQty({ ...qty, [p.id]: Math.max(1, Math.min(max, v)) });
        const credits = p.credits * n;
        return (
          <div className="card" key={p.id} style={{ padding: 24, display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ color: "var(--ink2)" }}>{p.name}</span>
            <span className="price">{inr(p.pricePaise)}</span>
            <span className="muted small">{p.note}</span>
            <div className="row between" style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--line3)" }}>
              <span style={{ color: "var(--ink2)" }}>Quantity</span>
              <div className="qty" role="group" aria-label={`Quantity of ${p.name}`} style={{ margin: 0 }}>
                <button type="button" aria-label="One less" onClick={() => set(n - 1)} disabled={n <= 1}>−</button>
                <output aria-live="polite">{n}</output>
                <button type="button" aria-label="One more" onClick={() => set(n + 1)} disabled={n >= max}>+</button>
              </div>
            </div>
            <div className="row between small" style={{ marginTop: 8 }}>
              <span className="muted">{credits} credit{credits === 1 ? "" : "s"}</span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>Total <b style={{ fontWeight: 500 }}>{inr(p.pricePaise * n)}</b></span>
            </div>
            {live
              ? <Link className={i === packs.length - 1 ? "btn btn-dark" : "btn2"} style={{ marginTop: 12, padding: 10 }} href={`/app/billing?pack=${p.id}&qty=${n}`}>Buy {credits} credit{credits === 1 ? "" : "s"}</Link>
              : <button type="button" className="btn2" style={{ marginTop: 12, padding: 10 }} disabled>Payments opening soon</button>}
          </div>
        );
      })}
    </div>
  );
}
