import Link from "next/link";

/** Logo mark: orange tile with a rising line (listings going up). */
export function Mark({ size = 32 }: { size?: number }) {
  return (
    <span className="brand-tile" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 24 24" width={size * 0.66} height={size * 0.66} fill="none"><path d="M4 17.5 9.2 12.3l3.5 3.1L20 7.5" stroke="#123B5D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M14.8 7.5H20v5.2" stroke="#123B5D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </span>
  );
}

/** Logo: mark, product name and tagline. */
export default function Brand({ name, href, tagline = "Seller Intelligence Platform" }: { name: string; href: string; tagline?: string }) {
  return (
    <Link href={href} className="brandmark">
      <Mark />
      <span>{name.toUpperCase()}<small>{tagline}</small></span>
    </Link>
  );
}
