import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import PrintButton from "@/components/PrintButton";
import { ReportTop } from "@/components/ReportParts";
import { requireUserId } from "@/lib/session";
import { core } from "@/core";
import { publicConfig as config } from "@/lib/public-config";
import { dateTimeIST } from "@/components/format";
import { LABEL_REPORT_CSS, labelReportSections } from "@/components/label-report-html";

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
  return (
    <AppShell userId={userId} page="labels">
      <ReportTop eyebrow={`${config.appName} · FSSAI label check`} title={c.title} desc={`Checked ${dateTimeIST(c.createdAt)}${c.images ? ` · ${c.images} photo${c.images === 1 ? "" : "s"}` : ""}`}>
        {c.result && <PrintButton />}
        {c.result && <a className="btn2" href={`/api/labels/${c.id}/download`}>↓ Download HTML</a>}
        <Link className="btn2" href="/app/labels">All label checks</Link>
        <Link className="cta" href="/app/labels">Check another label</Link>
      </ReportTop>
      <style>{LABEL_REPORT_CSS}</style>
      {/* Every value in the sections is HTML-escaped by labelReportSections. */}
      <div className="lr lr-app" dangerouslySetInnerHTML={{ __html: labelReportSections(c, config.appName) }} />
    </AppShell>
  );
}
