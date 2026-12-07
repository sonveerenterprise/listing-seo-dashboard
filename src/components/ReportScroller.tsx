"use client";
import { useEffect, useRef, useState } from "react";
import type { SectionView } from "@/contract";
import SectionBlocks from "./SectionBlocks";
import Icon from "./Icon";

/** A symbol and a soft tint for every report section, so each one is easy to spot while scrolling. */
const SECTION_ICON: Record<string, [string, string]> = {
  overview: ["chart", "peach"], before_after: ["swap", "sky"], title: ["pen", "mint"], highlights: ["star", "lilac"], bullets: ["list", "sky"],
  description: ["doc", "sand"], backend: ["key", "teal"], keywords: ["find", "peach"], competitors: ["scale", "slate"], images: ["image", "lilac"],
  claims: ["shield", "rose"], buyers: ["users", "sky"], rufus: ["chat", "teal"], aplus_basic: ["layers", "sand"], aplus_premium: ["layers", "peach"],
  growth: ["bolt", "mint"], checkpoints: ["tick", "mint"], actions: ["flag", "rose"],
};

/**
 * The whole report on one page: every section in order, with a tab bar that stays fixed under the header. Scrolling
 * highlights the section in view; a tab click scrolls to its section. Works without JavaScript as plain anchor links.
 */
export default function ReportScroller({ sections, first }: { sections: SectionView[]; first?: string }) {
  const [active, setActive] = useState(first && sections.some((s) => s.id === first) ? first : sections[0]?.id);
  const bar = useRef<HTMLElement>(null);
  const [top, setTop] = useState(0);

  // Stick just below a sticky site header (the public pages have one; the app's header scrolls away).
  useEffect(() => {
    const head = document.querySelector<HTMLElement>(".pubtop");
    const sticky = head && getComputedStyle(head).position === "sticky";
    const measure = () => setTop(sticky ? head!.offsetHeight : 0);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Scroll-spy: the section whose heading most recently passed under the bar is the active one.
  useEffect(() => {
    const onScroll = () => {
      const line = top + (bar.current?.offsetHeight ?? 0) + 24;
      let cur = sections[0]?.id;
      for (const s of sections) {
        const el = document.getElementById(`sec-${s.id}`);
        if (el && el.getBoundingClientRect().top <= line) cur = s.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = sections[sections.length - 1]?.id;
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections, top]);

  // Keep the active tab visible in the bar.
  useEffect(() => {
    bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active]);

  // Open at a requested section (?s=…) once.
  useEffect(() => {
    if (first && first !== sections[0]?.id) document.getElementById(`sec-${first}`)?.scrollIntoView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const offset = top + (bar.current?.offsetHeight ?? 52) + 8;
  return (
    <>
      <nav ref={bar} className="tabs sticky" style={{ top }} aria-label="Report sections">
        {sections.map((x) => (
          <a key={x.id} data-id={x.id} href={`#sec-${x.id}`} aria-current={x.id === active ? "true" : undefined}
            onClick={(e) => { e.preventDefault(); const el = document.getElementById(`sec-${x.id}`); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset + 1, behavior: "smooth" }); }}>
            {x.label}{x.count > 0 && <span className="badge">{x.count}</span>}
          </a>
        ))}
      </nav>
      {sections.map((x) => (
        <section key={x.id} id={`sec-${x.id}`} className="repsec" style={{ scrollMarginTop: offset }}>
          <h2 className="repsec-title"><span className={`ichip ${(SECTION_ICON[x.id] ?? ["doc", "slate"])[1]}`}><Icon name={(SECTION_ICON[x.id] ?? ["doc", "slate"])[0]} /></span>{x.label}</h2>
          <SectionBlocks blocks={x.blocks} />
        </section>
      ))}
    </>
  );
}
