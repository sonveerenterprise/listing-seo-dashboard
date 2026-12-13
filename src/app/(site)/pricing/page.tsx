import Link from "next/link";
import { CREDIT_PACKS, rupees, publicConfig as config } from "@/lib/public-config";
import { packContents } from "@/components/format";

const ASIN_FEATURES = ["Every problem with its solution", "Paste-ready title, highlights, 5 bullets, description, backend", "A+ Basic and A+ Premium plans", "Claims, buyer questions, full action plan, download"];
const LABEL_FEATURES = ["FSSAI Labelling & Display Regulations 2020 audit", "Font sizes, logos, allergens, Schedule-II boxes", "Ingredient errors and claim checks", "Prioritised fix list with regulation numbers"];

export const metadata = {
  title: `Pricing: Amazon Listing Audits and FSSAI Label Checks | ${config.appName}`,
  description: "Prices for full Amazon listing SEO audits and FSSAI label checks, paid per report in rupees including GST. No subscription.",
  alternates: { canonical: "/pricing" },
};

export default function Pricing() {
  return (
    <main className="wrap section">
      <h1>Pay per report</h1>
      <p className="muted">Check any listing&apos;s score meters first. 1 ASIN credit unlocks 1 full report; 1 label check credit runs 1 FSSAI label check. Buy the combo for both and save. Choose the quantity when you buy. Credits don&apos;t expire. Prices include 18% GST, and a GST invoice is provided for every purchase.</p>
      <div className="plans">
        {CREDIT_PACKS.map((p) => (
          <div className="card" key={p.id}>
            <h3>{p.name}</h3>
            <div className="price">{rupees(p.pricePaise)}</div>
            <p className="muted">{p.note} · {packContents(p)}</p>
            <ul className="muted feat">
              {[...(p.credits ? ASIN_FEATURES.slice(0, p.labelCredits ? 2 : 4) : []), ...(p.labelCredits ? LABEL_FEATURES.slice(0, p.credits ? 2 : 4) : [])].map((f) => <li key={f}>{f}</li>)}
            </ul>
            {config.billingEnabled
              ? <Link className="cta wide" href={`/app/billing?cart=${p.id}:1#buy`}>Buy</Link>
              : <button type="button" className="btn2 wide" disabled>Payments opening soon</button>}
          </div>
        ))}
      </div>
      {!config.billingEnabled && <p className="muted">Online payments are opening soon. Until then, full reports are free after sign-in.</p>}
    </main>
  );
}
