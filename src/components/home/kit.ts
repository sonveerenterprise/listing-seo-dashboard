// Shared by the home page's 3D scenes: the block shapes, their materials and the names printed on them.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** One running 3D scene. tick draws a frame if the scene is on screen; dispose frees the graphics memory. */
export type Stage = { tick(now: number, scrollY: number): void; dispose(): void };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** The same "random" numbers every time, so the scene matches its still picture. */
export function seeded(seed: number) { return () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646); }

export const C = { orange: 0xFF8A00, bone: 0xE6ECF3, graphite: 0x47698A, black: 0x0B1A2A, lilac: 0x7DB9EA, lime: 0x3DDC84 };
export type Shape = "cube" | "brick" | "ring" | "capsule" | "pebble";
export type Mat = "orange" | "bone" | "graphite" | "black" | "lilac";
type Skin = Shape | "ringlow";

export const makeGeo = () => ({
  cube: new RoundedBoxGeometry(1.15, 1.15, 1.15, 6, 0.3),
  brick: new RoundedBoxGeometry(2.3, 1.15, 1.15, 6, 0.3),
  ring: new THREE.TorusGeometry(0.62, 0.3, 28, 64),
  capsule: new THREE.CapsuleGeometry(0.44, 1.15, 12, 28),
  pebble: (() => { const g = new THREE.SphereGeometry(0.74, 48, 32); g.scale(1, 0.64, 0.88); return g; })(),
});

export function roomLight(renderer: THREE.WebGLRenderer, blur: number) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), blur).texture;
  pmrem.dispose();
  return env;
}

export function makeMats(env: THREE.Texture): Record<Mat, THREE.MeshPhysicalMaterial> {
  return {
    orange: new THREE.MeshPhysicalMaterial({ color: C.orange, roughness: .38, clearcoat: 1, clearcoatRoughness: .06, envMap: env, envMapIntensity: .55 }),
    bone: new THREE.MeshPhysicalMaterial({ color: C.bone, roughness: .55, clearcoat: .4, clearcoatRoughness: .25, envMap: env, envMapIntensity: .6 }),
    graphite: new THREE.MeshPhysicalMaterial({ color: C.graphite, roughness: .82, envMap: env, envMapIntensity: .5 }),
    black: new THREE.MeshPhysicalMaterial({ color: C.black, roughness: .22, clearcoat: 1, clearcoatRoughness: .04, envMap: env, envMapIntensity: 1.2 }),
    lilac: new THREE.MeshPhysicalMaterial({ color: 0x4C9FE0, roughness: .6, sheen: .8, sheenColor: new THREE.Color(0xcfe6fb), sheenRoughness: .45, envMap: env, envMapIntensity: .5 }),
  };
}

