import Link from "next/link";
import AppShell from "@/components/AppShell";
import MarketplacePref from "@/components/MarketplacePref";
import { requireUserId, meFor } from "@/lib/session";

export const metadata = { title: "Settings" };

export default async function Account() {
  const userId = await requireUserId();
  const me = await meFor(userId);
  return (
    <AppShell userId={userId} page="account">
      <div className="lx-head"><div><h1>Settings</h1><p>Your profile, preferences and sign-in.</p></div></div>
      <div className="card" style={{ maxWidth: 920 }}>
        <div className="lx-set"><div><b>Email</b><span>Used to sign in and for payment receipts</span></div><div><b>{me.email ?? "–"}</b></div></div>
        <div className="lx-set"><div><b>Sign-in and password</b><span>Managed by your Google account</span></div><div>Signed in with Google. ListNX never stores a password; change it or turn on 2-step verification in your <a href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer">Google account</a>.</div></div>
        <div className="lx-set"><div><b>Default marketplace</b><span>Pre-selected in the ASIN analyzer (this browser)</span></div><MarketplacePref /></div>
        {me.billing && <div className="lx-set"><div><b>ASIN credits</b><span>For full listing reports</span></div><div><b>{me.credits !== null && me.credits >= 9999 ? "Unlimited" : me.credits ?? 0}</b> credits · <Link href="/app/billing?tool=amazon">Buy or view usage</Link></div></div>}
        {me.billing && <div className="lx-set"><div><b>Label check credits</b><span>For FSSAI label checks</span></div><div><b>{(me.labelCredits ?? 0) >= 9999 ? "Unlimited" : me.labelCredits ?? 0}</b> credits · <Link href="/app/billing?tool=fssai">Buy or view usage</Link></div></div>}
        <div className="lx-set"><div><b>Security</b><span>End this session on this device</span></div><form action="/auth/signout" method="post"><button className="btn2">Sign out</button></form></div>
        <div className="lx-set"><div><b>Data and deletion</b><span>Reports and account data</span></div><div>To export or delete your data, <Link href="/contact">contact support</Link>. See the <Link href="/privacy">privacy policy</Link>.</div></div>
      </div>
    </AppShell>
  );
}
