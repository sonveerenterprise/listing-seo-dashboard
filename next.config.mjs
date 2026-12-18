// Baseline security headers on every response. frame-ancestors / X-Frame-Options: no other site may frame the app
// (clickjacking). HSTS is ignored by browsers over plain http (local development), so it is safe to send always;
// no includeSubDomains, so it can't affect other hosts.
export const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self \"https://checkout.razorpay.com\")" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

/**
 * Edge cache (Render's CDN obeys CDN-Cache-Control). Everything is uncacheable unless listed here, so a new page or API
 * route can never be stored and shown to someone else by accident. The listed pages are the same HTML for every visitor:
 * they must not read cookies or show account data (components/signed-in.tsx fills in the sign-in state in the browser).
 */
export const PUBLIC_PAGES = [
  "/", "/amazon-listing-checker", "/amazon-listing-optimization", "/fssai-label-checker", "/pricing", "/sample", "/sample/label",
  "/guides", "/guides/:slug", "/about", "/methodology", "/terms", "/privacy", "/refund", "/contact", "/robots.txt", "/sitemap.xml", "/llms.txt",
];
// Not for requests that carry a session (their response may refresh cookies), nor for the router's own data requests,
// which use the same address as the page but return a different format.
const ANONYMOUS_PAGE_VIEW = [
  ...["__Host-ls_at", "__Host-ls_rt", "ls_at", "ls_rt"].map((key) => ({ type: "cookie", key })),
  ...["rsc", "next-router-state-tree", "next-router-prefetch", "next-router-segment-prefetch", "next-action"].map((key) => ({ type: "header", key })),
];
export const cacheRules = [
  { source: "/:path*", headers: [{ key: "CDN-Cache-Control", value: "no-store" }] },
  // Build files have a content hash in their name. Render empties the edge cache after every deploy.
  ...["/_next/static/:path*", "/diagrams/:file"].map((source) => ({ source, headers: [{ key: "CDN-Cache-Control", value: "public, max-age=86400" }] })),
  ...PUBLIC_PAGES.map((source) => ({
    source,
    missing: ANONYMOUS_PAGE_VIEW,
    headers: [
      { key: "CDN-Cache-Control", value: "public, max-age=300" }, // the edge keeps a page for 5 minutes
      { key: "Cache-Control", value: "public, max-age=0, must-revalidate" }, // the browser always checks again
    ],
  })),
];

/**
 * Headers from this config OVERRIDE same-named headers set by a route, and for the same key the LAST matching rule
 * wins. So the routes that need stricter values get them here too, after the global rule:
 * - sign-in redirects carry a one-time code in the URL → never send it on as a referrer;
 * - the report download must stay sandboxed if it is ever shown inline.
 */
export const securityRules = [
  { source: "/:path*", headers: securityHeaders },
  { source: "/auth/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
  { source: "/api/v1/auth/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
  { source: "/api/reports/:id/download", headers: [{ key: "Content-Security-Policy", value: "sandbox; frame-ancestors 'none'" }] },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Send the title, description and canonical inside <head> to every visitor. By default Next streams them into <body>
  // on dynamic pages, where Google ignores a canonical.
  htmlLimitedBots: /.*/,
  async headers() {
    return [...securityRules, ...cacheRules];
  },
};
export default nextConfig;