// orange, navy and black blocks: parts of an Amazon listing. White and light blue blocks: declarations on a food label.
export const FSSAI_MATS: Mat[] = ['bone', 'lilac'];
export const AMAZON_NAMES = ['Listing SEO', 'Search rank', 'Suppressed listing', 'Keywords', 'Product title', 'Bullet points', 'Images', 'Price', 'A+ content', 'Backend keywords', 'Brand', 'Category', 'Description', 'Video', 'Item highlights', 'Size', 'Colour', 'Item weight', 'Flavour', 'Variations', 'Material', 'Unit count', 'Item form', 'Model number', 'Generic name', 'Special feature', 'Browse node', 'Dimensions', 'Style', 'Pattern', 'Target audience', 'Search terms'];
export const FSSAI_NAMES = ['FSSAI rules', 'Legal compliance', 'Label check', 'Mandatory details', 'Veg logo', 'Ingredients', 'Nutrition table', 'FSSAI licence', 'Allergens', 'Net quantity', 'Best before', 'Batch number', 'MRP', 'Serving size', '% RDA', 'Food additives', 'Name of food', 'Label claims', 'Consumer care', 'Maker address', 'Country of origin', 'Date of packing', 'Font size', 'Added sugar', 'Storage', 'Usage'];
function nameGeo(shape: Skin) {                                  // a thin skin that follows the rounded face
  const cap = shape === 'capsule', brick = shape === 'brick', hw = brick ? 1.15 : .575;
  if (shape === 'ring' || shape === 'ringlow' || shape === 'pebble') {
    const low = shape === 'ringlow', ring = low || shape === 'ring', g = new THREE.PlaneGeometry(ring ? 2 : 1.06, ring ? 2 : .5, 40, 12), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i);
      if (ring) { const t = low ? -Math.PI / 2 + x * 1.15 : Math.PI / 2 - x * 1.9, f = low ? y * .5 + .42 : y * .8, R = .62 + (low ? -.309 : .309) * Math.sin(f); a.setXYZ(i, R * Math.cos(t), R * Math.sin(t), .309 * Math.cos(f)); }
      else a.setZ(i, .651 * Math.sqrt(Math.max(0, 1 - (x / .74) ** 2 - (y / .4736) ** 2)) + .01);
    }
    g.computeVertexNormals(); return g;
  }
  const g = new THREE.PlaneGeometry(cap ? 1.25 : brick ? 2 : .98, cap ? .6 : .74, 28, 16), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i);
    if (cap) { const r = .452; a.setXYZ(i, -r * Math.sin(y / r), x, r * Math.cos(y / r)); continue; }
    const dx = Math.max(0, Math.abs(x) - (hw - .3)), dy = Math.max(0, Math.abs(y) - .275);
    a.setZ(i, .275 + Math.sqrt(Math.max(0, .09 - dx * dx - dy * dy)) + .008);
  }
  g.computeVertexNormals(); return g;
}
export function nameFaces(shape: Skin, turns: [number, number][]) {                         // one geometry holding the skin on several faces
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const [rx, ry] of turns) {
    const g = nameGeo(shape); g.rotateX(rx); g.rotateY(ry); const o = pos.length / 3;
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const k of g.index!.array) idx.push(k + o); g.dispose();
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); m.setIndex(idx); return m;
}
export function nameMesh(renderer: THREE.WebGLRenderer, text: string, shape: Skin, mat: Mat, geo: THREE.BufferGeometry) {
  const wide = shape !== 'cube', dark = mat === 'black' || mat === 'graphite', c = document.createElement('canvas');
  c.width = wide ? 1024 : 512; c.height = shape === 'ring' ? 215 : shape === 'ringlow' ? 222 : shape === 'capsule' || shape === 'pebble' ? 492 : wide ? 379 : 387;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const x = c.getContext('2d');
  if (x) {
    const w = text.split(' '), family = getComputedStyle(document.body).fontFamily;
    const lines = wide && !(shape === 'pebble' && w.length === 2) ? [text] : w.length === 3 ? [w[0] + ' ' + w[1], w[2]] : text[0] === '%' ? [text] : w;
    let fs = shape === 'ring' ? 150 : shape === 'ringlow' ? 190 : wide ? 190 : 132; const font = () => { x.font = `600 ${fs}px ${family}`; };
    font(); while (Math.max(...lines.map(l => x.measureText(l).width)) > c.width * (wide ? .84 : .78)) { fs -= 4; font(); }
    x.fillStyle = dark ? '#FFFFFF' : '#13263A'; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach((l, k) => x.fillText(l, c.width / 2, c.height / 2 + (k - (lines.length - 1) / 2) * fs * 1.04));
  }
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: dark ? 0xdfe6ee : 0xffffff }));
}

export const breathe = () => new Promise<void>((r) => setTimeout(r));
/** Prepares shaders and pictures in small steps before the first frame, so the page does not freeze while scrolling. */
export async function warmUp(renderer: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera, target: THREE.WebGLRenderTarget | null, signal: AbortSignal) {
  // shaders depend on where the picture is drawn to, so prepare them for the effects' own buffer
  renderer.setRenderTarget(target);
  const ready = renderer.compileAsync(scene, cam);
  renderer.setRenderTarget(null);
  await ready;
  const names: THREE.Texture[] = [];
  scene.traverse((o) => { if (o instanceof THREE.Mesh && o.material.map) names.push(o.material.map); });
  for (let i = 0; i < names.length && !signal.aborted; i++) { renderer.initTexture(names[i]); if (i % 3 === 2) await breathe(); }
}

/** Frees everything a scene put on the graphics card. */
export function disposeScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); }
  });
  renderer.dispose();
}
