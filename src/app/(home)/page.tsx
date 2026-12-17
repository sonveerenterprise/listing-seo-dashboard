/// <reference types="next/image-types/global" />
import Link from "next/link";
import type { Metadata } from "next";
import "@/components/home/theme.css";
import "./home.css";
import { publicConfig as config, CREDIT_PACKS, rupees } from "@/lib/public-config";
import { AuthLink } from "@/components/signed-in";
import FaqJsonLd from "@/components/FaqJsonLd";
import { OrganizationJsonLd } from "@/components/SiteJsonLd";
import { TOOLS, type Tool } from "@/components/tool";
import { showcase } from "@/components/showcase-data";
import PublicSearch from "@/components/PublicSearch";
import HomeHeader from "@/components/home/HomeHeader";
import HomeTicker from "@/components/home/HomeTicker";
import FootPanel from "@/components/home/FootPanel";
import HomeWork from "@/components/home/HomeWork";
import HomeMotion from "@/components/home/HomeMotion";
import labelReport from "@/components/shots/home-label-report.webp";
import fixList from "@/components/shots/home-fix-list.webp";
import claimsShot from "@/components/shots/home-claims.webp";
import heroWide from "@/components/shots/home-hero-wide.webp";
import heroPhone from "@/components/shots/home-hero-phone.webp";
import houseWide from "@/components/shots/home-house-wide.webp";
import housePhone from "@/components/shots/home-house-phone.webp";
import { GUIDES } from "../(site)/guides/data";

// Rendered when asked for, like the other public pages: no cookies here, the page is cached and the same for everyone.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Amazon Listing Analyzer & FSSAI Label Checker | ${config.appName}`,
  description: "Get a free score for an Amazon listing by ASIN, or check a food label against the FSSAI labelling rules. Pay per report, no subscription.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", images: ["/opengraph-image"], title: `Amazon Listing Analyzer & FSSAI Label Checker | ${config.appName}`, description: "Check an Amazon listing by ASIN, or check a food label against the FSSAI rules." },
};

const price = (id: string) => rupees(CREDIT_PACKS.find((p) => p.id === id)?.pricePaise ?? 0);

