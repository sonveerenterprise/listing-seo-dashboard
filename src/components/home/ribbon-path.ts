// The line the paper ribbons follow, and their twist. Plain numbers, shared by the 3D ribbons and the drawn ones.
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

type Path = { w: number; flips: [number, number]; cols: [number, number]; d: V[]; m: V[] };
const LILAC = 0x7DB9EA, ORANGE = 0xFF8A00;
/** In design units (1440 wide, y down from the section's top); z in px. d: computers, m: narrow windows. */
export const PATHS: Record<"a" | "b", Path> = {
  a: { w: 74, flips: [.8, 2], cols: [LILAC, ORANGE],
    d: [[1640, 90, 0], [1380, 120, 60], [1130, 220, 120], [930, 380, 80], [700, 500, 20], [480, 560, -20], [330, 600, 0], [252, 640, 0]],
    m: [[460, 40, 0], [395, 80, 30], [360, 150, 40], [372, 215, 0], [330, 262, -20], [250, 280, 0], [195, 300, 0]] },
  b: { w: 54, flips: [.36, .74], cols: [ORANGE, LILAC],
    d: [[1620, 30, 0], [1320, 70, 60], [1070, 180, 120], [1010, 400, 120], [1120, 590, 40], [1340, 560, -60], [1390, 330, -60], [1180, 220, 0], [930, 300, 60], [790, 470, 30], [960, 600, 0], [1260, 610, -30], [1640, 560, 0]],
    m: [[440, 60, 0], [330, 40, 30], [270, 120, 60], [300, 330, 30], [340, 520, 0], [200, 600, -30], [60, 520, 0], [-60, 480, 0]] },
};
export const SEG = 420;
/** Up to here the text is in one column (home.css), and the ribbons take the narrow path. */
const NARROW = 900;

/** A centripetal Catmull-Rom curve, measured along its length. Gives the same points as three.js's CatmullRomCurve3. */
function curve(pts: V[]) {
  const n = pts.length - 1;
  function at(t: number): V {
    const f = t * n, i = Math.min(n - 1, Math.floor(f)), w = t >= 1 ? 1 : f - i, p1 = pts[i], p2 = pts[i + 1];
    const p0: V = i > 0 ? pts[i - 1] : sub([p1[0] * 2, p1[1] * 2, p1[2] * 2], pts[1]), p3: V = i + 2 <= n ? pts[i + 2] : sub([p2[0] * 2, p2[1] * 2, p2[2] * 2], pts[n - 1]);
    const gap = (a: V, b: V) => Math.pow((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2, .25);
    const d1 = Math.max(gap(p1, p2), 1e-4), d0 = Math.max(gap(p0, p1), 1e-4), d2 = Math.max(gap(p2, p3), 1e-4);
    return [0, 1, 2].map((k) => {
      const t1 = ((p1[k] - p0[k]) / d0 - (p2[k] - p0[k]) / (d0 + d1) + (p2[k] - p1[k]) / d1) * d1;
      const t2 = ((p2[k] - p1[k]) / d1 - (p3[k] - p1[k]) / (d1 + d2) + (p3[k] - p2[k]) / d2) * d1;
      return p1[k] + t1 * w + (-3 * p1[k] + 3 * p2[k] - 2 * t1 - t2) * w * w + (2 * p1[k] - 2 * p2[k] + t1 + t2) * w * w * w;
    }) as V;
  }
  const D = 200, len = [0]; let last = at(0);
  for (let i = 1; i <= D; i++) { const p = at(i / D); len.push(len[i - 1] + Math.hypot(...sub(p, last))); last = p; }
  const along = (u: number) => {
    const want = u * len[D]; let i = 0; while (i < D - 1 && len[i + 1] <= want) i++;
    return Math.min(1, (i + (want - len[i]) / (len[i + 1] - len[i])) / D);
  };
  return { point: (u: number) => at(along(u)), tangent: (u: number) => { const t = along(u), e = 1e-4; return unit(sub(at(Math.min(1, t + e)), at(Math.max(0, t - e)))); } };
}

export type Ribbon = { pos: Float32Array; nor: Float32Array; samples: { x: number; y: number; tx: number; ty: number }[]; uShow: number };
/** The ribbon for this window width: two edge points and a direction for each step along it (y up). */
export function ribbon(def: Path, width: number): Ribbon {
  const phone = width <= NARROW, s = width / (phone ? 390 : 1440), c = curve((phone ? def.m : def.d).map(([x, y, z]) => [x * s, -y * s, z * s]));
  const hw = def.w * Math.max(.62, Math.min(1, s)) * .5 * (phone ? .62 : 1);
  const pos = new Float32Array((SEG + 1) * 6), nor = new Float32Array((SEG + 1) * 6), samples: Ribbon["samples"] = [];
  let uShow = 1;
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG, P = c.point(u), T = c.tangent(u), Bn = unit(cross(T, [0, 0, 1])), Z = unit(cross(Bn, T));
    const th = Math.PI * (smooth(def.flips[0], def.flips[0] + .1, u) + smooth(def.flips[1], def.flips[1] + .1, u)) + Math.sin(u * 13 + 1.7) * .32;
    const W = [0, 1, 2].map((k) => Bn[k] * Math.cos(th) + Z[k] * Math.sin(th)) as V, N = unit(cross(T, W));
    // taper the very tip so the end reads as a folded paper end
    const half = hw * (1 - smooth(.985, 1, u) * .35);
    for (let k = 0; k < 3; k++) { pos[i * 6 + k] = P[k] + W[k] * half; pos[i * 6 + 3 + k] = P[k] - W[k] * half; nor[i * 6 + k] = nor[i * 6 + 3 + k] = N[k]; }
    samples.push({ x: P[0], y: P[1], tx: T[0], ty: T[1] });
    const dx = P[0] / s, dy = -P[1] / s;
    if (uShow === 1 && (phone ? dy > 240 && dx < 200 : dx < 560 && dy > 480)) uShow = u;
  }
  return { pos, nor, samples, uShow: Math.min(uShow, .93) }; // early enough for the card to be fully there at the end
}

