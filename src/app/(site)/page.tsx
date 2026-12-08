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
  title: `Amazon Listing SEO Analyzer & ASIN Audit Tool | ${config.appName}`,
  description: `Analyze Amazon product listings with ${config.appName}. Run an ASIN-based listing SEO audit, review keyword coverage, identify content and catalogue issues, and get actionable optimization recommendations.`,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title: `Amazon Listing SEO Analyzer & ASIN Audit Tool | ${config.appName}`,
    description: "Find listing optimization opportunities with an ASIN-based Amazon listing audit, keyword checks and actionable recommendations.",
  },
};

/** The six groups of the Listing SEO Score and their maximum points (the scoring model's own weights). */
const pillars: [string, number][] = [
  ["Search visibility", 25], ["Rule compliance", 20], ["Conversion copy", 20],
  ["Catalogue completeness", 15], ["Claims and trust", 10], ["AI shopping readiness", 10],
];

const gaps = [
  ["find", "Missing search terms", "Find relevant search words that may be missing from your title, bullets or backend terms, and whether Amazon has indexed them."],
  ["shield", "Listing rule issues", "Surface title length, banned words and characters, risky claims and other rule issues that can get a listing hidden or suppressed."],
  ["pen", "Weaker listing content", "Identify unclear copy, missing product details and what competitors show that you don't, then get a paste-ready rewrite."],
];

const steps = [
  ["01", "Enter your ASIN", "Choose a supported Amazon marketplace and run a free score check."],
  ["02", "Review your analysis", "Unlock the full report to explore checks, findings, keyword ranks and competitors."],
  ["03", "Apply the fixes", "Use clear recommendations and copy-ready content to update your listing in Seller Central."],
];

const auditChecks = [
  ["find", "Keyword coverage", "Review relevant search terms and identify potential gaps across visible listing content and supported backend keyword fields."],
  ["pen", "Title and bullet points", "Check key product information, readability, structure and opportunities to make product benefits easier to understand."],
  ["shield", "Listing rules and formatting", "Surface supported rule, formatting and content checks that may need a seller's attention before updating a listing."],
  ["audit", "Catalogue completeness", "Identify missing or incomplete product information in the fields evaluated by the audit."],
  ["wand", "Content quality opportunities", "Highlight unclear wording, missing details and copy improvements that may help shoppers understand the product."],
  ["target", "Actionable recommendations", "Turn audit findings into a prioritized list of items sellers can review and implement in Seller Central."],
];

const audiences = [
  ["New Amazon sellers", "Use an ASIN listing audit to understand common listing elements and identify areas that may need attention before investing more time in optimization."],
  ["Growing brands", "Review product detail pages across a catalogue and create a more consistent process for checking titles, bullets, keywords and listing completeness."],
  ["Marketplace agencies", "Use structured findings to support listing reviews and communicate optimization opportunities to clients and internal teams."],
];

const improve = [
  ["1. Start with the shopper and the product", "Confirm the product's identity, primary use, key specifications and intended customer. Product details should be accurate and supported; do not add claims or features simply to include more keywords."],
  ["2. Review search relevance", "Use relevant phrases naturally in the title, bullet points and supported search-term fields. Avoid repeating the same keyword unnaturally or adding unrelated search terms. Prioritize clarity and accurate product information."],
  ["3. Make the content easy to scan", "Organize the most important product information so shoppers can quickly understand what the product is, what it includes and which features matter. Use concise, specific language instead of vague promotional claims."],
  ["4. Check completeness and marketplace requirements", "Review required attributes, formatting and category-specific guidance in the relevant Amazon marketplace. A tool-based audit can help surface potential issues, but sellers should verify important requirements against current marketplace guidance."],
  ["5. Measure and review changes", "After updating a listing, monitor relevant business and listing performance data over time. Make controlled changes where possible so you can understand what changed and avoid assuming that every movement in search placement came from one edit."],
];

