import Link from "next/link";
import { ReportTop } from "@/components/ReportParts";
import SampleTabs from "@/components/SampleTabs";
import { SAMPLE_LABEL } from "@/components/sample-label";
import { LABEL_REPORT_CSS, labelReportSections } from "@/components/label-report-html";
import { publicConfig as config } from "@/lib/public-config";
import "../../../app/app.css";

export const metadata = {
  title: "Sample FSSAI Label Report | ListNX",
  description: "See what an FSSAI label compliance check looks like: verdict, fix list, rule-wise findings, ingredient errors, missing declarations and claims.",
  alternates: { canonical: "/sample/label" },
};

/** An example FSSAI label report for a fictional product, in the same layout customers get. */
export default function SampleLabel() {
  return (
    <div className="lx lx-public">
      <div className="lx-body rp-wrap">
        <SampleTabs active="label" />
        <ReportTop eyebrow={`${config.appName} · FSSAI label check`} title="Sample FSSAI label report" desc="An example report for a fictional product. Your report follows this layout, based on the label photos you upload.">
          <Link className="btn" href="/app/labels">Check your label</Link>
        </ReportTop>
        <style>{LABEL_REPORT_CSS}</style>
        {/* Every value in the sections is HTML-escaped by labelReportSections. */}
        <div className="lr lr-app" dangerouslySetInnerHTML={{ __html: labelReportSections(SAMPLE_LABEL, config.appName) }} />
      </div>
    </div>
  );
}
