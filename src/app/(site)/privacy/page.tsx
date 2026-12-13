import { LegalPage, BIZ } from "@/components/Legal";
export const metadata = {
  title: "Privacy Policy | ListNX",
  description: "How ListNX collects, uses and protects your data, including account, payment and report information.",
  alternates: { canonical: "/privacy" },
};
export default function P() {
  return (
    <LegalPage title="Privacy Policy">
      <h2>What we collect</h2><p>Your name, email and profile image from Google sign-in; listings you submit and the reports we generate; payment records (Razorpay processes card/UPI details — we never see them). We don&apos;t sell your data.</p>
      <h2>Public score check</h2><p>Public score checks are processed in memory and not stored.</p>
      <h2>Retention and deletion</h2><p>Reports stay in your account until you ask us to delete them or your account. Email {BIZ.email}.</p>
      <h2>Your rights</h2><p>You may request access, correction or deletion of your personal data under India&apos;s Digital Personal Data Protection Act, 2023, by writing to {BIZ.email}.</p>
    </LegalPage>
  );
}
