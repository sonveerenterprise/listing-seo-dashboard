// The closing scene: as the page scrolls, the same blocks fall into place and become a small house.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { quiet } from "./can-draw";
import { AMAZON_NAMES, batch, C, FSSAI_MATS, FSSAI_NAMES, clamp, disposeScene, easeOut, guard, inTurns, lerp, makeGeo, makeMats, makeRenderer, nameFaces, nameSheet, pacer, roomLight, seeded, settled, smallScreen, smooth, warmUp, type Label, type Mat, type Shape } from "./kit";
import type { Stage } from "./stage";

type Target = { shape: Shape; mat: Mat; p: THREE.Vector3; r: THREE.Euler };

/** Only the 3D: the words, the end title and the orange flood over it are in motion.ts, so they run without it too. */
export async function startHouse(sec: HTMLElement, stick: HTMLElement, canvas: HTMLCanvasElement, signal: AbortSignal, tooSlow: () => void): Promise<Stage | null> {
  const env = await roomLight();
  await quiet(signal, 150, 1500);
  if (signal.aborted) return null;
  const sharpest = Math.min(devicePixelRatio, 1.5), renderer = makeRenderer(canvas, sharpest), turn = inTurns();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1622);
  scene.fog = new THREE.Fog(0x0b1622, 22, 48);
  const GEO = makeGeo();
  const mats = makeMats(env);
  for (const m of Object.values(mats)) m.envMapIntensity *= .55;
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 120);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x122334, roughness: .85 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const spot = new THREE.SpotLight(0xfff1e2, 560, 60, .55, .6, 2);
  spot.position.set(-8, 18, 10); spot.target.position.set(0, 1.5, 0);
  spot.castShadow = true; spot.shadow.mapSize.setScalar(smallScreen() ? 1024 : 2048); spot.shadow.autoUpdate = false; spot.shadow.bias = -.0003; spot.shadow.normalBias = .03;
  scene.add(spot, spot.target);
  const rimL = new THREE.PointLight(C.orange, 170, 30, 2); rimL.position.set(6, 4, -7); scene.add(rimL);
  const fillL = new THREE.PointLight(C.lilac, 120, 30, 2); fillL.position.set(-9, 3, -4); scene.add(fillL);
  scene.add(new THREE.HemisphereLight(0x8c86b0, 0x0e0c0a, .35));

  // targets: a little toy house of blocks
  const U = 1.2, T: Target[] = [];
  const put = (shape: Shape, mat: Mat, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => T.push({ shape, mat, p: new THREE.Vector3(x * U, y * U + .58, z * U), r: new THREE.Euler(rx, ry, rz) });
  const wallMat = (x: number, y: number, z: number): Mat => ((x + y + z) % 3 === 0 ? 'graphite' : (x * 7 + y * 3 + z) % 5 === 0 ? 'black' : 'bone');
  for (let y = 0; y < 3; y++) {
    for (let x = -2; x <= 2; x++) for (const z of [-1, 1]) {
      if (z === 1 && x === 0 && y < 2) continue; // door
      if (z === 1 && Math.abs(x) === 1 && y === 1) { put('ring', 'orange', x, y, z + .02); continue; } // round windows
      put('cube', wallMat(x + 2, y, z + 1), x, y, z);
    }
    for (const x of [-2, 2]) put('cube', wallMat(x + 2, y, 0), x, y, 0);
  }
  // gable roof: two tilted rows of bricks per slope, a capsule ridge, a chimney
  const putW = (shape: Shape, mat: Mat, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => T.push({ shape, mat, p: new THREE.Vector3(x, y, z), r: new THREE.Euler(rx, ry, rz) });
  for (const sd of [-1, 1]) {
    const Ez = sd * 1.95, Ey = 3 * U + .1, Rz = sd * .12, Ry = 3 * U + 1.75;
    const nz = sd * (Ry - Ey), ny = Math.abs(Ez - Rz), nl = Math.hypot(nz, ny);
    const ang = sd * Math.atan2(Math.abs(nz), ny);
    for (const [f, row] of [[.24, 0], [.74, 1]]) {
      const cz = lerp(Ez, Rz, f) + nz / nl * .5, cy = lerp(Ey, Ry, f) + ny / nl * .5;
      const m1: Mat = (row + (sd > 0 ? 1 : 0)) % 2 ? 'black' : 'orange', m2: Mat = m1 === 'orange' ? 'black' : 'orange';
      putW('brick', m1, -1.5 * U + (row ? .3 : 0), cy, cz, ang); putW('cube', m2, row ? .3 : 0, cy, cz, ang); putW('brick', m1, 1.5 * U + (row ? .3 : 0), cy, cz, ang);
    }
  }
  putW('capsule', 'bone', -1.3, 3 * U + 2.12, 0, 0, 0, Math.PI / 2); putW('capsule', 'bone', 1.3, 3 * U + 2.12, 0, 0, 0, Math.PI / 2);
  putW('capsule', 'lilac', 1.75, 3 * U + 2.15, -1.05); // chimney
  putW('ring', 'orange', 0, 3 * U + 3.05, 0, 0, Math.PI / 2, 0); // weathervane ring
  // the garden
  const garden: [Shape, Mat, number, number, number, number?, number?, number?][] = [['pebble', 'lilac', -4.2, -.05, 2.2], ['pebble', 'bone', -3.4, -.05, 3.1], ['ring', 'lilac', 3.8, -.25, 2.4, Math.PI / 2], ['pebble', 'graphite', 4.4, -.05, .2], ['capsule', 'orange', -3.8, -.1, -1.8, 0, 0, Math.PI / 2], ['ring', 'bone', 3.2, -.25, -2.6, Math.PI / 2], ['pebble', 'orange', 2.4, -.05, 3.6], ['cube', 'lilac', -2.7, 0, 3.4, 0, .5, 0]];
  for (const g of garden) put(g[0], g[1], g[2], g[3], g[4], g[5] || 0, g[6] || 0, g[7] || 0);
  const NB = T.length;
  const rnd = seeded(11);
  const order = T.map((t, i) => ({ i, k: t.p.y + rnd() * 1.2 })).sort((a, b) => a.k - b.k);
  const blocks = batch(scene, T, GEO, mats);
  const pieces = T.map((t, i) => {
    const m = blocks.spots[i];
    const qT = new THREE.Quaternion().setFromEuler(t.r);
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 7, rnd() * 7, rnd() * 7));
    const p0 = new THREE.Vector3((rnd() - .5) * 26, 16 + rnd() * 14, (rnd() - .5) * 18);
    return { m, t, qT, q0, p0, delay: 0 };
  });
  order.forEach((o, n) => { pieces[o.i].delay = n / NB; });
  // the house: one name per visible block, the front first
  const labels: Label[] = [];
  { const flat = nameFaces('cube', [[0, 0]]), top: Partial<Record<Shape, THREE.BufferGeometry>> = { cube: nameFaces('cube', [[-Math.PI / 2, 0]]), brick: nameFaces('brick', [[-Math.PI / 2, 0]]) };
    const jobs: [number, number, number][] = [];
    const low = nameFaces('ringlow', [[0, 0]]);
    const windows = ['SEO', 'Rank'];
    T.forEach((t, i) => {
      if (t.shape === 'ring' && t.r.x === 0 && t.r.y === 0 && t.p.z > 1) { labels.push({ text: windows.shift() || 'Listing', shape: 'ringlow', mat: t.mat, geo: low, on: pieces[i].m }); return; }
      if (t.shape === 'cube' && t.r.x === 0 && Math.round(t.p.x / U) === 0 && Math.round(t.p.z / U) < 1 && t.p.y < 2.2 * U) { jobs.push([1.5, i, 0]); return; }
      if (t.r.x !== 0 && t.p.z > 0 && t.p.y > 3 * U) { jobs.push([0, i, 0]); return; }
      if (t.shape !== 'cube' || t.r.x !== 0 || t.r.y !== 0) return;
      const gx = Math.round(t.p.x / U), gz = Math.round(t.p.z / U);
      if (gz === 1) jobs.push([1, i, 0]); else if (gx === 2) jobs.push([2, i, Math.PI / 2]); else if (gx === -2) jobs.push([3, i, -Math.PI / 2]);
    });
    const roof = ['Bullet points', 'Images', 'A+ content', 'Product title', 'Video', 'Description'], am = AMAZON_NAMES.filter(n => ![...roof, 'Search rank'].includes(n)), fs = [...FSSAI_NAMES];
    for (const [k, i, ry] of jobs.sort((a, b) => a[0] - b[0])) {
      const t = T[i], text = (k === 0 ? roof : FSSAI_MATS.includes(t.mat) ? fs : am).shift(); if (!text) continue;
      labels.push({ text, shape: t.shape, mat: t.mat, geo: (k === 0 && top[t.shape]) || flat, on: pieces[i].m, turned: ry });
    }
  }

  const names = await nameSheet(scene, labels, turn);

  // the storm: hundreds of small toys orbiting the haus
  const NS = 420;
  const pal = [C.orange, C.orange, C.bone, C.bone, C.black, C.graphite, C.lilac].map(c => new THREE.Color(c));
  const smat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: .8, clearcoatRoughness: .1, envMap: env, envMapIntensity: .5 });
  // small on the screen, so they need far fewer corners than the blocks of the house
  const sGeo = [new RoundedBoxGeometry(1.15, 1.15, 1.15, 3, .3), new THREE.TorusGeometry(.62, .3, 14, 32), new THREE.CapsuleGeometry(.44, 1.15, 6, 16)];
  const storm = sGeo.map(g => { const im = new THREE.InstancedMesh(g, smat, Math.ceil(NS / 3)); im.castShadow = false; im.frustumCulled = false; scene.add(im); return im; });
  const sp: { m: number; k: number; r: number; a: number; y: number; w: number; s: number; rx: number; ry: number; rs: number; d: number }[] = [];
  for (let i = 0; i < NS; i++) {
    const r = 6.5 + Math.pow(rnd(), .9) * 9.5;
    sp.push({ m: i % 3, k: Math.floor(i / 3), r, a: rnd() * Math.PI * 2, y: 3 + (rnd() - .5) * (2 + r * .5), w: .9 / Math.sqrt(r), s: .18 + rnd() * .3, rx: rnd() * 6, ry: rnd() * 6, rs: (rnd() - .5) * 3, d: rnd() });
    storm[i % 3].setColorAt(Math.floor(i / 3), pal[Math.floor(rnd() * pal.length)]);
  }
  storm.forEach(im => { im.instanceColor!.needsUpdate = true; });
  const dm = new THREE.Object3D();
  // the halo: two neon rings that open behind the haus
  const halo = new THREE.Group(); halo.position.set(0, 3.2, 0); scene.add(halo);
  const h1 = new THREE.Mesh(new THREE.TorusGeometry(8.2, .075, 16, 200), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.orange).multiplyScalar(2.2), toneMapped: false }));
  const h2 = new THREE.Mesh(new THREE.TorusGeometry(7.4, .035, 12, 200), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.lilac).multiplyScalar(1.6), toneMapped: false }));
  halo.add(h1, h2);

  const comp = new EffectComposer(renderer), glow = new UnrealBloomPass(new THREE.Vector2(256, 256), .28, .5, .9), out = new OutputPass();
  out.material.defines = { SRGB_TRANSFER: '', ACES_FILMIC_TONE_MAPPING: '' }; // what it would set at the first frame, too late for warmUp
  {
    comp.addPass(new RenderPass(scene, cam));
    comp.addPass(glow);
    comp.addPass(out);
  }
  let W = 0, H = 0, top = 0, run = 1;
  function measure() {
    const w = stick.clientWidth, h = stick.clientHeight; if (!w || !h) return;
    top = sec.offsetTop; run = sec.offsetHeight - h;
    if (w === W && h === H) return;
    W = w; H = h;
    renderer.setSize(w, h, false); comp.setSize(w, h);
    cam.aspect = w / h; cam.fov = w / h < 1 ? 52 : 34; cam.updateProjectionMatrix(); woke = performance.now();
  }

  // With no scrolling for a while the scene rests, and the battery with it.
  const REST = 12000;
  let woke = performance.now();
  measure();
  const tq = new THREE.Quaternion();
  let visible = false;
  const seen = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '100px' });
  seen.observe(sec);
  const dispose = () => { seen.disconnect(); glow.dispose(); out.dispose(); comp.dispose(); env.dispose(); disposeScene(scene, renderer); };
  const warm = () => warmUp(renderer, scene, cam, comp.readBuffer, signal, [glow.materialHighPassFilter, ...glow.separableBlurMaterials, glow.compositeMaterial, glow.blendMaterial, out.material]);
  await warm();
  await quiet(signal, 150, 1500);
  if (signal.aborted) { dispose(); return null; }
  let last = performance.now(), clock = last, seenAt = -1, settledAt = -1;
  // the clock stands still while nobody looks, so nothing jumps when the visitor comes back
  draw(0);
  const took = await settled(renderer, signal); // out of sight: fills the graphics card before the visitor arrives
  if (signal.aborted || took > 1500) { dispose(); return null; }
  const pace = pacer(sharpest, (k) => { renderer.setPixelRatio(k); comp.setPixelRatio(k); }, tooSlow);
  const show = (on: boolean) => { sec.classList.toggle('x-ready', on && !signal.aborted); };
  const card = guard(canvas, signal, () => show(false), async () => {
    await warm(); settledAt = -1; draw(seenAt); await settled(renderer, signal); woke = performance.now(); show(true);
  });

  function draw(p: number) {
    const now = clock;
    // assembly
    const a = smooth(.06, .58, p) * 1.0;
    for (const pc of pieces) {
      const t = clamp((a - pc.delay * .78) / .22);
      const e = t;
      const yE = t < 1 ? (t * t) : 1; // gravity-ish fall
      const bounce = t > .78 ? Math.sin((t - .78) / .22 * Math.PI) * .35 * (1 - t) * 4 : 0;
      pc.m.position.set(lerp(pc.p0.x, pc.t.p.x, easeOut(e)), lerp(pc.p0.y, pc.t.p.y, yE) + bounce, lerp(pc.p0.z, pc.t.p.z, easeOut(e)));
      tq.copy(pc.q0).slerp(pc.qT, easeOut(Math.min(1, t * 1.15)));
      pc.m.quaternion.copy(tq);
      pc.m.visible = t > 0;
    }
    blocks.update(); names();
    if (a !== settledAt) { spot.shadow.needsUpdate = true; settledAt = a; } // only the blocks throw shadows, and only scrolling moves them
    // storm
    const sIn = lerp(.22, 1, smooth(.05, .42, p)), spin = p * 5.5 + now * .00008, rush = smooth(.72, .86, p);
    for (const q of sp) {
      const sc = q.s * smooth(q.d * .5, q.d * .5 + .5, sIn) * (1 + rush * .6);
      const ang = q.a + spin * q.w * 2.2 + rush * q.w * 6;
      const rr = q.r * (1 - rush * .35);
      dm.position.set(Math.cos(ang) * rr, q.y + Math.sin(ang * 2 + q.d * 6) * .4, Math.sin(ang) * rr);
      dm.rotation.set(q.rx + now * .0004 * q.rs, q.ry + spin * q.rs, 0);
      // keep the toys out of the line of sight, so the names stay readable
      const facing = (dm.position.x * cam.position.x + dm.position.z * cam.position.z) / (rr * Math.hypot(cam.position.x, cam.position.z) || 1);
      dm.scale.setScalar(Math.max(.0001, sc * (1 - smooth(.45, .8, facing) * smooth(.1, .3, p) * (1 - rush))));
      dm.updateMatrix(); storm[q.m].setMatrixAt(q.k, dm.matrix);
    }
    storm.forEach(im => { im.instanceMatrix.needsUpdate = true; });
    // halo opens with the storm, faces the camera
    const hs = lerp(.42, 1, easeOut(smooth(.1, .62, p))) * (1 + rush * .25);
    halo.scale.setScalar(hs); halo.visible = true;
    h1.material.color.setRGB(2.2, 1.15, .2).multiplyScalar(lerp(.35, 1, smooth(.1, .4, p)));
    h2.material.color.setRGB(.5, 1.2, 2.1).multiplyScalar(lerp(.25, 1, smooth(.15, .5, p)));
    halo.quaternion.copy(cam.quaternion); h2.rotation.z = now * .0002;
    // camera orbit
    const ang = lerp(-.95, .62, easeOut(p)) + Math.sin(now * .0002) * .03;
    const rad = lerp(21, 17, p) * (cam.aspect < 1 ? 1.5 : 1);
    const hgt = lerp(11, 5.2, smooth(0, 1, p));
    cam.position.set(Math.sin(ang) * rad * (1 - rush * .25), hgt, Math.cos(ang) * rad * (1 - rush * .25));
    cam.lookAt(0, lerp(3.4, 2.4, p) - (cam.aspect < 1 ? 1.6 : 0), 0);
    // make room for the end title: the house moves right on wide screens
    const sh = cam.aspect > 1.2 ? smooth(.5, .64, p) * (1 - smooth(.72, .78, p)) * .13 : 0;
    if (sh > 0) cam.setViewOffset(W, H, -W * sh, 0, W, H); else cam.clearViewOffset();
    comp.render();
  }

  // the first real frame at the visitor's place is ready before the scene shows
  seenAt = clamp((scrollY - top) / run); draw(seenAt);
  await settled(renderer, signal);
  if (signal.aborted) { dispose(); return null; }
  show(card.ok);
  return {
    measure,
    tick(now, sy) {
      const gap = now - last; last = now;
      const p = clamp((sy - top) / run);
      if (p !== seenAt) woke = now;
      const left = REST - (now - woke);
      if (!visible || !card.ok || left < 0) return;
      clock += Math.min(gap, 50) * smooth(0, 1500, left);
      pace.frame(gap);
      seenAt = p; draw(p);
    },
    dispose,
  };
}
