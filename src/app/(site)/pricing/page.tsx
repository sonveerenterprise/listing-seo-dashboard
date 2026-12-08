import Link from "next/link";
import { CREDIT_PACKS, rupees, publicConfig as config } from "@/lib/public-config";

export const metadata = { title: "Pricing" };

export default function Pricing() {
  return (
    <main className="wrap section">
      <h1>Pay per ASIN</h1>
      <p className="muted">Check any listing&apos;s score meters first. 1 credit unlocks 1 full report. Choose the quantity when you buy. Credits don&apos;t expire. Prices include 18% GST, and a GST invoice is provided for every purchase.</p>
      <div className="plans">
        {CREDIT_PACKS.map((p) => (
          <div className="card" key={p.id}>
            <h3>{p.name}</h3>
            <div className="price">{rupees(p.pricePaise)}</div>
            <p className="muted">{p.note}</p>
            <ul className="muted feat">
              <li>Every problem with its solution</li>
              <li>Paste-ready title, highlights, 5 bullets, description, backend</li>
              <li>A+ Basic and A+ Premium plans</li>
              <li>Claims, buyer questions, full action plan, download</li>
            </ul>
            {config.billingEnabled
              ? <Link className="cta wide" href="/app/billing">Buy</Link>
              : <button type="button" className="btn2 wide" disabled>Payments opening soon</button>}
          </div>
        ))}
      </div>
      {!config.billingEnabled && <p className="muted">Online payments are opening soon. Until then, full reports are free after sign-in.</p>}
    </main>
  );
}
