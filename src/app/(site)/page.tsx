import Link from "next/link";
import { publicConfig as config, CREDIT_PACKS, MAX_QUANTITY } from "@/lib/public-config";
import LiveStrip from "@/components/LiveStrip";
import AutoRefresh from "@/components/AutoRefresh";
import PricingCards from "@/components/PricingCards";
import { showcase } from "@/components/showcase-data";
import PendingCheck from "@/components/PendingCheck";
import { currentUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

/** The six groups of the Listing SEO Score and what each checks (same weights as the scoring model). */
const pillars = [
  ["25", "Search visibility", "Your main search words in the title and highlights, and whether Amazon has indexed them"],
  ["20", "Rule compliance", "Title length, banned words and characters, bullet format, category style guide"],
  ["20", "Conversion copy", "Bullets that answer what buyers ask, in the order they ask it"],
  ["15", "Catalogue completeness", "Attributes filled with values that match the real product"],
  ["10", "Claims and trust", "Health, \"organic\", \"best\" and other claims that need proof"],
  ["10", "AI shopping readiness", "Facts Rufus and Alexa can quote when a shopper asks a question"],
];

const why = [
  ["Missing search words", "Shoppers search with words your title and bullets never use, so Amazon never matches you", "measures real searches and adds the missing words"],
  ["Words Amazon ignores", "A word can sit in your listing and still not be indexed for your ASIN", "tests each word and tells you where to put it"],
  ["Rule breaks", "Long titles, banned words or risky claims can get a listing hidden or suppressed", "flags each one with a safe rewrite"],
  ["Weaker than rivals", "Competitors with clearer titles, more images, video or A+ win the click", "compares you with similar products on the same search"],
];

const steps = [
  ["01", "Enter your ASIN", "Sign in with Google and see 5 score meters for title, bullets, description, images and rules"],
  ["02", "Unlock the full report", "Keyword ranks, competitors and every problem with its fix, ready in about 5 minutes"],
  ["03", "Paste into Seller Central", "Title, highlights, 5 bullets, description and search terms, each checked for length and claims"],
];

const finds = [
  ["Blocker", "bad", "Risky claims", "Health, \"organic\", \"best\" or \"100% pure\" wording without proof, including in attributes and A+ where sellers rarely look"],
  ["Blocker", "bad", "Contradictions", "The title says one size or material and the attributes or images say another"],
  ["Wrong value", "warn", "Impossible details", "Weights, sizes or pack counts that cannot be right, like a box lighter than the product inside it"],
  ["Risk", "", "Suppression risk", "Titles over the 75-character limit on amazon.in, repeated words and banned characters"],
  ["Missed sale", "", "Unanswered questions", "Bullets that skip what buyers compare: size, use, what is inside, how long it lasts"],
];

export default async function Home() {
  const [data, userId] = await Promise.all([showcase(), currentUserId()]);
  return (
    <main>
      <AutoRefresh seconds={60} />
      <LiveStrip data={data} />
      <div className="home">
        {userId && <PendingCheck asinLookup={data.asinLookup} />}

        <section className="hero2">
          <div className="copy">
            <h1>See why your Amazon listing isn&apos;t ranking, <em>and paste the fix</em></h1>
            <p>For sellers in any category. Enter an ASIN and {config.appName} reads the live listing, checks it against Amazon&apos;s listing rules, measures where it ranks for real shopper searches and writes the corrected title, bullets and search terms.</p>
            <div className="actions">
              <Link className="cta" href={userId ? "/app" : "/login"}>Check your ASIN</Link>
              <Link className="btn2" href="/sample">See a sample report</Link>
            </div>
            {config.billingEnabled && <p className="fine">Score meters are free. A full report is 1 credit.</p>}
          </div>
          <figure className="scorecard">
            <div className="hd"><b>Your Listing SEO Score</b><span className="muted small">28 checks · 100 points</span></div>
            {pillars.map(([n, t, d]) => (
              <div className="r" key={t}><span className="n">{n}</span><div><b>{t}</b><br /><span>{d}</span></div></div>
            ))}
            <figcaption>The six groups add up to your score. Checks that need data Amazon doesn&apos;t show are left out, so they never count against you</figcaption>
          </figure>
        </section>

        <section className="split" id="how">
          <div className="intro">
            <h2>Why listings don&apos;t rank</h2>
            <p>Amazon shows a product for a search only when it understands the product matches. That understanding comes from your listing</p>
          </div>
          <div className="body why">
            {why.map(([t, d, fix]) => (
              <div key={t}><b>{t}</b><span>{d}</span><em>{config.appName} {fix}</em></div>
            ))}
          </div>
        </section>

        <section style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <h2 className="h2big">How it works</h2>
          <ol className="steps">
            {steps.map(([n, t, d]) => <li key={n}><span className="n">{n}</span><b>{t}</b><span>{d}</span></li>)}
          </ol>
        </section>

        <section className="split">
          <div className="intro">
            <h2>What it finds</h2>
            <p>The problems that most often keep a listing off page 1, in every category</p>
          </div>
          <div className="body findlist">
            {finds.map(([tag, tone, t, d]) => (
              <div key={t}><span className={`t ${tone}`}>{tag}</span><div><b>{t}</b><p>{d}</p></div></div>
            ))}
          </div>
        </section>

        <section id="pricing" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="h2big">Pricing</h2>
          <p className="muted" style={{ margin: 0 }}>Score meters are free after sign-in. Pay only for full reports. Prices include GST</p>
          <PricingCards packs={CREDIT_PACKS} max={MAX_QUANTITY} live={config.billingEnabled} />
          <p className="muted small" style={{ margin: 0 }}>{config.billingEnabled ? `Up to ${MAX_QUANTITY} packs in one order` : "Online payments are opening soon. Until then, full reports are free after sign-in"}</p>
        </section>

        <section className="faq" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="h2big">Questions</h2>
          <details><summary>Is {config.appName} part of Amazon?</summary><p className="muted">No. It&apos;s an independent service and isn&apos;t affiliated with Amazon.</p></details>
          <details><summary>Do you change my listing?</summary><p className="muted">No. You copy the fixed text and update Seller Central yourself.</p></details>
          <details><summary>Which marketplaces?</summary><p className="muted">amazon.in first, including FSSAI rules for food listings.</p></details>
          <details><summary>Whose listings are in the strip?</summary><p className="muted">Public Amazon listings we scored with the same meters you see. Your own checks are never shown there.</p></details>
        </section>
      </div>
    </main>
  );
}
