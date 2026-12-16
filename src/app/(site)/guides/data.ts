// Public guides. Facts come from the rule notes the checks use (references/amazon_in_rules, fssai-skill references).
// Keep each guide to what ListNX actually checks; no search volumes or statistics that aren't sourced.

export type Figure = { src: string; width: number; height: number; alt: string; caption: string };
export type Section = { h: string; p?: string[]; figure?: Figure; list?: string[]; table?: { head: string[]; rows: string[][] } };
export type Guide = {
  slug: string;
  group: "amazon" | "fssai";
  title: string;
  metaTitle: string;
  description: string;
  updated: string;
  intro: string;
  sections: Section[];
  faqs: [string, string][];
  sources?: { label: string; href: string }[];
};

export const GROUPS = {
  amazon: { name: "Amazon listing SEO", tool: { href: "/amazon-listing-checker", label: "Check your listing free" } },
  fssai: { name: "FSSAI labelling", tool: { href: "/fssai-label-checker", label: "Check your label" } },
} as const;

const UPDATED = "13 December 2026";
const FSSAI_LABELLING = {
  label: "FSSAI compendium: Labelling and Display Regulations, 2020, Version IX, 4 December 2026 (PDF)",
  href: "https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling_Display_Version_IX_04_12_2026.pdf",
};

