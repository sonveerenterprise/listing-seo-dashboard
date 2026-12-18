import Link from "next/link";
import { ReportTop } from "@/components/ReportParts";
import { SAMPLE_LABEL } from "@/components/sample-label";
import { LABEL_REPORT_CSS, labelReportSections } from "@/components/label-report-html";
import { publicConfig as config } from "@/lib/public-config";
import "../../../app/app.css";
import { PageJsonLd } from "@/components/SiteJsonLd";

export const metadata = {
  title: "Sample FSSAI Label Report | ListNX",
  description: "See what an FSSAI label compliance check looks like: verdict, fix list, rule-wise findings, ingredient errors, missing declarations and claims.",
  alternates: { canonical: "/sample/label" },
};

/** An example FSSAI label report for a fictional product, in the same layout customers get. */
export default function SampleLabel() {
  return (
    <div className="lx lx-public">
      <PageJsonLd path="/sample/label" name="Sample FSSAI Label Report" description="What an FSSAI label compliance check looks like: verdict, fix list, rule-wise findings, ingredient errors, missing declarations and claims." trail={[["Sample report", "/sample"]]} />
      <div className="lx-body rp-wrap">
        <ReportTop eyebrow={`${config.appName} · FSSAI label check`} h1 title="Sample FSSAI label report" desc="An example report for a fictional product. Your report follows this layout, based on the label photos you upload.">
          <Link className="btn" href="/login?tool=fssai">Check your label</Link>
        </ReportTop>
        <style>{LABEL_REPORT_CSS}</style>
        {/* Every value in the sections is HTML-escaped by labelReportSections. The product name is an h2 here: the page title is the h1. */}
        <div className="lr lr-app" dangerouslySetInnerHTML={{ __html: labelReportSections(SAMPLE_LABEL, config.appName).replace(/<(\/?)h1>/g, "<$1h2>") }} />
      </div>
    </div>
  );
}
