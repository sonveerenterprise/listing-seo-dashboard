import Link from "next/link";
import AppShell from "@/components/AppShell";
import PendingCheck from "@/components/PendingCheck";
import { requireUserId, meFor } from "@/lib/session";

export const metadata = { title: "Help & Support" };

const FIELDS = [
  ["Product Benefits", "\"Diabetes Control\", \"Weight Management\"", "Clear the value; leave it empty rather than pick a health claim"],
  ["Item Weight", "Milligrams instead of grams", "Use the real weight and unit"],
  ["Item Package Weight", "Lighter than the item", "Weigh the packed product"],
  ["Capacity / Net Quantity", "Different from the title", "Use the same value everywhere"],
  ["Allergen Information", "\"Allergen-Free\" not on the label", "Copy the label's allergen statement"],
  ["Special Feature", "\"Leak-Resistant\" while bullets say \"Leakproof\"", "Use the wording you can prove, in both places"],
];

/** Home after sign-in: how to use ListNX and how to make the changes in Seller Central. */
export default async function Guide() {
  const userId = await requireUserId();
  const me = await meFor(userId);
  return (
    <AppShell userId={userId} page="help">
      <div className="guidehero">
        <div><h1>How to fix your listing with ListNX</h1><p>Six steps. About 15 minutes per ASIN.</p></div>
        <Link className="cta" href="/sample?tool=amazon">See a sample report</Link>
      </div>
      <PendingCheck asinLookup={me.asinEnabled} />
      <nav className="toc" aria-label="On this page">
        {["Check", "Read the meters", "Unlock", "Update text", "Update attributes", "After saving"].map((t, i) => <a key={t} href={`#g${i + 1}`}>{i + 1} {t}</a>)}
      </nav>
      <section className="card step" id="g1"><h2>1. Check your listing</h2><p>Enter your ASIN in the search bar at the top and click <b>Check score</b>. ListNX reads the live listing from Amazon. Not sure what you get? <Link href="/sample?tool=amazon">See a sample report</Link>.</p></section>
      <section className="card step" id="g2"><h2>2. Read the 5 meters</h2>
        <div className="tw"><table className="simple"><thead><tr><th>Score</th><th>Meaning</th><th>What to do</th></tr></thead><tbody>
          <tr><td className="ok"><b>80–100</b></td><td>Good</td><td>Small fixes only</td></tr>
          <tr><td className="warn"><b>60–79</b></td><td>Needs work</td><td>Fix before running ads</td></tr>
          <tr><td className="bad"><b>0–59</b></td><td>Poor or blocked</td><td>Fix first: Amazon may hide or suppress the listing</td></tr>
        </tbody></table></div>
        <p className="muted small">&quot;–&quot; means not checked: for example, when Amazon doesn&apos;t show that part of the listing.</p>
      </section>
      <section className="card step" id="g3"><h2>3. Unlock the full report</h2><p>{me.cost.unlock} credit gives every problem with its solution and the paste-ready rewrite. Download it and keep it open next to Seller Central while you edit.</p></section>
      <section className="card step" id="g4"><h2>4. Update title, bullets, description and search terms</h2>
        <p className="path">Seller Central › Catalogue › Manage All Inventory › your product › Edit</p>
        <p>Paste each field from the report into the field with the same name. Search terms go in <b>Generic Keyword</b> (Keywords section), never in bullets.</p>
        <div className="do">✓ Copy exactly: the report has already checked the length limits.</div>
        <div className="dont">✗ Don&apos;t add claims back, like &quot;best&quot;, &quot;pure&quot; or health benefits.</div>
      </section>
      <section className="card step" id="g5"><h2>5. Update attributes (the hidden problems)</h2>
        <p>Attributes are shown to buyers and used by Amazon&apos;s filters, even when the title and bullets are clean.</p>
        <p className="path">Edit › open the section that holds the field (or search the page for its name) › change › Save and finish</p>
        <div className="tw"><table className="simple"><thead><tr><th>Field</th><th>Common mistake</th><th>Fix</th></tr></thead><tbody>
          {FIELDS.map(([f, m, x]) => <tr key={f}><td><b>{f}</b></td><td>{m}</td><td>{x}</td></tr>)}
        </tbody></table></div>
      </section>
      <section className="card step" id="g6"><h2>6. After saving</h2><p>Changes usually show within 15 minutes to 48 hours. Some fields need approval, and the brand owner&apos;s version can override yours. Check the listing again after 2 days to confirm.</p></section>
    </AppShell>
  );
}
