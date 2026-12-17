// Shared by the home page's 3D scenes: the block shapes, their materials and the names printed on them.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import roomPicture from "@/components/shots/room-light.webp";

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

/** Phones and small tablets get smaller shadow pictures; on their screens it looks the same. */
export const smallScreen = () => Math.min(screen.width, screen.height) < 760;

export function makeRenderer(canvas: HTMLCanvasElement, sharpest: number, alpha = false) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance" });
  renderer.debug.checkShaderErrors = false; // the check makes the page wait for the graphics card
  renderer.setPixelRatio(Math.min(devicePixelRatio, sharpest));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

let room: Promise<{ data: Uint16Array<ArrayBuffer>; w: number; h: number }> | undefined;
/**
 * The soft studio light that the blocks reflect: three.js's RoomEnvironment, worked out beforehand (PMREM, cube size 128,
 * blur 0.04) and kept as a picture. The top half holds the colours, the bottom half their brightness.
 */
export async function roomLight() {
  room ??= (async () => {
    const blob = await (await fetch(roomPicture.src)).blob();
    const bmp = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const w = bmp.width, h = bmp.height / 2, c = document.createElement("canvas"); c.width = w; c.height = h * 2;
    const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(bmp, 0, 0); bmp.close();
    const data = new Uint16Array(w * h * 4), one = THREE.DataUtils.toHalfFloat(1), turn = inTurns(), ROWS = 16;
    for (let y = 0; y < h; y += ROWS) {
      await turn();
      const rgb = x.getImageData(0, y, w, ROWS).data, power = x.getImageData(0, h + y, w, ROWS).data;
      for (let i = 0, o = y * w * 4; i < rgb.length; i += 4, o += 4) {
        const e = power[i], k = e ? 2 ** (e - 128) / 255 : 0;
        for (let j = 0; j < 3; j++) data[o + j] = THREE.DataUtils.toHalfFloat(rgb[i + j] * k);
        data[o + 3] = one;
      }
    }
    return { data, w, h };
  })();
  const { data, w, h } = await room.catch((e) => { room = undefined; throw e; });
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.HalfFloatType, undefined, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping, THREE.LinearFilter, THREE.LinearFilter);
  tex.mapping = THREE.CubeUVReflectionMapping;
  tex.needsUpdate = true;
  return tex;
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
export type Label = { text: string; shape: Skin; mat: Mat; geo: THREE.BufferGeometry; on: THREE.Object3D; turned?: number };
const ROOM: Partial<Record<Skin, number>> = { ring: 215, ringlow: 222, capsule: 492, pebble: 492, cube: 387 };
/** Takes each name's place on the sheet from its own copy of uvRect. */
function fromSheet(shader: { vertexShader: string }) {
  shader.vertexShader = shader.vertexShader.replace("void main() {", "attribute vec4 uvRect;\nvoid main() {").replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = uvRect.xy + uv * uvRect.zw;");
}
/**
 * The names on the blocks: all written on one sheet, and drawn in one go for each kind of face. A picture and a draw for
 * every single name took a phone longer than the blocks themselves.
 */
