"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Brand from "./Brand";
import { TOOLS, toolForPage, toolOf, type Tool } from "./tool";

/** The tool this public page is about. After a sign-in step or error /login has no ?tool=, so the cookie says it. */
export function usePageTool(cookieTool?: Tool): Tool | undefined {
  const path = usePathname();
  const q = useSearchParams();
  const tool = toolForPage(path, q.get("tool"));
  return tool ?? (path === "/login" && (q.has("step") || q.has("e") || q.has("error")) ? toolOf(cookieTool) : undefined);
}

/** Public header: the main links, or only one tool's links on that tool's pages. */
export default function SiteHeader({ appName, signedIn, cookieTool }: { appName: string; signedIn: boolean; cookieTool?: Tool }) {
  const tool = usePageTool(cookieTool);
  if (tool) {
    const t = TOOLS[tool];
    return (
      <header className="pubtop">
        <Brand name={appName} href={t.page} tagline={t.name} />
        <nav>
          {t.nav.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          <Link className="topcta" href={signedIn ? t.home : `/login?tool=${tool}`}>{signedIn ? "Open app ↗" : "Sign in"}</Link>
        </nav>
      </header>
    );
  }
  return (
    <header className="pubtop">
      <Brand name={appName} href="/" />
      <nav>
        <Link href="/">Home</Link>
        <Link href="/#products">Products</Link>
        <Link href={signedIn ? "/app" : "/login"}>Dashboard</Link>
        <Link href="/sample">Sample reports</Link>
        <Link href="/guides">Guides</Link>
        <Link href="/pricing">Pricing</Link>
        <Link className="topcta" href={signedIn ? "/app" : "/login"}>{signedIn ? "Open app ↗" : "Sign in"}</Link>
      </nav>
    </header>
  );
}
