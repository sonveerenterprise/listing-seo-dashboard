import { cookies } from "next/headers";
import { publicConfig as config } from "@/lib/public-config";
import { meFor } from "@/lib/session";
import ShellFrame from "./ShellFrame";
import { TOOL_COOKIE, toolOf, type Tool } from "./tool";

/** Loads the signed-in user's data (via the core API) and renders the app frame. */
export default async function AppShell({ userId, page, tool: pageTool, prefill, children }: { userId: string; page?: string; tool?: Tool; prefill?: { asin?: string; marketplace?: string }; children: React.ReactNode }) {
  const me = await meFor(userId);
  // The page says which tool it belongs to; shared pages keep the tool last used.
  const shared = page === undefined || page === "account" || page === "payments" || page === "billing";
  const tool = pageTool ?? (page === "labels" ? "fssai" : shared ? toolOf((await cookies()).get(TOOL_COOKIE)?.value) ?? "amazon" : "amazon");
  return (
    <ShellFrame tool={tool} appName={config.appName} page={page} billing={me.billing} credits={me.credits} labelCredits={me.labelCredits ?? null} asinEnabled={me.asinEnabled} email={me.email} prefill={prefill}>
      {children}
    </ShellFrame>
  );
}
