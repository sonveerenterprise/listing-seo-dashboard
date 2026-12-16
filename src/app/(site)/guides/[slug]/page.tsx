import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicConfig as config } from "@/lib/public-config";
import FaqJsonLd from "@/components/FaqJsonLd";
import { GuideJsonLd } from "@/components/SiteJsonLd";
import { GUIDES, GROUPS, guideBySlug } from "../data";

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  if (!g) return {};
  return {
    title: `${g.metaTitle} | ${config.appName}`,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    robots: { index: true, follow: true },
    openGraph: { type: "article", images: ["/opengraph-image"], title: g.metaTitle, description: g.description },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const group = GROUPS[g.group];
  const more = GUIDES.filter((x) => x.group === g.group && x.slug !== g.slug);
  return (
    <main>
      <GuideJsonLd path={`/guides/${g.slug}`} title={g.title} description={g.description} updated={g.updated} image={g.sections.find((s) => s.figure)?.figure?.src} />
      {g.faqs.length > 0 && <FaqJsonLd items={g.faqs} />}
      <div className="h5">
        <article className="h5-copy">
          <p className="small muted"><Link href="/">Home</Link> · <Link href="/guides">Guides</Link> · {group.name}</p>
          <h1>{g.title}</h1>
          <p className="small muted">Updated {g.updated}</p>
          <p className="lead">{g.intro}</p>
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2 style={{ marginTop: 28 }}>{s.h}</h2>
              {s.p?.map((t) => <p key={t}>{t}</p>)}
              {s.figure && (
                <figure className="h5-fig">
                  {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, nothing to optimise */}
                  <img src={s.figure.src} width={s.figure.width} height={s.figure.height} alt={s.figure.alt} loading="lazy" />
                  <figcaption>{s.figure.caption}</figcaption>
                </figure>
              )}
              {s.list && <ul className="seo-ticks">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
              {s.table && (
                <div className="card tw"><table className="simple">
                  <thead><tr>{s.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>{s.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
                </table></div>
              )}
            </section>
          ))}
          {g.faqs.length > 0 && (
            <section className="h5-faq">
              <h2 style={{ marginTop: 28 }}>Questions</h2>
              {g.faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            </section>
          )}
          {g.sources && (
            <section>
              <h2 style={{ marginTop: 28 }}>Official sources</h2>
              <ul className="seo-ticks">{g.sources.map((x) => <li key={x.href}><a href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a></li>)}</ul>
            </section>
          )}
          <p className="small muted" style={{ marginTop: 24 }}>Summary for guidance only, not legal advice. Amazon policies and FSSAI notifications prevail.</p>
        </article>
        <section className="h5-content">
          <div className="card h5-cta">
            <div><h2>{g.group === "amazon" ? "See how your listing scores." : "Check your label against these rules."}</h2></div>
            <Link className="cta" href={group.tool.href}>{group.tool.label} →</Link>
          </div>
        </section>
        {more.length > 0 && (
          <section className="h5-content">
            <h2>More {group.name.toLowerCase()} guides</h2>
            <ul className="seo-ticks">{more.map((x) => <li key={x.slug}><Link href={`/guides/${x.slug}`}>{x.title}</Link></li>)}</ul>
          </section>
        )}
      </div>
    </main>
  );
}
