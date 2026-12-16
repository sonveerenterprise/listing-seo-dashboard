"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Brand from "./Brand";
import { useCookie, useSignedIn } from "./signed-in";
import { TOOLS, TOOL_COOKIE, toolForPage, toolOf, type Tool } from "./tool";

/** The tool this public page is about. After a sign-in step or error /login has no ?tool=, so the cookie says it. */
export function usePageTool(): Tool | undefined {
  const path = usePathname();
  const q = useSearchParams();
  const cookieTool = useCookie(TOOL_COOKIE);
  const tool = toolForPage(path, q.get("tool"));
  return tool ?? (path === "/login" && (q.has("step") || q.has("e") || q.has("error")) ? toolOf(cookieTool) : undefined);
}

/** Public header, the same on every page: Home and the two tools. A tool's pages add a second row with its own links. */
export default function SiteHeader({ appName }: { appName: string }) {
  const path = usePathname();
  const tool = usePageTool();
  const signedIn = useSignedIn();
  const t = tool && TOOLS[tool];
  return (
    <>
      <header className="pubtop">
        <Brand name={appName} href="/" />
        <nav className="mainnav" aria-label="Main">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>Home</Link>
          {(["amazon", "fssai"] as const).map((x) => <Link key={x} href={TOOLS[x].page} aria-current={path === TOOLS[x].page ? "page" : tool === x ? "true" : undefined}>{TOOLS[x].name}</Link>)}
        </nav>
        <Link className="topcta" href={signedIn ? (t ? t.home : "/app") : tool ? `/login?tool=${tool}` : "/login"}>{signedIn ? "Open app ↗" : "Sign in"}</Link>
      </header>
      {t && path !== "/login" && (
        <nav className="toolnav" aria-label={t.name}>
          <div>{t.nav.map(([label, href]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}</div>
        </nav>
      )}
    </>
  );
}
