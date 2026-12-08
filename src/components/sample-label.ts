// The public example FSSAI label report: a fictional product, shown so visitors can see the report layout.
import type { LabelCheckView } from "@/contract/api";

export const SAMPLE_LABEL: LabelCheckView = {
  id: "sample",
  title: "Example Foods Masala Peanut Chikki, 150 g",
  status: "done",
  verdict: "major",
  error: null,
  images: 3,
  createdAt: "2026-12-08T10:00:00.000Z",
  details: {},
  result: {
    product: "Example Foods Masala Peanut Chikki, 150 g",
    category: "Confectionery: peanut chikki (jaggery based), pre-packaged",
    verdict: "major",
    summary: "The front and back panels carry most mandatory details, but the nutrition panel is incomplete, the allergen declaration is missing and two front-of-pack claims are not allowed. Fix these before the next print run.",
    dates: "Applied the current text of the FSS (Labelling and Display) Regulations, 2020. Nothing in this label changes on 1 July 2027 apart from the nutrition table layout, which should follow the amended format for new print runs from that date.",
    findings: [
      { item: "Name of food", reg: "Reg 5(1)", status: "pass", detail: "'Masala Peanut Chikki' on the front panel describes the true nature of the food.", fix: "" },
      { item: "Ingredients list", reg: "Reg 5(2)", status: "warn", detail: "Listed, but not in descending order of weight: jaggery appears after spices.", fix: "Re-order the ingredients by weight at manufacture: Peanuts (_%), Jaggery (_%), Spices, Salt." },
      { item: "Nutrition information", reg: "Reg 5(3)", status: "fail", detail: "Energy, protein, carbohydrate and fat are shown, but total sugars, added sugars, saturated fat, trans fat and sodium are missing. No %RDA per serve.", fix: "Add the missing nutrients per 100 g and per serve, with %RDA per serve." },
      { item: "Veg logo", reg: "Reg 5(4)", status: "pass", detail: "Green dot in a green square, close to the product name, size adequate for the panel.", fix: "" },
      { item: "Food additives", reg: "Reg 5(5)", status: "na", detail: "No additives declared or expected for this product.", fix: "" },
      { item: "Name and address", reg: "Reg 5(6)", status: "pass", detail: "Manufacturer's full name and address are printed on the back panel.", fix: "" },
      { item: "FSSAI logo and licence", reg: "Reg 5(7)", status: "warn", detail: "Logo present; the licence number reads as 13 digits in the photo.", fix: "Print the full 14-digit licence number and check it against your licence." },
      { item: "Net quantity, MRP, consumer care", reg: "Reg 5(8)", status: "pass", detail: "Net Wt 150 g and MRP including taxes are shown; consumer care phone and email present.", fix: "" },
      { item: "Lot / batch number", reg: "Reg 5(9)", status: "pass", detail: "Batch number printed near the date block.", fix: "" },
      { item: "Date marking", reg: "Reg 5(10)", status: "pass", detail: "Date of manufacture and 'Best before' are shown in DD/MM/YYYY.", fix: "" },
      { item: "Allergens", reg: "Reg 5(14)", status: "fail", detail: "Peanut is a major allergen but there is no 'Contains: Peanut' statement.", fix: "Add 'Contains: Peanut' immediately below the ingredients list." },
      { item: "Legibility and language", reg: "Reg 4", status: "warn", detail: "Small text on the nutrition panel looks below the minimum height for this panel size.", fix: "Check minimum letter heights for the principal display panel area and enlarge if needed." },
    ],
    ingredientErrors: [
      { wrong: "Ingredients: Peanuts, Spices, Jaggery, Salt", correct: "Ingredients: Peanuts (_%), Jaggery (_%), Spices, Salt", reg: "Reg 5(2)" },
    ],
    missing: [
      { item: "Allergen declaration", reg: "Reg 5(14)", fix: "Add 'Contains: Peanut'." },
      { item: "Total and added sugars", reg: "Reg 5(3)", fix: "Add both values per 100 g and per serve." },
      { item: "Serving size and %RDA", reg: "Reg 5(3)", fix: "Declare a serving size and %RDA per serve for energy, fat, sugars and sodium." },
    ],
    claims: [
      { claim: "100% Natural", ok: false, reg: "A&C Reg 4", note: "'Natural' applies only to single foods without added ingredients; a mix with salt and spices does not qualify." },
      { claim: "Healthy snack", ok: false, reg: "A&C Reg 4", note: "A general health claim needs scientific substantiation and must not mislead; remove it." },
      { claim: "No added preservatives", ok: true, reg: "A&C Reg 4", note: "Allowed if true and no preservative is used anywhere in the product." },
    ],
    notVisible: ["Bottom gusset of the pouch", "Exact printed font sizes (cannot be measured from photos)"],
    fixes: [
      "Add 'Contains: Peanut' below the ingredients list.",
      "Complete the nutrition table: total sugars, added sugars, saturated fat, trans fat, sodium, serving size and %RDA per serve.",
      "Remove '100% Natural' and 'Healthy snack' from the front panel.",
      "Re-order the ingredients by weight and add percentages for peanuts and jaggery.",
      "Print the full 14-digit FSSAI licence number.",
      "Enlarge the nutrition panel text to the minimum height for this pack size.",
    ],
  },
};
