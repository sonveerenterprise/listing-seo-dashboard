import Link from "next/link";
import { publicConfig as config, CREDIT_PACKS, MAX_QUANTITY } from "@/lib/public-config";
import LiveStrip from "@/components/LiveStrip";
import AutoRefresh from "@/components/AutoRefresh";
import PricingCards from "@/components/PricingCards";
import PublicSearch from "@/components/PublicSearch";
import Icon from "@/components/Icon";
import { showcase } from "@/components/showcase-data";
import PendingCheck from "@/components/PendingCheck";
import { currentUserId } from "@/lib/session";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Amazon SEO & Listing Optimization Tool + FSSAI Label Checker | ${config.appName}`,
  description: `${config.appName} brings two seller tools into one account: an Amazon SEO and listing optimization tool with keyword and competitor checks for any ASIN, and an FSSAI label checker for the Labelling and Display Regulations 2020 with rule-wise findings and fixes.`,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title: `Amazon SEO & Listing Optimization Tool + FSSAI Label Checker | ${config.appName}`,
    description: "Audit your Amazon listing and check your food label against FSSAI rules, from one account.",
  },
};

const paise = (id: string) => CREDIT_PACKS.find((x) => x.id === id)?.pricePaise ?? 0;
const inr = (p: number) => `₹${(p / 100).toLocaleString("en-IN")}`;
const rupees = (id: string) => inr(paise(id));

const amazonFeatures = [
  "ASIN-based listing analysis", "Listing SEO Score: 28 checks", "Keyword coverage and index check",
  "Competitor comparison", "Paste-ready listing rewrite", "Saved reports and history",
];

const labelFeatures = [
  "Upload up to 5 label photos", "Rule-wise FSSAI checks", "Ingredient and allergen errors",
  "Missing mandatory declarations", "Claims review", "Fix list and saved checks",
];

const steps = [
  ["01", "Create your account", "One sign-in for both tools, your credits and your payment history."],
  ["02", "Pick the tool", "Enter an ASIN for a listing report, or upload a food label for an FSSAI check."],
  ["03", "Fix and keep the reports", "Work through clear findings and fixes, and come back to any saved report later."],
];

const workspace = [
  "Overview", "Listing Analyzer", "Keyword Intelligence", "Competitor Analysis",
  "FSSAI Label Checker", "Generated Reports", "Credits & payments",
];

const auditChecks = [
  ["find", "Keyword coverage", "Review relevant search terms and identify potential gaps across visible listing content and supported backend keyword fields."],
  ["pen", "Title and bullet points", "Check key product information, readability, structure and opportunities to make product benefits easier to understand."],
  ["shield", "Listing rules and formatting", "Surface supported rule, formatting and content checks that may need a seller's attention before updating a listing."],
  ["audit", "Catalogue completeness", "Identify missing or incomplete product information in the fields evaluated by the audit."],
  ["wand", "Content quality opportunities", "Highlight unclear wording, missing details and copy improvements that may help shoppers understand the product."],
  ["target", "Actionable recommendations", "Turn audit findings into a prioritized list of items sellers can review and implement in Seller Central."],
];

export default async function Home() {
  const [data, userId] = await Promise.all([showcase(), currentUserId()]);
  const labelHref = userId ? "/app/labels" : "/login";
  return (
    <main>
      <AutoRefresh seconds={60} />
      <div className="h5">
        {userId && <PendingCheck asinLookup={data.asinLookup} />}

        <section className="h5-hero">
          <div>
            <div className="eyebrow">Amazon SEO tool · FSSAI label checker</div>
            <h1>Smarter tools for every stage of your <span>product business.</span></h1>
            <p className="lead">Optimize your Amazon listings and check your food labels against FSSAI rules, with two focused tools in one {config.appName} account.</p>
            <div className="h5-check" id="check">
              <PublicSearch signedIn={Boolean(userId)} asinLookup={data.asinLookup} />
            </div>
            <div className="h5-actions">
              <a className="btn2" href="#products">Explore products</a>
              <a className="btn2" href="#pricing">View combo</a>
              <Link className="btn2" href="/sample">Sample reports</Link>
            </div>
            <p className="fine">Built for Amazon sellers, food brands, manufacturers and marketplace teams.{config.billingEnabled ? " Score meters are free." : ""}</p>
          </div>
          <figure className="h5-preview card pf-visual">
            <div className="hd"><b>Your {config.appName} workspace</b><span className="pill">Two tools</span></div>
            <div className="pf-two">
              <div className="pf-mini"><span className="fi"><Icon name="find" /></span><b>Amazon Listing Intelligence</b><p>ASIN analysis, SEO checks, keyword insights and competitor comparisons.</p></div>
              <div className="pf-mini food"><span className="fi"><Icon name="shield" /></span><b>FSSAI Label Compliance</b><p>Food label checks, rule-wise findings and correction guidance.</p></div>
            </div>
            <div className="pf-stats">
              <div><b>1</b><span>Account</span></div>
              <div><b>2</b><span>Specialist tools</span></div>
              <div><b>1</b><span>Cart for both</span></div>
            </div>
          </figure>
        </section>
      </div>

      <LiveStrip data={data} />

      <div className="h5">
        <section id="products">
          <div className="pf-head"><div className="eyebrow">{config.appName} product portfolio</div><h2>Choose the tools your business needs</h2><p>Use either tool on its own or combine both. Each keeps its own focused workflow and reports.</p></div>
          <div className="pf-products">
            <article className="card pf-card">
              <div className="pf-cardhead"><span className="pf-icon"><Icon name="find" /></span><span className="pf-tag">PRODUCT 01 · AMAZON</span></div>
              <h3>Amazon Listing Intelligence</h3>
              <p className="pf-desc">Understand listing quality and find practical fixes for your Amazon product pages.</p>
              <ul className="pf-features">{amazonFeatures.map((f) => <li key={f}>{f}</li>)}</ul>
              <div className="pf-actions"><a className="cta" href="#check">Check an ASIN →</a><Link className="btn2" href="/sample">Sample report</Link></div>
              <p className="pf-price">{rupees("single")} per full report</p>
            </article>
            <article className="card pf-card food">
              <div className="pf-cardhead"><span className="pf-icon"><Icon name="shield" /></span><span className="pf-tag">PRODUCT 02 · FOOD LABELS</span></div>
              <h3>FSSAI Label Compliance Checker</h3>
              <p className="pf-desc">Check your food label against FSSAI rules and find what to fix.</p>
              <ul className="pf-features">{labelFeatures.map((f) => <li key={f}>{f}</li>)}</ul>
              <div className="pf-actions"><Link className="cta" href={labelHref}>Check a label →</Link><Link className="btn2" href="/sample/label">Sample report</Link></div>
              <p className="pf-price">{rupees("label1")} per label check</p>
            </article>
          </div>
          <div className="pf-combo">
            <div><div className="eyebrow">Best value for food brands</div><h3>Get both: one ASIN report + one label check.</h3><p>Audit your Amazon listing and check your food label from one account, for {rupees("combo")} instead of {inr(paise("single") + paise("label1"))}.</p></div>
            <a className="btn2" href="#pricing">Get the combo →</a>
          </div>
        </section>

        <section>
          <div className="pf-head"><div className="eyebrow">Simple workflow</div><h2>One account. Separate specialist workflows.</h2><p>Choose one tool or buy both, without mixing their reports.</p></div>
          <div className="pf-steps">
            {steps.map(([n, t, d]) => <article className="card" key={n}><div className="num">{n}</div><h3>{t}</h3><p>{d}</p></article>)}
          </div>
        </section>

        <section id="pricing">
          <div className="pf-head"><div className="eyebrow">Flexible access</div><h2>Pick one tool or bundle both</h2><p>Add any mix of packs to one cart and pay once. Prices include 18% GST, with a GST invoice for every purchase.</p></div>
          <PricingCards packs={CREDIT_PACKS} max={MAX_QUANTITY} live={config.billingEnabled} />
          <p className="muted small" style={{ margin: 0, textAlign: "center" }}>{config.billingEnabled ? `Up to ${MAX_QUANTITY} of each pack in one order` : "Online payments are opening soon. Until then, full reports are free after sign-in"}</p>
        </section>

        <section>
          <div className="pf-head"><div className="eyebrow">One customer workspace</div><h2>A shared account experience</h2><p>The same sign-in, credits and history for both tools, while each opens its own dedicated page.</p></div>
          <div className="card pf-dash">
            <div className="pf-dashhead"><span>{config.appName} · Workspace preview</span><span className="pf-tag">ACCOUNT OVERVIEW</span></div>
            <div className="pf-dashbody">
              <aside>{workspace.map((w, i) => <div key={w} className={i === 0 ? "on" : undefined}>{w}</div>)}</aside>
              <div className="pf-main">
                <h3>Welcome to your {config.appName} workspace</h3>
                <p>Choose a tool to continue your work.</p>
                <div className="pf-tiles">
                  <div><small>PRODUCT 01</small><b>Amazon Listing Intelligence</b><span>Listing Analyzer</span></div>
                  <div><small>PRODUCT 02</small><b>FSSAI Label Compliance</b><span>Label Checker</span></div>
                  <div><small>ACCOUNT</small><b>Credits &amp; payments</b><span>ASIN and label check credits</span></div>
                  <div><small>HISTORY</small><b>Saved reports</b><span>Listing reports and label checks</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Inside the ASIN audit</div><h2>What does the {config.appName} Amazon listing audit check?</h2></div><p>The parts of a product detail page that make it clear, relevant and complete.</p></div>
          <div className="h5-checks">
            {auditChecks.map(([icon, t, d]) => <article className="h5-ci" key={t}><span className="fi"><Icon name={icon} /></span><div><b>{t}</b><p>{d}</p></div></article>)}
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>The exact checks available depend on the marketplace and the listing data Amazon shows. Read more about <Link href="/amazon-listing-optimization">Amazon listing optimization</Link> and the <Link href="/fssai-label-checker">FSSAI label checker</Link>.</p>
        </section>

        <section className="h5-faq">
          <div className="h5-sh"><div><div className="eyebrow">Help centre</div><h2>Questions</h2></div></div>
          <details><summary>Is {config.appName} part of Amazon or FSSAI?</summary><p>No. {config.appName} is an independent service and is not affiliated with Amazon or FSSAI.</p></details>
          <details><summary>Is the FSSAI label check an official approval?</summary><p>No. It is automated assistance that checks your label against the FSSAI labelling rules and lists what may need attention. It is not FSSAI approval or legal certification.</p></details>
          <details><summary>What do I need for a label check?</summary><p>Clear photos of every label panel: front, back and sides, up to 5. Each check uses 1 label check credit.</p></details>
          <details><summary>Can {config.appName} guarantee first-page Amazon rankings?</summary><p>No. {config.appName} identifies listing optimization opportunities. It cannot guarantee a search position, sales or lower advertising costs.</p></details>
          <details><summary>Do you change my Amazon listing?</summary><p>No. {config.appName} provides analysis and recommendations. You decide whether to apply changes in Seller Central.</p></details>
          <details><summary>Which marketplaces are supported?</summary><p>amazon.in, amazon.com, amazon.co.uk, amazon.ae and amazon.de, with amazon.in rules (including FSSAI for food) checked in the most depth.</p></details>
          <details><summary>Whose listings are in the strip?</summary><p>Public Amazon listings we scored with the same meters you see. Your own checks are never shown there.</p></details>
        </section>
      </div>
    </main>
  );
}
