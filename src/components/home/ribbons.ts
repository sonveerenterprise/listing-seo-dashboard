// The two paper ribbons that run across the home page as it scrolls. The first one carries a report card.
import * as THREE from "three";
import { quiet } from "./can-draw";
import { clamp, C, disposeScene, lerp, makeRenderer, roomLight, smooth, warmUp, type Stage } from "./kit";

type Path = { w: number; flips: [number, number]; cols: [number, number]; d: number[][]; m: number[][] };

export async function startRibbons(canvas: HTMLCanvasElement, rider: HTMLElement, sections: { a: HTMLElement; b: HTMLElement }, signal: AbortSignal): Promise<Stage | null> {
  const env = await roomLight();
  await quiet(signal);
  if (signal.aborted) return null;
  const renderer = makeRenderer(canvas, 1.5, true);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, innerWidth, 0, -innerHeight, -3000, 3000);
  const light = new THREE.DirectionalLight(0xffffff, 2.2); light.position.set(-.3, .7, 1);
  scene.add(light, new THREE.AmbientLight(0xffffff, .55));

  // paths in design units (1440 wide, y down from the section's top); z in px. d: computers, m: narrow windows
  const PATHS: Record<'a' | 'b', Path> = {
    a: { w: 74, flips: [.8, 2], cols: [C.lilac, C.orange],
      d: [[1640, 90, 0], [1380, 120, 60], [1130, 220, 120], [930, 380, 80], [700, 500, 20], [480, 560, -20], [330, 600, 0], [252, 640, 0]],
      m: [[460, 40, 0], [395, 80, 30], [360, 150, 40], [372, 215, 0], [330, 262, -20], [250, 280, 0], [195, 300, 0]] },
    b: { w: 54, flips: [.36, .74], cols: [C.orange, C.lilac],
      d: [[1620, 30, 0], [1320, 70, 60], [1070, 180, 120], [1010, 400, 120], [1120, 590, 40], [1340, 560, -60], [1390, 330, -60], [1180, 220, 0], [930, 300, 60], [790, 470, 30], [960, 600, 0], [1260, 610, -30], [1640, 560, 0]],
      m: [[440, 60, 0], [330, 40, 30], [270, 120, 60], [300, 330, 30], [340, 520, 0], [200, 600, -30], [60, 520, 0], [-60, 480, 0]] },
  };
  const UP = new THREE.Vector3(0, 0, 1);
  function build(def: Path) {
    const phone = innerWidth < 760, base = phone ? 390 : 1440, s = innerWidth / base;
    const pts = (phone ? def.m : def.d).map(([x, y, z]) => new THREE.Vector3(x * s, -y * s, z * s));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', .5);
    const SEG = 420, hw = def.w * Math.max(.62, Math.min(1, s)) * .5 * (phone ? .62 : 1);
    const pos = new Float32Array((SEG + 1) * 2 * 3), nor = new Float32Array((SEG + 1) * 2 * 3), idx: number[] = [];
    const T = new THREE.Vector3(), Bn = new THREE.Vector3(), Z = new THREE.Vector3(), Wd = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3();
    const samples: { x: number; y: number; tx: number; ty: number; dx: number; dy: number }[] = [];
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG; curve.getPointAt(u, P); curve.getTangentAt(u, T);
      Bn.crossVectors(T, UP).normalize(); Z.crossVectors(Bn, T).normalize();
      const th = Math.PI * (smooth(def.flips[0], def.flips[0] + .1, u) + smooth(def.flips[1], def.flips[1] + .1, u)) + Math.sin(u * 13 + 1.7) * .32;
      Wd.copy(Bn).multiplyScalar(Math.cos(th)).addScaledVector(Z, Math.sin(th));
      N.crossVectors(T, Wd).normalize();
      // taper the very tip so the end reads as a folded paper end
      const taper = 1 - smooth(.985, 1, u) * .35;
      pos.set([P.x + Wd.x * hw * taper, P.y + Wd.y * hw * taper, P.z + Wd.z * hw * taper, P.x - Wd.x * hw * taper, P.y - Wd.y * hw * taper, P.z - Wd.z * hw * taper], i * 6);
      nor.set([N.x, N.y, N.z, N.x, N.y, N.z], i * 6);
      samples.push({ x: P.x, y: P.y, tx: T.x, ty: T.y, dx: P.x / s, dy: -P.y / s });
      if (i < SEG) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setIndex(idx);
    let uShow = 1; for (let i = 0; i <= SEG; i++) { const q = samples[i]; if (phone ? (q.dy > 240 && q.dx < 200) : (q.dx < 560 && q.dy > 480)) { uShow = i / SEG; break; } }
    return { g, samples, SEG, uShow };
  }

  const list = (['a', 'b'] as const).map((key) => {
    const def = PATHS[key];
    const front = new THREE.MeshStandardMaterial({ color: def.cols[0], roughness: .42, metalness: 0, side: THREE.FrontSide, envMap: env, envMapIntensity: .55 });
    const back = new THREE.MeshStandardMaterial({ color: def.cols[1], roughness: .5, metalness: 0, side: THREE.BackSide, envMap: env, envMapIntensity: .55 });
    const group = new THREE.Group(); scene.add(group);
    const r = { group, sec: sections[key], carries: key === 'a', p: 0, geo: build(def), rebuild };
    const fill = () => { group.clear(); group.add(new THREE.Mesh(r.geo.g, front), new THREE.Mesh(r.geo.g, back)); };
    function rebuild() { r.geo.g.dispose(); r.geo = build(def); fill(); }
    fill();
    return r;
  });
  let VW = innerWidth, VH = innerHeight;
  function size() {
    VW = innerWidth; VH = innerHeight;
    renderer.setSize(VW, VH, false);
    cam.left = 0; cam.right = VW; cam.top = 0; cam.bottom = -VH; cam.updateProjectionMatrix();
  }
  size(); addEventListener('resize', () => { size(); for (const r of list) r.rebuild(); }, { signal });
  const dispose = () => { env.dispose(); disposeScene(scene, renderer); };
  await warmUp(renderer, scene, cam, null, signal);
  if (signal.aborted) { dispose(); return null; }
  let wasVisible = true;
  return {
  tick(_now, sy) {
    let any = false;
    for (const r of list) {
      const top = r.sec.offsetTop; // section top in page px
      const phone = VW < 760;
      const start = top - VH * (phone ? .8 : .85), len = VH * (phone ? .8 : .95);
      const p = clamp((sy - start) / len);
      r.p = lerp(r.p, p, .2);
      if (Math.abs(r.p - p) < .0005) r.p = p;
      const onscreen = sy + VH > top - VH * .2 && sy < top + r.sec.offsetHeight;
      r.group.visible = onscreen && r.p > .002;
      r.group.position.y = -(top - sy);
      const cnt = Math.floor(r.geo.SEG * r.p) * 6;
      r.geo.g.setDrawRange(0, cnt);
      if (r.group.visible) any = true;
      if (r.carries) {
        const i = Math.max(0, Math.min(r.geo.SEG, Math.floor(r.geo.SEG * r.p)));
        const s = r.geo.samples[i];
        const x = s.x, y = -(s.y) + (top - sy); // screen px
        const ang = Math.atan2(-s.ty, s.tx);
        const cw = rider.offsetWidth;
        const show = smooth(r.geo.uShow, r.geo.uShow + .07, r.p) * (onscreen ? 1 : 0);
        const rot = (ang - Math.PI / 2) * .18 * (1 - smooth(.8, 1, r.p));
        rider.style.opacity = String(show);
        rider.style.transform = `translate3d(${x - cw / 2}px,${y - 6}px,0) rotate(${rot}rad) scale(${.6 + .4 * show})`;
        rider.style.transformOrigin = '50% 0';
      }
    }
    if (any || wasVisible) renderer.render(scene, cam);
    wasVisible = any;
  },
  dispose,
  };
}