export async function nameSheet(scene: THREE.Scene, labels: Label[], turn: () => Promise<void>) {
  const k = smallScreen() ? .5 : .625, W = 4 * 1024 * k, gap = 4;
  const cells = labels.map((l) => ({ l, w: l.shape === 'cube' ? 512 : 1024, h: ROOM[l.shape] ?? 379, x: 0, y: 0 }));
  let x = 0, y = 0, tall = 0;
  for (const c of [...cells].sort((a, b) => b.h - a.h)) {        // in rows, the tallest first
    if (x + c.w * k > W) { x = 0; y += tall + gap; tall = 0; }
    c.x = x; c.y = y; x += c.w * k; tall = Math.max(tall, Math.ceil(c.h * k));
  }
  const H = y + tall, sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
  const pen = sheet.getContext('2d'), family = getComputedStyle(document.body).fontFamily;
  const tex = new THREE.CanvasTexture(sheet); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const isDark = (m: Mat) => m === 'black' || m === 'graphite';
  if (pen) for (const { l: { text, shape, mat }, w: cw, h: ch, x: cx, y: cy } of cells) {
    const wide = shape !== 'cube', w = text.split(' ');
    pen.setTransform(k, 0, 0, k, cx, cy);
    const lines = wide && !(shape === 'pebble' && w.length === 2) ? [text] : w.length === 3 ? [w[0] + ' ' + w[1], w[2]] : text[0] === '%' ? [text] : w;
    let fs = shape === 'ring' ? 150 : shape === 'ringlow' ? 190 : wide ? 190 : 132; const font = () => { pen.font = `600 ${fs}px ${family}`; };
    font(); while (Math.max(...lines.map(l => pen.measureText(l).width)) > cw * (wide ? .84 : .78)) { fs -= 4; font(); }
    pen.fillStyle = isDark(mat) ? '#FFFFFF' : '#13263A'; pen.textAlign = 'center'; pen.textBaseline = 'middle';
    lines.forEach((l, i) => pen.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * fs * 1.04));
    await turn();
  }
  const material = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  material.onBeforeCompile = fromSheet;
  const onDark = new THREE.Color(0xdfe6ee), plain = new THREE.Color(0xffffff), gone = new THREE.Matrix4().makeScale(0, 0, 0), at = new THREE.Matrix4();
  const sets = [...new Set(labels.map((l) => l.geo))].map((geo) => {
    const mine = cells.filter((c) => c.l.geo === geo), mesh = new THREE.InstancedMesh(geo, material, mine.length), rect = new Float32Array(mine.length * 4);
    mine.forEach((c, i) => { rect.set([c.x / W, 1 - (c.y + c.h * k) / H, c.w * k / W, c.h * k / H], i * 4); mesh.setColorAt(i, isDark(c.l.mat) ? onDark : plain); });
    geo.setAttribute('uvRect', new THREE.InstancedBufferAttribute(rect, 4));
    mesh.frustumCulled = false; scene.add(mesh);
    return { mesh, mine: mine.map((c) => ({ on: c.l.on, turned: c.l.turned ? new THREE.Matrix4().makeRotationY(c.l.turned) : null })) };
  });
  /** After the blocks have moved. */
  return () => {
    for (const { mesh, mine } of sets) {
      mine.forEach(({ on, turned }, i) => mesh.setMatrixAt(i, !on.visible ? gone : turned ? at.multiplyMatrices(on.matrix, turned) : on.matrix));
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}

const breathe = () => new Promise<void>((r) => { if (document.hidden) setTimeout(r, 50); else requestAnimationFrame(() => setTimeout(r)); });
/** Work in short turns: after about 6 ms the browser gets to draw a frame and answer the visitor. Call it after every small piece. */
export function inTurns() {
  let from = performance.now();
  return async () => { if (performance.now() - from < 6) return; await breathe(); from = performance.now(); };
}

/**
 * Prepares shaders and pictures in the background before the first frame, so the page never freezes. Asking the graphics
 * card for anything it has not finished would stop the whole page, so this only waits and looks.
 */
export async function warmUp(renderer: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera, target: THREE.WebGLRenderTarget | null, signal: AbortSignal, effects: THREE.Material[] = []) {
  const jobs: Promise<unknown>[] = [];
  // shaders depend on where the picture is drawn to
  renderer.setRenderTarget(target);
  jobs.push(renderer.compileAsync(scene, cam));
  const side = new THREE.Scene(), flat = new THREE.PlaneGeometry(1, 1), buffer = target ?? new THREE.WebGLRenderTarget(1, 1);
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.BackSide }); // what the shadows are drawn with
  side.add(new THREE.InstancedMesh(flat, depth, 1));
  renderer.setRenderTarget(buffer);
  // Shadows are drawn without fog, and effects also without lights. Prepared with them they would be other shaders, and the
  // first frame would stop the page to make new ones.
  const { fog } = scene; scene.fog = null;
  jobs.push(renderer.compileAsync(side, cam, scene));
  scene.fog = fog;
  if (effects.length) { const alone = new THREE.Scene(); for (const m of effects) alone.add(new THREE.Mesh(flat, m)); jobs.push(renderer.compileAsync(alone, cam)); }
  renderer.setRenderTarget(null);
  await Promise.all(jobs);
  // reading back a finished shader is short, but not for all of them in one go
  const turn = inTurns();
  for (const p of renderer.info.programs ?? []) { if (signal.aborted) break; p.getUniforms(); await turn(); }
  const names: THREE.Texture[] = [];
  scene.traverse((o) => { if (o instanceof THREE.Mesh && o.material.map) names.push(o.material.map); });
  for (let i = 0; i < names.length && !signal.aborted; i++) { renderer.initTexture(names[i]); await turn(); }
  flat.dispose(); if (!target) buffer.dispose();
}

