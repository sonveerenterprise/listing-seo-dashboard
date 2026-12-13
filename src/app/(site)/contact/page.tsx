import { LegalPage, BIZ } from "@/components/Legal";
export const metadata = {
  title: "Contact | ListNX",
  description: "Contact ListNX for help with Amazon listing audits, FSSAI label checks, payments or your account.",
  alternates: { canonical: "/contact" },
};
export default function C() {
  const tel = BIZ.phone.replace(/[^\d+]/g, "");
  return (
    <LegalPage title="Contact us" short>
      <p>Questions about a report, your account, credits or a GST invoice? Reach us directly.</p>
      <p>
        <b>Email:</b> <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a><br />
        {BIZ.phone && <><b>Phone / WhatsApp:</b> <a href={`tel:${tel}`}>{BIZ.phone}</a> · <a href={`https://wa.me/${tel.replace("+", "")}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a><br /></>}
        <b>Hours:</b> {BIZ.hours}<br />
        <b>Address:</b> {BIZ.name}, {BIZ.address}
      </p>
      <p>We reply to every message within 24–48 business hours. For report or payment problems, please include the ASIN or your payment reference.</p>
    </LegalPage>
  );
}
