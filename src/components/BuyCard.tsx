"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { inr, packContents, cartToQuery } from "./format";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load Razorpay"));
    document.body.appendChild(s);
  });
}

export interface Pack { id: string; name: string; credits: number; labelCredits?: number; pricePaise: number; note: string }

/**
 * All packs with a quantity each and ONE total: pick any mix (e.g. 3 ASIN + 2 label checks) and pay once.
 * mode "checkout" opens Razorpay (billing page); mode "link" sends the cart to the billing page (home page).
 * The browser sends only pack ids and quantities; the core decides the price.
 */
export default function PackCart({ packs, max, mode, live = true, appName = "", email, initial = {} }: { packs: readonly Pack[]; max: number; mode: "checkout" | "link"; live?: boolean; appName?: string; email?: string | null; initial?: Record<string, number> }) {
  const router = useRouter();
  const [qty, setQty] = useState<Record<string, number>>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const step = (id: string, d: number) => setQty((cur) => ({ ...cur, [id]: Math.max(0, Math.min(max, (cur[id] ?? 0) + d)) }));
  const sum = useMemo(() => {
    const lines = packs.filter((p) => (qty[p.id] ?? 0) > 0).map((p) => ({ p, n: qty[p.id] }));
    return {
      lines,
      total: lines.reduce((t, l) => t + l.p.pricePaise * l.n, 0),
      gives: packContents({ credits: lines.reduce((t, l) => t + l.p.credits * l.n, 0), labelCredits: lines.reduce((t, l) => t + (l.p.labelCredits ?? 0) * l.n, 0) }),
    };
  }, [packs, qty]);

  async function buy() {
    if (!sum.lines.length) return;
    if (mode === "link") return router.push(`/app/billing?cart=${encodeURIComponent(cartToQuery(qty))}#buy`);
    setBusy(true);
    setMsg(null);
    try {
      await loadCheckout();
      const r = await fetch("/api/billing/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: sum.lines.map((l) => ({ packId: l.p.id, quantity: l.n })) }) });
      const o = await r.json().catch(() => ({}));
      if (r.status === 401) return router.push("/login");
      if (!r.ok) throw new Error(o.error ?? "Payment failed");
      // Never open a payment window for a different amount than the one shown here.
      if (o.amount !== sum.total) throw new Error("The price has changed. Please refresh the page.");
      const rzp = new window.Razorpay!({
        key: o.keyId,
        order_id: o.orderId,
        amount: o.amount,
        currency: o.currency,
        name: appName,
        description: sum.gives,
        prefill: { email: email ?? undefined },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch("/api/billing/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) }).catch(() => null);
          setMsg(v?.ok ? "Payment received — credits added." : "Payment received; credits will appear within a minute.");
          setBusy(false);
          setQty({});
          router.refresh();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Payment failed");
      setBusy(false);
    }
  }

  return (
    <div className="cart">
      <div className="plans">
        {packs.map((p) => {
          const n = qty[p.id] ?? 0;
          return (
            <div className={`card cart-pack${n > 0 ? " on" : ""}`} key={p.id}>
              <span className="cart-name">{p.name}</span>
              <span className="price">{inr(p.pricePaise)}</span>
              <span className="muted small">{p.note}</span>
              <div className="row between cart-qty">
                <span className="muted small">{n > 0 ? packContents(p, n) : packContents(p)}</span>
                <div className="qty" role="group" aria-label={`Quantity of ${p.name}`}>
                  <button type="button" aria-label="One less" onClick={() => step(p.id, -1)} disabled={busy || n <= 0}>−</button>
                  <output aria-live="polite">{n}</output>
                  <button type="button" aria-label="One more" onClick={() => step(p.id, 1)} disabled={busy || n >= max}>+</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="card cart-sum" aria-live="polite">
        <div>
          <b>{sum.lines.length ? `Total ${inr(sum.total)}` : "Choose quantities above"}</b>
          <div className="muted small">{sum.lines.length ? `${sum.lines.map((l) => `${l.p.name} × ${l.n}`).join(" · ")} = ${sum.gives}` : packs.some((p) => p.credits) && packs.some((p) => p.labelCredits) ? "Mix any packs, e.g. 3 ASIN reports and 2 label checks, and pay once." : "Pay once for everything you pick."}</div>
        </div>
        {live
          ? <button type="button" className="cta" onClick={buy} disabled={busy || !sum.lines.length} data-busy={busy || undefined}>{busy ? "Opening…" : mode === "link" ? "Continue to checkout" : "Buy now"}</button>
          : <button type="button" className="btn2" disabled>Payments opening soon</button>}
      </div>
      {msg && <p className="muted" role="status">{msg}</p>}
    </div>
  );
}
