"use client";
import PackCart, { type Pack } from "./BuyCard";

/** Home page pricing: pick any mix of packs; "Continue to checkout" carries the cart to the billing page. */
export default function PricingCards({ packs, max, live = true }: { packs: readonly Pack[]; max: number; live?: boolean }) {
  return <PackCart packs={packs} max={max} mode="link" live={live} />;
}
