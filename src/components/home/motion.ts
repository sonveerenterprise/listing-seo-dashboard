// Scroll effects for the home page: text reveals, the header, the progress gauge and the growing sample report.
// The 3D loads later and only on computers with a mouse, so phones never download it.
import { canDraw, quiet, STAGE } from "./can-draw";
import type { Stage } from "./kit";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function startMotion(root: HTMLElement, signal: AbortSignal) {
  const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = root) => r.querySelector<T>(s)!;
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const stages: Stage[] = [];

  // ---- reveals
  // what the visitor already sees stays as it is
  root.querySelectorAll(".x-rv,.x-fade,.x-pc").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("x-in"); });
  root.classList.add("x-anim");
  const reveal = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("x-in"); reveal.unobserve(e.target); } }), { rootMargin: "0px 0px -4% 0px" });
  root.querySelectorAll(".x-rv,.x-fade,.x-pc").forEach((el) => reveal.observe(el));

  // ---- links within the page
  root.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const to = a && document.getElementById(a.hash.slice(1));
    if (!to || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    to.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    history.replaceState(history.state, "", a.hash === "#top" ? location.pathname : a.hash);
  }, { signal });

  // ---- header and gauge
  const chrome = $(".x-chrome"), gauge = $(".x-gauge"), gnum = $(".x-gnum"), gbar = $(".x-trk i"), fin = $(".x-fin"), foot = $(".x-foot");
  let lastSy = scrollY, run = 0;
  function header(sy: number) {
    const dy = sy - lastSy; lastSy = sy;
    if (Math.sign(dy) !== Math.sign(run)) run = 0;
    run += dy;
    // out of the way while reading down, back when scrolling up
    if (sy < innerHeight * .6 || run < -40 || chrome.contains(document.activeElement) || chrome.closest(".x-menu-open")) chrome.classList.remove("x-hid");
    else if (run > 60) chrome.classList.add("x-hid");
    const p = clamp(sy / (document.documentElement.scrollHeight - innerHeight));
    gnum.textContent = String(Math.round(p * 100)).padStart(3, "0");
    gbar.style.transform = `scaleY(${p})`;
    gauge.style.opacity = String(smooth(innerHeight * .3, innerHeight * .7, sy));
    const top = fin.offsetTop - sy, end = top + fin.offsetHeight, f = foot.offsetTop - sy, at = innerHeight - 60;
    chrome.classList.toggle("x-dark", top < 60 && end > 60 && f > 60);
    gauge.classList.toggle("x-dark", top < at && end > at && f > at);
  }

  // ---- the sample report grows from a small card to the full window
  const reel = $(".x-reel"), card = $(".x-reel .x-card"), playb = $(".x-playb"), meta = $(".x-reel .x-meta"), white = $(".x-words.x-w");
  const marks = [...reel.querySelectorAll<HTMLElement>(".x-tmark")];
  const [L, R] = [0, 1].map((i) => [...reel.querySelectorAll<HTMLElement>(".x-words")].map((w) => w.children[i] as HTMLElement));
  let over = false, tx = 0, ty = 0, bx = 0, by = 0, reelOn = false;
  card.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; if (!over) { bx = tx; by = ty; } over = true; }, { signal });
  card.addEventListener("pointerleave", () => { over = false; }, { signal });
  const reelSeen = new IntersectionObserver((es) => { reelOn = es[0].isIntersecting; reel.classList.toggle("x-play", reelOn); });
  reelSeen.observe(reel);
  function growReel(sy: number) {
    const VW = root.clientWidth, VH = innerHeight, phone = VW < 760;
    const p = calm ? 1 : clamp((sy - reel.offsetTop + VH * .35) / (reel.offsetHeight - VH + VH * .35));
    const g = foot.firstElementChild ? parseFloat(getComputedStyle(foot.firstElementChild).paddingLeft) : 16;
    const e = easeOut(smooth(0, .62, p));
    const w0 = phone ? VW * .42 : Math.min(VW * .24, 360), h0 = w0 * (phone ? 1.25 : .62);
    const cw = lerp(w0, VW - g * 2, e), ch = lerp(h0, phone ? VH * .72 : VH - 192, e), cy = phone ? 0 : 12 * e;
    const round = lerp(phone ? 18 : 26, phone ? 14 : 20, e);
    Object.assign(card.style, { width: `${cw}px`, height: `${ch}px`, transform: `translate(-50%,calc(-50% + ${cy}px))`, borderRadius: `${round}px` });
    // the two words flank the small card, then ride its edges into opposite corners
    const fs = L[0].offsetHeight, lw = L[0].offsetWidth, rw = R[0].offsetWidth, x0 = (VW - cw) / 2, y0 = (VH - ch) / 2 + cy, pad = phone ? 18 : 40;
    const k = easeOut(smooth(.08, .62, p)), sc = phone ? 1 : lerp(.78, 1, k);
    const from = phone ? { lx: (VW - lw) / 2, ly: -ch / 2 - fs / 2, rx: (VW - rw) / 2, ry: ch / 2 + fs / 2 } : { lx: x0 - 26 - lw, ly: 0, rx: x0 + cw + 26, ry: 0 };
    const to = { lx: x0 + pad, ly: -ch / 2 + fs / 2 + pad * .4, rx: x0 + cw - pad - rw, ry: ch / 2 - fs / 2 - (phone ? 9 : 52) };
    for (const el of L) { el.style.transformOrigin = "100% 50%"; el.style.transform = `translate(${lerp(from.lx, to.lx, k)}px,calc(-52% + ${cy + lerp(from.ly, to.ly, k)}px)) scale(${sc})`; }
    for (const el of R) { el.style.transformOrigin = "0 50%"; el.style.transform = `translate(${lerp(from.rx, to.rx, k)}px,calc(-52% + ${cy + lerp(from.ry, to.ry, k)}px)) scale(${sc})`; }
    white.style.clipPath = `inset(${y0}px ${x0}px ${VH - y0 - ch}px ${x0}px round ${round}px)`; // white only over the card
    marks.forEach((m, i) => { m.style.transform = `translate(${i % 2 ? x0 + cw + 10 : x0 - 21}px,${i < 2 ? y0 - 21 : y0 + ch + 10}px)`; m.style.opacity = String(smooth(.5, .7, p)); });
    meta.style.opacity = String(smooth(.55, .75, p));
    const hx = over ? tx : VW / 2, hy = over ? ty : VH / 2 + cy;
    bx = lerp(bx || hx, hx, .16); by = lerp(by || hy, hy, .16);
    playb.style.left = `${bx}px`; playb.style.top = `${by}px`;
    playb.classList.toggle("x-on", e > .5 || over);
  }

  // ---- one loop for everything
  let frame = 0, drawn = -1, size = "";
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    const sy = scrollY, s = `${innerWidth}x${innerHeight}x${document.documentElement.scrollHeight}`;
    if (sy !== drawn || s !== size) { header(sy); drawn = sy; size = s; }
    if (reelOn) growReel(sy);
    for (const st of [...stages]) st.tick(now, sy);
  }
  growReel(scrollY);
  frame = requestAnimationFrame(loop);

  // ---- 3D, once the page has finished loading
  const wide = matchMedia(STAGE);
  let started = false;
  /** Pictures instead of 3D, also when a scene has shown that this computer is too slow for it. */
  const pictures = () => {
    near.disconnect();
    for (const st of stages.splice(0)) st.dispose();
    $(".x-win").classList.remove("x-live"); root.classList.add("x-nogl");
  };
  /** Adds a scene to the loop, or frees it at once if the visitor has already left the page. */
  const add = (st: Stage | null) => { if (!st) return; if (signal.aborted || root.classList.contains("x-nogl")) st.dispose(); else stages.push(st); };
  async function stage() {
    if (started || !wide.matches || signal.aborted) return;
    started = true;
    await quiet(signal);
    if (signal.aborted) return;
    if (!canDraw()) return pictures();
    try {
      const [{ startHero }, { startRibbons }] = await Promise.all([import("./hero"), import("./ribbons")]);
      await document.fonts.ready;
      if (signal.aborted) return;
      const win = $(".x-win");
      const hero = await startHero(win, $<HTMLCanvasElement>("canvas", win), signal, pictures);
      if (signal.aborted) return hero?.dispose();
      if (!hero) return pictures();
      add(hero);
      requestAnimationFrame(() => win.classList.add("x-live"));
      add(await startRibbons($<HTMLCanvasElement>(".x-ribbon"), $(".x-rider"), { a: $(".x-stmt"), b: $(".x-stmt2") }, signal));
    } catch { return pictures(); }
    if (!signal.aborted && !root.classList.contains("x-nogl")) near.observe(fin); // the house is built when the visitor gets near it
  }
  const near = new IntersectionObserver(async (es) => {
    if (!es[0].isIntersecting) return;
    near.disconnect();
    try {
      const { startHouse } = await import("./house");
      if (!signal.aborted) add(await startHouse(fin, $<HTMLCanvasElement>("canvas", fin), signal));
    } catch { pictures(); }
  }, { rootMargin: "250% 0px" });
  const idle = () => setTimeout(() => void stage(), 200);
  if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true, signal });
  wide.addEventListener("change", () => void stage(), { signal });

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    reveal.disconnect(); reelSeen.disconnect(); near.disconnect();
    for (const st of stages) st.dispose();
  });
}
