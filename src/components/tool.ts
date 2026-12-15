// The two products, Amazon listings and FSSAI labels, each have their own path for ads: page, header, sign-in, app menu
// and prices. Same site and account. Without a tool (home page, plain sign-in) everything is shown.
export type Tool = "amazon" | "fssai";
export const toolOf = (v: unknown): Tool | undefined => (v === "amazon" || v === "fssai" ? v : undefined);

type ToolInfo = { name: string; page: string; home: string; nav: [string, string][]; footer: [string, string][]; signIn: string; signInNote: string };
export const TOOLS: Record<Tool, ToolInfo> = {
  amazon: {
    name: "Amazon listing checker",
    page: "/amazon-listing-checker",
    home: "/app",
    nav: [["What it checks", "/amazon-listing-checker#checks"], ["Sample report", "/sample?tool=amazon"], ["Pricing", "/amazon-listing-checker#pricing"]],
    footer: [["Free Amazon listing checker", "/amazon-listing-checker"], ["Amazon listing optimization", "/amazon-listing-optimization"]],
    signIn: "Sign in to check your Amazon listing",
    signInNote: "The listing score is free. New here? An account is created on first sign-in.",
  },
  fssai: {
    name: "FSSAI label checker",
    page: "/fssai-label-checker",
    home: "/app/labels",
    nav: [["What it checks", "/fssai-label-checker#checks"], ["Sample report", "/sample/label?tool=fssai"], ["Pricing", "/fssai-label-checker#pricing"]],
    footer: [["FSSAI label checker", "/fssai-label-checker"]],
    signIn: "Sign in to check your food label",
    signInNote: "Your label checks are saved in your account. New here? An account is created on first sign-in.",
  },
};

/** Which tool a public page belongs to. Shared pages (login, samples) say so with ?tool=. */
export function toolForPage(path: string, param?: string | null): Tool | undefined {
  if (path === "/login" || path === "/sample" || path === "/sample/label") return toolOf(param);
  if (path === "/fssai-label-checker" || path.startsWith("/guides/fssai-")) return "fssai";
  if (path === "/amazon-listing-checker" || path === "/amazon-listing-optimization" || path.startsWith("/guides/")) return "amazon";
  return undefined;
}

/** Remembers the path a visitor signed in from. A display preference only: never used for access or prices. */
export const TOOL_COOKIE = "ls_tool";

/** The packs for one tool, or all of them. */
export function packsFor<P extends { credits: number; labelCredits?: number }>(packs: readonly P[], tool?: Tool): P[] {
  return packs.filter((p) => (tool === "amazon" ? !p.labelCredits : tool === "fssai" ? !p.credits : true));
}
