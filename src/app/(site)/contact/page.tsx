import { LegalPage, BIZ } from "@/components/Legal";
import { PageJsonLd } from "@/components/SiteJsonLd";
export const metadata = {
  title: "Contact ListNX: Help with Listing Audits and Label Checks",
  description: "Contact ListNX for help with Amazon listing audits, FSSAI label checks, payments or your account.",
  alternates: { canonical: "/contact" },
};
export default function C() {
  const tel = BIZ.phone.replace(/[^\d+]/g, "");
  return (
    <LegalPage title="Contact us" short>
      <PageJsonLd path="/contact" name="Contact ListNX" description="Contact ListNX for help with Amazon listing audits, FSSAI label checks, payments or your account." kind="ContactPage" />
      <p>Questions about a report, your account, credits or a GST invoice? Reach us directly.</p>
      <dl className="hs-cards">
        <div><dt>Email</dt><dd><a href={`mailto:${BIZ.email}`}>{BIZ.email}</a></dd></div>
        {BIZ.phone && <div><dt>Phone / WhatsApp</dt><dd><a href={`tel:${tel}`}>{BIZ.phone}</a><br /><a href={`https://wa.me/${tel.replace("+", "")}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></dd></div>}
        <div><dt>Hours</dt><dd>{BIZ.hours}</dd></div>
        <div><dt>Address</dt><dd>{BIZ.name}, {BIZ.address}</dd></div>
      </dl>
      <p>We reply to every message within 24–48 business hours. For report or payment problems, please include the ASIN or your payment reference.</p>
      <h2>What we can help with</h2>
      <ul>
        <li>Amazon listing audits: a report that looks wrong, a keyword question, or an ASIN that would not load.</li>
        <li>FSSAI label checks: a finding you want explained, or photos that could not be read.</li>
        <li>Payments and your account: credits, GST invoices, refunds and sign-in problems.</li>
      </ul>
      <p>Before you write, the <a href="/refund">refund policy</a>, <a href="/terms">terms</a> and <a href="/methodology">how we score</a> may already answer your question.</p>
    </LegalPage>
  );
}
