// The two products, Amazon listings and FSSAI labels, each have their own page, sample report, app menu and credits.
// The site header links Home and both tools. One sign-in opens both.
export type Tool = "amazon" | "fssai";
export const toolOf = (v: unknown): Tool | undefined => (v === "amazon" || v === "fssai" ? v : undefined);

type ToolInfo = { name: string; page: string; home: string; nav: [string, string][]; footer: [string, string][]; signIn: string; signInNote: string };
export const TOOLS: Record<Tool, ToolInfo> = {
  amazon: {
    name: "Amazon Listing Analyzer",
    page: "/amazon-listing-checker",
    home: "/app",
    nav: [["Overview", "/amazon-listing-checker"], ["What it checks", "/amazon-listing-checker#checks"], ["Sample report", "/sample"], ["Credits", "/amazon-listing-checker#pricing"]],
    footer: [["Amazon Listing Analyzer", "/amazon-listing-checker"], ["Amazon listing optimization", "/amazon-listing-optimization"]],
    signIn: "Sign in to check your Amazon listing",
    signInNote: "The listing score is free. New here? An account is created on first sign-in.",
  },
  fssai: {
    name: "FSSAI Label Checker",
    page: "/fssai-label-checker",
    home: "/app/labels",
    nav: [["Overview", "/fssai-label-checker"], ["What it checks", "/fssai-label-checker#checks"], ["Sample report", "/sample/label"], ["Credits", "/fssai-label-checker#pricing"]],
    footer: [["FSSAI Label Checker", "/fssai-label-checker"]],
    signIn: "Sign in to check your food label",
    signInNote: "Your label checks are saved in your account. New here? An account is created on first sign-in.",
  },
};

/** Which tool a public page belongs to. The sign-in page is shared and says so with ?tool=. */
export function toolForPage(path: string, param?: string | null): Tool | undefined {
  if (path === "/login") return toolOf(param);
  if (path === "/fssai-label-checker" || path === "/sample/label" || path.startsWith("/guides/fssai-")) return "fssai";
  if (path === "/amazon-listing-checker" || path === "/sample" || path === "/amazon-listing-optimization" || path.startsWith("/guides/")) return "amazon";
  return undefined;
}

/** Remembers the tool last used (or signed in from). A display preference only: never used for access or prices. */
export const TOOL_COOKIE = "ls_tool";

/**
 * "1" while signed in. Readable by the page, so public pages can be the same for everyone (and cached) and still show
 * "Open app". A display hint only: access is decided by the httpOnly tokens, which the core verifies.
 */
export const SIGNED_IN_COOKIE = "ls_in";

/** The packs for one tool, or all of them. */
export function packsFor<P extends { credits: number; labelCredits?: number }>(packs: readonly P[], tool?: Tool): P[] {
  return packs.filter((p) => (tool === "amazon" ? !p.labelCredits : tool === "fssai" ? !p.credits : true));
}
