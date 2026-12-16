"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Mark } from "@/components/Brand";
import { AuthLink } from "@/components/signed-in";
import { TOOLS, type Tool } from "@/components/tool";

/** The four main pages: a short topic line, the page and its name. */
const TILES: [string, string, string][] = [
  ["Amazon listing SEO", TOOLS.amazon.page, "Listing Analyzer"],
  ["FSSAI compliance", TOOLS.fssai.page, "Label Checker"],
  ["No subscription", "/pricing", "Pricing"],
  ["Limits and label rules", "/guides", "Guides"],
];
const ROWS: [string, string][] = [["Home", "/"], ["Sample listing report", "/sample"], ["Sample label report", "/sample/label"]];

/**
 * Logo, sign-in, main action and the menu panel, on every public page. The middle (children) is each page's own: facts on
 * Home, links elsewhere. On Home motion.ts adds and removes the x-hid and x-dark classes while scrolling.
 */
export default function HomeHeader({ appName, tool = "amazon", children }: { appName: string; tool?: Tool; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const here = (href: string) => (path === href ? "page" : undefined);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const click = (e: MouseEvent) => { if (!(e.target as Element).closest(".x-menu,.x-mbtn")) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("click", click); };
  }, [open]);

  return (
    <div className={open ? "x-menu-open" : undefined}>
      <header className="x-chrome">
        <Link href="/" className="x-wm" aria-label={`${appName} home`}><Mark size={34} />{appName}</Link>
        {children}
        <div className="x-cta">
          <AuthLink className="x-signin" out={path === "/" ? "/login" : `/login?tool=${tool}`} in={TOOLS[tool].home} inText="Open app">Sign in</AuthLink>
          <AuthLink className="x-talk" out={TOOLS[tool].page} in={TOOLS[tool].home}><span className="x-dot" />{tool === "fssai" ? "Check a label" : "Check a listing"} <span className="x-ar">↗</span></AuthLink>
          <button type="button" className="x-mbtn" aria-label="Menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}><span className="x-g4"><i /><i /><i /><i /></span></button>
        </div>
      </header>
      <nav className="x-menu" id="site-menu" aria-label="Menu" onClick={(e) => { if ((e.target as Element).closest("a")) setOpen(false); }}>
        <div className="x-tiles">{TILES.map(([small, href, big]) => <Link className="x-tile" href={href} key={href} aria-current={here(href)}><span className="x-mono">{small}</span><b>{big}</b></Link>)}</div>
        {ROWS.filter(([, href]) => href !== path).map(([label, href]) => <Link className="x-mrow" href={href} key={href}><span>{label}</span><span>→</span></Link>)}
        <AuthLink className="x-mrow" out="/login" in="/app" inText={<><span>Open app</span><span>→</span></>}><span>Sign in</span><span>→</span></AuthLink>
      </nav>
    </div>
  );
}
