/**
 * The listing score as published on /methodology. A copy of the numbers in src/engine/scoring.ts, which is not part
 * of the public site; tests/methodology.test.ts fails when the two differ.
 */
export const SCORE_GROUPS: { name: string; weight: number; checks: [string, number][] }[] = [
  { name: "Search visibility", weight: 25, checks: [["Main keyword placement", 6], ["Highlights keyword", 3], ["Bullet keyword spread", 4], ["Backend search terms", 5], ["Variant and local terms", 2], ["Browse node / item type", 3], ["No stuffing", 2]] },
  { name: "Rule compliance", weight: 20, checks: [["Title format", 6], ["Bullet format", 5], ["Prohibited content", 4], ["Image rules", 4], ["Description", 1]] },
  { name: "Conversion copy", weight: 20, checks: [["Lead benefit", 4], ["One question per bullet", 4], ["Specifics", 4], ["Who, when, how", 4], ["Differentiator", 4]] },
  { name: "Catalogue completeness", weight: 15, checks: [["Attributes", 5], ["Item Highlights", 2], ["Images and video", 4], ["A+ content", 3], ["Brand Story", 1]] },
  { name: "Claims and trust", weight: 10, checks: [["Health and superlative claims", 4], ["Certifications", 3], ["Consistency", 3]] },
  { name: "AI shopping readiness", weight: 10, checks: [["Intent coverage", 6], ["Structured answers", 2], ["FAQ content", 2]] },
];

export const SCORE_BLOCKERS: string[] = [
  "Title over the marketplace limit",
  "Banned characters or promotional words in the title",
  "Disease, cure or treatment claim",
  "Price, promotion, shipping, link or contact details in bullets/description",
  "Backend search terms over 200 bytes",
  "Certification or approval claimed without proof",
  "Conflicting values for the same fact",
  "MAIN image breaks the rules",
  "Listing suppressed or not buyable",
];
export const SCORE_CAP = 49;

/** Lowest score for each status, highest first. Below the last one: Weak. */
export const SCORE_BANDS: [string, number][] = [["Ranking-ready", 85], ["Competitive", 70], ["Needs work", 50]];
