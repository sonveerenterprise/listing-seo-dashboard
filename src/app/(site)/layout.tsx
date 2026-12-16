import SiteFrame from "@/components/SiteFrame";

// Rendered when asked for, not at build time: the billing switch and the legal details come from the server's environment.
export const dynamic = "force-dynamic";

// Public pages except Home (tools, pricing, guides, legal, login). No cookies here: these pages are cached and must be the
// same for everyone (PUBLIC_PAGES in next.config.mjs). Sign-in state is filled in by components/signed-in.tsx.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
