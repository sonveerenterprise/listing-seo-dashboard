import type { ReactNode } from "react";
import house from "@/components/shots/home-house-wide.webp";

/** The last section of a page: the finished house of blocks with one clear next step. children = the button. */
export default function EndCard({ small, title, text, children }: { small?: string; title: string; text?: string; children: ReactNode }) {
  return (
    <section className="hs-end">
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img src={house.src} width={house.width} height={house.height} alt="" loading="lazy" decoding="async" />
      <div>{small && <div className="eyebrow">{small}</div>}<h2>{title}</h2>{text && <p>{text}</p>}{children}</div>
    </section>
  );
}
