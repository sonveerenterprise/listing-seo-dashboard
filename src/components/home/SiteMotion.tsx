"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Sections below the first screen rise in as they are reached. Without the script, or with reduced motion, they are just there. */
export default function SiteMotion() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const below = [...document.querySelectorAll<HTMLElement>(".hs main section,.hs .h5-steps>div,.hs .plans>.card")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    below.forEach((el) => el.classList.add("hs-wait"));
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("hs-wait"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    below.forEach((el) => seen.observe(el));
    return () => { seen.disconnect(); below.forEach((el) => el.classList.remove("hs-wait")); };
  }, [path]);
  return null;
}