export default async function Home() {
  const [data, userId] = await Promise.all([showcase(), currentUserId()]);
  return (
    <main>
      <AutoRefresh seconds={60} />
      <div className="h5">
        {userId && <PendingCheck asinLookup={data.asinLookup} />}

        <section className="h5-hero">
          <div>
            <div className="eyebrow">Amazon listing intelligence</div>
            <h1>Understand your listing.<br /><span>Know what to fix.</span></h1>
            <p className="lead">Analyze your Amazon listing across search visibility, listing rules, conversion content and catalogue completeness. Find issues and get clear, actionable fixes.</p>
            <div className="h5-check" id="check">
              <PublicSearch signedIn={Boolean(userId)} asinLookup={data.asinLookup} />
            </div>
            <div className="h5-actions">
              <Link className="btn2" href="/sample">View sample report</Link>
            </div>
            {config.billingEnabled && <p className="fine">Score meters are free. A full report uses 1 credit.</p>}
          </div>
          <figure className="h5-preview card">
            <div className="hd"><b>Your Listing SEO Score</b><span className="pill">28 checks · 100 points</span></div>
            <p className="muted small" style={{ margin: "0 0 6px" }}>Six groups add up to the score. Bars show each group&apos;s share of the 100 points.</p>
            {pillars.map(([t, n]) => (
              <div className="h5-bar" key={t}><span>{t}</span><i><u style={{ width: `${(n / 25) * 100}%` }} /></i><b>{n}</b></div>
            ))}
            <figcaption>Checks that need data Amazon doesn&apos;t show are left out, so they never count against you.</figcaption>
          </figure>
        </section>
      </div>

      <LiveStrip data={data} />

      <div className="h5">
        <section>
          <div className="h5-sh"><div><div className="eyebrow">Why listings underperform</div><h2>Find the gaps that are easy to miss.</h2></div><p>{config.appName} turns complex listing checks into understandable findings and practical next steps.</p></div>
          <div className="h5-g3">
            {gaps.map(([icon, t, d]) => <article className="card h5-feat" key={t}><span className="fi"><Icon name={icon} /></span><h3>{t}</h3><p>{d}</p></article>)}
          </div>
        </section>

        <section>
          <div className="h5-sh"><div><div className="eyebrow">Simple workflow</div><h2>How {config.appName} works</h2></div></div>
          <div className="h5-steps">
            {steps.map(([n, t, d]) => <div key={n}><div className="num">{n}</div><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Amazon listing SEO</div><h2>What is Amazon listing SEO?</h2></div></div>
          <div className="h5-copy">
            <p>Amazon listing SEO is the process of improving a product detail page so that Amazon can better understand what the product is and shoppers can decide whether it meets their needs. It commonly involves reviewing the product title, bullet points, description, search terms and other catalogue information for relevance, clarity and completeness.</p>
            <p>A well-structured listing can help communicate product relevance and product value, but optimization alone cannot guarantee a particular search position. Amazon search placement is influenced by multiple factors, including competition, customer behaviour, availability, price, product performance and Amazon&apos;s own systems.</p>
            <p>{config.appName} is an <strong>Amazon listing SEO analyzer</strong> designed to help sellers inspect listing content and identify practical areas to review. Enter an ASIN to see an overview of listing checks, then use the full report to understand findings and decide which improvements to make.</p>
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Inside the audit</div><h2>What does the {config.appName} Amazon listing audit check?</h2></div><p>Review the parts of a product detail page that contribute to clear, relevant and complete listing content.</p></div>
          <div className="h5-checks">
            {auditChecks.map(([icon, t, d]) => <article className="h5-ci" key={t}><span className="fi"><Icon name={icon} /></span><div><b>{t}</b><p>{d}</p></div></article>)}
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>The exact checks available depend on the marketplace and the listing data Amazon shows.</p>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Built for sellers</div><h2>An Amazon listing analyzer for everyday optimization work</h2></div></div>
          <div className="h5-copy"><p>Managing an Amazon catalogue involves more than adding keywords. Sellers need to keep product information accurate, explain important features clearly and review listing content as products, customer expectations and marketplace requirements change. A structured audit can make that work easier to organize.</p></div>
          <div className="h5-g3" style={{ marginTop: 18 }}>
            {audiences.map(([t, d]) => <article className="card h5-feat" key={t}><h3>{t}</h3><p>{d}</p></article>)}
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">A practical process</div><h2>How to improve an Amazon product listing</h2></div></div>
          <div className="h5-copy">
            {improve.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </section>

        <section className="h5-content h5-faq">
          <div className="h5-sh"><div><div className="eyebrow">Common questions</div><h2>Amazon listing SEO questions</h2></div></div>
          <details><summary>What is an Amazon ASIN analyzer?</summary><p>An ASIN analyzer reviews the product listing associated with an Amazon Standard Identification Number (ASIN). {config.appName} uses ASIN-based analysis to present listing checks, keyword observations and optimization recommendations.</p></details>
          <details><summary>Can {config.appName} guarantee first-page Amazon rankings?</summary><p>No. {config.appName} identifies listing optimization opportunities. It cannot guarantee first-page placement, a particular organic position, sales, conversions or lower advertising costs.</p></details>
          <details><summary>Does Amazon listing SEO mean adding as many keywords as possible?</summary><p>No. Keywords should be relevant to the product and used naturally in appropriate listing fields. Irrelevant or repetitive wording can make a listing harder to read and may not help shoppers.</p></details>
          <details><summary>Does {config.appName} automatically edit my Amazon listing?</summary><p>No. {config.appName} provides analysis and recommendations. Sellers remain responsible for reviewing suggestions and making any changes through their own Amazon seller account.</p></details>
          <details><summary>Is the {config.appName} listing score a prediction of sales or ranking?</summary><p>No. The score summarizes the checks included in the {config.appName} analysis. It is not an Amazon ranking score, sales forecast or guarantee of search performance.</p></details>
        </section>

        <section className="h5-content">
          <div className="card h5-cta">
            <div><div className="eyebrow">Start with an ASIN</div><h2>Find out what your listing could improve.</h2><p>Run a listing score check and explore the opportunities identified by {config.appName}.</p></div>
            <a className="cta" href="#check">Analyze an Amazon listing →</a>
          </div>
        </section>

        <section id="pricing">
          <div className="h5-sh"><div><div className="eyebrow">Simple pricing</div><h2>Pay for the reports you need.</h2><p>Score meters are free after sign-in. Full reports use credits. Prices include 18% GST, and a GST invoice is provided for every purchase.</p></div></div>
          <PricingCards packs={CREDIT_PACKS} max={MAX_QUANTITY} live={config.billingEnabled} />
          <p className="muted small" style={{ margin: 0 }}>{config.billingEnabled ? `Up to ${MAX_QUANTITY} packs in one order` : "Online payments are opening soon. Until then, full reports are free after sign-in"}</p>
        </section>

        <section className="h5-faq">
          <div className="h5-sh"><div><div className="eyebrow">Help centre</div><h2>Questions</h2></div></div>
          <details><summary>Is {config.appName} part of Amazon?</summary><p>No. {config.appName} is an independent listing analysis service and is not affiliated with Amazon.</p></details>
          <details><summary>Do you change my Amazon listing?</summary><p>No. {config.appName} provides analysis and recommendations. You decide whether to apply changes in Seller Central.</p></details>
          <details><summary>Which marketplaces are supported?</summary><p>amazon.in, amazon.com, amazon.co.uk, amazon.ae and amazon.de, with amazon.in rules (including FSSAI for food) checked in the most depth.</p></details>
          <details><summary>Whose listings are in the strip?</summary><p>Public Amazon listings we scored with the same meters you see. Your own checks are never shown there.</p></details>
        </section>
      </div>
    </main>
  );
}
