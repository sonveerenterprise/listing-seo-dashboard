import Link from "next/link";
import { BIZ } from "@/components/Legal";
import BlockWindow from "@/components/home/BlockWindow";
import still from "@/components/shots/home-hero-wide.webp";

export const metadata = {
  title: "About ListNX | Amazon Listing SEO and FSSAI Label Checks",
  description: "ListNX is an Indian seller tool for Amazon listing SEO audits and FSSAI label compliance checks, operated by Sonveer Enterprise, Gujarat.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <main className="h5">
      <section className="hs-head"><div><h1>About ListNX</h1>
      <p className="lead">ListNX helps sellers in India get two things right before they cost money: an Amazon listing that shoppers can find, and a food label that meets FSSAI rules.</p></div>
      <BlockWindow tool="amazon" still={still} alt="Blocks named after parts of an Amazon listing and an FSSAI food label" /></section>

      <div className="hs-text">
      <h2>What we do</h2>
      <ul>
        <li><b>Amazon listing SEO audits.</b> Enter any ASIN for a free listing score. A full report checks the title, bullets, backend keywords and images against Amazon&apos;s listing rules, compares your keyword coverage and price with competing products, and gives paste-ready corrections. See the <Link href="/amazon-listing-optimization">Amazon listing optimization</Link> page.</li>
        <li><b>FSSAI label checks.</b> Upload photos of your food label and get a rule-wise review against the Food Safety and Standards (Labelling and Display) Regulations, 2020 and the Advertising and Claims Regulations, 2018, with a fix list for your designer. See the <Link href="/fssai-label-checker">FSSAI label checker</Link>.</li>
      </ul>

      <h2>How we work</h2>
      <ul>
        <li>Checks are based on Amazon Seller Central help pages and the FSSAI regulations, and every finding names the rule behind it.</li>
        <li>We use live listing data, not estimates. Where we can&apos;t see something, the report says so instead of guessing.</li>
        <li>You pay per report, in rupees including GST. There is no subscription, and a credit is refunded automatically if a check fails.</li>
        <li>We never change your Amazon listing. You decide what to apply in Seller Central.</li>
        <li>Your own checks are private and never shown on our site.</li>
      </ul>

      <h2>Independent</h2>
      <p>ListNX is an independent service. It is not affiliated with, endorsed by or approved by Amazon or FSSAI, and a label check is not FSSAI approval or legal certification.</p>

      <h2>Who runs ListNX</h2>
      <p>ListNX is operated by <b>{BIZ.name}</b>, {BIZ.address}.</p>
      <p>Questions or feedback: <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a> or the <Link href="/contact">contact page</Link>. We reply within 24–48 business hours.</p>

      <p><Link href="/guides">Read our guides</Link> · <Link href="/sample">See a sample report</Link> · <Link href="/pricing">Pricing</Link></p>
      </div>
    </main>
  );
}
