"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import HomeHeader from "./home/HomeHeader";
import { useCookie } from "./signed-in";
import { TOOLS, TOOL_COOKIE, toolForPage, toolOf, type Tool } from "./tool";

/** The tool this public page is about. After a sign-in step or error /login has no ?tool=, so the cookie says it. */
export function usePageTool(): Tool | undefined {
  const path = usePathname();
  const q = useSearchParams();
  const cookieTool = useCookie(TOOL_COOKIE);
  const tool = toolForPage(path, q.get("tool"));
  return tool ?? (path === "/login" && (q.has("step") || q.has("e") || q.has("error")) ? toolOf(cookieTool) : undefined);
}

/** The bar on every public page except Home. A tool's pages add a second row with their own links. */
export default function SiteHeader({ appName }: { appName: string }) {
  const path = usePathname();
  const tool = usePageTool();
  const t = tool && TOOLS[tool];
  return (
    <>
      <div className="hx x-bar">
        <HomeHeader appName={appName} tool={tool}>
          <nav className="x-links" aria-label="Main">
            {(["amazon", "fssai"] as const).map((x) => <Link key={x} href={TOOLS[x].page} aria-current={path === TOOLS[x].page ? "page" : tool === x ? "true" : undefined}>{TOOLS[x].name}</Link>)}
            <Link href="/pricing" aria-current={path === "/pricing" ? "page" : undefined}>Pricing</Link>
            <Link href="/guides" aria-current={path === "/guides" ? "page" : undefined}>Guides</Link>
          </nav>
        </HomeHeader>
      </div>
      {t && path !== "/login" && (
        <nav className="hs-sub" aria-label={t.name}>
          {t.nav.map(([label, href]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
        </nav>
      )}
    </>
  );
}
