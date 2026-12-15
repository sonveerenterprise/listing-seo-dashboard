import { cookies } from "next/headers";
import { publicConfig as config } from "@/lib/public-config";
import { currentUserId } from "@/lib/session";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { TOOL_COOKIE, toolOf } from "@/components/tool";

// Public pages (home, pricing, legal, check, login): header and footer. Each tool's own pages show only that tool.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const userId = await currentUserId().catch(() => null);
  const cookieTool = toolOf((await cookies()).get(TOOL_COOKIE)?.value);
  return (
    <>
      <SiteHeader appName={config.appName} signedIn={Boolean(userId)} cookieTool={cookieTool} />
      {children}
      <SiteFooter appName={config.appName} disclaimer cookieTool={cookieTool} />
    </>
  );
}
