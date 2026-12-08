"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import SiteFooter from "./SiteFooter";
import { Mark } from "./Brand";

export interface FrameProps {
  appName: string;
  page?: string;
  billing: boolean;
  credits: number | null;
  /** FSSAI label check credits; null when billing is off or the core is older. */
  labelCredits?: number | null;
  asinEnabled: boolean;
  email: string | null;
  /** Pre-fill the ASIN box (e.g. from a downloaded report's "Check ASIN" link). */
  prefill?: { asin?: string; marketplace?: string };
  children: React.ReactNode;
}

type Item = { id: string; href: string; icon: string; label: string; soon?: boolean };

/** App frame: collapsible left sidebar (drawer on phones), sticky top bar, content. Pure layout, no data access. */
export default function ShellFrame(p: FrameProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setCollapsed(localStorage.getItem("lx-side") === "1"), []);
  useEffect(() => setOpen(false), [path]);
  const toggle = () => setCollapsed((c) => (localStorage.setItem("lx-side", c ? "0" : "1"), !c));

  const groups: [string, Item[]][] = [
    ["WORKSPACE", [
      { id: "dashboard", href: "/app", icon: "grid", label: "Overview" },
      { id: "new", href: "/app/new", icon: "find", label: "Listing Analyzer" },
      { id: "audit", href: "/app/audit", icon: "audit", label: "SEO Audit" },
      { id: "keywords", href: "/app/keywords", icon: "key", label: "Keyword Intelligence" },
      { id: "competitors", href: "/app/competitors", icon: "scale", label: "Competitor Analysis" },
      { id: "labels", href: "/app/labels", icon: "shield", label: "FSSAI Label Checker" },
    ]],
    ["REPORTS", [
      { id: "reports", href: "/app/reports", icon: "doc", label: "Generated Reports" },
      { id: "history", href: "/app/history", icon: "clock", label: "Report History" },
    ]],
    ["ACCOUNT", [
      ...(p.billing ? [{ id: "billing", href: "/app/billing", icon: "card", label: "Subscription" }, { id: "payments", href: "/app/payments", icon: "receipt", label: "Payment History" }] : []),
      { id: "account", href: "/app/account", icon: "gear", label: "Settings" },
      { id: "help", href: "/app/help", icon: "help", label: "Help & Support" },
    ]],
  ];
  const who = p.email ?? "Signed in";
  const status = !p.billing ? "" : p.credits === null ? "" : p.credits >= 9999 ? "Unlimited credits" : `${p.credits} credit${p.credits === 1 ? "" : "s"} left`;

  return (
    <div className={`lx lx-frame${collapsed ? " collapsed" : ""}${open ? " open" : ""}`}>
      <aside className="lx-side" aria-label="Main">
        <Link href="/app" className="lx-logo">
          <Mark />
          <span><b>LISTNX</b><small>Seller Intelligence Platform</small></span>
        </Link>
        {groups.map(([g, items]) => (
          <div key={g}>
            <div className="lx-group">{g}</div>
            {items.map((it) => (
              <Link key={it.id} href={it.href} className="lx-nav" data-tip={it.label} aria-label={collapsed ? it.label : undefined} aria-current={p.page === it.id ? "page" : undefined}>
                <Icon name={it.icon} /><span>{it.label}</span>
              </Link>
            ))}
          </div>
        ))}
        <button type="button" className="lx-collapse" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <Icon name="chevl" className={collapsed ? "flip" : ""} /><span>Collapse</span>
        </button>
        <div className="lx-sidefoot">
          <span className="av">{who.slice(0, 1).toUpperCase()}</span>
          <div><b title={who}>{who}</b><small>{status}</small></div>
        </div>
      </aside>
      <div className="lx-scrim" onClick={() => setOpen(false)} />
      <div className="lx-main">
        <header className="lx-top">
          <button type="button" className="lx-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}><Icon name="menu" /></button>
          <div className="hello">Welcome back<small>{p.appName} workspace</small></div>
          {p.page === "labels" ? <div className="lx-search-gap" /> : (
            <form className="lx-search" action="/app/reports" role="search">
              <Icon name="find" />
              <input type="search" name="q" placeholder="Search reports by ASIN or product name" aria-label="Search reports" />
            </form>
          )}
          <div className="lx-topr">
            {p.billing && p.credits !== null && <Link href="/app/billing" className="creditpill" title="Analysis credits">{p.credits >= 9999 ? "Unlimited" : <><b>{p.credits}</b> credits</>}</Link>}
            {p.billing && typeof p.labelCredits === "number" && p.labelCredits < 9999 && <Link href="/app/billing" className="creditpill" title="FSSAI label check credits"><b>{p.labelCredits}</b> label</Link>}
            <Link href="/app/account" className="avatar" aria-label="Settings" title={who}>{who.slice(0, 1).toUpperCase()}</Link>
          </div>
        </header>
        <main className="lx-body">{p.children}</main>
        <SiteFooter appName={p.appName} />
      </div>
    </div>
  );
}
