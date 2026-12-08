import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { requireUserId } from "@/lib/session";
import { core } from "@/core";
import { dateTimeIST } from "@/components/format";
import { STATUS, VERDICT } from "../verdict";

export const metadata = { title: "FSSAI label check" };

export default async function LabelReport({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUserId();
  const r = await core.getLabelCheck(userId, id);
  if (!r.ok) {
    if (r.status === 401) redirect("/login");
    notFound();
  }
  const c = r.data;
  const res = c.result;
  const v = res ? VERDICT[res.verdict] : null;
  const fails = res ? res.findings.filter((f) => f.status === "fail").length : 0;
  const checks = res ? res.findings.filter((f) => f.status === "warn").length : 0;
  const passes = res ? res.findings.filter((f) => f.status === "pass").length : 0;
  const details = [["Category", c.result?.category || c.details.category], ["Pack size", c.details.packSize], ["Sold", c.details.salesChannel], ["Photos", c.images ? String(c.images) : ""]].filter(([, x]) => x);

  return (
    <AppShell userId={userId} page="labels">
      <div className="lx-head">
        <div><h1>{c.title}</h1><p>FSSAI label check · {dateTimeIST(c.createdAt)}{details.length ? " · " + details.map(([k, x]) => `${k}: ${x}`).join(" · ") : ""}</p></div>
        <div className="lx-actions"><Link className="btn2" href="/app/labels">All label checks</Link><Link className="cta" href="/app/labels">Check another label</Link></div>
      </div>

      {!res ? (
        <div className="card"><h2>{c.status === "failed" ? "This check didn't complete" : "Still checking"}</h2><p className="muted">{c.error ?? "The check is still running. Refresh this page in a minute."}</p></div>
      ) : (
        <>
          <div className="card lbl-hero">
            <div>
              <span className={`st ${v!.tone}`}>{v!.label}</span>
              <h2 style={{ margin: "10px 0 6px" }}>{res.product || c.title}</h2>
              <p style={{ margin: 0 }}>{res.summary}</p>
              <p className="muted small" style={{ margin: "8px 0 0" }}>{v!.note}{res.category ? ` Audited as: ${res.category}.` : ""}</p>
            </div>
            <div className="lbl-counts">
              <div><b className="bad">{fails}</b><span>Fail</span></div>
              <div><b className="warn">{checks}</b><span>To check</span></div>
              <div><b className="ok">{passes}</b><span>Pass</span></div>
            </div>
          </div>

          {res.fixes.length > 0 && (
            <div className="card">
              <div className="lx-cardh"><div><h2>Fix list</h2><p>Most important first. Give this to your label designer.</p></div></div>
              <ol className="lbl-fixes">{res.fixes.map((f, i) => <li key={i}>{f}</li>)}</ol>
            </div>
          )}

          <div className="card">
            <div className="lx-cardh"><div><h2>Findings</h2><p>Every mandatory element and triggered declaration, with the regulation</p></div></div>
            <div className="tw"><table className="simple lbl-table">
              <thead><tr><th>Element</th><th>Regulation</th><th>Status</th><th>What we found</th><th>Fix</th></tr></thead>
              <tbody>{res.findings.map((f, i) => (
                <tr key={i}><td><b>{f.item}</b></td><td className="nowrap">{f.reg}</td><td><span className={`st ${STATUS[f.status].tone}`}>{STATUS[f.status].label}</span></td><td>{f.detail}</td><td>{f.status === "pass" || f.status === "na" ? <span className="muted">–</span> : f.fix}</td></tr>
              ))}</tbody>
            </table></div>
          </div>

          {res.ingredientErrors.length > 0 && (
            <div className="card">
              <div className="lx-cardh"><div><h2>Ingredient errors</h2><p>Quoted from the label, with the corrected text</p></div></div>
              <div className="tw"><table className="simple">
                <thead><tr><th>On the label</th><th>Should read</th><th>Regulation</th></tr></thead>
                <tbody>{res.ingredientErrors.map((e, i) => <tr key={i}><td className="lbl-wrong">{e.wrong}</td><td className="lbl-right">{e.correct}</td><td className="nowrap">{e.reg}</td></tr>)}</tbody>
              </table></div>
            </div>
          )}

          {res.missing.length > 0 && (
            <div className="card">
              <div className="lx-cardh"><div><h2>Missing from the label</h2><p>Required but not found on the panels supplied</p></div></div>
              <div className="tw"><table className="simple">
                <thead><tr><th>Missing</th><th>Regulation</th><th>What to add</th></tr></thead>
                <tbody>{res.missing.map((m, i) => <tr key={i}><td><b>{m.item}</b></td><td className="nowrap">{m.reg}</td><td>{m.fix}</td></tr>)}</tbody>
              </table></div>
            </div>
          )}

          {res.claims.length > 0 && (
            <div className="card">
              <div className="lx-cardh"><div><h2>Claims check</h2><p>Every claim, badge and icon against the Advertising and Claims Regulations</p></div></div>
              <div className="tw"><table className="simple">
                <thead><tr><th>Claim</th><th>Result</th><th>Regulation</th><th>Note</th></tr></thead>
                <tbody>{res.claims.map((x, i) => <tr key={i}><td><b>{x.claim}</b></td><td><span className={`st ${x.ok ? "good" : "bad"}`}>{x.ok ? "Allowed" : "Not allowed"}</span></td><td className="nowrap">{x.reg}</td><td>{x.note}</td></tr>)}</tbody>
              </table></div>
            </div>
          )}

          {res.notVisible.length > 0 && (
            <div className="card">
              <div className="lx-cardh"><div><h2>Not visible / couldn&apos;t verify</h2><p>Cropped, blurred or not supplied. Send a clearer photo of these to check them.</p></div></div>
              <ul className="lbl-list">{res.notVisible.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </div>
          )}

          {res.dates && (
            <div className="card">
              <div className="lx-cardh"><div><h2>Dates and transition</h2></div></div>
              <p style={{ margin: 0 }}>{res.dates}</p>
            </div>
          )}

          <p className="muted small">This check is a reading aid based on the FSSAI regulations, not legal advice. The Gazette of India notifications and FSSAI&apos;s official compendium prevail.</p>
        </>
      )}
    </AppShell>
  );
}
