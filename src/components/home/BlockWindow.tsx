"use client";
import { useEffect, useRef } from "react";
import type { StaticImageData } from "next/image";
import { quiet, TOOL_STAGE, whyNoGl } from "./can-draw";
import type { Stage } from "./stage";

/** A dark window with one tool's named blocks: a picture first, then 3D on computers with a mouse (live). */
export default function BlockWindow({ tool, still, alt, live = false }: { tool: "amazon" | "fssai"; still: StaticImageData; alt: string; live?: boolean }) {
  const win = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = win.current, canvas = el?.querySelector("canvas");
    if (!live || !el || !canvas) return;
    const stop = new AbortController(), wide = matchMedia(TOOL_STAGE);
    let stage: Stage | undefined, frame = 0, started = false;
    async function start() {
      if (started || !wide.matches || stop.signal.aborted) return;
      started = true;
      await quiet(stop.signal);
      if (stop.signal.aborted || whyNoGl()) return;
      try {
        const { startHero } = await import("./hero");
        await document.fonts.ready;
        if (stop.signal.aborted) return;
        const picture = () => { cancelAnimationFrame(frame); stage?.dispose(); stage = undefined; el!.classList.remove("on"); };
        const s = await startHero(el!, canvas!, stop.signal, "on", picture, tool);
        if (!s || stop.signal.aborted) return s?.dispose();
        stage = s;
        const loop = (now: number) => { frame = requestAnimationFrame(loop); s.tick(now, scrollY); };
        frame = requestAnimationFrame(loop);
        const size = new ResizeObserver(() => s.measure()); size.observe(el!);
        stop.signal.addEventListener("abort", () => size.disconnect());
      } catch { /* the picture stays */ }
    }
    const idle = () => setTimeout(() => void start(), 200);
    if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true, signal: stop.signal });
    wide.addEventListener("change", () => void start(), { signal: stop.signal });
    return () => { stop.abort(); cancelAnimationFrame(frame); stage?.dispose(); el.classList.remove("on"); };
  }, [live, tool]);

  return (
    <div className="hs-win" ref={win} style={{ backgroundImage: `url("${still.blurDataURL}")` }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img src={still.src} width={still.width} height={still.height} alt={alt} fetchPriority="high" />
      {live && <><canvas aria-hidden="true" /><span className="hint" aria-hidden="true" data-hint="Click to scatter" /></>}
    </div>
  );
}
