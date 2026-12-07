import { requireUserId } from "@/lib/session";
import { latestFullReport } from "../latest-report";
export const metadata = { title: "Keyword Intelligence" };
export default async function Page() {
  await requireUserId();
  return latestFullReport("keywords", "keywords", "Keyword Intelligence", "Which keywords your listing uses, where, and which are missing.");
}
