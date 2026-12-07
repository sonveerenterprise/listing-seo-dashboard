import { redirect } from "next/navigation";
import { validUser } from "@/lib/session";
import "./app.css";
// Each app page renders its own <AppShell> (sidebar + top bar).
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!(await validUser())) redirect("/login");
  return <>{children}</>;
}
