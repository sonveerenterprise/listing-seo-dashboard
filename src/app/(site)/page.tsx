import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config, CREDIT_PACKS, rupees } from "@/lib/public-config";
import { currentUserId } from "@/lib/session";
import FaqJsonLd from "@/components/FaqJsonLd";
import { OrganizationJsonLd } from "@/components/SiteJsonLd";
import Icon from "@/components/Icon";
import { TOOLS, type Tool } from "@/components/tool";
import { GUIDES } from "./guides/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Amazon Listing Analyzer & FSSAI Label Checker | ${config.appName}`,
  description: "Get a free score for an Amazon listing by ASIN, or check a food label against the FSSAI labelling rules. Pay per report, no subscription.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", images: ["/opengraph-image"], title: `Amazon Listing Analyzer & FSSAI Label Checker | ${config.appName}`, description: "Check an Amazon listing by ASIN, or check a food label against the FSSAI rules." },
};

const price = (id: string) => rupees(CREDIT_PACKS.find((p) => p.id === id)?.pricePaise ?? 0);

const products: { tool: Tool; icon: string; text: string; points: string[]; price: string; action: string; sample: string }[] = [
  { tool: "amazon", icon: "find", text: "Enter an ASIN to see how the listing scores and what is holding it back.", points: ["Free listing score out of 100", "Keyword gaps and competitor comparison", "Paste-ready title, bullets and description"], price: `Free score. Full report ${price("single")} per ASIN.`, action: "Analyze a listing", sample: "/sample" },
  { tool: "fssai", icon: "shield", text: "Upload photos of your food label and check it before you print or sell.", points: ["Findings with FSSAI regulation numbers", "Missing declarations and ingredient errors", "Fix list for your designer"], price: `${price("label1")} per label check.`, action: "Check a label", sample: "/sample/label" },
];

const amazonChecks: [string, string, string][] = [
  ["pen", "Title, bullets and description", "Length limits, banned characters, promotional words and missing details."],
  ["key", "Amazon keywords", "Search terms buyers use, which ones your listing covers and which are missing."],
  ["scale", "Competitors", "How your listing compares with similar products on Amazon."],
  ["audit", "Images, claims and facts", "What your images show, risky claims, and details that contradict each other."],
];
const labelChecks: [string, string, string][] = [
  ["doc", "Mandatory declarations", "Name, ingredients, nutrition, net quantity, dates, licence number and more."],
  ["shield", "Logos and font sizes", "FSSAI logo, veg or non-veg symbol, and minimum letter heights for your pack size."],
  ["tri", "Ingredients and allergens", "Ingredient order, additive names and the \"Contains\" statement."],
  ["pen", "Label claims", "Words such as \"natural\", \"sugar free\" and \"healthy\" that need support."],
];

const needs: [string, Tool][] = [
  ["Your product does not show up in Amazon search", "amazon"],
  ["You are writing or rewriting a title and bullet points", "amazon"],
  ["You want to compare your listing with a competitor", "amazon"],
  ["You are about to print a new food label", "fssai"],
  ["You are not sure your pack has every FSSAI declaration", "fssai"],
  ["You want to use a health or nutrition claim on a pack", "fssai"],
];

const faqs: [string, string][] = [
  [`What is ${config.appName}?`, `${config.appName} is an online service for sellers and food brands in India. It has two separate tools: the Amazon Listing Analyzer, which scores an Amazon product page by ASIN, and the FSSAI Label Checker, which checks food label photos against the FSSAI labelling rules.`],
  ["Do I need to buy both tools?", "No. Use only the one you need. ASIN credits pay for listing reports and label check credits pay for label checks. Each balance is kept separately."],
  ["Do I need two accounts?", "No. One sign-in opens both tools. Each tool has its own page, menu, credits and saved reports."],
  ["What can I try for free?", "The Amazon listing score is free for any ASIN on a supported marketplace. You can also open a sample listing report and a sample label report without signing in."],
  ["Is there a monthly subscription?", "No. You pay per report, in rupees including GST, and credits do not expire."],
  [`Is ${config.appName} part of Amazon or FSSAI?`, `No. ${config.appName} is an independent service. A label check is not an FSSAI approval, and a listing score does not guarantee an Amazon ranking.`],
];

