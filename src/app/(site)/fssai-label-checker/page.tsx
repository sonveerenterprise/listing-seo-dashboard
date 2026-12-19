import Link from "next/link";
import type { Metadata } from "next";
import { publicConfig as config, CREDIT_PACKS, rupees } from "@/lib/public-config";
import { AuthLink } from "@/components/signed-in";
import FaqJsonLd from "@/components/FaqJsonLd";
import { ToolJsonLd } from "@/components/SiteJsonLd";
import ToolPrices from "@/components/ToolPrices";
import ReportShots from "@/components/ReportShots";
import BlockWindow from "@/components/home/BlockWindow";
import EndCard from "@/components/home/EndCard";
import still from "@/components/shots/blocks-fssai.webp";

export const metadata: Metadata = {
  title: `FSSAI Label Checker: Check Before You Print | ${config.appName}`,
  description: "Upload label photos and check them against the FSSAI Labelling and Display Regulations 2020. Get missing declarations, risky claims and a fix list.",
  alternates: { canonical: "/fssai-label-checker" },
  robots: { index: true, follow: true },
  openGraph: { type: "website", images: ["/opengraph-image"], title: `FSSAI Label Checker | ${config.appName}`, description: "Rule-wise FSSAI label compliance check from your label photos, with a fix list for your designer." },
};

const price = rupees(CREDIT_PACKS.find((p) => p.id === "label1")?.pricePaise ?? 0);

const mandatory: [string, string, string][] = [
  ["Name of food", "Reg 5(1)", "The true nature of the food on the front of pack; the standardised name where one exists"],
  ["Ingredients list", "Reg 5(2)", "Titled \"Ingredients\", in descending order of weight, with specific names and added water declared"],
  ["Quantity of ingredients (QUID)", "Reg 5(2)(g)", "A percentage for any ingredient the label emphasises in words or pictures"],
  ["Nutrition information", "Reg 5(3)", "Per 100 g or ml and %RDA per serve: energy, protein, carbohydrate, total and added sugars, fats, sodium"],
  ["Veg or non-veg logo", "Reg 5(4)", "Green or brown symbol near the product name, sized by the display panel area"],
  ["Food additives", "Reg 5(5)", "Functional class with the specific name or INS number in the ingredients list"],
  ["Name and complete address", "Reg 5(6)", "Brand owner and manufacturer or packer; importer for imported food"],
  ["FSSAI logo and licence number", "Reg 5(7)", "In a contrasting colour; the manufacturer's licence too if different"],
  ["Net quantity, MRP, consumer care", "Reg 5(8)", "As the Legal Metrology (Packaged Commodities) Rules require"],
  ["Lot or batch number", "Reg 5(9)", "On every pack"],
  ["Date marking", "Reg 5(10)", "Date of manufacture or packing and use by or expiry, grouped together"],
  ["Country of origin", "Reg 5(12)", "For imported food"],
  ["Instructions for use", "Reg 5(13)", "Where the food needs them, e.g. reconstitution or \"refrigerate after opening\""],
  ["Allergen declaration", "Reg 5(14)", "A separate \"Contains:\" statement for gluten cereals, crustaceans, milk, egg, fish, nuts, soy and sulphites"],
  ["Schedule-II declarations", "Reg 7", "Warnings such as sweetener or caffeine statements, in a rectangular box, at least 3 mm high"],
];

const faqs: [string, string][] = [
  ["What is the FSSAI Labelling and Display Regulations 2020?", "The Food Safety and Standards (Labelling and Display) Regulations, 2020 set what must be printed on pre-packaged food sold in India: name, ingredients, nutrition, veg or non-veg logo, FSSAI logo and licence number, dates, allergens and more, plus font and logo sizes and how food is displayed online and on menus."],
  ["Did the 2020 regulations replace the FSSAI Packaging and Labelling Regulations 2011?", "Yes. The labelling part of the FSS (Packaging and Labelling) Regulations, 2011 was replaced by the Labelling and Display Regulations, 2020, and the packaging part by the FSS (Packaging) Regulations, 2018. Labels still designed to the 2011 rules should be checked again."],
  ["What does an FSSAI sticker need to show?", "On imported food, a single non-detachable sticker next to the principal display panel may add only the importer's name and address, the FSSAI logo and licence number, the veg or non-veg logo and a few permitted details, and it must not cover the original label. On Indian packs, the FSSAI logo and licence number are part of the printed label itself."],
  ["How does the FSSAI label checker work?", `Upload up to 5 clear photos of your label (front, back and sides). The check reads every panel against the FSSAI labelling rules and returns a verdict, rule-wise findings with regulation numbers, ingredient errors, missing declarations, a claims review and a prioritised fix list. Each check costs ${price}.`],
  ["Is this an official FSSAI approval?", "No. It is automated assistance that checks your label against the regulations and lists what may need attention. It is not FSSAI approval or legal certification, and the Gazette notifications prevail."],
  ["Does it check labels for food sold online?", "Yes. Online sellers must show all mandatory label information to the buyer before sale, except batch number and dates, so the same label photos are what your listing images need to show."],
];

