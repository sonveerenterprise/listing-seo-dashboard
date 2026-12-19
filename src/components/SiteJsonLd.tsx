import { CREDIT_PACKS, publicConfig as config } from "@/lib/public-config";
import { appBase } from "@/lib/auth-cookies";
import { BIZ } from "./Legal";
import { TOOLS, packsFor, type Tool } from "./tool";

const site = () => { try { return appBase().origin; } catch { return "https://listnx.com"; } };

function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

/** One sentence that says what ListNX is, the same wherever it is used (schema, About page, llms.txt). */
export const BRAND = `${config.appName} is an independent product intelligence, marketplace optimization and compliance platform designed for e-commerce sellers, D2C brands, food manufacturers and agencies.`;
export const FOUNDER = "Virendrasinh Jethwa";

/** Who runs the site (home page). Only facts that are also shown on the About page. */
const orgNodes = (url: string) => [
    { "@type": "Organization", "@id": `${url}/#organization`, name: config.appName, legalName: BIZ.name, url: `${url}/`, logo: `${url}/icon.png`, email: BIZ.email, address: BIZ.address, founder: { "@id": `${url}/#founder` }, description: BRAND },
    { "@type": "Person", "@id": `${url}/#founder`, name: FOUNDER, jobTitle: "Founder", url: `${url}/about#founder`, worksFor: { "@id": `${url}/#organization` }, description: `Founder of ${config.appName}. Entrepreneur with e-commerce experience through Saline, an Indian food products brand.` },
    { "@type": "WebSite", "@id": `${url}/#website`, name: config.appName, url: `${url}/`, inLanguage: "en", publisher: { "@id": `${url}/#organization` } },
];
export function OrganizationJsonLd() {
  return <JsonLd data={{ "@graph": orgNodes(site()) }} />;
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
  return <JsonLd data={{ "@graph": [{
    "@type": "WebApplication", "@id": `${page}#app`, name: `${config.appName} ${TOOLS[tool].name}`, url: page, description,
    applicationCategory: "BusinessApplication", operatingSystem: "Web",
    provider: { "@type": "Organization", "@id": `${url}/#organization`, name: config.appName, url: `${url}/` },
    offers: [...(tool === "amazon" ? [offer("Free listing score", 0)] : []), ...packsFor(CREDIT_PACKS, tool).map((p) => offer(p.name, p.pricePaise))],
  }, {
    "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${url}/` },
      { "@type": "ListItem", position: 2, name: TOOLS[tool].name, item: page },
    ],
  }] }} />;
}

/**
 * A page that is not a guide or a tool: its kind, and where it sits in the site. kind is a schema.org WebPage type
 * such as AboutPage or ContactPage.
 */
export function PageJsonLd({ path, name, description, kind = "WebPage", trail = [] }: { path: string; name: string; description: string; kind?: string; trail?: [string, string][] }) {
  const url = site();
  const page = url + path;
  const crumbs: [string, string][] = [["Home", "/"], ...trail, [name, path]];
  return <JsonLd data={{ "@graph": [
    ...orgNodes(url),
    {
      "@type": kind, "@id": `${page}#page`, url: page, name, description, inLanguage: "en",
      isPartOf: { "@id": `${url}/#website` }, publisher: { "@id": `${url}/#organization` },
      ...(kind === "AboutPage" ? { mainEntity: { "@id": `${url}/#organization` } } : {}),
    },
    { "@type": "BreadcrumbList", itemListElement: crumbs.map(([n, p], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: url + (p === "/" ? "/" : p) })) },
  ] }} />;
}
