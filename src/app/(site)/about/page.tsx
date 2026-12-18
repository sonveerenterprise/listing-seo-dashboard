import Link from "next/link";
import type { Metadata } from "next";
import { BIZ } from "@/components/Legal";
import BlockWindow from "@/components/home/BlockWindow";
import FaqJsonLd from "@/components/FaqJsonLd";
import Icon from "@/components/Icon";
import still from "@/components/shots/home-hero-wide.webp";
import { PageJsonLd, BRAND, FOUNDER } from "@/components/SiteJsonLd";
import { TOOLS } from "@/components/tool";

const TITLE = "About ListNX | Founder Virendrasinh Jethwa";
const DESC = "Meet Virendrasinh Jethwa, founder of ListNX, an independent platform for Amazon listing optimization, product intelligence and FSSAI food label analysis.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/about" },
  openGraph: { type: "website", title: TITLE, description: DESC, url: "/about", images: ["/opengraph-image"] },
};

const SALINE = "https://saline.in";

const PRODUCTS: { name: string; text: string; points: string[]; cta: string; href: string }[] = [
  {
    name: "Amazon Listing Intelligence",
    text: "Analyze Amazon product listings, identify optimization opportunities and improve listing quality with actionable marketplace insights.",
    points: ["ASIN quality analysis", "Amazon listing optimization", "Keyword analysis", "Competitor insights", "Product discoverability analysis"],
    cta: "Explore Amazon Listing Checker", href: TOOLS.amazon.page,
  },
  {
    name: "FSSAI Food Label Compliance",
    text: "Analyze food packaging and labeling information against applicable FSSAI requirements and identify potential compliance gaps.",
    points: ["Food label analysis", "Nutrition declaration checks", "Mandatory label information", "Packaging information review", "Rule-wise compliance insights"],
    cta: "Explore FSSAI Label Checker", href: TOOLS.fssai.page,
  },
  {
    name: "AI Commerce Intelligence",
    text: "Understand how product content can be structured to improve clarity, relevance and discoverability in AI-powered shopping environments.",
    points: ["AI shopping readiness score in every full report", "Shopper intent coverage", "Structured answers in your listing", "FAQ content checks"],
    cta: "Discover AI Commerce Insights", href: "/methodology",
  },
];

const VALUES: [string, string, string][] = [
  ["target", "Accuracy", "We prioritize meaningful insights supported by transparent methodologies."],
  ["eye", "Transparency", "We believe businesses should understand the reasoning, limitations and value behind every recommendation."],
  ["spark", "Innovation", "We continuously explore technology that adapts to the changing needs of digital commerce."],
  ["users", "Accessibility", "We aim to make intelligent business tools accessible to entrepreneurs and businesses of all sizes."],
  ["chart", "Business Growth", "We focus on practical insights that support informed decisions and sustainable business development."],
];

const SERVE: [string, string][] = [
  ["Amazon Sellers", "Find what holds a listing back, and get fixes you can paste into Seller Central."],
  ["D2C Brands", "Keep product pages clear and consistent as your range grows."],
  ["Food Manufacturers", "Check labels against the FSSAI rules before they go to print."],
  ["E-commerce Agencies", "Audit client listings and labels with reports you can share."],
  ["Private Label Businesses", "Launch new products with listings and labels that meet the rules."],
  ["Small and Medium Enterprises", "Pay per report, with no subscription and no long contract."],
];

const WHY = [
  "Developed from firsthand entrepreneurial experience.",
  "Marketplace intelligence and compliance analysis in one platform.",
  "Clear, actionable recommendations.",
  "Transparent pricing: pay per report, in rupees including GST.",
  "Focus on Indian e-commerce and food businesses.",
  "Independent, technology-driven approach.",
];

