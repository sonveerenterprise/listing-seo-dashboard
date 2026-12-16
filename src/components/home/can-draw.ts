/** 3D runs only on computers with a mouse. The same condition as the "pictures instead of 3D" rules in the style sheets. */
export const STAGE = "(min-width:901px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)";

export function canDraw() {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData || navigator.hardwareConcurrency < 4) return false;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  // without a graphics chip the processor would have to draw everything, and the page would stand still
  const name = String(gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(name);
}

/** Waits until the visitor has not scrolled for a moment. Work that cannot be cut into small pieces goes after this. */
export function quiet(signal: AbortSignal, calm = 350) {
  return new Promise<void>((done) => {
    let t = setTimeout(finish, calm);
    const again = () => { clearTimeout(t); t = setTimeout(finish, calm); };
    function finish() { clearTimeout(t); removeEventListener("scroll", again); signal.removeEventListener("abort", finish); done(); }
    addEventListener("scroll", again, { passive: true });
    signal.addEventListener("abort", finish);
  });
}
