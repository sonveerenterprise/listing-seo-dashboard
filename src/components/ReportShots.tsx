import type { StaticImageData } from "next/image";
import scoreWide from "./shots/amazon-report-score-breakdown-wide.webp";
import scorePhone from "./shots/amazon-report-score-breakdown-phone.webp";
import keywordsWide from "./shots/amazon-report-keywords-wide.webp";
import keywordsPhone from "./shots/amazon-report-keywords-phone.webp";
import fixesWide from "./shots/fssai-report-fix-list-wide.webp";
import fixesPhone from "./shots/fssai-report-fix-list-phone.webp";
import claimsWide from "./shots/fssai-report-claims-wide.webp";
import claimsPhone from "./shots/fssai-report-claims-phone.webp";

type Shot = { wide: StaticImageData; phone: StaticImageData; alt: string; caption: string };

/** Screenshots of the public sample reports (/sample and /sample/label). Retake them when the report layout changes. */
const SHOTS: Record<"amazon" | "fssai", Shot[]> = {
  amazon: [
    { wide: scoreWide, phone: scorePhone, alt: "Score breakdown from a sample Amazon listing report: search visibility 12 of 25, rule compliance 12 of 20, conversion copy 11 of 20, catalogue completeness 5 of 15, claims and trust 3 of 10, AI shopping readiness 4 of 10", caption: "Score breakdown: where the listing loses points." },
    { wide: keywordsWide, phone: keywordsPhone, alt: "Keyword table from a sample Amazon listing report, showing where each keyword appears in the title and bullets, and that the keyword substitute is missing", caption: "Keyword intelligence: which words the listing uses and which are missing." },
  ],
  fssai: [
    { wide: fixesWide, phone: fixesPhone, alt: "Fix list from a sample FSSAI label report with six numbered corrections, starting with adding Contains: Peanut below the ingredients list", caption: "Fix list: the most important corrections first." },
    { wide: claimsWide, phone: claimsPhone, alt: "Claims check from a sample FSSAI label report: 100% Natural and Healthy snack are not allowed, No added preservatives is allowed", caption: "Claims check: each claim on the pack, with the regulation." },
  ],
};

export default function ReportShots({ tool }: { tool: "amazon" | "fssai" }) {
  return (
    <div className="h5-shots">
      {SHOTS[tool].map((s) => (
        <figure key={s.caption}>
          <picture>
            <source media="(max-width: 600px)" srcSet={s.phone.src} width={s.phone.width} height={s.phone.height} />
            <img src={s.wide.src} width={s.wide.width} height={s.wide.height} alt={s.alt} loading="lazy" decoding="async" />
          </picture>
          <figcaption>{s.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
