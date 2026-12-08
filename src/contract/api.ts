// PUBLIC CONTRACT — the core service API the dashboard calls. Each method maps to an HTTP endpoint of the core;
// the dashboard's HTTP client (src/core/http.ts) implements this interface. Types only — no logic.
import type { Meter, SectionView } from "./index.ts";

/** Success or a ready-to-send HTTP error. `needCredits` tells the UI to point to billing. */
export type CoreResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; needCredits?: boolean };

/** POST /v1/check — public quick score (rule checks, numbers only). */
export interface CheckResult {
  meters: Meter[];
  overall: number;
}

/** GET /v1/me — what the dashboard needs to know about the signed-in user and the service. */
export interface Me {
  email: string | null;
  billing: boolean;
  /** Credit balance; null when billing is off. */
  credits: number | null;
  /** Credits for one full report. */
  cost: { unlock: number };
  /** FSSAI label check credits; null when billing is off. Absent from older cores. */
  labelCredits?: number | null;
  /** The core can fetch listings by ASIN. */
  asinEnabled: boolean;
}

/** GET /v1/reports — one row per report. */
export interface ReportSummary {
  id: string;
  asin: string | null;
  marketplace: string;
  /** Listing title from the input, or null if none was given. */
  title: string | null;
  status: string;
  error: string | null;
  totalScore: number | null;
  unlocked: boolean;
  /** Quick-score meters (rule checks). */
  meters: Meter[] | null;
  /** Average of the quick-score meters; null for older reports. Not the same scale as totalScore. */
  quickScore: number | null;
  /** Score areas of a full report, 0-100 each (null = not applicable). */
  areas: { name: string; percent: number | null }[] | null;
  /** ISO 8601 */
  createdAt: string;
  /** First product image from the listing, when one was captured. Absent from older cores. */
  image?: string | null;
}

/** GET /v1/reports/:id — a finished report, already gated (free preview = locked content removed by the core). */
export interface ReportView {
  id: string;
  asin: string | null;
  marketplace: string;
  /** ASIN, or the first 28 characters of the title. */
  label: string;
  /** ISO 8601 */
  createdAt: string;
  locked: boolean;
  /** "score" = only the meters exist (no AI has run yet); "full" = the sections, gated if locked. */
  kind: "score" | "full";
  /** The full report is being prepared. */
  preparing: boolean;
  meters: Meter[] | null;
  quickScore: number | null;
  sections: SectionView[];
  /** What the listing showed when it was checked. Absent from older cores. */
  product?: { title: string | null; brand: string | null; image: string | null };
}

/** GET /v1/reports/:id/download — full dashboard HTML (unlocked reports only). */
export interface ReportDownload {
  filename: string;
  html: string;
}

/** GET /v1/billing — balance and recent credit movements. */
export interface BillingView {
  credits: number;
  history: { id: string; delta: number; reason: string; /** ISO 8601 */ createdAt: string; /** "asin" or "label". Absent from older cores. */ kind?: string }[];
  /** FSSAI label check credits. Absent from older cores. */
  labelCredits?: number;
  /** Razorpay orders of this user, newest first. Absent from older cores. */
  payments?: { id: string; /** ISO 8601 */ createdAt: string; packId: string; quantity: number; credits: number; amountPaise: number; status: string; paymentId: string | null; labelCredits?: number; /** Cart orders: the packs bought. */ items?: { packId: string; quantity: number }[] | null }[];
}

/** POST /v1/billing/orders — what Razorpay Checkout needs in the browser. `keyId` is Razorpay's public key id. */
export interface CheckoutOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  packName: string;
  quantity: number;
  credits: number;
  /** FSSAI label check credits in this order. Absent from older cores. */
  labelCredits?: number;
}

