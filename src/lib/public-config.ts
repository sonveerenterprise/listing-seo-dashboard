// PUBLIC (dashboard) — display settings only, from non-secret environment variables. No secrets, no server logic.
// The core enforces everything (credits, plans, prices); these values only decide what the dashboard shows.
const env = (k: string, d = "") => process.env[k] ?? d;

export const publicConfig = {
  appName: env("APP_NAME", "ListNX"),
  billingEnabled: env("BILLING_ENABLED", "false") === "true",
  cost: {
    unlock: Number(env("CREDITS_PER_UNLOCK", env("CREDITS_PER_ANALYSIS", "1"))),
    /** Label credits for one FSSAI label check. */
    label: 1,
  },
};

/**
 * 1 credit = 1 full ASIN report (ASIN lookup included); 1 label credit = 1 FSSAI label check. Separate balances.
 * Prices include GST. The core validates pack ids and prices.
 */
export const CREDIT_PACKS = [
  { id: "single", name: "1 ASIN", credits: 1, labelCredits: 0, pricePaise: 119900, note: "One full report" },
  { id: "pack5", name: "5 ASIN pack", credits: 5, labelCredits: 0, pricePaise: 500000, note: "₹1,000 per ASIN · save ₹995" },
  { id: "label1", name: "1 FSSAI label check", credits: 0, labelCredits: 1, pricePaise: 69900, note: "One label audit" },
  { id: "combo", name: "Combo: ASIN report + label check", credits: 1, labelCredits: 1, pricePaise: 169800, note: "₹1,099 + ₹599 · save ₹200" },
] as const;
/** Most packs in one order. The core enforces it and computes the price. */
export const MAX_QUANTITY = 20;
export type PackId = (typeof CREDIT_PACKS)[number]["id"];

export const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");
