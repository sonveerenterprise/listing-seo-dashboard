// TEMPLATE TEXT — review with your CA / lawyer before going live. Razorpay checks these pages during activation.
export const BIZ = {
  name: process.env.LEGAL_BUSINESS_NAME ?? "Sonveer Enterprise",
  address: process.env.LEGAL_ADDRESS ?? "Vindhy Krupa, 1st Floor, Plot No. 3, Survey No. 1379, Junagadh Road, Behind Royal Enfield Show Room, Near Anjaney Motors Service Centre, Dari, Dist. Gir Somnath, Gujarat 362266, India",
  email: process.env.CONTACT_EMAIL ?? "info@saline.in",
  phone: process.env.CONTACT_PHONE ?? "+91 90992 81009",
  hours: "Monday to Saturday, 10:00 AM – 6:00 PM IST",
  updated: "18 November 2026",
};
/** Privacy and Terms changed later than the other legal pages. */
export const POLICY_UPDATED = "16 December 2026";
export function LegalPage({ title, children, short = false, updated = BIZ.updated }: { title: string; children: React.ReactNode; short?: boolean; updated?: string }) {
  return (
    <main className="h5">
      <section className="hs-head"><div><h1>{title}</h1><p className="lead">Last updated {updated}. Operated by {BIZ.name}{short ? "" : `, ${BIZ.address}`}.</p></div></section>
      <div className="hs-text">{children}</div>
    </main>
  );
}
