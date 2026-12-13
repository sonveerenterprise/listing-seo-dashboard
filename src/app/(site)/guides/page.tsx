import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config } from "@/lib/public-config";
import { GUIDES, GROUPS } from "./data";

export const metadata: Metadata = {
  title: `Guides: Amazon Listing SEO and FSSAI Labelling | ${config.appName}`,
  description: "Practical guides for Indian sellers: amazon.in listing limits, keyword indexing, competitor comparison, FSSAI label mistakes, e-commerce labelling rules and food label claims.",
  alternates: { canonical: "/guides" },
  robots: { index: true, follow: true },
};

export default function Guides() {
  return (
    <main>
      <div className="h5">
        <section>
          <div className="eyebrow">Guides</div>
          <h1>Guides for Amazon sellers and food brands</h1>
          <p className="lead">Short, practical guides based on the same Amazon.in and FSSAI rules our checks use.</p>
        </section>
        {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => (
          <section key={g} className="h5-content">
            <div className="h5-sh"><div><h2>{GROUPS[g].name}</h2></div><Link className="btn2" href={GROUPS[g].tool.href}>{GROUPS[g].tool.label} →</Link></div>
            <div className="h5-g3">
              {GUIDES.filter((x) => x.group === g).map((x) => (
                <Link key={x.slug} href={`/guides/${x.slug}`} className="card" style={{ padding: 18, display: "block", textDecoration: "none", color: "inherit" }}>
                  <h3>{x.title}</h3>
                  <p className="muted small">{x.description}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
