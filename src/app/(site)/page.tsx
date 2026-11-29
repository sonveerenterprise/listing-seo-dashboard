import Link from "next/link";
import { publicConfig as config, CREDIT_PACKS, rupees } from "@/lib/public-config";
import LiveStrip from "@/components/LiveStrip";
import AutoRefresh from "@/components/AutoRefresh";
import { showcase } from "@/components/showcase-data";
import PendingCheck from "@/components/PendingCheck";
import { currentUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

const finds = [
  ["Hidden claims", "\"Diabetes Control\" picked in a Product Benefits attribute: invisible in the title, but shown on the page."],
  ["Contradictions", "\"Pure Monkfruit\" on a 98% allulose blend; \"1 LTR\" in the title but 980 ml in the attributes."],
  ["Wrong values", "An item weight of 15 milligrams; a package lighter than the product inside it."],
  ["Suppression risk", "200-character titles on amazon.in, where the limit is 75."],
];

export default async function Home() {
  const [data, userId] = await Promise.all([showcase(), currentUserId()]);
  return (
    <main>
      <AutoRefresh seconds={60} />
      {userId && <div className="wrap"><PendingCheck asinLookup={data.asinLookup} /></div>}
      <LiveStrip data={data} />
      <section className="section wrap" id="how">
        <h1 className="center">Why your Amazon listing isn&apos;t ranking</h1>
        <p className="lead">{config.appName} checks your listing against amazon.in rules and FSSAI claim rules, scores it, and writes the fixed version you can paste into Seller Central.</p>
        <div className="grid3">
          <div className="card"><i className="num">1</i><h3>Enter your ASIN</h3><p className="muted">Sign in with Google and see 5 score meters for title, bullets, description, images and rules. No payment.</p></div>
          <div className="card"><i className="num">2</i><h3>Unlock the full report</h3><p className="muted">Live keyword ranks, competitors, every problem with its solution, in about 5 minutes, for 1 credit.</p></div>
          <div className="card"><i className="num">3</i><h3>Paste the fixed listing</h3><p className="muted">Title, highlights, 5 bullets, description and search terms, checked by code for limits and claims.</p></div>
        </div>
        <p className="center"><Link className="cta" href="/sample">See a sample report</Link></p>
      </section>
      <section className="band"><div className="section wrap">
        <h2 className="center">What {config.appName} finds</h2>
        <p className="lead">Real problems found on real listings during testing.</p>
        <div className="grid4">{finds.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p className="muted small">{d}</p></div>)}</div>
      </div></section>
      {config.billingEnabled && (
        <section className="section wrap" id="pricing">
          <h2 className="center">Simple pricing</h2>
          <p className="lead">Score meters are free after sign-in. Pay only for full reports. Prices include GST.</p>
          <div className="plans center-grid">{CREDIT_PACKS.map((p) => <div className="card" key={p.id}><h3>{p.name}</h3><div className="price">{rupees(p.pricePaise)}</div><p className="muted">{p.note}</p><Link className="cta wide" href="/app/billing">Get started</Link></div>)}</div>
        </section>
      )}
      <section className="section wrap faq">
        <h2 className="center">Questions</h2>
        <details><summary>Is {config.appName} part of Amazon?</summary><p className="muted">No. It&apos;s an independent service and isn&apos;t affiliated with Amazon.</p></details>
        <details><summary>Do you change my listing?</summary><p className="muted">No. You copy the fixed text and update Seller Central yourself.</p></details>
        <details><summary>Which marketplaces?</summary><p className="muted">amazon.in first, with FSSAI rules for food.</p></details>
        <details><summary>Whose listings are in the strip?</summary><p className="muted">Public Amazon listings we scored with the same meters you see. Your own checks are never shown there.</p></details>
      </section>
    </main>
  );
}