/** Waits, without stopping the page, until the graphics card has finished everything asked so far. Gives the time it took. */
export async function settled(renderer: THREE.WebGLRenderer, signal: AbortSignal) {
  const gl = renderer.getContext() as WebGL2RenderingContext, from = performance.now(), sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (!sync) return 0;
  while (!signal.aborted && performance.now() - from < 4000 && gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise((r) => setTimeout(r, 4));
  gl.deleteSync(sync);
  return performance.now() - from;
}

/** Blocks that move one by one, but reach the graphics card in one go for each shape and colour. */
export function batch(scene: THREE.Scene, items: { shape: Shape; mat: Mat }[], geo: Record<Shape, THREE.BufferGeometry>, mats: Record<Mat, THREE.Material>) {
  const groups = new Map<string, number[]>();
  items.forEach((t, i) => { const k = `${t.shape} ${t.mat}`; groups.set(k, [...(groups.get(k) ?? []), i]); });
  const spots = items.map(() => { const o = new THREE.Object3D(); o.matrixAutoUpdate = false; return o; }), gone = new THREE.Matrix4().makeScale(0, 0, 0);
  const sets = [...groups].map(([k, ids]) => {
    const [shape, mat] = k.split(" ") as [Shape, Mat], mesh = new THREE.InstancedMesh(geo[shape], mats[mat], ids.length);
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
    return { mesh, ids };
  });
  return {
    /** One per block: its place. */
    spots,
    /** Passes the places on, once for each frame. */
    update() {
      for (const o of spots) o.updateMatrix();
      for (const { mesh, ids } of sets) { ids.forEach((i, k) => mesh.setMatrixAt(k, spots[i].visible ? spots[i].matrix : gone)); mesh.instanceMatrix.needsUpdate = true; }
    },
  };
}

/**
 * Finds the sharpness this device can keep up with. It goes one step down when frames come late, and back up when that did
 * not help, because then something else is slow. tooSlow runs when even the lowest step stays under about 15 frames a second.
 * Call frame before drawing: a new sharpness empties the canvas.
 */
export function pacer(sharpest: number, set: (sharpness: number) => void, tooSlow?: () => void) {
  const steps = [1, .8, .64, .5].map((k) => Math.max(.6, sharpest * k)).filter((v, i, a) => !a.slice(0, i).includes(v));
  let at = 0, sum = 0, count = 0, before = 0, fixed = false, ended = false;
  return {
    start(k: number) { at = Math.min(steps.length - 1, k); set(steps[at]); },
    frame(gap: number) {
      if (gap > 250 || ended) return; // the page was hidden or busy
      sum += gap; if (++count < 45) return;
      const mean = sum / count; sum = count = 0;
      if (before) { if (mean > before * .92 && !fixed) { fixed = true; at--; set(steps[at]); before = 0; return; } before = 0; }
      if (mean > 66 && (fixed || at === steps.length - 1)) { ended = true; if (tooSlow) setTimeout(tooSlow); return; }
      if (mean > 21 && !fixed && at < steps.length - 1) { before = mean; at++; set(steps[at]); }
    },
  };
}

/**
 * The browser can take the graphics card away at any time, most often on phones. The picture shows until the card is back
 * and the scene is ready again.
 */
export function guard(canvas: HTMLCanvasElement, signal: AbortSignal, lost: () => void, back: () => Promise<void>) {
  const state = { ok: true };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); state.ok = false; lost(); }, { signal });
  canvas.addEventListener("webglcontextrestored", () => { void back().then(() => { if (!signal.aborted) state.ok = true; }).catch(() => {}); }, { signal });
  return state;
}

/** Frees everything a scene put on the graphics card, and the card's connection to the canvas. */
export function disposeScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (o instanceof THREE.InstancedMesh) o.dispose();
    o.geometry.dispose();
    for (const m of [o.material].flat()) { m.map?.dispose(); m.dispose(); }
  });
  scene.traverse((o) => { if (o instanceof THREE.Light) o.dispose(); });
  renderer.dispose();
  renderer.forceContextLoss();
}
