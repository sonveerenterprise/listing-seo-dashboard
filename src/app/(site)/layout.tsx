import Link from "next/link";
import { publicConfig as config } from "@/lib/public-config";
import { currentUserId } from "@/lib/session";
import Brand from "@/components/Brand";
import SiteFooter from "@/components/SiteFooter";

// Public pages (home, pricing, legal, check, login): header with the main links, and the footer.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const userId = await currentUserId().catch(() => null);
  return (
    <>
      <header className="pubtop">
        <Brand name={config.appName} href="/" />
        <nav>
          <Link href="/">Home</Link>
          <Link href="/#products">Products</Link>
          <Link href={userId ? "/app" : "/login"}>Dashboard</Link>
          <Link href="/sample">Sample reports</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/pricing">Pricing</Link>
          <Link className="topcta" href={userId ? "/app" : "/login"}>{userId ? "Open app ↗" : "Sign in"}</Link>
        </nav>
      </header>
      {children}
      <SiteFooter appName={config.appName} disclaimer />
    </>
  );
}
