/** 3D runs only on computers with a mouse. The same condition as the "pictures instead of 3D" rules in the style sheets. */
export const STAGE = "(min-width:901px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)";

export function canDraw() {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return false;
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
}
