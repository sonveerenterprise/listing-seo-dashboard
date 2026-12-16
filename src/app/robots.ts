import type { MetadataRoute } from "next";
import { appBase } from "@/lib/auth-cookies";

export const dynamic = "force-dynamic";

// /login is not listed: crawlers must be able to read the noindex tag on that page.

export default function robots(): MetadataRoute.Robots {
  let origin = "https://listnx.com";
  try { origin = appBase().origin; } catch {}
  return { rules: { userAgent: "*", allow: "/", disallow: ["/app/", "/api/"] }, sitemap: `${origin}/sitemap.xml` };
}