type ToolCard = { tool: Tool; topic: string; title: string; text: string; intro: string; checks: [string, string][]; points: string[]; price: string; action: string; sample: string };
const tools: ToolCard[] = [
  {
    tool: "amazon", topic: "Amazon listing SEO", title: "Check your Amazon listing by ASIN",
    text: "Enter an ASIN to see how the listing scores and what is holding it back.",
    intro: "Shoppers find a product on Amazon through the words in its listing, and they buy when the page answers their questions. The Amazon Listing Analyzer reads the live product page, scores it and shows which parts need work. It covers amazon.in, amazon.com, amazon.co.uk, amazon.ae and amazon.de, with the most detailed rules for amazon.in.",
    checks: [
      ["Title, bullets and description", "Length limits, banned characters, promotional words and missing details."],
      ["Amazon keywords", "Search terms buyers use, which ones your listing covers and which are missing."],
      ["Competitors", "How your listing compares with similar products on Amazon."],
      ["Images, claims and facts", "What your images show, risky claims, and details that contradict each other."],
    ],
    points: ["Free listing score out of 100", "Keyword gaps and competitor comparison", "Paste-ready title, bullets and description"],
    price: `Free score. Full report ${price("single")} per ASIN.`, action: "Analyze a listing", sample: "/sample",
  },
  {
    tool: "fssai", topic: "FSSAI label compliance", title: "Check your food label against the FSSAI rules",
    text: "Upload photos of your food label and check it before you print or sell.",
    intro: "Packaged food sold in India must follow the Food Safety and Standards (Labelling and Display) Regulations, 2020. A missing declaration or a wrong logo size can mean printing the pack again. The FSSAI Label Checker reads photos of your label and reports each problem with its regulation number and the fix.",
    checks: [
      ["Mandatory declarations", "Name, ingredients, nutrition, net quantity, dates, licence number and more."],
      ["Logos and font sizes", "FSSAI logo, veg or non-veg symbol, and minimum letter heights for your pack size."],
      ["Ingredients and allergens", "Ingredient order, additive names and the \"Contains\" statement."],
      ["Label claims", "Words such as \"natural\", \"sugar free\" and \"healthy\" that need support."],
    ],
    points: ["Findings with FSSAI regulation numbers", "Missing declarations and ingredient errors", "Fix list for your designer"],
    price: `${price("label1")} per label check.`, action: "Check a label", sample: "/sample/label",
  },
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

/** Lines of a large heading, revealed one by one as they scroll into view. */
const Lines = ({ of }: { of: string[] }) => <>{of.map((l, i) => <span className="x-ln" key={l}><span>{l}{i < of.length - 1 && " "}</span></span>)}</>;

/**
 * Home: explains both tools for search and first-time visitors, then sends each visitor to one tool's own page.
 * All text is in the HTML. components/home adds the movement and, on computers, the 3D; everyone else gets pictures.
 */
export default async function Home() {
  const { asinLookup } = await showcase();
  return (
    <div className="hx" id="top">
      <OrganizationJsonLd />
      <FaqJsonLd items={faqs} />
      <HomeHeader appName={config.appName}><HomeTicker facts={["Free listing score out of 100", `Full report ${price("single")} per ASIN`, `Label check ${price("label1")}, GST included`, "Independent of Amazon and FSSAI"]} /></HomeHeader>
      <canvas className="x-ribbon" aria-hidden="true" />
      <div className="x-rider" aria-hidden="true"><img src={fixList.src} alt="" loading="lazy" /><span className="x-rl">Fix list, most important first</span></div>
      <div className="x-gauge x-mono" aria-hidden="true"><span className="x-gnum">000</span><span className="x-trk"><i /></span></div>

      <main>
        <section className="x-hero">
          <div className="x-win" style={{ backgroundImage: `url("${heroWide.blurDataURL}")` }}>
            <picture>
              <source media="(max-width: 760px), (max-aspect-ratio: 1/1)" srcSet={heroPhone.src} width={heroPhone.width} height={heroPhone.height} />
              <img className="x-still" src={heroWide.src} width={heroWide.width} height={heroWide.height} alt="A loose pile of blocks named after parts of an Amazon listing and an FSSAI food label" fetchPriority="high" />
            </picture>
            <canvas aria-hidden="true" />
            <div className="x-corner x-mono">Orange + dark: Amazon · White + sky: FSSAI</div>
            <div className="x-hint x-mono" aria-hidden="true"><span><b />push</span><span>click to scatter</span></div>
          </div>
          <div className="x-tab">
            <h1><span className="x-k">Amazon Listing Analyzer and FSSAI Label Checker </span><span>Amazon listings and </span><span>food labels, <em>checked.</em></span></h1>
            <PublicSearch asinLookup={asinLookup} login="/login?tool=amazon" />
            <p className="x-asinn">Free listing score out of 100. Food label? <AuthLink out={TOOLS.fssai.page} in={TOOLS.fssai.home}>Check a label</AuthLink></p>
          </div>
          <div className="x-hrow x-mono">
            <div><span className="x-bk x-o" />{TOOLS.amazon.name}</div>
            <div><span className="x-bk" />{TOOLS.fssai.name}</div>
            <div><span className="x-bk" />For sellers and food brands in India</div>
            <div className="x-scroll">Scroll <i /></div>
          </div>
        </section>

        <section className="x-stmt">
          <h2 className="x-big x-rv"><Lines of={["Find what", "is loose."]} /></h2>
          <div className="x-cols">
            <div className="x-stmt-spacer"><img className="x-rider-still" src={fixList.src} width={fixList.width} height={fixList.height} alt="Fix list from the sample FSSAI label report" loading="lazy" /></div>
            <div className="x-txt x-rv">
              <p className="x-lead x-fade">Two separate tools. One checks your Amazon product page and shows how to improve it. The other checks your food label against the FSSAI rules and lists what to fix.</p>
              <a href="#reports" className="x-pill x-fade"><i />See what is inside</a>
            </div>
          </div>
        </section>

        <section className="x-reel" aria-label="Sample report">
          <div className="x-stick">
            <div className="x-words x-k" aria-hidden="true"><span className="x-wd">Sample</span><span className="x-wd">report</span></div>
            <Link className="x-card" href="/sample/label" aria-label="Open the sample label report"><img className="x-pan" src={labelReport.src} width={labelReport.width} height={labelReport.height} alt="The sample FSSAI label report, from the verdict to the claims check" loading="lazy" decoding="async" /></Link>
            <div className="x-words x-w" aria-hidden="true"><span className="x-wd">Sample</span><span className="x-wd">report</span></div>
            <div className="x-playb" aria-hidden="true"><span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>Open</span></div>
            {[0, 1, 2, 3].map((i) => <i className="x-tmark" key={i} />)}
            <div className="x-meta"><span>Example product, fictional</span><span>Verdict, fix list, findings, claims</span></div>
          </div>
        </section>

        <HomeWork />

        <section className="x-stmt2">
          <h2 className="x-big x-rv"><Lines of={["Every problem", "comes with", "its fix."]} /></h2>
          <div className="x-cols">
            <div><div className="x-minicard x-fade"><img src={claimsShot.src} width={claimsShot.width} height={claimsShot.height} alt="Claims check from the sample FSSAI label report" loading="lazy" /><span className="x-mono">Claims check: sample label</span></div></div>
            <div className="x-txt x-rv">
              <p className="x-lead x-fade">The free listing score shows where a page is weak. The full report covers 28 checkpoints and adds a paste-ready title, bullets, description and backend terms, plus keyword gaps and similar products.</p>
              <p className="x-lead x-fade">The label report gives the FSSAI regulation number for each finding, checks claims such as “natural” or “healthy”, and ends with a fix list you can hand to your designer.</p>
            </div>
          </div>
        </section>

        <div className="x-info" id="tools">
          <div className="x-tools">
            {tools.map((c) => (
              <section className={c.tool === "fssai" ? "x-tool x-food" : "x-tool"} key={c.tool}>
                <p className="x-name"><i />{TOOLS[c.tool].name} <span>{c.topic}</span></p>
                <h2>{c.title}</h2>
                <p>{c.text}</p>
                <p>{c.intro}</p>
                <ul className="x-checks">{c.checks.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
                <ul className="x-gets">{c.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <div className="x-acts"><AuthLink className="x-btn" out={TOOLS[c.tool].page} in={TOOLS[c.tool].home}>{c.action}</AuthLink><Link className="x-btn x-line" href={c.sample}>Sample report</Link></div>
                <p className="x-price">{c.price}</p>
                <Link className="x-more" href={TOOLS[c.tool].page}>About the {TOOLS[c.tool].name}</Link>
              </section>
            ))}
          </div>

          <section className="x-split">
            <div className="x-side"><h2 className="x-h">Which tool do you need?</h2></div>
            <ul className="x-rows">{needs.map(([s, t]) => <li key={s}><Link href={TOOLS[t].page}>{s}<b className={t === "fssai" ? "x-f" : undefined}>{TOOLS[t].name}</b></Link></li>)}</ul>
          </section>

          <section className="x-split">
            <div className="x-side"><h2 className="x-h">Separate credits and reports</h2><p className="x-lead">Buy only what you use. Prices include 18% GST, and credits don&apos;t expire.</p></div>
            <table className="x-tbl">
              <thead><tr><th scope="col">Compare</th><th scope="col">{TOOLS.amazon.name}</th><th scope="col">{TOOLS.fssai.name}</th></tr></thead>
              <tbody>
                <tr><th scope="row">You provide</th><td>An ASIN</td><td>Up to 5 label photos</td></tr>
                <tr><th scope="row">Credit type</th><td>ASIN credit: 1 per full report</td><td>Label check credit: 1 per label</td></tr>
                <tr><th scope="row">Price</th><td>{price("single")}, or {price("pack5")} for 5</td><td>{price("label1")}</td></tr>
                <tr><th scope="row">Free to try</th><td>Listing score</td><td>Sample report</td></tr>
                <tr><th scope="row">Sample</th><td><Link href="/sample">Sample listing report</Link></td><td><Link href="/sample/label">Sample label report</Link></td></tr>
              </tbody>
            </table>
          </section>

          <section className="x-split">
            <div className="x-side"><h2 className="x-h">Free guides</h2><Link className="x-btn x-line" href="/guides">All guides</Link></div>
            <ul className="x-rows">{GUIDES.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}>{g.title}</Link></li>)}</ul>
          </section>

          <section className="x-split">
            <div className="x-side"><h2 className="x-h">Questions</h2></div>
            <div className="x-faq">{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </section>
        </div>

        <section className="x-fin">
          <div className="x-stick">
            <picture>
              <source media="(max-width: 760px), (max-aspect-ratio: 1/1)" srcSet={housePhone.src} width={housePhone.width} height={housePhone.height} />
              <img className="x-fstill" src={houseWide.src} width={houseWide.width} height={houseWide.height} alt="The same blocks stacked into a small house" loading="lazy" decoding="async" />
            </picture>
            <canvas aria-hidden="true" />
            <div className="x-vig" />
            <div className="x-kin" aria-hidden="true"><div className="x-blk">{["Same pieces.", "Better order.", "One block at a time"].map((l) => <div key={l}>{l.split(" ").map((w, i) => <span key={w}>{i > 0 && " "}<span className="x-kw">{w}</span></span>)}</div>)}</div></div>
            <div className="x-end"><h2>Fifty-eight blocks. <br />One <em>solid product.</em></h2><p>Orange and dark: your Amazon listing. White: your FSSAI label.</p></div>
            <div className="x-grain" />
            <div className="x-flood" />
          </div>
        </section>
      </main>

      <footer className="x-foot" id="links">
        <FootPanel appName={config.appName}>
          <p className="x-ask"><i />Have an ASIN or a label ready?</p>
          <AuthLink className="x-lets" out={TOOLS.amazon.page} in={TOOLS.amazon.home}>Check it first!</AuthLink>
        </FootPanel>
      </footer>
      <HomeMotion />
    </div>
  );
}
