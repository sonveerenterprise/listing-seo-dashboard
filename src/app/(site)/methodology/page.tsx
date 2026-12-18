import Link from "next/link";
import { BIZ } from "@/components/Legal";
import { PageJsonLd } from "@/components/SiteJsonLd";
import BlockWindow from "@/components/home/BlockWindow";
import still from "@/components/shots/home-hero-wide.webp";
import { SCORE_BANDS, SCORE_BLOCKERS, SCORE_CAP, SCORE_GROUPS } from "@/components/methodology";

const TITLE = "How the ListNX Listing Score Works";
const DESC = "How ListNX scores an Amazon listing out of 100: six weighted groups, 28 checkpoints, nine blockers that cap the score, and how FSSAI label checks and our guides are made.";
const UPDATED = "18 December 2026";

export const metadata = {
  title: `${TITLE} | Scoring Methodology`,
  description: DESC,
  alternates: { canonical: "/methodology" },
  openGraph: { title: TITLE, description: DESC, url: "/methodology", images: ["/opengraph-image"] },
};

export default function Methodology() {
  const checks = SCORE_GROUPS.reduce((t, g) => t + g.checks.length, 0);
  return (
    <main className="h5">
      <PageJsonLd path="/methodology" name={TITLE} description={DESC} />
      <section className="hs-head"><div>
        <h1>{TITLE}</h1>
        <p className="small muted">Updated {UPDATED}</p>
        <p className="lead">The ListNX listing score is a number from 0 to 100 that measures how well an Amazon listing meets {checks} listing checks, grouped into six weighted areas. It is not an Amazon ranking and does not predict sales.</p>
      </div>
      <BlockWindow tool="amazon" still={still} alt="Blocks named after parts of an Amazon listing and an FSSAI food label" /></section>

      <div className="hs-text">
      <h2>Free score and full report</h2>
      <p>The <Link href="/amazon-listing-checker">free listing score</Link> comes from five rule-based meters: title, bullets, description, images and risky claims. A full report scores the listing on the {checks} checkpoints below, adds keyword and competitor analysis, and gives paste-ready fixes.</p>

      <h2>What the full report score measures</h2>
      <p>Each checkpoint has a maximum number of points. A report gives each checkpoint the points the listing earns, with the evidence it found. The six groups add up to 100:</p>
      <table>
        <thead><tr><th>Group</th><th>Weight</th><th>Checkpoints (points)</th></tr></thead>
        <tbody>{SCORE_GROUPS.map((g) => (
          <tr key={g.name}><td><b>{g.name}</b></td><td>{g.weight}</td><td>{g.checks.map(([n, p]) => `${n} (${p})`).join(", ")}</td></tr>
        ))}</tbody>
      </table>

      <h2>How the points add up</h2>
      <ul>
        <li>Each group scores its share of the checkpoints it could judge, times its weight.</li>
        <li>When the data for a checkpoint is not available, it is marked N/A and left out. Missing data never counts as a failure.</li>
        <li>If a whole group cannot be judged, its weight is shared out among the other groups, so the total is still out of 100.</li>
      </ul>

      <h2>Blockers</h2>
      <p>Some problems can stop a listing from showing or selling, whatever its other strengths. If a report finds any of these, the score is capped at {SCORE_CAP} and the status is <b>Blocked</b>:</p>
      <ul>{SCORE_BLOCKERS.map((b) => <li key={b}>{b}</li>)}</ul>

      <h2>Status</h2>
      <ul>
        {SCORE_BANDS.map(([name, min], i) => <li key={name}><b>{name}</b>: {min}{i === 0 ? " or more" : `–${SCORE_BANDS[i - 1][1] - 1}`}</li>)}
        <li><b>Weak</b>: below {SCORE_BANDS.at(-1)![1]}</li>
        <li><b>Blocked</b>: one or more blockers found</li>
      </ul>

      <h2>Where the data comes from</h2>
      <ul>
        <li>The live Amazon product page for the ASIN and marketplace you enter: title, bullets, description, images, A+ content, attributes, price and reviews.</li>
        <li>Competing products on the same marketplace, for keyword coverage and price comparison in full reports.</li>
        <li>The listing rules in Amazon Seller Central help pages. Each finding names the rule behind it.</li>
        <li>Backend search terms are not public. A report checks them only if you paste them in; otherwise those checks are N/A.</li>
      </ul>

      <h2>FSSAI label checks</h2>
      <p>A label check reviews photos of your food label against the Food Safety and Standards (Labelling and Display) Regulations, 2020 and the Food Safety and Standards (Advertising and Claims) Regulations, 2018. Each finding names the regulation it comes from and says what to change. A label check is a review, not FSSAI approval or legal certification. See the <Link href="/fssai-label-checker">FSSAI label checker</Link> and a <Link href="/sample/label">sample label report</Link>.</p>

      <h2>Limits</h2>
      <ul>
        <li>The score measures the checks above. Amazon&apos;s own ranking uses signals we cannot see, such as sales, conversion and advertising.</li>
        <li>What we can&apos;t see, the report says so instead of guessing. We don&apos;t show search volumes or ranks we haven&apos;t measured.</li>
        <li>ListNX is independent. It is not affiliated with, endorsed by or approved by Amazon or FSSAI.</li>
      </ul>

      <h2>How our guides are written</h2>
      <ul>
        <li>Guides are checked against official sources, such as Amazon Seller Central help pages and FSSAI regulations, and list them at the end.</li>
        <li>Each guide shows the date it was last updated. When a rule changes, we update the guide and the date.</li>
        <li>Found a mistake? Write to <a href={`mailto:${BIZ.email}`}>{BIZ.email}</a> and we will correct it.</li>
      </ul>

      <p><Link href="/sample">See a sample listing report</Link> · <Link href="/amazon-listing-checker">Check a listing</Link> · <Link href="/guides">Read the guides</Link> · <Link href="/about">About ListNX</Link></p>
      </div>
    </main>
  );
}
