import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config, CREDIT_PACKS, rupees } from "@/lib/public-config";
import { AuthText } from "@/components/signed-in";
import { showcase } from "@/components/showcase-data";
import PublicSearch from "@/components/PublicSearch";
import FaqJsonLd from "@/components/FaqJsonLd";
import { TOOLS } from "@/components/tool";
import { ToolJsonLd } from "@/components/SiteJsonLd";
import LiveStrip from "@/components/LiveStrip";
import AutoRefresh from "@/components/AutoRefresh";
import ToolPrices from "@/components/ToolPrices";
import ReportShots from "@/components/ReportShots";
import BlockWindow from "@/components/home/BlockWindow";
import EndCard from "@/components/home/EndCard";
import still from "@/components/shots/blocks-amazon.webp";

export const metadata: Metadata = {
  title: `Free Amazon Listing Checker: Score Any ASIN | ${config.appName}`,
  description: "Check any Amazon listing free. Enter an ASIN for a score out of 100 on the title, bullet points, description, images and risky claims. No card needed.",
  alternates: { canonical: "/amazon-listing-checker" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", images: ["/opengraph-image"], title: `Free Amazon Listing Checker | ${config.appName}`, description: "Enter an ASIN and get a free listing score out of 100, with a meter for each part of the listing." },
};

const price = rupees(CREDIT_PACKS.find((p) => p.id === "single")?.pricePaise ?? 0);

/** The five free meters. Keep in step with the core's quick score: only what it really checks. */
const meters: [string, string][] = [
  ["Title", "Length against the marketplace limit (75 characters on amazon.in), banned characters, promotional words, repeated words and capitals."],
  ["Bullets", "How many you have, plus capitals, special characters, emojis, links, prices and warranty wording that Amazon doesn't allow there."],
  ["Description", "Length, and any price, link or contact details. Not scored when Amazon doesn't show a description."],
  ["Images & video", "How many images the listing has, and whether it has a video."],
  ["Rules & claims", "Medical wording, \"best\" or \"No. 1\" claims, \"organic\" and \"pure\", risky certification wording, and sizes that don't match."],
];

const compare: [string, string, string][] = [
  ["Score out of 100", "From 5 rule-based meters", "From 28 checkpoints"],
  ["Title, bullets and description", "Scored", "Scored, with each problem and its fix"],
  ["Paste-ready rewrite", "–", "Title, bullets, description and backend terms"],
  ["Keywords", "–", "Coverage, gaps and search positions"],
  ["Competitors", "–", "Comparison with similar products"],
  ["Images", "Number only", "What each image shows and what to change"],
  ["Conflicting facts", "Clear size and wording mismatches", "Checked across text, attributes and images"],
];

const bands: [string, string, string, string][] = [
  ["ok", "80–100", "Good", "The basics are in place. Look at keywords and images next."],
  ["warn", "60–79", "Needs work", "Fix these before you spend on ads."],
  ["bad", "0–59", "Poor or blocked", "Fix first. A serious rule break, such as a title over the limit, keeps the score below 50."],
];

const faqs: [string, string][] = [
  ["Is the Amazon Listing Analyzer really free?", "Yes. The listing score and its meters are free, and no card is needed. You sign in with Google or an email code so your checks are saved. A daily limit applies, and checking the same ASIN again within 24 hours shows the saved result."],
  ["Can I check a competitor's listing?", "Yes. Enter any ASIN that has a public product page on a supported marketplace. The checker only reads what Amazon shows publicly and never changes a listing."],
  ["Where do I find the ASIN?", "It is the 10-character code after /dp/ in the product page address. It also appears under Product details on the page and beside the product in Seller Central."],
  ["Why is the full report score different from the free score?", "They measure different things. The free score uses quick rule checks on the basics. The full report also reviews keywords, what the images show, claims, A+ content and conflicting facts, so it often finds problems the free check can't see, and its score can be lower."],
  ["Does a high score mean a high Amazon ranking?", "No. The score measures how well the listing follows the checks. Amazon ranking also depends on sales, price, reviews, stock and advertising."],
  ["Do you change my Amazon listing?", "No. You get the analysis and the suggested text. You decide what to change in Seller Central."],
  [`Is ${config.appName} part of Amazon?`, `No. ${config.appName} is an independent service and is not affiliated with Amazon.`],
  ["Which Amazon marketplaces can I check?", "amazon.in, amazon.com, amazon.co.uk, amazon.ae and amazon.de. The rules for amazon.in are checked in the most depth."],
];

export default async function AmazonListingChecker() {
  const data = await showcase();
  return (
    <main>
      <ToolJsonLd tool="amazon" description="Scores an Amazon listing by ASIN, with a paid full report covering keyword gaps, competitors and paste-ready text." />
      <FaqJsonLd items={faqs} />
      <AutoRefresh seconds={60} />
      <div className="h5">
        <section className="h5-hero">
          <div>
            <div className="eyebrow">{TOOLS.amazon.name}</div>
            <h1>Amazon Listing Checker: check any Amazon product listing <span>free.</span></h1>
            <p className="lead">Enter an ASIN to get a listing score out of 100, with a separate meter for the title, bullets, description, images and risky claims.</p>
            <div className="h5-check" id="check"><PublicSearch asinLookup={data.asinLookup} login="/login?tool=amazon" /></div>
            <p className="fine"><AuthText out="Free, no card needed. You'll sign in with Google or an email code to see the score." in="Free. No credit is used." /></p>
          </div>
          <BlockWindow tool="amazon" still={still} alt="Orange and dark blocks named after parts of an Amazon listing, such as product title, bullet points and keywords" live />
        </section>
        <section className="hs-gets">
          <h2>What does the free Amazon listing check include?</h2>
          <ul className="seo-ticks">
            <li>An overall score out of 100 (<Link href="/methodology">how it is worked out</Link>)</li>
            <li>A meter for each part of the listing</li>
            <li>Your own listing or a competitor&apos;s</li>
            <li>Every check saved in your history</li>
          </ul>
        </section>
      </div>

      <LiveStrip data={data} />

      <div className="h5">

        <section className="h5-content" id="checks">
          <div className="h5-sh"><div><div className="eyebrow">What it checks</div><h2>What does the free Amazon listing score check?</h2></div><p>The same rules for every listing, so two scores can be compared.</p></div>
          <div className="card tw"><table className="simple">
            <thead><tr><th>Meter</th><th>What is checked</th></tr></thead>
            <tbody>{meters.map(([a, b]) => <tr key={a}><td className="nowrap"><b>{a}</b></td><td>{b}</td></tr>)}</tbody>
          </table></div>
          <p className="muted small">See the exact limits in <Link href="/guides/amazon-in-listing-character-limits">Amazon.in listing character limits</Link>.</p>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Listing rules</div><h2>What are the Amazon product listing rules for amazon.in?</h2></div><p>The main title and bullet rules from Seller Central help.</p></div>
          <div className="h5-copy">
            <h3>Amazon product title guidelines</h3>
            <p>A title that breaks a rule can be rewritten by Amazon or suppressed.</p>
            <h4>What every title needs</h4>
            <p>At least the brand and the product type. A good order is brand, flavour or style, product type, key attribute, colour, size or pack count.</p>
            <h4>What to keep out of the title</h4>
            <h5>Extra length</h5>
            <p>The limit is 75 characters including spaces, for every product type except media.</p>
            <h5>Banned characters and words</h5>
            <h6>Characters</h6>
            <p>Leave out ! $ ? _ {"{ }"} ^ ¬ and ¦. Symbols such as # or * are allowed only in a real context, like a model number.</p>
            <h6>Words</h6>
            <p>Leave out promotional phrases such as &quot;free shipping&quot; and subjective words such as &quot;best seller&quot;. Don&apos;t use any word more than twice, including the brand name.</p>
            <h3>Amazon bullet point guidelines</h3>
            <p>Use at least 3 bullets; 5 is the usual practice. Start each with a capital letter and leave out emojis, links, contact details, refund promises and ALL CAPS.</p>
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Reading the score</div><h2>What is a good Amazon listing score?</h2></div><p>80 or more is good. 60 to 79 needs work. Below 60, fix the listing before you spend on ads.</p></div>
          <div className="card tw"><table className="simple">
            <thead><tr><th>Score</th><th>Meaning</th><th>What to do</th></tr></thead>
            <tbody>{bands.map(([cls, n, t, d]) => <tr key={n}><td className={`${cls} nowrap`}><b>{n}</b></td><td className="nowrap">{t}</td><td>{d}</td></tr>)}</tbody>
          </table></div>
        </section>

        <section>
          <div className="h5-sh"><div><div className="eyebrow">How it works</div><h2>How do I check an Amazon listing?</h2></div><p>Enter the ASIN, sign in with Google or an email code, and see the score. It is free.</p></div>
          <div className="h5-steps">
            <div><div className="num">01</div><h3>Enter the ASIN</h3><p>Pick the marketplace and type the 10-character code from the product page.</p></div>
            <div><div className="num">02</div><h3>Sign in</h3><p>Use Google or an email code. There is no password to create.</p></div>
            <div><div className="num">03</div><h3>See the score</h3><p>The live listing is read from Amazon and scored. After you edit it, check again the next day.</p></div>
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Free or full</div><h2>How does the free listing score compare with the full report?</h2></div><p>The free score shows where a listing is weak. The full report shows what to change.</p></div>
          <div className="card tw"><table className="simple">
            <thead><tr><th>Area</th><th>Free score</th><th>Full report, {price} per ASIN</th></tr></thead>
            <tbody>{compare.map(([a, b, c]) => <tr key={a}><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table></div>
          <div className="h5-actions"><Link className="btn2" href="/amazon-listing-optimization">How to optimize a listing</Link></div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Sample report</div><h2>What does the full report look like?</h2></div><p>Two sections from a real full report. These are in the paid report, not the free score.</p></div>
          <ReportShots tool="amazon" />
          <div className="h5-actions"><Link className="btn2" href="/sample">Open the full sample report</Link></div>
        </section>

        <section id="pricing">
          <div className="h5-sh"><div><div className="eyebrow">Pricing</div><h2>How much does the full report cost?</h2></div><p>A full report is {price} per ASIN, and the score is free. Prices include 18% GST. No subscription, and credits don&apos;t expire.</p></div>
          <ToolPrices tool="amazon" />
        </section>

        <section className="h5-content h5-faq">
          <div className="h5-sh"><div><div className="eyebrow">Questions</div><h2>Amazon Listing Analyzer questions</h2></div></div>
          {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        <EndCard title="Check your first listing now." text="All you need is the ASIN."><a className="cta" href="#check">Check an ASIN →</a></EndCard>
      </div>
    </main>
  );
}
