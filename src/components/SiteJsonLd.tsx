import { CREDIT_PACKS, publicConfig as config } from "@/lib/public-config";
import { appBase } from "@/lib/auth-cookies";
import { BIZ } from "./Legal";
import { TOOLS, packsFor, type Tool } from "./tool";

const site = () => { try { return appBase().origin; } catch { return "https://listnx.com"; } };

function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

/** Who runs the site (home page). Only facts that are also shown on the About page. */
export function OrganizationJsonLd() {
  const url = site();
  return <JsonLd data={{ "@graph": [
    { "@type": "Organization", "@id": `${url}/#organization`, name: config.appName, legalName: BIZ.name, url: `${url}/`, logo: `${url}/icon.png`, email: BIZ.email, address: BIZ.address, description: "Amazon listing audits and FSSAI food label checks for sellers and food brands in India." },
    { "@type": "WebSite", "@id": `${url}/#website`, name: config.appName, url: `${url}/`, inLanguage: "en", publisher: { "@id": `${url}/#organization` } },
  ] }} />;
}

/** A guide and its place in the site. No author: none is shown on the page. `updated` is the date shown, e.g. "16 December 2026". */
export function GuideJsonLd({ path, title, description, updated, image }: { path: string; title: string; description: string; updated: string; image?: string }) {
  const url = site();
  const page = url + path;
  const crumb = (position: number, name: string, item: string) => ({ "@type": "ListItem", position, name, item });
  return <JsonLd data={{ "@graph": [
    {
      "@type": "Article", "@id": `${page}#article`, headline: title, description, mainEntityOfPage: page, inLanguage: "en",
      dateModified: new Date(`${updated} UTC`).toISOString().slice(0, 10), image: [...(image ? [url + image] : []), `${url}/opengraph-image`],
      publisher: { "@type": "Organization", "@id": `${url}/#organization`, name: config.appName, url: `${url}/`, logo: `${url}/icon.png` },
    },
    { "@type": "BreadcrumbList", itemListElement: [crumb(1, "Home", `${url}/`), crumb(2, "Guides", `${url}/guides`), crumb(3, title, page)] },
  ] }} />;
}

/** One tool with its real prices (that tool's own page). */
export function ToolJsonLd({ tool, description }: { tool: Tool; description: string }) {
  const url = site();
  const page = url + TOOLS[tool].page;
  const offer = (name: string, paise: number) => ({ "@type": "Offer", name, price: String(paise / 100), priceCurrency: "INR", url: `${page}#pricing` });
  return <JsonLd data={{
    "@type": "WebApplication", "@id": `${page}#app`, name: `${config.appName} ${TOOLS[tool].name}`, url: page, description,
    applicationCategory: "BusinessApplication", operatingSystem: "Web",
    provider: { "@type": "Organization", "@id": `${url}/#organization`, name: config.appName, url: `${url}/` },
    offers: [...(tool === "amazon" ? [offer("Free listing score", 0)] : []), ...packsFor(CREDIT_PACKS, tool).map((p) => offer(p.name, p.pricePaise))],
  }} />;
}
