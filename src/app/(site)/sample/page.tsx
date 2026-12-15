import Link from "next/link";
import { core } from "@/core";
import ReportWorkspace, { type Tab } from "@/components/ReportWorkspace";
import { dateIST } from "@/components/format";
import { publicConfig as config } from "@/lib/public-config";
import SampleTabs from "@/components/SampleTabs";
import { toolOf } from "@/components/tool";
import "../../app/app.css";

export const metadata = {
  title: "Sample Amazon Listing SEO Report | ListNX",
  description: "See a full Amazon listing SEO report: score, priority findings, keyword gaps, competitor comparison and paste-ready corrections.",
  alternates: { canonical: "/sample" },
};
export const dynamic = "force-dynamic";

/** A real full report, shown in the same workspace as in the app, so sellers see exactly what 1 credit buys. */
export default async function Sample({ searchParams }: { searchParams: Promise<{ tab?: string; tool?: string }> }) {
  const { tab, tool: t } = await searchParams;
  const tool = toolOf(t); // from a tool page: only this sample, no tabs
  const res = await core.sample().catch(() => null);
  if (!res?.ok) {
    return (
      <section className="band"><div className="wrap narrow">{!tool && <SampleTabs active="listing" />}<h1>Sample report</h1><p className="muted">The sample report is being prepared. Please check back soon.</p><Link className="cta" href="/">Back to home</Link></div></section>
    );
  }
  const r = res.data;
  return (
    <div className="lx lx-public">
      <div className="lx-body rp-wrap">
        {!tool && <SampleTabs active="listing" />}
        <ReportWorkspace
          reportId="sample" sections={r.sections} initialTab={tab as Tab} downloadable={false} appName={config.appName}
          title="Sample listing report" desc="A real full report: exactly what you get for 1 credit."
          product={{ image: r.product?.image, title: r.product?.title || r.label, asin: r.asin, brand: r.product?.brand, marketplace: r.marketplace, date: dateIST(r.createdAt) }}
          action={<Link className="btn" href={tool ? `/login?tool=${tool}` : "/login"}>Analyze your ASIN</Link>}
        />
      </div>
    </div>
  );
}
