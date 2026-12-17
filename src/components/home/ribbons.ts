// The two paper ribbons that run across the home page as it scrolls, in 3D. ribbons-flat.ts draws the same ones without WebGL.
import * as THREE from "three";
import { quiet } from "./can-draw";
import { disposeScene, guard, makeRenderer, pacer, roomLight, warmUp } from "./kit";
import { PATHS, ribbonScroll, SEG, type Ribbon } from "./ribbon-path";
import type { Stage } from "./stage";

export async function startRibbons(canvas: HTMLCanvasElement, rider: HTMLElement, sections: { a: HTMLElement; b: HTMLElement }, signal: AbortSignal): Promise<Stage | null> {
  const env = await roomLight();
  await quiet(signal);
  if (signal.aborted) return null;
  const sharpest = Math.min(devicePixelRatio, 1.5), renderer = makeRenderer(canvas, sharpest, true);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -3000, 3000);
  const light = new THREE.DirectionalLight(0xffffff, 2.2); light.position.set(-.3, .7, 1);
  scene.add(light, new THREE.AmbientLight(0xffffff, .55));

  const strip: number[] = [];
  for (let i = 0; i < SEG; i++) { const a = i * 2; strip.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const way = ribbonScroll(canvas, rider, sections);
  const meshes = way.list.map((r) => {
    const { cols } = PATHS[r.key], g = new THREE.BufferGeometry(), group = new THREE.Group();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
    g.setIndex(strip);
    for (const [k, side] of [THREE.FrontSide, THREE.BackSide].entries()) {
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cols[k], roughness: k ? .5 : .42, metalness: 0, side, envMap: env, envMapIntensity: .55 }));
      m.frustumCulled = false; group.add(m);
    }
    scene.add(group);
    return { g, group };
  });
  const fill = (g: THREE.BufferGeometry, line: Ribbon) => {
    for (const [name, from] of [["position", line.pos], ["normal", line.nor]] as const) { const a = g.getAttribute(name) as THREE.BufferAttribute; a.copyArray(from); a.needsUpdate = true; }
  };
  let W = 0, H = 0, redraw = true;
  function measure() {
    const m = way.measure();
    if (m.w !== W || m.h !== H) {
      W = m.w; H = m.h;
      renderer.setSize(W, H, false);
      cam.right = W; cam.bottom = -H; cam.updateProjectionMatrix();
    }
    if (m.again) way.list.forEach((r, i) => fill(meshes[i].g, r.line));
    redraw = true;
  }
  measure();
  const dispose = () => { env.dispose(); disposeScene(scene, renderer); };
  await warmUp(renderer, scene, cam, null, signal);
  if (signal.aborted) { dispose(); return null; }
  const pace = pacer(sharpest, (k) => { renderer.setPixelRatio(k); redraw = true; });
  // without the graphics card the report card still travels along the line
  const card = guard(canvas, signal, () => {}, async () => { await warmUp(renderer, scene, cam, null, signal); redraw = true; });
  let last = 0, drawn = "";
  return {
    measure,
    tick(now, sy) {
      const any = way.move(sy);
      if (!card.ok) return;
      const look = way.list.map((r) => (r.shown ? `${r.count}:${r.y}` : "")).join();
      if (look === drawn && !redraw) { last = 0; return; } // nothing moved
      way.list.forEach((r, i) => { const { g, group } = meshes[i]; group.visible = r.shown; group.position.y = -r.y; g.setDrawRange(0, r.count * 6); });
      if (any && last) pace.frame(now - last);
      renderer.render(scene, cam);
      last = now; drawn = look; redraw = false;
    },
    dispose,
  };
}
