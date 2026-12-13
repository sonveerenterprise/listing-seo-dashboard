// Public guides. Facts come from the rule notes the checks use (references/amazon_in_rules, fssai-skill references).
// Keep each guide to what ListNX actually checks; no search volumes or statistics that aren't sourced.

export type Section = { h: string; p?: string[]; list?: string[]; table?: { head: string[]; rows: string[][] } };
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
};

export const GROUPS = {
  amazon: { name: "Amazon listing SEO", tool: { href: "/amazon-listing-optimization", label: "Check your listing free" } },
  fssai: { name: "FSSAI labelling", tool: { href: "/fssai-label-checker", label: "Check your label" } },
} as const;

const UPDATED = "13 December 2026";

export const GUIDES: Guide[] = [
  {
    slug: "amazon-in-listing-character-limits",
    group: "amazon",
    title: "Amazon.in listing character limits: title, bullets and backend keywords",
    metaTitle: "Amazon.in Title, Bullet and Backend Keyword Character Limits",
    description: "The current amazon.in limits for product titles (75 characters), item highlights, bullet points and backend search terms (200 bytes), with the formatting rules that get listings suppressed.",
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
    metaTitle: "Amazon Keyword Not Indexing? Causes and Fixes for Amazon.in",
    description: "Find out why your product doesn't show for a keyword on Amazon.in: no buyable offer, wrong browse node, suppression, backend rule breaks and more, with how to check indexing yourself.",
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
    metaTitle: "How to Compare Your Amazon Listing with Competitors (Step by Step)",
    description: "A practical method to compare your Amazon listing with the products that outrank you: which competitors to pick, what to compare in titles, bullets, images, price and reviews, and what to change.",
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
    metaTitle: "Common FSSAI Label Mistakes: Checklist Before You Print",
    description: "The FSSAI label mistakes we see most: ingredient order and names, missing QUID, additives without INS numbers, allergen statements, nutrition panel, date marking and Schedule-II boxes, with the regulation for each.",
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
  },
  {
    slug: "fssai-labelling-for-ecommerce",
    group: "fssai",
    title: "FSSAI labelling rules for e-commerce and D2C food brands",
    metaTitle: "FSSAI Rules for Selling Food Online: Amazon and D2C Label Requirements",
    description: "What FSSAI requires when you sell packaged food on Amazon, Flipkart or your own website: which label details must be shown before sale, what's exempt, and how listing claims must match the label.",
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
  },
  {
    slug: "fssai-food-label-claims",
    group: "fssai",
    title: "Food label claims under FSSAI: sugar free, natural, high protein and more",
    metaTitle: "FSSAI Claims Rules: Sugar Free, No Added Sugar, Natural, High Protein",
    description: "What FSSAI allows on food labels and listings: thresholds for sugar free, high protein and high fibre; conditions for no added sugar; rules for natural, pure and fresh; and claims that are never allowed.",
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
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
