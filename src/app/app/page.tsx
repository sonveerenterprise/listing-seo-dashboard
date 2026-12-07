import { requireUserId } from "@/lib/session";
import Overview from "./dashboard/page";

export const metadata = { title: "Overview" };

/** Home after sign-in: the Overview dashboard (the Guide is under Help & Support). */
export default async function Home(props: { searchParams: Promise<{ asin?: string; mk?: string }> }) {
  await requireUserId();
  return Overview(props);
}
