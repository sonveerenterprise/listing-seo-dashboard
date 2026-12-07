import { requireUserId } from "@/lib/session";
import { latestFullReport } from "../latest-report";
export const metadata = { title: "Competitor Analysis" };
export default async function Page() {
  await requireUserId();
  return latestFullReport("competitors", "competitors", "Competitor Analysis", "How your listing compares with like-for-like products on Amazon.");
}
