// Label diagrams for the FSSAI guides, served as SVG files from /diagrams/<name>.svg so search engines can index them.
// Sizes and example figures are the same ones as in the guide tables (guides/data.ts). Keep the two in step.

const W = 600;
const INK = "#15283B", SOFT = "#52647A", LINE = "#C5D1DD", BLUE = "#146EB4", VEG = "#0B7A34";
const text = (x: number, y: number, t: string, o: { size?: number; bold?: boolean; fill?: string; anchor?: "start" | "middle" | "end" } = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size ?? 20}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill ?? INK}" text-anchor="${o.anchor ?? "start"}">${t}</text>`;
const svg = (h: number, title: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" font-family="Arial, Helvetica, sans-serif"><title>${title}</title><rect width="${W}" height="${h}" fill="#fff"/>${body}</svg>`;

/** Height × width of the largest panel, with 40% of that area shaded. */
function displayPanel(): string {
  const x = 70, y = 40, w = 210, h = 280, share = h * 0.4;
  return svg(380, "Principal display panel of a rectangular pack", [
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#F6F8FB" stroke="${INK}" stroke-width="2"/>`,
    `<rect x="${x}" y="${y + 60}" width="${w}" height="${share}" fill="#D6E8F7" stroke="${BLUE}" stroke-width="2"/>`,
    text(x + w / 2, y + 60 + share / 2 + 8, "40% of the area", { bold: true, fill: "#0F5A94", anchor: "middle" }),
    `<path d="M${x - 22} ${y}V${y + h}M${x - 30} ${y}h16M${x - 30} ${y + h}h16M${x} ${y + h + 22}H${x + w}M${x} ${y + h + 14}v16M${x + w} ${y + h + 14}v16" stroke="${SOFT}" stroke-width="2" fill="none"/>`,
    `<text transform="translate(${x - 34} ${y + h / 2}) rotate(-90)" font-size="20" fill="${INK}" text-anchor="middle">20 cm</text>`,
    text(x + w / 2, y + h + 48, "15 cm", { anchor: "middle" }),
    text(320, 90, "Example: 20 × 15 cm pouch", { bold: true }),
    text(320, 130, "40% × 20 × 15"),
    text(320, 160, "= 120 cm² display panel", { bold: true }),
    text(320, 215, "Text: at least 1 mm high"),
    text(320, 245, "Veg logo: at least 8 mm"),
  ].join(""));
}

/** Veg logos and letter heights, each row drawn to its own relative scale. */
function logoSizes(): string {
  const logos: [number, number, string][] = [[6, 3, "Up to 100"], [8, 4, "100 to 500"], [12, 6, "500 to 2,500"], [16, 8, "Over 2,500"]];
  const letters: [number, string][] = [[1, "Up to 200"], [2, "200 to 500"], [3, "500 to 2,500"], [6, "Over 2,500"]];
  const cx = (i: number) => 80 + i * 147;
  const k = 6.5, base = 170;
  const logo = logos.map(([sq, dot, band], i) => {
    const s = sq * k;
    return `<rect x="${cx(i) - s / 2 + 1.5}" y="${base - s + 1.5}" width="${s - 3}" height="${s - 3}" fill="#fff" stroke="${VEG}" stroke-width="3"/><circle cx="${cx(i)}" cy="${base - s / 2}" r="${(dot * k) / 2}" fill="${VEG}"/>`
      + text(cx(i), base + 30, `${sq} mm`, { bold: true, anchor: "middle" }) + text(cx(i), base + 54, `circle ${dot} mm`, { size: 17, fill: SOFT, anchor: "middle" }) + text(cx(i), base + 80, band, { size: 18, anchor: "middle" });
  }).join("");
  // Arial capitals are 0.716 of the font size, so the letter "H" is drawn at the true relative height.
  const base2 = 400;
  const letter = letters.map(([mm, band], i) =>
    text(cx(i), base2, "H", { size: Math.round((mm * 13) / 0.716), bold: true, anchor: "middle" }) + text(cx(i), base2 + 30, `${mm} mm`, { bold: true, anchor: "middle" }) + text(cx(i), base2 + 56, band, { size: 18, anchor: "middle" })).join("");
  return svg(480, "Minimum veg logo and letter size by display panel area", [
    text(20, 34, "Veg logo: minimum square side, by panel area in cm²", { bold: true }), logo,
    `<path d="M20 272H580" stroke="${LINE}"/>`,
    text(20, 306, "Printed text: minimum letter height, by panel area in cm²", { bold: true }), letter,
  ].join(""));
}

/** The worked example from the nutrition guide, laid out as a panel. */
function nutritionPanel(): string {
  const rows: [string, string, string, string][] = [
    ["Energy (kcal)", "470", "141", "7%"], ["Protein (g)", "7", "2.1", "–"], ["Carbohydrate (g)", "70", "21", "–"], ["  Total sugars (g)", "20", "6", "–"], ["  Added sugars (g)", "18", "5.4", "11%"],
    ["Total fat (g)", "18", "5.4", "8%"], ["  Saturated fat (g)", "8", "2.4", "11%"], ["  Trans fat (g)", "0", "0", "0%"], ["Sodium (mg)", "300", "90", "5%"],
  ];
  const top = 178, rh = 36;
  const body = rows.map(([n, a, b, c], i) => {
    const y = top + i * rh;
    return `<path d="M30 ${y}H570" stroke="${LINE}"/>` + text(n.startsWith(" ") ? 58 : 40, y + 25, n.trim(), { bold: !n.startsWith(" ") }) + text(345, y + 25, a, { anchor: "end" }) + text(450, y + 25, b, { anchor: "end" }) + text(556, y + 25, c, { anchor: "end", bold: true });
  }).join("");
  const h = top + rows.length * rh + 22;
  return svg(h, "Example FSSAI nutrition table", [
    `<rect x="20" y="12" width="560" height="${h - 24}" fill="none" stroke="${INK}" stroke-width="2.5"/>`,
    text(40, 48, "Nutritional information", { size: 25, bold: true }),
    text(40, 78, "Serving size: 30 g. Servings per pack: 5", { size: 19 }),
    `<path d="M20 94H580" stroke="${INK}" stroke-width="5"/>`,
    text(345, 130, "Per", { size: 18, bold: true, anchor: "end" }), text(345, 154, "100 g", { size: 18, bold: true, anchor: "end" }),
    text(450, 130, "Per 30 g", { size: 18, bold: true, anchor: "end" }), text(450, 154, "serve", { size: 18, bold: true, anchor: "end" }),
    text(556, 130, "%RDA", { size: 18, bold: true, anchor: "end" }), text(556, 154, "per serve", { size: 18, bold: true, anchor: "end" }),
    body,
  ].join(""));
}

export const DIAGRAMS: Record<string, () => string> = {
  "fssai-principal-display-panel.svg": displayPanel,
  "fssai-veg-logo-and-font-size-chart.svg": logoSizes,
  "fssai-nutrition-label-example.svg": nutritionPanel,
};
