import { requireUserId } from "@/lib/session";
import { latestFullReport } from "../latest-report";
export const metadata = { title: "SEO Audit" };
export default async function Page() {
  await requireUserId();
  return latestFullReport("audit", "audit", "SEO Audit", "Every problem in your listing, by element and priority, with the fix.");
}
