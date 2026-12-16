import { LegalPage, BIZ, POLICY_UPDATED } from "@/components/Legal";
export const metadata = {
  title: "Privacy Policy | ListNX",
  description: "How ListNX collects, uses and protects your data, including account, payment and report information.",
  alternates: { canonical: "/privacy" },
};
export default function P() {
  return (
    <LegalPage title="Privacy Policy" updated={POLICY_UPDATED}>
      <h2>What we collect</h2><p>Your name, email and profile image from Google sign-in; listings you submit and the reports we generate; payment records (Razorpay processes card/UPI details — we never see them). We don&apos;t sell your data.</p>
      <h2>Listing scores</h2><p>When you check an ASIN, we save the listing details and the score in your account so you can open them again. Your checks are never shown on our public pages.</p>
      <h2>Food label photos</h2><p>Label photos you upload are sent to our AI provider to run the check. We don&apos;t store the photos. We save the product details you enter and the check result in your account.</p>
      <h2>Retention and deletion</h2><p>Reports, listing scores and label check results stay in your account until you ask us to delete them or your account. Email {BIZ.email}.</p>
      <h2>Your rights</h2><p>You may request access, correction or deletion of your personal data under India&apos;s Digital Personal Data Protection Act, 2023, by writing to {BIZ.email}.</p>
    </LegalPage>
  );
}
