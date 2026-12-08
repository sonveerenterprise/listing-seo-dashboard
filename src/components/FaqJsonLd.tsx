/** FAQPage structured data for a public page. Text is plain (no HTML); JSON.stringify escapes it, and "<" is escaped so it can't close the script tag. */
export default function FaqJsonLd({ items }: { items: [string, string][] }) {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
