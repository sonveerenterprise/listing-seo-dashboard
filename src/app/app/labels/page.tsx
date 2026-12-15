import Link from "next/link";
import AppShell from "@/components/AppShell";
import LabelForm from "@/components/LabelForm";
import { Empty } from "@/components/LxUi";
import { requireUserId, meFor } from "@/lib/session";
import { core } from "@/core";
import { dateTimeIST } from "@/components/format";
import { VERDICT } from "./verdict";

export const metadata = { title: "FSSAI Label Checker" };

export default async function Labels() {
  const userId = await requireUserId();
  const [me, checks] = await Promise.all([meFor(userId), core.listLabelChecks(userId)]);
  const credits = me.labelCredits ?? 0;
  const canRun = !me.billing || credits >= 1;
  return (
    <AppShell userId={userId} page="labels">
      <div className="lx-head">
        <div><h1>FSSAI Label Checker</h1><p>Audit a food label against the FSS (Labelling and Display) Regulations 2020 and related FSSAI rules{me.billing ? `. You have ${credits >= 9999 ? "unlimited" : credits} label check credit${credits === 1 ? "" : "s"}.` : "."}</p></div>
        <div className="lx-actions"><Link className="btn2" href="/sample/label">Sample report</Link>{me.billing && <Link className="btn2" href="/app/billing?tool=fssai">Buy label checks</Link>}</div>
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <h2>Check a label</h2>
        <p className="muted">Takes 1–3 minutes. Keep this page open while it runs.</p>
        <LabelForm canRun={canRun} cost={1} />
      </div>
      <div className="card">
        <div className="lx-cardh"><div><h2>Your label checks</h2><p>Newest first</p></div></div>
        {checks.length === 0 ? <Empty icon="shield" title="No label checks yet">Your finished checks will appear here.</Empty> : (
          <div className="tw"><table className="simple">
            <thead><tr><th>Product</th><th>Result</th><th>Date (IST)</th><th></th></tr></thead>
            <tbody>{checks.map((c) => {
              const v = c.status === "done" && c.verdict ? VERDICT[c.verdict] : null;
              return (
                <tr key={c.id}>
                  <td><b>{c.title}</b></td>
                  <td>{v ? <span className={`st ${v.tone}`}>{v.label}</span> : <span className={`st ${c.status === "failed" ? "bad" : "na"}`}>{c.status === "failed" ? "Failed" : "Running"}</span>}</td>
                  <td>{dateTimeIST(c.createdAt)}</td>
                  <td><Link href={`/app/labels/${c.id}`}>Open</Link></td>
                </tr>
              );
            })}</tbody>
          </table></div>
        )}
      </div>
    </AppShell>
  );
}
