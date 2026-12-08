// Display helpers. Dates are always shown in Indian time, wherever the server runs.
const TZ = { timeZone: "Asia/Kolkata" } as const;
export const dateIST = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { ...TZ, day: "numeric", month: "short", year: "numeric" });
export const dateTimeIST = (iso: string) => new Date(iso).toLocaleString("en-IN", { ...TZ, day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
export const dayIST = (t: number) => new Date(t).toLocaleDateString("en-IN", { ...TZ, day: "numeric", month: "short" });
/** Colour band of a 0-100 score. */
export const band = (n: number): "ok" | "warn" | "bad" => (n >= 80 ? "ok" : n >= 60 ? "warn" : "bad");
export const bandLabel = (n: number) => ({ ok: "Good", warn: "Needs work", bad: "Poor" })[band(n)];
export const inr = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");
/** "5 min ago", "3 h ago", "2 days ago", then the date: always the real age. */
export function ago(iso: string, now = Date.now()): string {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 24 * 60) return `${Math.round(m / 60)} h ago`;
  if (m < 7 * 24 * 60) return `${Math.round(m / 1440)} day${Math.round(m / 1440) === 1 ? "" : "s"} ago`;
  return dateIST(iso);
}

/** What a pack (× n) gives, e.g. "1 ASIN credit + 1 label check credit". */
export function packContents(p: { credits: number; labelCredits?: number }, n = 1): string {
  const a = p.credits * n, l = (p.labelCredits ?? 0) * n;
  const parts = [a ? `${a} ASIN credit${a === 1 ? "" : "s"}` : "", l ? `${l} label check credit${l === 1 ? "" : "s"}` : ""].filter(Boolean);
  return parts.join(" + ") || "No credits";
}

/** "single:3,label1:2" ⇄ { single: 3, label1: 2 } — the cart in a URL (home page → billing page). */
export const cartToQuery = (q: Record<string, number>) => Object.entries(q).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(",");
export function cartFromQuery(s: string | undefined, packs: readonly { id: string }[], max: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const part of (s ?? "").split(",")) {
    const [id, n] = part.split(":");
    if (packs.some((p) => p.id === id) && /^\d+$/.test(n ?? "")) out[id] = Math.min(max, Number(n));
  }
  return out;
}