export default function FssaiLabelChecker() {
  return (
    <main>
      <ToolJsonLd tool="fssai" description="Checks food label photos against the FSSAI labelling rules and returns a fix list." />
      <FaqJsonLd items={faqs} />
      <div className="h5">
        <section className="h5-hero">
          <div>
            <div className="eyebrow">FSSAI label compliance</div>
            <h1>FSSAI Label Checker: check your food label <span>before you print.</span></h1>
            <p className="lead">Upload photos of your food label and check it against the FSSAI Labelling and Display Regulations 2020. Get a rule-wise report with every missing declaration, wrong format, risky claim and the exact fix.</p>
            <div className="h5-actions">
              <AuthLink className="cta" out="/login?tool=fssai" in="/app/labels">Check a label →</AuthLink>
              <Link className="btn2" href="/sample/label">See a sample report</Link>
            </div>
            <p className="fine">{price} per label check, including GST. Credit refunded automatically if a check fails.</p>
          </div>
          <BlockWindow tool="fssai" still={still} alt="White and light blue blocks named after parts of a food label, such as ingredients, allergens and net quantity" live />
        </section>
        <section className="hs-gets">
          <h2>What does an FSSAI label check cover?</h2>
          <ul className="seo-ticks">
            <li>All mandatory declarations, Reg 5(1) to 5(14)</li>
            <li>Label format: font heights and logo sizes</li>
            <li>Ingredient order, QUID and additive names</li>
            <li>Allergen &quot;Contains&quot; statement</li>
            <li>Schedule-II warning boxes</li>
            <li>Claims such as &quot;natural&quot;, &quot;sugar free&quot;, &quot;healthy&quot;</li>
            <li>A prioritised fix list for your designer</li>
          </ul>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Sample report</div><h2>What does the label report look like?</h2></div><p>Two sections from our example report for a fictional product. Your report follows the same layout.</p></div>
          <ReportShots tool="fssai" />
          <div className="h5-actions"><Link className="btn2" href="/sample/label">Open the full sample report</Link></div>
        </section>

        <section className="h5-content" id="checks">
          <div className="h5-sh"><div><div className="eyebrow">FSSAI labelling regulations</div><h2>What do the FSSAI Labelling and Display Regulations 2020 require?</h2></div><p>The mandatory declarations on retail pre-packaged food, with the regulation for each.</p></div>
          <h3>FSSAI label requirements</h3>
          <div className="card tw"><table className="simple">
            <thead><tr><th>Label element</th><th>Regulation</th><th>What the label needs</th></tr></thead>
            <tbody>{mandatory.map(([a, b, c]) => <tr key={a}><td><b>{a}</b></td><td className="nowrap">{b}</td><td>{c}</td></tr>)}</tbody>
          </table></div>
          <p className="muted small">Small packs (100 cm² or less) are exempt from some declarations, which must then appear on the outer pack. Amendments to the regulations apply from 1 July 2027 and the milk products logo from 1 July 2028; the checker tells you which text it applied. See the <Link href="/guides/fssai-nutrition-label-format">nutrition label format with an example</Link> and <Link href="/guides/fssai-labelling-changes-2027">what changes on 1 July 2027</Link>.</p>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Nutrition panel</div><h2>What are the FSSAI guidelines for nutritional labelling?</h2></div><p>The nutrition table is set out in Reg 5(3).</p></div>
          <div className="h5-copy">
            <h3>Nutritional information as per FSSAI</h3>
            <p>The table needs two sets of numbers, plus the serving size and the number of servings in the pack.</p>
            <h4>The two sets of numbers</h4>
            <h5>Amount per 100 g or 100 ml</h5>
            <p>Energy, protein, carbohydrate, total sugars, added sugars, total fat and sodium. Saturated fat, trans fat and cholesterol are added when the food&apos;s fat content requires them.</p>
            <h5>%RDA per serve</h5>
            <p>The share of the recommended dietary allowance in one serve.</p>
            <h6>Daily values to use</h6>
            <p>Energy 2,000 kcal, total fat 67 g, saturated fat 22 g, trans fat 2 g, added sugars 50 g and sodium 2,000 mg.</p>
            <h6>Example</h6>
            <p>5.4 g of added sugars in a serve ÷ 50 g × 100 = 10.8%, shown as 11%.</p>
            <h4>Tolerance</h4>
            <p>The food may test at most 10% below the declared value, at any point in its shelf life.</p>
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">FSSAI label format</div><h2>What is the FSSAI label format for minimum font and logo sizes?</h2></div><p>Sizes depend on the area of the principal display panel (PDP).</p></div>
          <div className="seo-two">
            <div className="card tw"><h3>Minimum font size</h3><table className="simple">
              <thead><tr><th>PDP area</th><th>Minimum letter height</th></tr></thead>
              <tbody><tr><td>Up to 200 cm²</td><td>1 mm</td></tr><tr><td>200 to 500 cm²</td><td>2 mm</td></tr><tr><td>500 to 2,500 cm²</td><td>3 mm</td></tr><tr><td>Over 2,500 cm²</td><td>6 mm</td></tr></tbody>
            </table><p className="muted small">Reg 6(3). Schedule-II declarations: at least 3 mm.</p></div>
            <div className="card tw"><h3>Veg and non-veg logo size</h3><table className="simple">
              <thead><tr><th>PDP area</th><th>Veg logo square side</th></tr></thead>
              <tbody><tr><td>Up to 100 cm²</td><td>6 mm</td></tr><tr><td>100 to 500 cm²</td><td>8 mm</td></tr><tr><td>500 to 2,500 cm²</td><td>12 mm</td></tr><tr><td>Over 2,500 cm²</td><td>16 mm</td></tr></tbody>
            </table><p className="muted small">Reg 5(4)(c). Same sizes for the non-veg logo.</p></div>
          </div>
          <p className="muted small">To work out your PDP area, see <Link href="/guides/fssai-label-font-size">FSSAI font size and veg logo size, with worked examples</Link>.</p>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">Old and new rules</div><h2>How do the FSSAI Packaging and Labelling Regulations 2011 compare with the 2020 rules?</h2></div></div>
          <div className="h5-copy">
            <p>Many labels and search results still refer to the <strong>FSS (Packaging and Labelling) Regulations, 2011</strong>. Those rules were split: labelling moved to the <strong>FSS (Labelling and Display) Regulations, 2020</strong> and packaging materials to the <strong>FSS (Packaging) Regulations, 2018</strong>.</p>
            <p>The 2020 regulations added requirements the old format often misses: per-serve %RDA in the nutrition table, added sugars and trans fat, the allergen &quot;Contains&quot; statement, sized veg and non-veg logos, and rules for showing label information on e-commerce listings and restaurant menus.</p>
          </div>
        </section>

        <section className="h5-content">
          <div className="h5-sh"><div><div className="eyebrow">FSSAI sticker</div><h2>What is the FSSAI sticker format for imported food?</h2></div></div>
          <div className="h5-copy">
            <h3>What the FSSAI sticker may show</h3>
            <p>Imported food may correct a few label gaps in the customs-bonded warehouse with <strong>one non-detachable sticker placed next to the principal display panel</strong>. Under the Food Import Regulations it may carry only:</p>
            <ul className="seo-ticks"><li>The importer&apos;s name and address</li><li>The FSSAI logo and licence number</li><li>The veg or non-veg logo</li><li>The category, generic name and composition for proprietary food</li></ul>
            <h3>What the sticker can&apos;t fix</h3>
            <p>The sticker must not cover or change the original label. Any other gap means the consignment can be rejected at inspection, so check the full label before shipping.</p>
          </div>
        </section>

        <section>
          <div className="h5-sh"><div><div className="eyebrow">How it works</div><h2>How do I check my FSSAI label?</h2></div><p>Upload up to 5 photos of the label, get a rule-wise check in a few minutes, then fix and re-print.</p></div>
          <div className="h5-steps">
            <div><div className="num">01</div><h3>Upload label photos</h3><p>Up to 5 clear photos: front, back and side panels.</p></div>
            <div><div className="num">02</div><h3>Rule-wise check</h3><p>Every panel is checked against the FSSAI labelling rules, usually in 1 to 3 minutes.</p></div>
            <div><div className="num">03</div><h3>Fix and re-print</h3><p>Hand the prioritised fix list, with regulation numbers, to your designer. Download it as PDF or HTML.</p></div>
          </div>
        </section>

        <section id="pricing">
          <div className="h5-sh"><div><div className="eyebrow">Pricing</div><h2>How much does a label check cost?</h2></div><p>{price} per label, including 18% GST. No subscription, and credits don&apos;t expire.</p></div>
          <ToolPrices tool="fssai" />
        </section>

        <section className="h5-content h5-faq">
          <div className="h5-sh"><div><div className="eyebrow">FSSAI label questions</div><h2>FSSAI labelling questions</h2></div></div>
          {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        <EndCard small="Before your next print run" title="Check your food label against the FSSAI rules." text={`${price} per check, including GST.`}><AuthLink className="cta" out="/login?tool=fssai" in="/app/labels">Check a label →</AuthLink></EndCard>
      </div>
    </main>
  );
}