/** Home: explains both tools for search and first-time visitors, then sends each visitor to one tool's own page. */
export default async function Home() {
  const signedIn = Boolean(await currentUserId());
  const go = (t: Tool) => (signedIn ? TOOLS[t].home : TOOLS[t].page);
  const checks = (list: [string, string, string][]) => (
    <div className="h5-checks">{list.map(([icon, t, d]) => <article className="h5-ci" key={t}><span className="fi"><Icon name={icon} /></span><div><b>{t}</b><p>{d}</p></div></article>)}</div>
  );
  return (
    <main>
      <OrganizationJsonLd />
      <FaqJsonLd items={faqs} />
      <div className="h5">
        <section>
          <div className="home-head">
            <div className="eyebrow">For Amazon sellers and food brands in India</div>
            <h1>Amazon Listing Analyzer and <span>FSSAI Label Checker</span></h1>
            <p className="lead">Two separate tools. One checks your Amazon product page and shows how to improve it. The other checks your food label against the FSSAI rules and lists what to fix.</p>
          </div>
          <div className="pf-products">
            {products.map((c) => (
              <article className={`card pf-card${c.tool === "fssai" ? " food" : ""}`} key={c.tool}>
                <span className="pf-icon"><Icon name={c.icon} /></span>
                <h2>{TOOLS[c.tool].name}</h2>
                <p className="pf-desc">{c.text}</p>
                <ul className="seo-ticks">{c.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <div className="pf-actions"><Link className="cta" href={go(c.tool)}>{c.action} →</Link><Link className="btn2" href={c.sample}>Sample report</Link></div>
                <p className="pf-price">{c.price}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Amazon listing SEO</div><h2>Check your Amazon listing by ASIN</h2></div></div>
          <div className="h5-copy"><p>Shoppers find a product on Amazon through the words in its listing, and they buy when the page answers their questions. The Amazon Listing Analyzer reads the live product page, scores it and shows which parts need work. It covers amazon.in, amazon.com, amazon.co.uk, amazon.ae and amazon.de, with the most detailed rules for amazon.in.</p></div>
          {checks(amazonChecks)}
          <p className="home-more"><Link href={TOOLS.amazon.page}>About the Amazon Listing Analyzer →</Link></p>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">FSSAI label compliance</div><h2>Check your food label against the FSSAI rules</h2></div></div>
          <div className="h5-copy"><p>Packaged food sold in India must follow the Food Safety and Standards (Labelling and Display) Regulations, 2020. A missing declaration or a wrong logo size can mean printing the pack again. The FSSAI Label Checker reads photos of your label and reports each problem with its regulation number and the fix.</p></div>
          {checks(labelChecks)}
          <p className="home-more"><Link href={TOOLS.fssai.page}>About the FSSAI Label Checker →</Link></p>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><h2>Which tool do you need?</h2></div></div>
          <div className="card tw"><table className="simple">
            <thead><tr><th>Your situation</th><th>Use</th></tr></thead>
            <tbody>{needs.map(([s, t]) => <tr key={s}><td>{s}</td><td><Link href={TOOLS[t].page}>{TOOLS[t].name}</Link></td></tr>)}</tbody>
          </table></div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><h2>Separate credits and reports</h2></div><p>Buy only what you use. Prices include 18% GST, and credits don&apos;t expire.</p></div>
          <div className="card tw"><table className="simple">
            <thead><tr><th>Compare</th><th>{TOOLS.amazon.name}</th><th>{TOOLS.fssai.name}</th></tr></thead>
            <tbody>
              <tr><td><b>You provide</b></td><td>An ASIN</td><td>Up to 5 label photos</td></tr>
              <tr><td><b>Credit type</b></td><td>ASIN credit: 1 per full report</td><td>Label check credit: 1 per label</td></tr>
              <tr><td><b>Price</b></td><td>{price("single")}, or {price("pack5")} for 5</td><td>{price("label1")}</td></tr>
              <tr><td><b>Free to try</b></td><td>Listing score</td><td>Sample report</td></tr>
              <tr><td><b>Sample</b></td><td><Link href="/sample">Sample listing report</Link></td><td><Link href="/sample/label">Sample label report</Link></td></tr>
            </tbody>
          </table></div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><h2>Free guides</h2></div><Link className="btn2" href="/guides">All guides</Link></div>
          <ul className="seo-ticks">{GUIDES.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}>{g.title}</Link></li>)}</ul>
        </section>

        <section className="h5-content h5-faq">
          <div className="h5-sh"><div><h2>Questions</h2></div></div>
          {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      </div>
    </main>
  );
}
