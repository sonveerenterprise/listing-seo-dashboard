import Link from "next/link";
import { redirect } from "next/navigation";
import { publicConfig as config, CREDIT_PACKS } from "@/lib/public-config";
import { requireUserId } from "@/lib/session";
import { core } from "@/core";
import AppShell from "@/components/AppShell";
import { Empty } from "@/components/LxUi";
import { dateTimeIST, inr } from "@/components/format";

export const metadata = { title: "Payment History" };
const STATUS: Record<string, [string, string]> = { paid: ["ok", "Paid"], created: ["na", "Not completed"], failed: ["bad", "Failed"] };

/** Razorpay orders from the core. ListNX does not generate invoice files yet; they are sent on request. */
export default async function Payments() {
  if (!config.billingEnabled) redirect("/app");
  const user = await requireUserId();
  const b = await core.billing(user);
  if (!b.ok) redirect(b.status === 401 ? "/login" : "/app");
  const pays = b.data.payments;
  return (
    <AppShell userId={user} page="payments">
      <div className="lx-head"><div><h1>Payment History</h1><p>Your credit purchases through Razorpay. Every purchase includes 18% GST and comes with a GST invoice. To get yours, <Link href="/contact">contact support</Link> with the transaction ID.</p></div><div className="lx-actions"><Link className="cta" href="/app/billing">Buy credits</Link></div></div>
      <div className="card">
        {pays === undefined ? <Empty icon="receipt" title="Payment details are not available yet"><p className="small">The service is being updated. Your credit movements are on the <Link href="/app/billing">Subscription</Link> page.</p></Empty>
          : pays.length === 0 ? <Empty icon="receipt" title="No payments yet"><p className="small"><Link href="/app/billing">Buy credits</Link> to unlock full reports.</p></Empty>
          : (
            <div className="tw"><table className="simple">
              <thead><tr><th>Transaction ID</th><th>Payment date (IST)</th><th>Plan</th><th>Credits</th><th>Amount</th><th>Status</th><th>Invoice</th></tr></thead>
              <tbody>{pays.map((p) => { const [cls, label] = STATUS[p.status] ?? ["na", p.status]; return (
                <tr key={p.id}>
                  <td className="mono small">{p.paymentId ?? "–"}</td>
                  <td className="small">{dateTimeIST(p.createdAt)}</td>
                  <td>{p.items?.length ? p.items.map((i) => `${CREDIT_PACKS.find((c) => c.id === i.packId)?.name ?? i.packId} × ${i.quantity}`).join(", ") : <>{CREDIT_PACKS.find((c) => c.id === p.packId)?.name ?? p.packId}{p.quantity > 1 ? ` × ${p.quantity}` : ""}</>}</td>
                  <td>{p.credits}</td>
                  <td><b>{inr(p.amountPaise)}</b></td>
                  <td><span className={`lx-pill ${cls}`}>{label}</span></td>
                  <td className="small muted">{p.status === "paid" ? "On request" : "–"}</td>
                </tr>
              ); })}</tbody>
            </table></div>
          )}
      </div>
    </AppShell>
  );
}
