"use client";
import { useEffect } from "react";

/** Starts the home page's scroll effects and 3D after the page has loaded. Draws nothing itself. */
export default function HomeMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".hx");
    if (!root) return;
    const stop = new AbortController();
    void import("./motion").then((m) => { if (!stop.signal.aborted) m.startMotion(root, stop.signal); }).catch(() => {});
    return () => stop.abort();
  }, []);
  return null;
}
