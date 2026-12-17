// The paper ribbons without WebGL: the same path, twist and colours, drawn strip by strip on an ordinary canvas.
import { PATHS, ribbonScroll, SEG, type Ribbon } from "./ribbon-path";
import type { Stage } from "./stage";

/** Light on the paper, close to the 3D ribbons: brighter where it faces the lamp, with a pale shine. */
function paint(cols: [number, number], line: Ribbon) {
  return Array.from({ length: SEG }, (_, i) => {
    const at = (k: number, j: number) => line.pos[(i + k) * 6 + j];
    // which side of the paper faces the visitor
    const front = (at(1, 0) - at(0, 3)) * (at(1, 4) - at(0, 1)) - (at(1, 1) - at(0, 4)) * (at(1, 3) - at(0, 0)) < 0;
    const flip = front ? 1 : -1, n = [0, 1, 2].map((j) => line.nor[i * 6 + j] * flip), c = cols[front ? 0 : 1];
    const lit = Math.max(0, n[0] * -.239 + n[1] * .557 + n[2] * .796), shine = Math.pow(Math.max(0, n[0] * -.126 + n[1] * .294 + n[2] * .947), 8) * .3;
    return { z: (at(0, 2) + at(0, 5)) / 2, fill: `rgb(${[16, 8, 0].map((b) => { const v = ((c >> b) & 255) * (.86 + .14 * lit); return Math.round(v + (255 - v) * shine); }).join(",")})` };
  });
}

export function startFlatRibbons(canvas: HTMLCanvasElement, rider: HTMLElement, sections: { a: HTMLElement; b: HTMLElement }): Stage | null {
  const x = canvas.getContext("2d"); if (!x) return null;
  const way = ribbonScroll(canvas, rider, sections), sharp = Math.min(devicePixelRatio, 1.5);
  let looks: { fill: string; i: number }[][] = [], W = 0, H = 0, drawn = "";
  function measure() {
    const m = way.measure();
    if (m.w !== W || m.h !== H) { W = m.w; H = m.h; canvas.width = W * sharp; canvas.height = H * sharp; }
    if (m.again) looks = way.list.map((r) => paint(PATHS[r.key].cols, r.line).map((s, i) => ({ ...s, i })).sort((a, b) => a.z - b.z)); // the far parts first
    drawn = "";
  }
  measure();
  return {
    measure,
    tick(_now, sy) {
      way.move(sy);
      const now = way.list.map((r) => (r.shown ? `${r.count}:${r.y}` : "")).join();
      if (now === drawn) return;
      drawn = now;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, canvas.width, canvas.height);
      way.list.forEach((r, k) => {
        if (!r.shown) return;
        x.setTransform(sharp, 0, 0, sharp, 0, r.y * sharp);
        const { pos } = r.line;
        for (const s of looks[k]) {
          if (s.i >= r.count) continue;
          const a = s.i * 6; x.beginPath(); x.moveTo(pos[a], -pos[a + 1]); x.lineTo(pos[a + 3], -pos[a + 4]); x.lineTo(pos[a + 9], -pos[a + 10]); x.lineTo(pos[a + 6], -pos[a + 7]); x.closePath();
          x.fillStyle = x.strokeStyle = s.fill; x.lineWidth = .8; x.fill(); x.stroke(); // the thin outline closes the seams between strips
        }
      });
    },
    dispose() { canvas.width = canvas.height = 0; },
  };
}