/** Where both ribbons are for this scroll position, and the report card that the first one carries. The same for either way of drawing. */
export function ribbonScroll(canvas: HTMLElement, rider: HTMLElement, sections: { a: HTMLElement; b: HTMLElement }) {
  let VW = 0, VH = 0, cw = 0;
  const list = (["a", "b"] as const).map((key) => ({ key, sec: sections[key], p: 0, top: 0, tall: 0, line: ribbon(PATHS[key], 1440), count: 0, y: 0, shown: false }));
  const place = sections.a.querySelector<HTMLElement>(".x-stmt-spacer")!;
  let shift = 0;
  return {
    list,
    /** Reads the page's sizes. Only when they have changed. */
    measure() {
      // the canvas has no width while the page is being taken away
      const w = canvas.clientWidth || VW || innerWidth, again = w !== VW; VW = w; VH = canvas.clientHeight; cw = rider.offsetWidth;
      for (const r of list) { r.top = r.sec.offsetTop; r.tall = r.sec.offsetHeight; if (again) r.line = ribbon(PATHS[r.key], VW); }
      // the card ends in the space kept for it, also in windows much taller or flatter than the one the path was drawn for
      const end = -list[0].line.samples[SEG].y, from = place.offsetTop + 10, to = VW <= NARROW ? Math.max(from, from - 10 + place.offsetHeight - rider.offsetHeight) : Infinity;
      shift = Math.min(to, Math.max(from, end)) - end;
      return { w: VW, h: VH, again };
    },
    /** Moves everything to this scroll position. True while there is something to draw. */
    move(sy: number) {
      let any = false;
      const phone = VW <= NARROW;
      for (const r of list) {
        const p = Math.min(1, Math.max(0, (sy - r.top + VH * (phone ? .8 : .85)) / (VH * (phone ? .8 : .95))));
        r.p += (p - r.p) * .2; if (Math.abs(r.p - p) < .0005) r.p = p;
        const on = sy + VH > r.top - VH * .2 && sy < r.top + r.tall;
        r.shown = on && r.p > .002; r.count = Math.floor(SEG * r.p); r.y = r.top - sy + (r.key === "a" ? shift : 0);
        any ||= r.shown;
        if (r.key === "b") continue;
        const s = r.line.samples[Math.min(SEG, r.count)], show = on ? smooth(r.line.uShow, r.line.uShow + .07, r.p) : 0;
        if (!show && rider.style.opacity === "0") continue;
        const rot = (Math.atan2(-s.ty, s.tx) - Math.PI / 2) * .18 * (1 - smooth(.8, 1, r.p));
        rider.style.opacity = String(show);
        rider.style.transformOrigin = "50% 0";
        rider.style.transform = `translate3d(${s.x - cw / 2}px,${r.y - s.y - 6}px,0) rotate(${rot}rad) scale(${.6 + .4 * show})`;
      }
      return any;
    },
  };
}