const FAQS: [string, string][] = [
  ["What is ListNX?", "ListNX is an independent product intelligence platform that provides Amazon listing analysis, marketplace optimization insights and FSSAI food label analysis."],
  ["Who is the founder of ListNX?", `ListNX was founded by ${FOUNDER}, an entrepreneur with practical experience in e-commerce and digital brand development.`],
  ["Who is Virendrasinh Jethwa?", `${FOUNDER} is the founder of ListNX. His entrepreneurial journey with Saline, an Indian food products brand, gave him firsthand experience of marketplace listings, food packaging and regulatory compliance.`],
  ["How is the founder of ListNX associated with Saline?", "Saline (saline.in) is an Indian food products brand from the founder's own entrepreneurial journey. The challenges he met there, from Amazon listings to FSSAI labels, led him to start ListNX. ListNX and Saline are separate brands."],
  ["Why was ListNX created?", "ListNX was created to simplify the challenges businesses face in marketplace optimization, product discoverability and food label compliance."],
  ["Who can use ListNX?", "ListNX is designed for Amazon sellers, D2C brands, food manufacturers, e-commerce agencies and other product-based businesses."],
  ["What makes ListNX different?", "It brings Amazon listing analysis and FSSAI label checks together in one place, publishes how its score works, names the rule behind every finding and charges per report instead of a subscription."],
  ["Is ListNX affiliated with Amazon or FSSAI?", "No. ListNX operates independently and provides analytical and informational tools."],
];

