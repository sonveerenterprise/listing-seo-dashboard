import Link from "next/link";

/** Logo: a flat mark (three rising bars) and the product name. */
export default function Brand({ name, href }: { name: string; href: string }) {
  return (
    <Link href={href} className="brandmark">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="#15181D" /><path d="M7 16V12M12 16V8M17 16v-6" stroke="#F08A3C" strokeWidth="2" strokeLinecap="round" /></svg>
      <span>{name}</span>
    </Link>
  );
}