/** POST /v1/billing/verify — the fields Razorpay Checkout hands to its success handler. */
export interface PaymentProof {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/** GET /v1/showcase — public: total listings scored, and the latest public showcase ASINs (never customers'). */
export interface ShowcaseView {
  count: number;
  /** The core can look up listings by ASIN. */
  asinLookup: boolean;
  items: { asin: string; marketplace: string; category: string; score: number; /** ISO 8601 */ scoredAt: string }[];
}

/** FSSAI label check input: label artwork (resized in the browser) and/or listing text, plus product details. */
export interface LabelCheckInput {
  images: { mediaType: "image/jpeg" | "image/png" | "image/webp"; data: string }[];
  /** Label or listing text, when there is no artwork or to add to it. */
  text?: string;
  details: { productName?: string; category?: string; packSize?: string; salesChannel?: string; notes?: string };
}

/** One row of an FSSAI label audit. */
export interface LabelFinding {
  item: string;
  /** Regulation reference, e.g. "Reg 5(14)". */
  reg: string;
  status: "pass" | "fail" | "warn" | "na";
  detail: string;
  fix: string;
}

/** The finished FSSAI label audit. */
export interface LabelResult {
  product: string;
  category: string;
  /** compliant = no failures; minor = small fixes; major = label must be changed before sale. */
  verdict: "compliant" | "minor" | "major";
  summary: string;
  /** Which text was applied (current / amended from 1 July 2027) and date-related notes. */
  dates: string;
  findings: LabelFinding[];
  ingredientErrors: { wrong: string; correct: string; reg: string }[];
  missing: { item: string; reg: string; fix: string }[];
  claims: { claim: string; ok: boolean; reg: string; note: string }[];
  notVisible: string[];
  /** Prioritised fix list, most important first. */
  fixes: string[];
}

/** GET /v1/labels — one row per label check. */
export interface LabelCheckSummary {
  id: string;
  title: string;
  status: "running" | "done" | "failed";
  verdict: LabelResult["verdict"] | null;
  /** ISO 8601 */
  createdAt: string;
}

/** GET /v1/labels/:id */
export interface LabelCheckView extends LabelCheckSummary {
  error: string | null;
  images: number;
  details: LabelCheckInput["details"];
  result: LabelResult | null;
}

/** GET /v1/health — the core can reach its database. */
export interface HealthResult {
  ok: boolean;
  db: boolean;
}

/**
 * Who is calling: the user's core-issued access token. The core derives the user from it and never accepts a user id
 * from the dashboard. (Inside the core the same methods receive the verified user id.)
 */
export type UserRef = string;

export interface CoreApi {
  health(): Promise<HealthResult>;
  check(body: unknown): Promise<CoreResult<CheckResult>>;
  showcase(): Promise<ShowcaseView>;
  /** GET /v1/sample — public: the owner's chosen sample report, in full (404 when none is set). */
  sample(): Promise<CoreResult<ReportView>>;
  analyze(user: UserRef, body: unknown): Promise<CoreResult<{ id: string }>>;
  me(user: UserRef): Promise<Me>;
  listReports(user: UserRef, opts?: { doneOnly?: boolean; take?: number }): Promise<ReportSummary[]>;
  getReport(user: UserRef, id: string): Promise<CoreResult<ReportView>>;
  download(user: UserRef, id: string): Promise<CoreResult<ReportDownload>>;
  unlock(user: UserRef, id: string): Promise<CoreResult<{ ok: true }>>;
  // billing
  billing(user: UserRef): Promise<CoreResult<BillingView>>;
  /** One pack × quantity, or (items) several packs in one order: [{ packId, quantity }]. */
  createOrder(user: UserRef, packId: unknown, quantity: unknown, items?: unknown): Promise<CoreResult<CheckoutOrder>>;
  verifyPayment(user: UserRef, proof: unknown): Promise<CoreResult<{ ok: true }>>;
  /** POST /v1/labels — runs an FSSAI label check now (uses one label credit; refunded if it fails). */
  labelCheck(user: UserRef, body: unknown): Promise<CoreResult<{ id: string }>>;
  /** GET /v1/labels — the user's label checks, newest first. */
  listLabelChecks(user: UserRef): Promise<LabelCheckSummary[]>;
  /** GET /v1/labels/:id */
  getLabelCheck(user: UserRef, id: string): Promise<CoreResult<LabelCheckView>>;
}

/** POST /v1/auth/exchange and /v1/auth/refresh — times are epoch milliseconds. */
export interface TokenPair {
  accessToken: string;
  accessExpiresAt: number;
  refreshToken: string;
  refreshExpiresAt: number;
}

/** Sign-in session calls (HTTP mode only). `rotated` = a parallel request already refreshed; keep the current token. */
export interface CoreAuthApi {
  /** `state` = the value of the browser's state cookie; the core redeems the code only with the state it was issued for. */
  exchange(code: string, state: string): Promise<TokenPair | null>;
  refresh(refreshToken: string): Promise<{ ok: true; pair: TokenPair } | { ok: false; reason: "invalid" | "rotated" | "unavailable" }>;
  logout(refreshToken: string): Promise<void>;
  /** POST /v1/auth/email/send — emails a 6-digit code bound to `state`. */
  emailSend(email: string, state: string): Promise<{ ok: true } | { ok: false; status: number }>;
  /** POST /v1/auth/email/verify — a right code returns a one-time sign-in code for `state` (redeem with exchange). */
  emailVerify(email: string, code: string, state: string): Promise<{ ok: true; code: string } | { ok: false; status: number }>;
}