export default function About() {
  return (
    <main>
      <PageJsonLd path="/about" name="About ListNX" description={DESC} kind="AboutPage" />
      <FaqJsonLd items={FAQS} />
      <div className="h5 ab">
        <section className="h5-hero">
          <div>
            <nav className="crumb" aria-label="Breadcrumb"><Link href="/">Home</Link> · About</nav>
            <h1>Built for Sellers. Designed for Growth.</h1>
            <p className="lead">{BRAND}</p>
            <p>We transform complex marketplace requirements, product data and regulatory information into clear, actionable insights that help businesses make more informed decisions.</p>
            <div className="h5-actions">
              <a className="cta" href="#solutions">Explore Our Solutions</a>
              <a className="btn2" href="#founder">Meet Our Founder</a>
            </div>
          </div>
          <BlockWindow tool="amazon" still={still} alt="Blocks named after parts of an Amazon listing and an FSSAI food label" />
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Our story</div><h2>From Real Business Challenges to Intelligent Solutions</h2></div></div>
          <div className="h5-copy">
            <p>Every successful product business faces challenges beyond simply creating a great product. Marketplace discoverability, listing optimization, keyword visibility, packaging requirements and regulatory compliance can become increasingly complex as a business grows.</p>
            <p><b>ListNX was created to simplify these challenges.</b></p>
            <p>Drawing from practical entrepreneurial experience in e-commerce and food products, ListNX brings marketplace intelligence and compliance analysis together within one accessible platform.</p>
            <p>Our approach focuses on helping businesses understand what needs improvement, why it matters and what actions they can take next.</p>
          </div>
        </section>

        <section className="ab-full" id="founder">
          <div className="h5-sh"><div><div className="eyebrow">Founder</div><h2>Meet Our Founder</h2></div></div>
          <div className="ab-founder">
            <div className="ab-photo" role="img" aria-label={`${FOUNDER}, Founder of ListNX (photo coming soon)`}><span aria-hidden="true">VJ</span></div>
            <div>
              <h3>{FOUNDER}</h3>
              <p className="ab-role">Founder, ListNX</p>
              <p>{FOUNDER} is an entrepreneur with firsthand experience in e-commerce, marketplace operations and digital brand development.</p>
              <p>Through his entrepreneurial journey with <a href={SALINE} target="_blank" rel="noopener">Saline</a>, an Indian food products brand, he gained practical insights into marketplace discoverability, Amazon listing optimization, product positioning, food packaging and regulatory compliance.</p>
              <p>These real-world business challenges inspired him to establish ListNX — an independent technology platform designed to simplify product intelligence, marketplace optimization and food label compliance.</p>
              <p>His vision is to make intelligent, data-driven tools accessible to businesses of all sizes, empowering entrepreneurs to make informed decisions and build stronger brands.</p>
            </div>
          </div>
        </section>

        <section className="ab-full">
          <figure className="ab-quote">
            <h2 className="ab-qh">A Message From Our Founder</h2>
            <blockquote><p>ListNX was created with a simple belief: every business deserves access to intelligent tools that help it grow. Our goal is not just to analyze product listings or food labels, but to simplify decision-making and empower businesses with clarity, confidence and actionable insights.</p></blockquote>
            <figcaption><b>{FOUNDER}</b><span>Founder, ListNX</span></figcaption>
          </figure>
        </section>

        <section className="ab-full" id="solutions">
          <div className="h5-sh"><div><div className="eyebrow">What we do</div><h2>Intelligence That Powers Better Business Decisions</h2></div></div>
          <div className="ab-cards">
            {PRODUCTS.map((p) => (
              <article key={p.name} className="ab-card">
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <ul className="seo-ticks">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <Link className="btn2" href={p.href}>{p.cta}</Link>
              </article>
            ))}
          </div>
        </section>

        <section className="ab-full">
          <div className="ab-mv">
            <div><h2>Our Mission</h2><p>To empower businesses with accessible, transparent and intelligent technology that simplifies marketplace optimization, product intelligence and regulatory awareness, enabling more informed business decisions.</p></div>
            <div><h2>Our Vision</h2><p>To become a trusted product intelligence platform for businesses across India and global marketplaces, connecting e-commerce optimization, regulatory awareness and AI-driven commerce within one intelligent ecosystem.</p></div>
          </div>
        </section>

        <section className="ab-full">
          <div className="h5-sh"><div><div className="eyebrow">Values</div><h2>Our Core Values</h2></div></div>
          <div className="ab-values">
            {VALUES.map(([icon, name, text]) => <div key={name} className="ab-value"><Icon name={icon} /><h3>{name}</h3><p>{text}</p></div>)}
          </div>
        </section>

        <section className="ab-full">
          <div className="h5-sh"><div><div className="eyebrow">Who we serve</div><h2>Built for Modern Product Businesses</h2></div></div>
          <div className="ab-serve">
            {SERVE.map(([name, text]) => <div key={name}><h3>{name}</h3><p>{text}</p></div>)}
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Why ListNX</div><h2>Built Around Real Business Needs</h2></div></div>
          <ul className="seo-ticks">{WHY.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Independence</div><h2>Independence and Transparency</h2></div></div>
          <div className="ab-note">
            <p><b>ListNX is an independent technology platform and is not affiliated with or endorsed by Amazon or the Food Safety and Standards Authority of India (FSSAI).</b></p>
            <p>Our analytical tools are designed to provide informational insights and identify potential areas for improvement. They do not replace official regulatory verification, professional advice or marketplace approval.</p>
            <p>Read <Link href="/methodology">how the score works</Link>, our <Link href="/privacy">privacy policy</Link> and our <Link href="/terms">terms of service</Link>.</p>
            <p className="muted small">ListNX is operated by {BIZ.name}, {BIZ.address}. Questions: <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a> or the <Link href="/contact">contact page</Link>.</p>
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">FAQ</div><h2>Frequently Asked Questions</h2></div></div>
          <div className="ab-faq">{FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>

        <section className="ab-full">
          <div className="ab-end">
            <h2>Build Smarter. Grow with Confidence.</h2>
            <p>Discover actionable insights to improve your product listings, understand food label requirements and make more informed business decisions with ListNX.</p>
            <div className="h5-actions">
              <Link className="cta" href={TOOLS.amazon.page}>Analyze Your Amazon Listing</Link>
              <Link className="btn2" href={TOOLS.fssai.page}>Check Your Food Label</Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
