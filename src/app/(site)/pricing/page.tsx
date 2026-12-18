import Link from "next/link";
import { CREDIT_PACKS, rupees, publicConfig as config } from "@/lib/public-config";
import ToolPrices from "@/components/ToolPrices";
import BlockWindow from "@/components/home/BlockWindow";
import still from "@/components/shots/home-hero-wide.webp";
import { PageJsonLd } from "@/components/SiteJsonLd";

export const metadata = {
  title: `Pricing: Amazon Listing and FSSAI Label Checks | ${config.appName}`,
  description: "Prices for full Amazon listing SEO audits and FSSAI label checks, paid per report in rupees including GST. No subscription.",
  alternates: { canonical: "/pricing" },
};

export default function Pricing() {
  const combo = CREDIT_PACKS.find((p) => p.id === "combo");
  return (
    <main>
      <PageJsonLd path="/pricing" name="Pricing" description="Prices for full Amazon listing SEO audits and FSSAI label checks, paid per report in rupees including GST." />
      <div className="h5">
        <section className="hs-head"><div><h1>Pay per report</h1><p className="lead">No subscription. Credits don&apos;t expire. Prices include 18% GST, and a GST invoice is provided for every purchase.</p></div><BlockWindow tool="amazon" still={still} alt="Blocks named after parts of an Amazon listing and an FSSAI food label" /></section>
        <section>
          <div className="h5-sh"><div><h2>Amazon listing reports</h2><p>The listing score is free. 1 ASIN credit unlocks 1 full report.</p></div><Link className="btn2" href="/amazon-listing-checker">About the listing checker</Link></div>
          <ToolPrices tool="amazon" />
        </section>
        <section>
          <div className="h5-sh"><div><h2>FSSAI label checks</h2><p>1 label check credit runs 1 label check.</p></div><Link className="btn2" href="/fssai-label-checker">About the label checker</Link></div>
          <ToolPrices tool="fssai" />
        </section>
        {combo && config.billingEnabled && <p className="muted small">Need both? One ASIN report and one label check together cost {rupees(combo.pricePaise)}. <Link href="/app/billing?cart=combo:1#buy">Buy both</Link></p>}
        {!config.billingEnabled && <p className="muted">Online payments are opening soon. Until then, full reports are free after sign-in.</p>}
      </div>
    </main>
  );
}
