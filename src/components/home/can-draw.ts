// When 3D may start, and how it stays out of the visitor's way. No three.js here, so it loads with the page.

/** Home: every screen gets the moving page, unless the visitor asked for less motion. The same condition as in home.css. */
export const STAGE = "(prefers-reduced-motion:no-preference)";
/** The tools' own pages: computers with a mouse. Phones get the picture there. */
export const TOOL_STAGE = "(min-width:901px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)";

/** Why there is no 3D, or "" when there can be. Kept on the page as data-gl, so a fallback can be told from a fault. */
export function whyNoGl(): "" | "save-data" | "no-webgl2" | "software" {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return "save-data";
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return "no-webgl2";
  // without a graphics chip the processor would have to draw everything, and the page would stand still
  const name = String(gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|llvmpipe|software|basic render/i.test(name) ? "software" : "";
}

let scrolled = -1e9, watching = false;
/** Waits until the visitor has not scrolled for a moment, but not longer than most. Work that cannot be cut into small pieces goes after this. */
export function quiet(signal: AbortSignal, calm = 250, most = Infinity) {
  const from = performance.now();
  if (!watching) { watching = true; addEventListener("scroll", () => { scrolled = performance.now(); }, { passive: true }); }
  return new Promise<void>((done) => {
    const look = () => { const left = calm - (performance.now() - scrolled); if (left <= 0 || signal.aborted || performance.now() - from > most) done(); else setTimeout(look, Math.min(left, 100)); };
    setTimeout(look);
  });
}
