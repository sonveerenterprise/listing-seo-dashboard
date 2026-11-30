import Link from "next/link";
import { core } from "@/core";
import ReportScroller from "@/components/ReportScroller";
import { dateIST } from "@/components/format";
import { publicConfig as config } from "@/lib/public-config";

export const metadata = { title: "Sample report" };
export const dynamic = "force-dynamic";

/** A real full report, shown in full, so sellers see exactly what 1 credit buys. */
export default async function Sample({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const res = await core.sample().catch(() => null);
  if (!res?.ok) {
    return (
      <section className="band"><div className="wrap narrow"><h1>Sample report</h1><p className="muted">The sample report is being prepared. Please check back soon.</p><Link className="cta" href="/">Back to home</Link></div></section>
    );
  }
  const r = res.data;
  return (
    <section className="band"><div className="wrap">
      <div className="samplehead">
        <div><h1>Sample report</h1><p className="muted">A real full report from {config.appName}: {r.asin} · {r.marketplace} · {dateIST(r.createdAt)}. This is exactly what you get for 1 credit.</p></div>
        <Link className="cta" href="/login">Check your ASIN</Link>
      </div>
      <ReportScroller sections={r.sections} first={s} />
    </div></section>
  );
}
