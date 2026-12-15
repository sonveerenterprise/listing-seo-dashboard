import Link from "next/link";
import { CREDIT_PACKS, rupees, publicConfig as config } from "@/lib/public-config";
import { currentUserId } from "@/lib/session";
import ToolPrices from "@/components/ToolPrices";

export const metadata = {
  title: `Pricing: Amazon Listing Audits and FSSAI Label Checks | ${config.appName}`,
  description: "Prices for full Amazon listing SEO audits and FSSAI label checks, paid per report in rupees including GST. No subscription.",
  alternates: { canonical: "/pricing" },
};

export default async function Pricing() {
  const signedIn = Boolean(await currentUserId());
  const combo = CREDIT_PACKS.find((p) => p.id === "combo");
  return (
    <main>
      <div className="h5">
        <section><h1>Pay per report</h1><p className="lead">No subscription. Credits don&apos;t expire. Prices include 18% GST, and a GST invoice is provided for every purchase.</p></section>
        <section>
          <div className="h5-sh"><div><h2>Amazon listing reports</h2></div><Link className="btn2" href="/amazon-listing-checker">About the listing checker</Link></div>
          <p className="muted">The listing score is free. 1 ASIN credit unlocks 1 full report.</p>
          <ToolPrices tool="amazon" signedIn={signedIn} />
        </section>
        <section>
          <div className="h5-sh"><div><h2>FSSAI label checks</h2></div><Link className="btn2" href="/fssai-label-checker">About the label checker</Link></div>
          <p className="muted">1 label check credit runs 1 label check.</p>
          <ToolPrices tool="fssai" signedIn={signedIn} />
        </section>
        {combo && config.billingEnabled && <p className="muted small">Need both? One ASIN report and one label check together cost {rupees(combo.pricePaise)}. <Link href="/app/billing?cart=combo:1#buy">Buy both</Link></p>}
        {!config.billingEnabled && <p className="muted">Online payments are opening soon. Until then, full reports are free after sign-in.</p>}
      </div>
    </main>
  );
}
