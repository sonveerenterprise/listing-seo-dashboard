import type { MetadataRoute } from "next";
import { appBase } from "@/lib/auth-cookies";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  let origin = "https://listnx.com";
  try { origin = appBase().origin; } catch {}
  return { rules: { userAgent: "*", allow: "/", disallow: ["/app/", "/api/", "/login"] }, sitemap: `${origin}/sitemap.xml` };
}