export const GUIDES: Guide[] = [
  {
    slug: "amazon-in-listing-character-limits",
    group: "amazon",
    title: "Amazon.in listing character limits: title, bullets and backend keywords",
    metaTitle: "Amazon.in Title, Bullet & Keyword Limits",
    description: "Amazon.in limits in one place: 75-character titles, item highlights, bullet rules and 200-byte backend search terms.",
    updated: UPDATED,
    intro: "Amazon.in checks every listing field against length and formatting rules. Going over a limit can get a title suppressed, rewritten by Amazon or dropped from search. These are the limits and rules from Seller Central help, in one place.",
    sections: [
      {
        h: "Limits at a glance",
        table: {
          head: ["Field", "Limit", "Notes"],
          rows: [
            ["Product title", "75 characters, including spaces", "Applies to all product types except media"],
            ["Item highlights", "About 125 characters", "Unlocked once the title is within 75 characters; comma-separated phrases"],
            ["Bullet points", "At least 3", "Character limit depends on product type; 5 bullets is the usual practice"],
            ["Backend search terms", "200 bytes", "One help page says 250 bytes; the attributes guide (error 97779) says 200, so use 200"],
          ],
        },
      },
      {
        h: "Title rules that block or hide a listing",
        list: [
          "No promotional phrases such as \"free shipping\" or \"100% quality guaranteed\".",
          "No banned characters: ! $ ? _ { } ^ ¬ ¦. Symbols like ~ # < > * only in a real context, such as a model number.",
          "No word more than twice. Prepositions, articles and conjunctions are exempt; the brand name counts.",
          "Must identify the product: at least brand and product type.",
          "Best order: brand, flavour or style, product type, key attribute, colour, size or pack count, model number.",
          "Use numerals (\"2-Pack\"), title case, and no subjective words such as \"best seller\".",
        ],
      },
      {
        h: "Bullet point rules",
        list: [
          "Start with a capital letter and write a sentence fragment with no full stop at the end.",
          "Use a short header and a colon: \"Cotton fabric: Made from 100% cotton\".",
          "Put a space between number and unit: \"60 ml\", not \"60ml\".",
          "No emojis, ™ ® © symbols, placeholder text (NA, TBD), ASINs, links or contact details.",
          "No guarantees or refund promises, no competitor comparisons, no ALL CAPS.",
          "Leave out information that has its own field, such as country of origin, fabric or care instructions.",
        ],
      },
      {
        h: "Backend search term rules",
        p: ["Backend terms are not shown to shoppers. Breaking the rules can make Amazon drop all of them, so the safest approach is strict:"],
        list: [
          "Stay within 200 bytes. Some characters take more than one byte.",
          "Lowercase, separated by spaces, no punctuation.",
          "Synonyms and spelling variants only; don't repeat words already in the title.",
          "Singular or plural, not both.",
          "No brand names (yours or others'), ASINs, \"best\", \"new\" or \"on sale\".",
          "Skip small words such as a, and, or, the, with.",
        ],
      },
      {
        h: "After you edit",
        p: ["Title changes are accepted at once but take 24 to 48 hours to show. Don't resubmit in that window. If a title is suppressed, find it under Manage All Inventory, \"Search suppressed and inactive listings\", fix the violation and resubmit."],
      },
    ],
    faqs: [
      ["What is the title character limit on Amazon India?", "75 characters including spaces, for all product types except media. Titles over the limit can be suppressed or rewritten by Amazon."],
      ["How many bytes are allowed in Amazon backend search terms?", "Use 200 bytes. One Seller Central page mentions under 250 bytes, but the attributes guide and error 97779 use 200, so 200 is the safe limit."],
      ["How many bullet points should an Amazon listing have?", "Amazon asks for at least 3. Most listings use 5, each covering a different feature or benefit."],
    ],
  },
  {
    slug: "amazon-keyword-not-indexed",
    group: "amazon",
    title: "Why isn't my Amazon keyword indexed? A troubleshooting checklist",
    metaTitle: "Amazon Keyword Not Indexed? Causes and Fixes",
    description: "Why your product does not show for a keyword on Amazon.in, how to test indexing yourself, and how to fix each cause.",
    updated: UPDATED,
    intro: "A keyword is indexed when Amazon will show your product for it at all, on any page. If it isn't indexed, no amount of advertising or sales history will rank you for it. Work through these causes in order.",
    sections: [
      {
        h: "How to check if a keyword is indexed",
        p: ["Search amazon.in for your ASIN followed by the keyword, for example \"B0XXXXXXXX steel water bottle\". If your product appears, the keyword is indexed. If nothing comes back, it isn't.", "Test one keyword at a time, and try a word that clearly has nothing to do with your product as a control. If the control also returns your product, the test isn't telling you anything."],
      },
      {
        h: "Causes when the product shows for nothing",
        table: {
          head: ["Cause", "Fix"],
          rows: [
            ["No buyable offer (no price, no stock or an expired offer)", "Add a live offer with price and quantity"],
            ["No browse node", "Set the most specific item type keyword or browse node"],
            ["Listing suppressed or detail page removed", "Fix it in Fix Your Products, then resubmit"],
            ["Release date in the future", "Set the release date in the past"],
            ["Classified as adult", "Adult products are excluded from All Departments search; contact Selling Partner Support if it is wrong"],
          ],
        },
        p: ["Changes to the offer, browse node or launch date can take up to 72 hours to show."],
      },
      {
        h: "Causes when only some keywords are missing",
        list: [
          "The word isn't in the listing at all. Add it to the title, bullets or backend terms.",
          "Backend terms broke a rule: a brand name, an ASIN or an offensive word can make Amazon ignore all of them. Over 200 bytes can do the same.",
          "Amazon doesn't use every word in bullets and the description for search. Important terms belong in the title or backend terms.",
          "Spelling: the shopper's spelling differs from yours. Add the common variant to backend terms (but not obvious misspellings).",
          "The edit hasn't been processed yet. Allow 24 to 48 hours after a title change.",
        ],
      },
      {
        h: "Indexed but not ranking",
        p: ["If the ASIN plus keyword search finds your product but you can't find it in normal search results, the keyword is indexed and the problem is ranking, not indexing. Ranking depends on relevance, sales, price, reviews and conversion. Put the keyword in the title if it is a main term, and compare your listing with the products on page one."],
      },
    ],
    faqs: [
      ["How long does Amazon take to index new keywords?", "Title edits usually show within 24 to 48 hours. Changes to the offer, browse node or launch date can take up to 72 hours."],
      ["Can backend search terms stop all my keywords working?", "Yes. Brand names, ASINs or offensive words in the backend field can make Amazon drop all your backend terms, so keep them clean and under 200 bytes."],
      ["Does indexed mean my product will rank?", "No. Indexed only means Amazon can show your product for that keyword. Where it appears depends on relevance and performance."],
    ],
  },
  {
    slug: "compare-amazon-listing-with-competitor",
    group: "amazon",
    title: "How to compare your Amazon listing with a competitor's",
    metaTitle: "Compare Your Amazon Listing with Competitors",
    description: "Which competitors to pick, what to compare in titles, bullets, images, price and reviews, and what to change first.",
    updated: UPDATED,
    intro: "When a competitor outranks you for your main keyword, the reason is usually visible on the page. Comparing listings field by field shows what shoppers and Amazon see in theirs that they don't see in yours.",
    sections: [
      {
        h: "1. Pick the right competitors",
        list: [
          "Search your main keyword on amazon.in and take the top organic results, not the sponsored ones.",
          "Keep only like-for-like products: same type, similar size or pack, similar price band.",
          "Three to five competitors is enough. More adds noise.",
        ],
      },
      {
        h: "2. Compare field by field",
        table: {
          head: ["Field", "What to look for"],
          rows: [
            ["Title", "Which shopper keywords they include that you don't; how they order brand, product type and key attribute; length (75 characters is the limit)"],
            ["Bullets", "Which benefits and specifications they cover that you leave out; whether each bullet answers one buying question"],
            ["Images", "Count, size or scale shots, in-use photos, and infographics that answer common questions"],
            ["Price", "Where your price sits against the like-for-like group, and what justifies a higher price if you charge one"],
            ["Reviews", "Rating and count; the complaints in their 1 to 3 star reviews that your listing can answer"],
          ],
        },
      },
      {
        h: "3. Turn gaps into edits",
        list: [
          "Add missing shopper keywords where they belong: main terms in the title, the rest in bullets and backend terms.",
          "Answer the competitors' most common complaints in your bullets and images, if your product really solves them.",
          "Don't copy their claims. A claim you can't prove can get your listing removed, and other brands' names must never appear in your listing or backend terms.",
        ],
      },
      {
        h: "Do it automatically",
        p: ["A ListNX full report runs this comparison for one ASIN: it finds the competitors ranking for your keywords, shows keyword coverage side by side, positions your price in the like-for-like group, and lists the changes to make."],
      },
    ],
    faqs: [
      ["How many competitors should I compare against?", "Three to five like-for-like products from the top organic results for your main keyword."],
      ["Can I use a competitor's brand name as a keyword?", "No. Other brands' names in your title, bullets or backend terms risk a trademark complaint and can make Amazon drop your backend terms."],
    ],
  },
  {
    slug: "fssai-label-mistakes",
    group: "fssai",
    title: "Common FSSAI label mistakes and how to fix them",
    metaTitle: "Common FSSAI Label Mistakes: Checklist",
    description: "Check ingredient order, QUID, additives, allergens, nutrition panel, dates and Schedule-II boxes before you print, with the regulation for each.",
    updated: UPDATED,
    intro: "Most FSSAI label problems are small and repeat across brands. Fixing them before printing is far cheaper than relabelling stock. This checklist follows the Food Safety and Standards (Labelling and Display) Regulations, 2020.",
    sections: [
      {
        h: "Ingredient list mistakes",
        table: {
          head: ["Mistake", "Regulation", "Fix"],
          rows: [
            ["Ingredients not in descending order by weight", "Reg 5(2)(b)", "List by weight at the time of manufacture"],
            ["Class names like \"vegetable oil\" or \"spices\" where a specific name is needed", "Reg 5(2)(d)", "Name the oil, e.g. \"Palmolein\"; use class names only where permitted"],
            ["Compound ingredient with no breakdown", "Reg 5(2)(e)", "Give the sub-ingredients in brackets, and always any additives in them"],
            ["Added water not declared", "Reg 5(2)(f)", "Declare water in beverages, sauces and similar foods"],
            ["Ingredient shown or named on the front with no percentage", "Reg 5(2)(g)", "Add the QUID percentage for any emphasised or pictured ingredient"],
            ["Additive without its class or INS number", "Reg 5(5)", "Write the functional class and the name or INS number: \"Preservative (INS 211)\""],
            ["Flavour not declared correctly", "Reg 5(5)", "\"Contains added flavour (natural / nature-identical / artificial flavouring substances)\""],
          ],
        },
      },
      {
        h: "Allergens",
        p: ["Add a separate \"Contains:\" statement (Reg 5(14)) that matches the ingredients. Common misses: oats, wheat or barley without \"gluten\"; almonds or cashews without \"tree nuts\"; whey or milk solids without \"milk\"; soy lecithin without \"soy\"; sulphites at 10 mg/kg or more."],
      },
      {
        h: "Nutrition, logos and dates",
        list: [
          "Nutrition per 100 g or 100 ml and %RDA per serve, including total and added sugars (Reg 5(3)). Check it agrees with the ingredients: a sugar-containing ingredient with \"0 g sugars\" is a mismatch.",
          "Veg or non-veg logo near the product name, sized by the display panel area, and consistent with ingredients such as gelatine or egg (Reg 5(4)).",
          "Date of manufacture or packing and use by or expiry, grouped together (Reg 5(10)).",
          "FSSAI logo and licence number in a contrasting colour (Reg 5(7)). They must not be used to promote the product.",
          "Schedule-II declarations, such as sweetener or caffeine statements, inside a rectangular box at least 3 mm high (Reg 7).",
        ],
      },
      {
        h: "Claims on the pack",
        p: ["Words like \"natural\", \"pure\", \"fresh\", \"sugar free\" and \"no added sugar\" have legal meanings under the Advertising and Claims Regulations, 2018. See the guide on food label claims for the conditions."],
      },
    ],
    faqs: [
      ["What is QUID on a food label?", "Quantitative Ingredient Declaration: the percentage of an ingredient that the label emphasises in words or pictures, required by Reg 5(2)(g)."],
      ["Do I need an allergen statement if allergens are in the ingredients?", "Yes. Reg 5(14) requires a separate \"Contains:\" declaration for the listed allergens, in addition to the ingredients list."],
      ["Is this checklist legal advice?", "No. It summarises the regulations to help you review a label. The Gazette notifications prevail, and a regulatory consultant should confirm final labels."],
    ],
    sources: [FSSAI_LABELLING],
  },
  {
    slug: "fssai-labelling-for-ecommerce",
    group: "fssai",
    title: "FSSAI labelling rules for e-commerce and D2C food brands",
    metaTitle: "FSSAI Rules for Selling Food Online in India",
    description: "Which label details buyers must see before they pay on Amazon, Flipkart or your own site, what is exempt, and how claims must match.",
    updated: UPDATED,
    intro: "Selling food online doesn't change what goes on the pack, but it adds a second label: your product page. The Labelling and Display Regulations, 2020 say what the buyer must be able to see before they pay.",
    sections: [
      {
        h: "What must be shown before sale",
        p: ["Under Reg 4(2) and 9(5), all the mandatory label information must be shown to the buyer before the sale, except these items, which can be on the pack only:"],
        list: ["Batch or lot number", "Best before date", "Use by or expiry date", "Date of manufacture or packing"],
      },
      {
        h: "In practice on Amazon and your own site",
        list: [
          "Add clear photos of every label panel: front, ingredients, nutrition, allergens, FSSAI logo and licence number, and address.",
          "Make sure the text is readable at normal zoom. A blurred ingredients panel doesn't count as shown.",
          "The marketplace (the e-commerce FBO) must get this information from you and display it, so keep it accurate and current.",
          "When the pack changes, update the listing images at the same time.",
        ],
      },
      {
        h: "Listing claims must match the label",
        p: ["The Advertising and Claims Regulations, 2018 say advertising claims must match the label, and a product page is advertising. Common problems:"],
        list: [
          "A claim in the title or bullets that isn't on the pack, such as \"sugar free\" or \"boosts immunity\".",
          "Attribute dropdowns: values like \"Diabetes Control\" or \"Weight Management\" in fields such as Product Benefits are shown publicly and count as claims.",
          "A+ content or the brand story making health claims the bullets avoid.",
          "Image badges and icons that make claims, such as \"100% pure\" on a blend.",
        ],
      },
    ],
    faqs: [
      ["Do I need to show the expiry date on my Amazon listing?", "No. Batch number, best before, use by or expiry and date of manufacture are exempt from display before sale. All other mandatory label details must be shown."],
      ["Are Amazon listing claims covered by FSSAI rules?", "Yes. A product listing is advertising, and FSSAI rules require advertising claims to match the label and meet the claims regulations."],
    ],
    sources: [FSSAI_LABELLING],
  },
  {
    slug: "fssai-food-label-claims",
    group: "fssai",
    title: "Food label claims under FSSAI: sugar free, natural, high protein and more",
    metaTitle: "FSSAI Claim Rules: Sugar Free, Natural, Protein",
    description: "FSSAI conditions for sugar free, no added sugar, high protein, high fibre, natural and pure, plus claims that are never allowed.",
    updated: UPDATED,
    intro: "Claims sell food, and they are also where most labels and listings go wrong. These rules come from the Food Safety and Standards (Advertising and Claims) Regulations, 2018, and apply to the pack, ads, websites and marketplace listings.",
    sections: [
      {
        h: "Claims that are never allowed",
        list: [
          "Preventing, treating or curing a disease, disorder or physiological condition, such as \"controls diabetes\" or \"lowers BP\" (Reg 10).",
          "\"Doctor recommended\", \"recommended by nutritionists\" or similar on labels.",
          "Calling a food \"healthy\" by itself (Reg 8).",
          "\"Home-made\", \"home cooked\" and similar terms (Reg 9).",
          "Disparaging other brands' products, or creating fear about similar foods.",
        ],
      },
      {
        h: "Nutrition claim thresholds",
        table: {
          head: ["Claim", "Condition"],
          rows: [
            ["Sugar free (also \"zero sugar\", \"no sugar\")", "Sugars 0.5 g or less per 100 g or 100 ml"],
            ["Low sugar", "5 g or less per 100 g; 2.5 g or less per 100 ml"],
            ["Source of protein", "At least 10% of RDA per 100 g (5% per 100 ml or 100 kcal), or 10% of RDA per serving"],
            ["High protein", "At least 20% of RDA per 100 g (10% per 100 ml or 100 kcal), or 20% of RDA per serving"],
            ["Source of fibre", "At least 3 g per 100 g, or 1.5 g per 100 ml or 100 kcal"],
            ["High fibre", "At least 6 g per 100 g, or 3 g per 100 ml or 100 kcal"],
            ["Reduced / less (comparative)", "At least 30% difference in energy or macronutrients, stating the food compared and the difference next to the claim"],
          ],
        },
      },
      {
        h: "\"No added sugar\"",
        p: ["Allowed only if no sugars of any kind are added (including sucrose, glucose, honey, molasses and corn syrup), no sugar-containing ingredients are used (jam, sweetened chocolate, fruit juice concentrate, dried fruit paste) and processing doesn't increase sugars. If sugars occur naturally, the label must also say \"CONTAINS NATURALLY OCCURRING SUGARS\"."],
      },
      {
        h: "Natural, pure, fresh and similar words",
        list: [
          "Natural: only a single food with nothing added, processed only to make it fit to eat.",
          "Pure: a single ingredient with no additions of any kind. \"100% pure\" on a blend is misleading.",
          "Fresh: only food not processed beyond washing, peeling, chilling or trimming.",
          "If these words are part of a brand or fancy name, the front of pack needs the disclaimer that it is only a brand name and doesn't represent the true nature, at 1.5 mm, 2 mm or 3 mm minimum depending on panel size.",
          "A food naturally low or free in a nutrient must say \"naturally\", e.g. \"a naturally cholesterol-free food\".",
        ],
      },
      {
        h: "Health claims",
        p: ["A health claim needs scientific substantiation and two parts: the role of the nutrient and the product's relevant composition. Disease risk reduction claims are allowed only from the regulation's list; anything else needs prior FSSAI approval."],
      },
    ],
    faqs: [
      ["When can I write sugar free on a food label?", "When the food has 0.5 g of sugars or less per 100 g or 100 ml. \"Zero sugar\" and \"no sugar\" must meet the same condition."],
      ["Can I call my product diabetic friendly?", "Treat it as a disease-related claim, which food labels and listings can't make. Describe the product factually instead, for example the sugar content per serving."],
      ["What is the difference between sugar free and no added sugar?", "Sugar free is about the amount of sugar in the food (0.5 g per 100 g or less). No added sugar is about what was added, and the food may still contain natural sugars, which must then be declared."],
    ],
  },
  {
    slug: "fssai-label-font-size",
    group: "fssai",
    title: "FSSAI font size and veg logo size: the minimum for every pack",
    metaTitle: "FSSAI Label Font Size and Veg Logo Size Chart",
    description: "Minimum letter height and veg or non-veg logo size by pack area under FSSAI rules, with the panel formula and three worked examples.",
    updated: "16 December 2026",
    intro: "Both sizes depend on one number: the area of your principal display panel (PDP). For a PDP up to 200 cm², letters must be at least 1 mm high. For a PDP up to 100 cm², the veg logo square must be at least 6 mm. Larger panels need larger text and logos.",
    sections: [
      {
        h: "Step 1: work out the display panel area",
        p: ["Reg 6(2) sets the minimum PDP area by pack shape. Measure in centimetres."],
        figure: {
          src: "/diagrams/fssai-principal-display-panel.svg", width: 600, height: 380,
          alt: "Front of a 20 by 15 cm pouch with 40% of its area shaded: the principal display panel is 120 square centimetres",
          caption: "A rectangular pack: the display panel area is 40% of height × width of the largest panel.",
        },
        table: {
          head: ["Pack shape", "PDP area"],
          rows: [
            ["Rectangular: cartons, flat pouches", "40% of height × width of the largest panel"],
            ["Cylindrical, round or oval: jars, bottles, tins", "40% of height × average circumference"],
            ["Any other shape", "20% of the total surface area"],
            ["Capacity of 10 cm³ or less", "A card or tape firmly fixed to the pack can be the PDP"],
          ],
        },
      },
      {
        h: "Step 2: minimum font size",
        p: ["Reg 6(3), Table I. The height applies to every letter and numeral the regulations require on the PDP."],
        table: {
          head: ["PDP area", "Printed text", "Blown, moulded or perforated text"],
          rows: [
            ["Up to 200 cm²", "1 mm", "2 mm"],
            ["Above 200 to 500 cm²", "2 mm", "4 mm"],
            ["Above 500 to 2,500 cm²", "3 mm", "5 mm"],
            ["Above 2,500 cm²", "6 mm", "8 mm"],
          ],
        },
      },
      {
        h: "Step 3: minimum veg and non-veg logo size",
        p: ["Reg 5(4)(c). The area bands are different from the font table, so look up each one separately. The symbol goes on the PDP, on a contrasting background, close to the product or brand name on the front of pack."],
        figure: {
          src: "/diagrams/fssai-veg-logo-and-font-size-chart.svg", width: 600, height: 480,
          alt: "Minimum veg logo side of 6, 8, 12 and 16 mm and minimum letter height of 1, 2, 3 and 6 mm, by display panel area",
          caption: "Minimum sizes by display panel area in cm². Each row is drawn to its own scale, not actual size.",
        },
        table: {
          head: ["PDP area", "Square side (both logos)", "Green circle diameter (veg)", "Brown triangle side (non-veg)"],
          rows: [
            ["Up to 100 cm²", "6 mm", "3 mm", "2.5 mm"],
            ["Above 100 to 500 cm²", "8 mm", "4 mm", "3.5 mm"],
            ["Above 500 to 2,500 cm²", "12 mm", "6 mm", "5 mm"],
            ["Above 2,500 cm²", "16 mm", "8 mm", "7 mm"],
          ],
        },
      },
      {
        h: "Three worked examples",
        p: ["Example packs, to show the arithmetic:"],
        table: {
          head: ["Pack", "PDP area", "Minimum text", "Veg logo"],
          rows: [
            ["Jar, 10 cm high, 25 cm around", "40% × 10 × 25 = 100 cm²", "1 mm", "6 mm square, 3 mm circle"],
            ["Pouch, 20 × 15 cm", "40% × 20 × 15 = 120 cm²", "1 mm", "8 mm square, 4 mm circle"],
            ["Carton, 30 × 20 cm", "40% × 30 × 20 = 240 cm²", "2 mm", "8 mm square, 4 mm circle"],
          ],
        },
      },
      {
        h: "Text that follows a different size",
        list: [
          "Net quantity, MRP, expiry, best before or use by date, and consumer care details: the sizes in the Legal Metrology Act and rules apply, not the table above.",
          "Schedule-II declarations, such as sweetener or caffeine statements: at least 3 mm, measured on the letter \"l\" (Reg 7).",
          "Schedule-II declarations on packs with a surface area up to 30 cm² that contain sweeteners: at least 1 mm.",
          "Declarations for a mixture of sweeteners on packs with a surface area up to 100 cm²: at least 1.5 mm.",
          "Crown or closure of a returnable glass bottle: at least 1 mm.",
          "Letter width: at least one-third of the height, except the numeral 1 and the letters i, I and l.",
        ],
      },
      {
        h: "Foods that don't need the veg or non-veg logo",
        p: ["Reg 5(4) exempts mineral water, packaged drinking water, carbonated water, alcoholic beverages, liquid milk, milk powders and honey. Products sold at retail but not meant for eating, such as pooja oil or ghee for diya, carry a black cross in a square instead, using the same square sizes."],
      },
      {
        h: "Common size mistakes",
        list: [
          "Using the full front panel area instead of 40% of it, or the pack's surface area instead of the PDP.",
          "Using the font table's bands for the logo. A 120 cm² panel allows 1 mm text but needs an 8 mm logo.",
          "Checking the size on screen. Measure a print proof at 100% scale.",
          "Shrinking the artwork for a smaller pack without checking text and logo again.",
        ],
      },
    ],
    faqs: [
      ["What is the minimum font size on a food label in India?", "It depends on the principal display panel: 1 mm up to 200 cm², 2 mm above 200 to 500 cm², 3 mm above 500 to 2,500 cm² and 6 mm above that (Reg 6(3)). This is the height of the printed letter in millimetres, not the point size in your design software."],
      ["What is the veg logo size for a small pack?", "For a principal display panel up to 100 cm², the green square is at least 6 mm on each side and the circle at least 3 mm in diameter."],
      ["Is the non-veg logo a circle or a triangle?", "A triangle. The 2020 regulations use a brown filled triangle inside a brown square for non-vegetarian food, and a green filled circle inside a green square for vegetarian food."],
    ],
    sources: [FSSAI_LABELLING],
  },
  {
    slug: "fssai-nutrition-label-format",
    group: "fssai",
    title: "FSSAI nutrition label format: what to declare, with an example",
    metaTitle: "FSSAI Nutrition Label Format with Example",
    description: "The nutrition table FSSAI requires: per 100 g values, %RDA per serve, energy calculation, tolerance and exempt foods, with a worked example.",
    updated: "16 December 2026",
    intro: "An FSSAI nutrition table needs two sets of numbers: the amount per 100 g or 100 ml (or per single-serve pack), and the percentage of the recommended dietary allowance (%RDA) in one serve. It must also state the serving size and the number of servings in the pack. The rules are in Reg 5(3).",
    sections: [
      {
        h: "What the table must include",
        p: ["Each nutrient, its unit, and the daily value the %RDA is based on."],
        table: {
          head: ["Nutrient", "Unit", "Daily value for %RDA"],
          rows: [
            ["Energy", "kcal", "2,000 kcal"],
            ["Protein", "g", "Not set in Reg 5(3)"],
            ["Carbohydrate", "g", "Not set in Reg 5(3)"],
            ["Total sugars", "g", "Not set in Reg 5(3)"],
            ["Added sugars", "g", "50 g"],
            ["Total fat", "g", "67 g"],
            ["Saturated fat", "g", "22 g"],
            ["Trans fat, other than naturally occurring", "g", "2 g"],
            ["Cholesterol", "mg", "Not set in Reg 5(3)"],
            ["Sodium", "mg", "2,000 mg (5 g salt)"],
          ],
        },
      },
      {
        h: "When fat details can be left out",
        list: [
          "Saturated and trans fat are needed only if total fat is more than 0.5% of the food. They can be declared as \"not more than\".",
          "Cholesterol is needed only if the food contains animal fat and total fat is more than 0.5%.",
          "Edible oils, fats, margarine and fat spreads must also declare monounsaturated, polyunsaturated, omega-3 and omega-6 fatty acids.",
        ],
      },
      {
        h: "Worked example",
        p: ["Example figures for a 150 g pack with a 30 g serve, to show the layout and arithmetic. They are not from a real product: use your own lab report or recipe calculation. %RDA is rounded to the nearest whole number."],
        figure: {
          src: "/diagrams/fssai-nutrition-label-example.svg", width: 600, height: 524,
          alt: "Example nutrition table with serving size, values per 100 g, values per 30 g serve and %RDA per serve",
          caption: "The same example laid out as a label panel. Example figures only.",
        },
        table: {
          head: ["Nutrient", "Per 100 g", "Per 30 g serve", "%RDA per serve"],
          rows: [
            ["Energy (kcal)", "470", "141", "7%"],
            ["Protein (g)", "7", "2.1", ""],
            ["Carbohydrate (g)", "70", "21", ""],
            ["Total sugars (g)", "20", "6", ""],
            ["Added sugars (g)", "18", "5.4", "11%"],
            ["Total fat (g)", "18", "5.4", "8%"],
            ["Saturated fat (g)", "8", "2.4", "11%"],
            ["Trans fat (g)", "0", "0", "0%"],
            ["Sodium (mg)", "300", "90", "5%"],
          ],
        },
      },
      {
        h: "How the %RDA is calculated",
        p: [
          "%RDA per serve = amount in one serve ÷ daily value × 100. In the example, 5.4 g of added sugars ÷ 50 g × 100 = 10.8%, shown as 11%.",
          "Above or below the table, add the serving details: \"Serving size: 30 g. Servings per pack: 5\". A household measure such as \"2 tablespoons\" can be added, but the grams or millilitres are required.",
        ],
      },
      {
        h: "How to calculate energy",
        p: ["Multiply each nutrient by its factor in Reg 5(3)(e) and add them up. In the example: protein 7 × 4 + carbohydrate 70 × 4 + fat 18 × 9 = 470 kcal. Protein is total Kjeldahl nitrogen × 6.25, or × 6.38 for milk."],
        table: {
          head: ["Nutrient", "kcal per gram"],
          rows: [
            ["Carbohydrate", "4"],
            ["Protein", "4"],
            ["Fat", "9"],
            ["Alcohol (ethanol)", "7"],
            ["Organic acid", "3"],
            ["Dietary fibre", "2"],
            ["Polyols, except erythritol", "2"],
            ["Erythritol", "0"],
          ],
        },
      },
      {
        h: "Tolerance",
        p: ["The tolerance is a maximum of minus 10% of the declared value, at any point in the shelf life (Reg 5(3)(d)). If you declare 10 g of protein, 9 g is the lowest the food can test at before it expires."],
      },
      {
        h: "Foods that don't need a nutrition table",
        p: ["Reg 5(3)(c) exempts the foods below. The exemption is lost if the label makes a nutrition or health claim."],
        list: [
          "Unprocessed single-ingredient products",
          "Water for drinking, including with only carbon dioxide added",
          "Herbs, spices, spice mixes and curry powder, but not sprinkler masala that is eaten directly",
          "Salt, salt substitutes and table-top sweeteners",
          "Coffee, coffee-chicory mixture, and tea or infusions with no added ingredients other than flavourings that don't change the nutritional value",
          "Fermented vinegar, additives, flavourings, enzymes, gelatine and yeast",
          "Chewing gum, bubble gum and alcoholic beverages",
          "Foods for special dietary use and special medical purposes that follow the 2016 nutraceutical regulations",
        ],
      },
      {
        h: "Small packs and 2027 changes",
        p: [
          "Packs with a total surface area of 100 cm² or less can leave the nutrition table off, but it must then be on the multi-unit pack (Reg 8(1)).",
          "The list of exempt foods changes on 1 July 2027. See the guide to the 2027 labelling changes if you sell single-ingredient foods, supplements or foods for special dietary use.",
        ],
      },
    ],
    faqs: [
      ["Is %RDA mandatory on Indian food labels?", "Yes. Reg 5(3)(b) requires the per-serve percentage contribution to RDA, based on 2,000 kcal, 67 g fat, 22 g saturated fat, 2 g trans fat, 50 g added sugar and 2,000 mg sodium a day."],
      ["Do I have to show total sugars and added sugars separately?", "Yes. Both are listed in Reg 5(3)(b), and the %RDA is calculated on added sugars."],
      ["Can I calculate nutrition values instead of testing?", "Reg 5(3) sets the energy factors and the protein formula. It doesn't say how the other values must be obtained. Whichever method you use, the food must stay within the 10% tolerance through its shelf life, so a lab report is the safer evidence."],
    ],
    sources: [FSSAI_LABELLING],
  },
  {
    slug: "fssai-labelling-changes-2027",
    group: "fssai",
    title: "Upcoming FSSAI labelling changes: what to update before 1 July 2027",
    metaTitle: "FSSAI Labelling Changes from 1 July 2027",
    description: "FSSAI labelling rules that start on 1 July 2027: vegan logo, sweetener warnings, coffee-chicory, nutrition exemptions, small and bulk packs.",
    updated: "16 December 2026",
    intro: "Amendments to the FSSAI labelling rules apply from 1 July 2027. Most retail labels need only small changes or none. The brands most affected sell vegan foods, coffee-chicory mixes, foods with aspartame or acesulfame potassium, supplements, or food in bulk packs. A new logo for milk products follows on 1 July 2028.",
    sections: [
      {
        h: "Who needs to act",
        p: ["Find your product or pack type. Rules are from the Labelling and Display Regulations, 2020 unless another regulation is named. Sch. means a Schedule."],
        table: {
          head: ["If you sell", "What changes on 1 July 2027", "Rule"],
          rows: [
            ["Coffee-chicory mixture", "The coffee and chicory percentages must be on the front of pack, in the new wording", "Sch. II, 2.2"],
            ["Approved vegan food", "The vegan logo must follow a new specification with set dimensions and colour", "Vegan Foods Regulations, 2022, Reg 4(2)"],
            ["Foods or table-top sweeteners with acesulfame potassium", "The warning says \"pregnant or lactating mothers\" instead of \"pregnant and lactating mothers\"", "Sch. II, 1(3) and 1(4)"],
            ["Foods or table-top sweeteners with aspartame and acesulfame potassium together", "One combined warning covers the salt, admixture or combination", "Sch. II, 1(3) and 1(4)"],
            ["Foods with a mixture of sweeteners", "The same information doesn't have to be repeated for each sweetener", "Sch. II, 1(4)"],
            ["Supplements, nutraceuticals and special dietary foods", "The nutrition table exemption is narrower", "Reg 5(3)(c)(xiii)"],
            ["Single-ingredient or minimally processed foods", "The nutrition table exemption is reworded and explained", "Reg 5(3)(c)(i)"],
            ["Infant nutrition products", "%RDA per serve and number of servings can be left out", "Reg 5(3)(b)"],
            ["Packs of 100 cm² or less", "FSSAI-notified logos can go on the multi-unit pack instead", "Reg 8(1B)"],
            ["Food in non-retail containers", "New list of mandatory details and new \"non-retail\" wording", "Reg 10"],
            ["Fortified food", "The \"fortified with\" wording and logo are tied to the Fortification Regulations, 2018", "Sch. I(1)"],
            ["Pan masala", "The warning must be clearly legible or audible in advertisements", "Sch. II, 1(3)"],
          ],
        },
      },
      {
        h: "Coffee-chicory: new front-of-pack wording",
        p: [
          "The front of pack must carry: \"COFFEE BLENDED WITH CHICORY. THIS MIXTURE CONTAINS COFFEE … PERCENT, CHICORY … PERCENT\".",
          "Instant mixes use: \"INSTANT COFFEE-CHICORY MIXTURE MADE FROM BLENDS OF COFFEE AND CHICORY\", followed by the two percentages. Both can use the short form \"COFFEE …%, CHICORY …%\" on one line.",
        ],
      },
      {
        h: "Vegan foods: new logo specification",
        p: ["This change is in the Vegan Foods Regulations, 2022, not the labelling regulations. From 1 July 2027, the logo on every approved vegan pack must follow the new specification in Reg 4(2)."],
        list: [
          "The logo is a green square with a \"V\", a small plant and the word \"VEGAN\".",
          "The outer square is 15 × 15 mm. The V is 10 mm wide and 7 mm high. The word \"VEGAN\" is 7 mm wide and 2 mm high.",
          "The green is C60 M0 Y89 K0.",
          "The regulation gives one set of dimensions, not a table by pack size. If 15 mm doesn't fit your pack, ask FSSAI before you scale the logo.",
          "Use the logo only after FSSAI approves the product as vegan.",
          "Imported vegan food has an earlier date: from 1 April 2027, the exporting country's certificate must be in Form-I (Reg 5(3)).",
        ],
      },
      {
        h: "Sweetener warnings",
        p: [
          "For acesulfame potassium, the amended text is: \"Not recommended for children; pregnant or lactating mothers\".",
          "For aspartame-acesulfame salt, or any mix of aspartame and acesulfame potassium, it is: \"Not recommended for phenylketonurics; for children; pregnant or lactating women\".",
          "The warning for aspartame on its own has no 2027 amendment. All of these stay in a rectangular box, and they apply to advertisements too.",
        ],
      },
      {
        h: "Nutrition table exemptions",
        list: [
          "Raw agricultural and minimally processed foods such as wheat, rice, pulses, fruits and vegetables, and single-ingredient products, are exempt.",
          "\"Minimally processed\" is now explained: cleaning, removing inedible parts, grinding, refrigeration, pasteurisation, fermentation, freezing and vacuum-packing.",
          "The separate exemption for single-ingredient products that are only matured is removed.",
          "Health supplements, nutraceuticals and foods for special dietary use are exempt only as tablets, pills or capsules, only for macronutrients, and only when the energy is insignificant. The present text exempts foods for special dietary use and for special medical purposes without that limit, so powders and liquids need a fresh check.",
          "As now, a nutrition or health claim on the label brings the nutrition table back.",
        ],
      },
      {
        h: "Non-retail containers",
        p: ["Reg 10 is largely rewritten for packs sold to other businesses:"],
        list: [
          "On the container: name of food, FSSAI logo and licence number, date marking and storage instructions where safety or integrity needs them, lot number, and the manufacturer's or packer's name and address, with country of origin for imports.",
          "On the label or in the accompanying documents: ingredients, veg or non-veg status, and net quantity. Net quantity moves here, and nutrition information is no longer listed.",
          "\"NOT FOR RETAIL SALE\" is replaced. If the pack isn't clearly a non-retail one, use a statement such as \"NON-RETAIL CONTAINER\" or \"NON-RETAIL CONTAINER - NOT FOR DIRECT SALE TO CONSUMER\", or another mark that shows it.",
          "The details must be prominent, easy to reach in normal handling, and applied so that tampering is evident.",
        ],
      },
      {
        h: "1 July 2028: logo for milk and milk products",
        p: ["From 1 July 2028, all milk and milk products, including composite milk products, must carry the new milk logo (Schedule-I(3)). Use FSSAI's official artwork. Minimum sizes:"],
        table: {
          head: ["PDP area", "Square side", "Drop height", "Drop width"],
          rows: [
            ["Up to 100 cm²", "6 mm", "4.56 mm", "3 mm"],
            ["100 to 500 cm²", "8 mm", "6.08 mm", "4 mm"],
            ["500 to 2,500 cm²", "12 mm", "9.12 mm", "6 mm"],
            ["Above 2,500 cm²", "16 mm", "12.16 mm", "8 mm"],
          ],
        },
      },
      {
        h: "What isn't changing",
        p: [
          "The Labelling and Display Regulations, 2020 already apply: FSSAI's compliance date for them was 1 July 2022. The current compendium also prints 1 July 2027 in its commencement clause, so don't read that as a reason to wait on the existing rules.",
          "No 2027 amendment is marked for the font size table, the veg and non-veg logo sizes, the ingredients list or the allergen statement.",
        ],
      },
      {
        h: "What to do now",
        list: [
          "List the products that match a row in the first table.",
          "Check how long your printed packaging stock will last, and put the new text in the next print run.",
          "Update listing images and advertisements when the pack changes, because the sweetener warnings apply to advertisements too.",
          "Check FSSAI's site again before you print. Dates and text can still be amended.",
        ],
      },
    ],
    faqs: [
      ["When do the new FSSAI labelling rules start?", "The current amendments apply from 1 July 2027. The logo for milk and milk products applies from 1 July 2028."],
      ["Do all food brands need new labels by July 2027?", "No. The amendments cover specific products and pack types, such as vegan foods, coffee-chicory mixes, certain sweeteners, supplements and non-retail containers. Other labels that already meet the 2020 regulations aren't affected by them."],
      ["Does a vegan product need the green veg logo too?", "The Vegan Foods Regulations, 2022 exempt vegan foods from the clause that requires the green vegetarian symbol (Reg 4(3)). An approved vegan pack carries the vegan logo, and the other labelling rules still apply."],
      ["Can I sell stock with the old label after 1 July 2027?", "The labelling compendium gives the start date but doesn't set out a rule for old stock. Check FSSAI's directions, or ask your regulatory consultant, before you rely on selling it."],
    ],
    sources: [
      FSSAI_LABELLING,
      { label: "FSSAI compendium: Vegan Foods Regulations, 2022, Version I, 26 October 2026 (PDF)", href: "https://www.fssai.gov.in/docs/food-law/regulations/Compendium-Vegan%20Foods(I).pdf" },
      { label: "FSSAI compendium of 4 January 2022, with the 1 July 2022 compliance date (PDF)", href: "https://www.fssai.gov.in/upload/uploadfiles/files/Compendium_Labelling_Display_04_01_2022.pdf" },
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
