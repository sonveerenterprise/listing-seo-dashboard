import type { MetadataRoute } from "next";
import { appBase } from "@/lib/auth-cookies";
import { GUIDES } from "./(site)/guides/data";

export const dynamic = "force-dynamic";

const PAGES: [string, number][] = [
  ["/", 1], ["/amazon-listing-checker", 0.9], ["/amazon-listing-optimization", 0.9], ["/fssai-label-checker", 0.9],
  ["/pricing", 0.8], ["/sample", 0.7], ["/sample/label", 0.7],
  ["/guides", 0.7], ...GUIDES.map((g): [string, number] => [`/guides/${g.slug}`, 0.6]),
  ["/about", 0.5], ["/terms", 0.2], ["/privacy", 0.2], ["/refund", 0.2], ["/contact", 0.3],
];

export default function sitemap(): MetadataRoute.Sitemap {
  let origin = "https://listnx.com";
  try { origin = appBase().origin; } catch {}
  return PAGES.map(([path, priority]) => ({ url: origin + path, changeFrequency: "weekly", priority }));
}
