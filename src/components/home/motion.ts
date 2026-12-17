// Scroll effects for the home page: text reveals, the header, the progress gauge and the growing sample report.
// The 3D loads after the page. Without it the page keeps its length and its story: pictures take the place of the blocks
// and the ribbons are drawn on an ordinary canvas.
import { quiet, STAGE, whyNoGl } from "./can-draw";
import { startFlatRibbons } from "./ribbons-flat";
import type { Stage } from "./stage";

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
  const reel = $(".x-reel"), reelStick = $(".x-reel .x-stick"), card = $(".x-reel .x-card"), playb = $(".x-playb"), meta = $(".x-reel .x-meta"), white = $(".x-words.x-w");
  const marks = [...reel.querySelectorAll<HTMLElement>(".x-tmark")];
  const [L, R] = [0, 1].map((i) => [...reel.querySelectorAll<HTMLElement>(".x-words")].map((w) => w.children[i] as HTMLElement));
  let over = false, tx = 0, ty = 0, bx = 0, by = 0, reelOn = false;
  card.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; if (!over) { bx = tx; by = ty; } over = true; }, { signal });
  card.addEventListener("pointerleave", () => { over = false; }, { signal });
  const reelSeen = new IntersectionObserver((es) => { reelOn = es[0].isIntersecting; reel.classList.toggle("x-play", reelOn); });
  reelSeen.observe(reel);
  function growReel(sy: number) {
    // the sticky part's own height: unlike the window's, it stays the same while a phone's address bar slides away
    const VW = root.clientWidth, VH = reelStick.clientHeight, phone = VW < 760;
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

  // ---- the house's words, end title and orange flood, with or without 3D behind them
  const stick = $(".x-fin .x-stick"), words = $(".x-kin .x-blk"), kws = [...words.querySelectorAll<HTMLElement>(".x-kw")];
  const fend = $(".x-end", fin), flood = $(".x-flood", fin), fstill = $(".x-fstill", fin);
  const story = matchMedia(STAGE).matches;
  let apart: { x: number; y: number }[] = [], told = -1;
  function measureWords() {
    const at = kws.map((w) => { let x = w.offsetWidth / 2, y = w.offsetHeight / 2, e: HTMLElement | null = w; while (e && e !== stick) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; } return { x, y }; });
    const cx = stick.clientWidth / 2, cy = stick.clientHeight / 2;
    apart = at.map((p) => ({ x: p.x - cx, y: p.y - cy })); told = -1;
  }
  function tell(sy: number) {
    const p = clamp((sy - fin.offsetTop) / (fin.offsetHeight - stick.clientHeight));
    if (p === told) return;
    told = p;
    const q = smooth(0, .3, p), gone = String(1 - smooth(.22, .34, p));
    kws.forEach((w, i) => { w.style.transform = `translate(${apart[i].x * q * 3.68}px,${apart[i].y * q * 2.88}px) scale(${1 + q * 1.9})`; w.style.opacity = gone; });
    fend.style.opacity = String(smooth(.6, .66, p) * (1 - smooth(.73, .77, p)));
    fend.style.transform = `translateY(${(1 - smooth(.62, .72, p)) * 30}px)`;
    flood.style.clipPath = `circle(${smooth(.765, .83, p) * 120}% at 50% 46%)`;
    // the picture of the house comes forward as the 3D one would be built
    const built = smooth(.06, .58, p);
    fstill.style.opacity = String(built);
    fstill.style.transform = `scale(${lerp(1.18, 1, easeOut(built))})`;
  }

  // ---- one loop for everything
  let frame = 0, drawn = -1, size = "";
  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    const sy = scrollY, s = `${innerWidth}x${innerHeight}x${document.documentElement.scrollHeight}`;
    if (sy !== drawn || s !== size) { header(sy); drawn = sy; size = s; }
    if (reelOn) growReel(sy);
    if (story) tell(sy);
    for (const st of [...stages]) st.tick(now, sy);
  }
  // sizes are read again when the layout has really changed: not for a phone's address bar, which changes only the window
  const sizes = new ResizeObserver(() => { if (!root.clientWidth) return; growReel(scrollY); if (story) measureWords(); for (const st of stages) st.measure(); });
  for (const el of [root, stick, $(".x-win")]) sizes.observe(el);
  growReel(scrollY);
  if (story) measureWords();
  frame = requestAnimationFrame(loop);

  // ---- 3D, once the page has finished loading
  const allowed = matchMedia(STAGE), sections = { a: $(".x-stmt"), b: $(".x-stmt2") };
  let started = false;
  const drop = (st: Stage | null) => { const i = st ? stages.indexOf(st) : -1; if (i >= 0) stages.splice(i, 1)[0].dispose(); };
  /** Adds a scene to the loop, or frees it at once if the visitor has already left the page. */
  const add = (st: Stage | null) => { if (st && signal.aborted) st.dispose(); else if (st) { stages.push(st); st.measure(); } };
  /** The ribbons without WebGL. A canvas that has shown 3D cannot show anything else, so it is swapped for a new one. */
  const flat = () => {
    const old = $<HTMLCanvasElement>(".x-ribbon"), canvas = old.cloneNode() as HTMLCanvasElement;
    old.replaceWith(canvas);
    add(startFlatRibbons(canvas, $(".x-rider"), sections));
  };
  /** Pictures and drawn ribbons for the whole page. data-gl says why. The page keeps its length. */
  const pictures = (why: string) => {
    if (signal.aborted || root.classList.contains("x-nogl")) return;
    near.disconnect();
    for (const st of stages.splice(0)) st.dispose();
    $(".x-win").classList.remove("x-live"); fin.classList.remove("x-ready");
    root.classList.add("x-nogl"); root.dataset.gl = why;
    flat();
  };
  async function stage() {
    if (started || !allowed.matches || signal.aborted) return;
    started = true;
    await quiet(signal);
    if (signal.aborted) return;
    const why = whyNoGl();
    if (why) return pictures(why);
    try {
      const [{ startHero }, { startRibbons }] = await Promise.all([import("./hero"), import("./ribbons")]);
      await document.fonts.ready;
      if (signal.aborted) return;
      const win = $(".x-win"), hero = await startHero(win, $<HTMLCanvasElement>("canvas", win), signal, "x-live", () => pictures("slow"));
      if (signal.aborted) return hero?.dispose();
      if (!hero) return pictures("slow");
      add(hero);
      add(await startRibbons($<HTMLCanvasElement>(".x-ribbon"), $(".x-rider"), sections, signal));
      if (root.classList.contains("x-nogl")) return;
    } catch { return pictures("error"); }
    if (!signal.aborted) near.observe(fin); // the house is built when the visitor gets near it
  }
  const near = new IntersectionObserver(async (es) => {
    if (!es[0].isIntersecting) return;
    near.disconnect();
    try {
      const { startHouse } = await import("./house");
      if (signal.aborted || root.classList.contains("x-nogl")) return;
      // when only the house is too much, only the house becomes a picture
      const house: Stage | null = await startHouse(fin, stick, $<HTMLCanvasElement>("canvas", fin), signal, () => { fin.classList.remove("x-ready"); drop(house); });
      if (root.classList.contains("x-nogl")) { fin.classList.remove("x-ready"); house?.dispose(); } else add(house);
    } catch { fin.classList.remove("x-ready"); }
  }, { rootMargin: "600% 0px" });
  const idle = () => setTimeout(() => void stage(), 200);
  if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true, signal });
  allowed.addEventListener("change", () => void stage(), { signal });

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    reveal.disconnect(); reelSeen.disconnect(); near.disconnect(); sizes.disconnect();
    for (const st of stages) st.dispose();
  });
}
