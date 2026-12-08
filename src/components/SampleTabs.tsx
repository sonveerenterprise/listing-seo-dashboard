import Link from "next/link";

/** Switch between the two public sample reports. */
export default function SampleTabs({ active }: { active: "listing" | "label" }) {
  return (
    <nav className="sample-tabs" aria-label="Sample reports">
      <Link href="/sample" aria-current={active === "listing" ? "page" : undefined}>Amazon listing report</Link>
      <Link href="/sample/label" aria-current={active === "label" ? "page" : undefined}>FSSAI label report</Link>
    </nav>
  );
}
