import Link from "next/link";
import { CREDIT_PACKS, publicConfig as config, rupees } from "@/lib/public-config";
import { packsFor, type Tool } from "./tool";

const FEATURES: Record<Tool, string[]> = {
  amazon: ["Every problem with its solution", "Paste-ready title, bullets and description", "Keywords, competitors and images reviewed", "Download the full report"],
  fssai: ["One product label, up to 5 photos", "Rule-wise findings with regulation numbers", "Prioritised fix list for your designer", "Credit refunded automatically if the check fails"],
};

/** One tool's packs on its own page. Buying starts on the billing page; signed-out visitors sign in for that tool first. */
export default function ToolPrices({ tool, signedIn }: { tool: Tool; signedIn: boolean }) {
  return (
    <div className="plans">
      {packsFor(CREDIT_PACKS, tool).map((p) => (
        <div className="card" key={p.id}>
          <h3>{p.name}</h3>
          <div className="price">{rupees(p.pricePaise)}</div>
          <p className="muted small">{p.note}</p>
          <ul className="seo-ticks">{FEATURES[tool].map((f) => <li key={f}>{f}</li>)}</ul>
          {config.billingEnabled
            ? <Link className="cta wide" href={signedIn ? `/app/billing?cart=${p.id}:1#buy` : `/login?tool=${tool}`}>{signedIn ? "Buy" : "Sign in to buy"}</Link>
            : <button type="button" className="btn2 wide" disabled>Payments opening soon</button>}
        </div>
      ))}
    </div>
  );
}
