import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config } from "@/lib/public-config";
import { GUIDES, GROUPS } from "./data";
import BlockWindow from "@/components/home/BlockWindow";
import still from "@/components/shots/home-hero-wide.webp";
import { PageJsonLd } from "@/components/SiteJsonLd";

export const metadata: Metadata = {
  title: `Guides: Amazon Listing SEO and FSSAI Labelling | ${config.appName}`,
  description: "Practical guides for Indian sellers: Amazon.in listing limits, keyword indexing, FSSAI font and logo sizes, nutrition labels, 2027 changes and food claims.",
  alternates: { canonical: "/guides" },
  robots: { index: true, follow: true },
};

export default function Guides() {
  return (
    <main>
      <PageJsonLd path="/guides" name="Guides" description="Practical guides for Indian sellers on Amazon listing SEO and FSSAI food labelling." kind="CollectionPage" />
      <div className="h5">
        <section className="hs-head">
          <div>
          <div className="eyebrow">Guides</div>
          <h1>Guides for Amazon sellers and food brands</h1>
          <p className="lead">Short, practical guides based on the same Amazon.in and FSSAI rules our checks use.</p>
          </div>
          <BlockWindow tool="amazon" still={still} alt="Blocks named after parts of an Amazon listing and an FSSAI food label" />
        </section>
        {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => (
          <section key={g} className="h5-content">
            <div className="h5-sh"><div><h2>{GROUPS[g].name}</h2></div><Link className="btn2" href={GROUPS[g].tool.href}>{GROUPS[g].tool.label} →</Link></div>
            <ul className="hs-list">
              {GUIDES.filter((x) => x.group === g).map((x) => (
                <li key={x.slug}><Link href={`/guides/${x.slug}`} className={x.group === "fssai" ? "f" : undefined}>
                  <h3>{x.title}</h3>
                  <p>{x.description}</p>
                </Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
