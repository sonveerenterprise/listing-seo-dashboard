import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config, CREDIT_PACKS, rupees } from "@/lib/public-config";
import { showcase } from "@/components/showcase-data";
import PublicSearch from "@/components/PublicSearch";
import FaqJsonLd from "@/components/FaqJsonLd";
import BlockWindow from "@/components/home/BlockWindow";
import EndCard from "@/components/home/EndCard";
import still from "@/components/shots/blocks-amazon.webp";
import { PageJsonLd } from "@/components/SiteJsonLd";

export const metadata: Metadata = {
  title: `Amazon Listing Optimization Tool for India | ${config.appName}`,
  description: "Enter an ASIN to audit your title, bullets, keywords and listing rules, and get paste-ready fixes for your Amazon product page.",
  alternates: { canonical: "/amazon-listing-optimization" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", images: ["/opengraph-image"], title: `Amazon Listing Optimization Tool | ${config.appName}`, description: "ASIN-based Amazon SEO audit with keyword gaps, rule checks and paste-ready fixes." },
};

const price = rupees(CREDIT_PACKS.find((p) => p.id === "single")?.pricePaise ?? 0);

const factors: [string, string][] = [
  ["Title", "Brand, product type, key attribute and size within the category's character limit, with no promotional words or banned characters."],
  ["Bullet points", "Benefits and specifications shoppers search for, one idea per bullet, readable on mobile."],
  ["Keywords", "Search terms buyers actually use, placed in the title, bullets and backend search terms without repetition or stuffing."],
  ["Product description and A+ content", "Supporting details, use cases and answers to common buyer questions."],
  ["Category style guide rules", "Amazon's category style guides set title length, capitalisation, units and claims. Breaking them can suppress a listing."],
  ["Catalogue completeness", "Filled attributes such as size, colour, material and item form help a product show in filters and refinements."],
];

const faqs: [string, string][] = [
  ["What is Amazon listing optimization?", "Amazon listing optimization is improving a product detail page (title, bullet points, description, images, keywords and attributes) so it shows up for the right searches and persuades shoppers to buy. It is the main lever of Amazon SEO."],
  ["How does Amazon SEO work?", "Amazon's search ranks products that are relevant to the shopper's search terms and likely to sell. Relevance comes from the words in your listing and backend keywords; sales history, conversion rate, price and availability also matter. A well-written, rule-compliant listing improves relevance and conversion."],
  ["How do I rank higher on Amazon?", "Use the search terms buyers type in your title and bullets, follow your category's style guide, complete every relevant attribute, use clear images and keep the product in stock at a competitive price. Then measure and update the listing as search terms change."],
  [`What does the ${config.appName} Amazon SEO tool check?`, `Enter any ASIN to see a free listing score. The full report (${price} per ASIN) covers title, bullets and description, keyword coverage and gaps, category rule and formatting checks, catalogue completeness, and paste-ready corrections for Seller Central.`],
  ["Is it an Amazon keyword tool?", "Yes, for your own listing. The report shows the relevant search terms found for your product, which ones your listing already covers, and which are missing, so you can add them in the right fields."],
  ["Which Amazon marketplace is supported?", "Amazon.in is the main marketplace. The checks available depend on the listing data Amazon shows for the ASIN."],
];

export default async function AmazonListingOptimization() {
  const data = await showcase();
  return (
    <main>
      <PageJsonLd path="/amazon-listing-optimization" name="Amazon Listing Optimization Tool for India" description="Enter an ASIN to audit your title, bullets, keywords and listing rules, and get paste-ready fixes for your Amazon product page." />
      <FaqJsonLd items={faqs} />
      <div className="h5">
        <section className="h5-hero">
          <div>
            <div className="eyebrow">Amazon SEO tool</div>
            <h1>Amazon listing optimization that helps you <span>rank and convert.</span></h1>
            <p className="lead">Enter your ASIN to get a free listing score. The full Amazon SEO report checks your title, bullet points, keywords and category rules, and gives you paste-ready fixes.</p>
            <div className="h5-check"><PublicSearch asinLookup={data.asinLookup} login="/login?tool=amazon" /></div>
            <div className="h5-actions"><Link className="btn2" href="/sample">See a sample report</Link><Link className="btn2" href="/amazon-listing-checker#pricing">Pricing</Link></div>
            <p className="fine"><Link href="/amazon-listing-checker">Free score</Link> for any ASIN. Full report {price} per ASIN, including GST.</p>
          </div>
          <BlockWindow tool="amazon" still={still} alt="Orange and dark blocks named after parts of an Amazon listing, such as product title, bullet points and keywords" live />
        </section>
        <section className="hs-gets">
          <h2>What the report gives you</h2>
          <ul className="seo-ticks">
            <li>A listing score with a breakdown</li>
            <li>Priority findings, most important first</li>
            <li>Keyword coverage and missing search terms</li>
            <li>Category style guide and formatting checks</li>
            <li>Paste-ready title, bullets and description</li>
          </ul>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Ranking on Amazon</div><h2>What affects ranking on Amazon</h2></div><p>The listing factors you control, and what a good listing does with each.</p></div>
          <div className="card tw"><table className="simple">
            <thead><tr><th>Listing factor</th><th>What a well-optimized listing does</th></tr></thead>
            <tbody>{factors.map(([a, b]) => <tr key={a}><td className="nowrap"><b>{a}</b></td><td>{b}</td></tr>)}</tbody>
          </table></div>
          <p className="muted small">Sales history, price, reviews, stock and advertising also influence ranking. A clear, compliant listing helps every one of them convert better.</p>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Amazon keyword research</div><h2>Find the keywords your listing is missing</h2></div></div>
          <div className="h5-copy">
            <p>Most listings lose search traffic because shoppers&apos; words are not in the listing. The report collects the relevant search terms for your product, shows which ones your title, bullets and backend fields already cover, and lists the gaps.</p>
            <p>Each recommendation says where the keyword belongs, so you can add it naturally instead of stuffing the title.</p>
          </div>
        </section>

        <section>
          <div className="h5-sh"><div><div className="eyebrow">How it works</div><h2>Optimize an Amazon listing in three steps</h2></div></div>
          <div className="h5-steps">
            <div><div className="num">01</div><h3>Enter an ASIN</h3><p>Get a free listing score in seconds.</p></div>
            <div><div className="num">02</div><h3>Unlock the full audit</h3><p>Keyword gaps, rule checks and priority findings for that ASIN.</p></div>
            <div><div className="num">03</div><h3>Update Seller Central</h3><p>Copy the paste-ready corrections and download the report.</p></div>
          </div>
        </section>

        <section className="h5-content h5-faq">
          <div className="h5-sh"><div><div className="eyebrow">Amazon SEO questions</div><h2>Amazon listing optimization questions</h2></div></div>
          {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        <EndCard small="Start with the free score" title="See how your listing scores today." text="Enter an ASIN and get a score for each part of the listing."><Link className="cta" href="/amazon-listing-checker">Free listing checker →</Link></EndCard>
      </div>
    </main>
  );
}
