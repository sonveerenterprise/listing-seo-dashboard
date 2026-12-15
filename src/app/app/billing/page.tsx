import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicConfig as config, CREDIT_PACKS, MAX_QUANTITY } from "@/lib/public-config";
import { requireUserId, meFor } from "@/lib/session";
import { core } from "@/core";
import PackCart from "@/components/BuyCard";
import { cartFromQuery, dateTimeIST } from "@/components/format";
import AppShell from "@/components/AppShell";
import { TOOL_COOKIE, packsFor, toolOf } from "@/components/tool";
import { Kpi } from "@/components/LxUi";

export const metadata = { title: "Subscription" };

const REASON: Record<string, string> = { signup_bonus: "Sign-up bonus", purchase: "Credits bought", analysis: "Analysis", asin_fetch: "ASIN lookup", refund: "Refund", admin: "Adjustment", unlock: "Full report unlocked", label_check: "FSSAI label check" };

// Balance, usage and history come from the core; the dashboard has no database. Payment rules are unchanged.
export default async function Billing({ searchParams }: { searchParams: Promise<{ pack?: string; qty?: string; cart?: string }> }) {
  const q = await searchParams; // from the home page pricing: which pack and how many
  if (!config.billingEnabled) redirect("/app");
  const user = await requireUserId();
  const [b, me] = await Promise.all([core.billing(user), meFor(user)]);
  if (!b.ok) redirect(b.status === 401 ? "/login" : "/app");
  const { credits, history } = b.data;
  const labelCredits = b.data.labelCredits ?? 0;
  const unlimited = credits >= 9999;
  const used = history.filter((h) => h.delta < 0).reduce((n, h) => n - h.delta, 0);
  const cart = cartFromQuery(q.cart ?? (q.pack ? `${q.pack}:${q.qty ?? 1}` : undefined), CREDIT_PACKS, MAX_QUANTITY);
  // Signed in from one tool's page: only its packs, unless the cart already holds another pack.
  const tool = toolOf((await cookies()).get(TOOL_COOKIE)?.value);
  const own = packsFor(CREDIT_PACKS, tool);
  const packs = Object.keys(cart).every((id) => own.some((p) => p.id === id)) ? own : CREDIT_PACKS;
  const terms = [tool !== "fssai" && `${me.cost.unlock} credit = 1 full ASIN report`, tool !== "amazon" && "1 label check credit = 1 FSSAI label check"].filter(Boolean).join("; ");
  return (
    <AppShell userId={user} page="billing">
      <div className="lx-head"><div><h1>Subscription</h1><p>Pay as you go: {terms}. Prices include 18% GST and a GST invoice is provided for every purchase; credits don&apos;t expire.</p></div><div className="lx-actions"><Link className="btn2" href="/app/payments">Payment history</Link></div></div>
      <div className="lx-grid k4">
        <Kpi icon="card" label="Current plan" value={<span style={{ fontSize: 20 }}>{unlimited ? "Unlimited (admin)" : "Pay as you go"}</span>} note="No monthly fee" />
        {tool !== "fssai" && <Kpi icon="coin" tone="o" label="Remaining analysis credits" value={unlimited ? "∞" : credits} note={unlimited ? "Not charged" : `${Math.floor(credits / me.cost.unlock)} full report${Math.floor(credits / me.cost.unlock) === 1 ? "" : "s"}`} />}
        {tool !== "amazon" && <Kpi icon="shield" tone="g" label="Label check credits" value={unlimited ? "∞" : labelCredits} note={<Link href="/app/labels">Check a food label</Link>} />}
        <Kpi icon="chart" label="Credits used" value={used} note="In the recent history below" />
              </div>
      <div className="lx-cardh" id="buy" style={{ marginTop: 8 }}><div><h2>Buy credits</h2><p>{packs.length > 1 ? "Choose any mix of packs and pay once." : "Choose how many you need."} Secure checkout by Razorpay.</p></div></div>
      <PackCart packs={packs} max={MAX_QUANTITY} mode="checkout" appName={config.appName} email={me.email} initial={cart} />
      <div className="card">
        <div className="lx-cardh"><div><h2>Usage</h2><p>Latest 30 credit movements</p></div></div>
        {history.length === 0 ? <p className="muted">No credit movements yet.</p> : (
          <div className="tw"><table className="simple">
            <thead><tr><th>Date (IST)</th><th>Change</th><th>Credit</th><th>Reason</th></tr></thead>
            <tbody>{history.map((l) => <tr key={l.id}><td>{dateTimeIST(l.createdAt)}</td><td><b className={l.delta > 0 ? "ok" : undefined}>{l.delta > 0 ? `+${l.delta}` : l.delta}</b></td><td>{l.kind === "label" ? "Label check" : "ASIN"}</td><td>{REASON[l.reason] ?? l.reason}</td></tr>)}</tbody>
          </table></div>
        )}
      </div>
    </AppShell>
  );
}
