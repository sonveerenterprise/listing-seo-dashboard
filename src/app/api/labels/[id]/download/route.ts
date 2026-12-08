import { currentUserId } from "@/lib/session";
import { core } from "@/core";
import { publicConfig as config } from "@/lib/public-config";
import { labelFilename, labelReportHtml } from "@/components/label-report-html";
import { dateTimeIST } from "@/components/format";

/** The finished FSSAI label check as a standalone HTML file (no scripts, sandboxed). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await currentUserId();
  if (!userId) return new Response("Please sign in", { status: 401 });
  const { id } = await params;
  const r = await core.getLabelCheck(userId, id);
  if (!r.ok) return new Response(r.error, { status: r.status });
  if (!r.data.result) return new Response("This check has no finished report", { status: 409 });
  return new Response(labelReportHtml(r.data, config.appName, dateTimeIST(r.data.createdAt)), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${labelFilename(r.data)}"`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
      "Cache-Control": "private, no-store",
    },
  });
}
