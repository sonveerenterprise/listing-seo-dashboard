// The pile of named blocks: a small physics toy that the pointer can push around. The home page shows both tools' blocks;
// a tool's own page shows only that tool's.
import * as THREE from "three";
import { quiet } from "./can-draw";
import { AMAZON_NAMES, batch, C, FSSAI_MATS, FSSAI_NAMES, clamp, disposeScene, guard, inTurns, lerp, makeGeo, makeMats, makeRenderer, nameFaces, nameSheet, pacer, roomLight, seeded, settled, smallScreen, smooth, warmUp, type Label, type Mat, type Shape } from "./kit";
import { PHONE_PILE } from "./phone-pile";
import type { Stage } from "./stage";

type Body = {
  shape: Shape; mat: Mat; p: THREE.Vector3; v: THREE.Vector3; q: THREE.Quaternion; w: THREE.Vector3;
  im: number; br: number; cols: number[][]; wc: THREE.Vector3[]; z0: number; home: THREE.Quaternion;
};
/** Collision spheres for each shape: x, y, z, radius. */
const COL: Record<Shape, number[][]> = {
  cube: [[0, 0, 0, .66]],
  brick: [[-.58, 0, 0, .6], [.58, 0, 0, .6]],
  ring: Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [Math.cos(a) * .62, Math.sin(a) * .62, 0, .33]; }),
  capsule: [[0, -.58, 0, .46], [0, 0, 0, .46], [0, .58, 0, .46]],
  pebble: [[0, 0, 0, .6]],
};
const BR = { cube: 1.0, brick: 1.35, ring: .98, capsule: 1.08, pebble: .76 };
const MASS = { cube: 1.2, brick: 1.9, ring: .9, capsule: 1.05, pebble: .85 };

const MAT_MIX: Mat[] = ['orange', 'orange', 'orange', 'bone', 'bone', 'bone', 'lilac', 'graphite', 'black', 'black', 'bone', 'lilac'];
const SHAPE_MIX: Shape[] = ['cube', 'cube', 'brick', 'ring', 'ring', 'capsule', 'capsule', 'pebble'];

const TOOL_MIX: Record<"amazon" | "fssai", Mat[]> = { amazon: ['orange', 'black', 'orange', 'graphite', 'orange', 'black'], fssai: ['bone', 'lilac', 'bone', 'lilac', 'bone'] };

/** On phones and on a tool's page the pile is worked out for one window shape, the one of its still picture, so the two always match. */
const SHAPE = { phone: { aspect: .73, fov: 42 }, tool: { aspect: 1.11, fov: 31 } };

/**
 * The class live shows the scene instead of its picture. Gives null when this device is far too slow for it, and calls
 * tooSlow if that shows only later. The picture then stays.
 */
export async function startHero(win: HTMLElement, canvas: HTMLCanvasElement, signal: AbortSignal, live: string, tooSlow: () => void, tool?: "amazon" | "fssai"): Promise<Stage | null> {
  const env = await roomLight();
  await quiet(signal);
  if (signal.aborted) return null;
  const sharpest = Math.min(devicePixelRatio, 1.5), renderer = makeRenderer(canvas, sharpest);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1d2c);
  scene.fog = new THREE.Fog(0x0d1926, 8.5, 17);
  const turn = inTurns();
  await turn();
  const GEO = makeGeo();
  await turn();
  const mats = makeMats(env);
  const cam = new THREE.PerspectiveCamera(30, 2, .1, 80);
  cam.position.set(0, 0, 9.4);

  const key = new THREE.DirectionalLight(0xfff3e6, 2.4);
  key.position.set(-6, 9, 10);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(smallScreen() ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 1, far: 40 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb48a, 1.1); rim.position.set(8, -2, -6); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdcd6ff, 0x1a1410, .22));

  const set = tool ? SHAPE.tool : matchMedia('(max-width:760px),(max-aspect-ratio:1/1)').matches ? SHAPE.phone : null; // the same condition as for the phone picture in page.tsx
  const N = tool ? 30 : 62, mix = tool ? TOOL_MIX[tool] : MAT_MIX;
  const bodies: Body[] = [];
  const rnd = seeded(7);
  for (let i = 0; i < N; i++) {
    const shape = SHAPE_MIX[i % SHAPE_MIX.length];
    const matName = mix[Math.floor(rnd() * mix.length)];
    const b: Body = {
      shape, mat: matName,
      p: new THREE.Vector3((rnd() - .5) * 10, (rnd() - .5) * 6, (rnd() - .5) * 3),
      v: new THREE.Vector3(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)),
      w: new THREE.Vector3((rnd() - .5), (rnd() - .5), (rnd() - .5)),
      im: 1 / MASS[shape], br: BR[shape], cols: COL[shape], wc: COL[shape].map(() => new THREE.Vector3()), z0: .55, home: new THREE.Quaternion(),
    };
    b.p.y += 14 + rnd() * 10;
    bodies.push(b);
  }
  const blocks = batch(scene, bodies, GEO, mats);
  await turn();

  // every block carries one name, and slowly turns back so that the name can be read
  const NG: Record<Shape, THREE.BufferGeometry> = { cube: nameFaces('cube', [[0, 0]]), brick: nameFaces('brick', [[0, 0]]), capsule: nameFaces('capsule', [[0, 0]]), ring: nameFaces('ring', [[0, 0]]), pebble: nameFaces('pebble', [[0, 0]]) };
  for (const b of bodies) {
    b.z0 = b.shape === 'ring' ? -.5 : b.shape === 'pebble' ? .2 : .55;
    b.home = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - .5) * .45, (rnd() - .5) * .7, (rnd() - .5) * .5));
    if (b.shape === 'capsule') b.home.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2)));
    b.q.copy(b.home);
  }
  // names are handed out once the pile has settled, the best-known ones to the blocks nearest the visitor
  let names = () => {};
  async function nameBodies() {
    const labels: Label[] = [];
    const shape = set?.aspect ?? aspect;
    const am = [...AMAZON_NAMES], fs = [...FSSAI_NAMES];
    // score each block by how much of its face the visitor can see, and how close it is to the middle
    const half = Math.tan((set?.fov ?? cam.fov) * Math.PI / 360), P = new THREE.Vector3(), D = new THREE.Vector3(), C0 = cam.position.clone().setX(0).setY(0), score = new Map<Body, number>();
    for (const b of bodies) {
      let seen = 0; const wide = b.shape === 'brick' ? .75 : .45, up = b.shape === 'ring' ? .6 : 0;
      for (const ox of [-wide, -wide / 2, 0, wide / 2, wide]) {
        P.set(b.p.x + ox, b.p.y + up * (1 - Math.abs(ox)), b.p.z + .5); D.subVectors(P, C0); const L = D.length(); D.multiplyScalar(1 / L);
        const sx = P.x / ((C0.z - P.z) * half * shape), sy = P.y / ((C0.z - P.z) * half);
        if (Math.abs(sx) > .95 || Math.abs(sy) > .92 || (!tool && shape > 1 && sx < -.12 && sy < -.25)) continue;
        if (!bodies.some(o => o !== b && o.wc.some((c, k) => { const t = t3.subVectors(c, C0).dot(D); return t > 0 && t < L - .05 && t3.addScaledVector(D, -t).length() < o.cols[k][3] * .92; }))) seen++;
      }
      score.set(b, seen * 2 - Math.hypot(b.p.x / shape, b.p.y) * .9 - (b.shape === 'ring' ? 1.5 : 0));
    }
    const far = (b: Body) => -score.get(b)!;
    const ranked = [...bodies].sort((a, b) => far(a) - far(b));
    for (const b of ranked) { const text = (FSSAI_MATS.includes(b.mat) ? fs : am).shift(); if (!text) continue; labels.push({ text, shape: b.shape, mat: b.mat, geo: NG[b.shape], on: blocks.spots[bodies.indexOf(b)] }); }
    names = await nameSheet(scene, labels, turn);
  }
  const qe = new THREE.Quaternion();
  function turnHome(b: Body, dt: number) {
    qe.copy(b.q).invert().premultiply(b.home); const k = (qe.w < 0 ? -1 : 1) * 15 * dt;
    b.w.x += qe.x * k; b.w.y += qe.y * k; b.w.z += qe.z * k; b.w.multiplyScalar(Math.exp(-1.6 * dt));
  }

  // cursor body
  const cur = { p: new THREE.Vector3(0, 0, 50), prev: new THREE.Vector3(0, 0, 50), v: new THREE.Vector3(), r: 1.0, on: false, down: false, dn: { x: 0, y: 0, t: 0 } };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.9);
  const tmpV = new THREE.Vector3();
  function setCursor(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    ray.ray.intersectPlane(plane, tmpV);
    cur.p.copy(tmpV); wake();
  }
  win.addEventListener('pointermove', e => { setCursor(e); if (!cur.on) { cur.prev.copy(cur.p); cur.on = true; } }, { signal });
  win.addEventListener('pointerleave', () => { cur.on = false; cur.p.set(0, 0, 50); cur.prev.copy(cur.p); }, { signal });
  win.addEventListener('pointerdown', e => { setCursor(e); cur.down = true; cur.dn = { x: e.clientX, y: e.clientY, t: performance.now() }; if (!cur.on) { cur.prev.copy(cur.p); cur.on = e.pointerType === 'mouse'; } }, { signal });
  win.addEventListener('pointerup', e => {
    cur.down = false;
    const d = Math.hypot(e.clientX - cur.dn.x, e.clientY - cur.dn.y);
    if (d < 8 && performance.now() - cur.dn.t < 400) burst(cur.p.clone());
    if (e.pointerType !== 'mouse') { cur.on = false; cur.p.set(0, 0, 50); cur.prev.copy(cur.p); }
  }, { signal });

  // spark: orange pieces flash lime on click
  let flash = 0;
  function burst(at: THREE.Vector3) {
    at.z = 0;
    for (const b of bodies) {
      tmpV.subVectors(b.p, at); const d = tmpV.length() + .001;
      const f = 13 * Math.exp(-d / 3.2) * b.im;
      b.v.addScaledVector(tmpV.normalize(), f); b.v.z += (Math.random() - .2) * f * .5;
      b.w.x += (Math.random() - .5) * 9; b.w.y += (Math.random() - .5) * 9; b.w.z += (Math.random() - .5) * 9;
    }
    flash = 1;
  }

  const A = new THREE.Vector3(), B = new THREE.Vector3(), n = new THREE.Vector3(), ra = new THREE.Vector3(), rb = new THREE.Vector3(),
    va = new THREE.Vector3(), vb = new THREE.Vector3(), rel = new THREE.Vector3(), J = new THREE.Vector3(), t3 = new THREE.Vector3(), dq = new THREE.Quaternion();
  let aspect = 2;
  function step(dt: number) {
    const kx = .9 / Math.max(1, (set?.aspect ?? aspect) * .95), ky = 1.6, kz = 3.2;
    for (const b of bodies) {
      // spring to the pile, anisotropic so the pile fills the window
      b.v.x -= b.p.x * kx * dt * 2.2; b.v.y -= b.p.y * ky * dt * 2.2; b.v.z -= (b.p.z - b.z0) * kz * dt * 2.2; turnHome(b, dt);
      // slow churn keeps the pile alive
      b.v.x += -b.p.y * .06 * dt; b.v.y += b.p.x * .05 * dt;
      const damp = Math.exp(-1.6 * dt), wd = Math.exp(-1.2 * dt);
      b.v.multiplyScalar(damp); b.w.multiplyScalar(wd);
      b.p.addScaledVector(b.v, dt);
      dq.set(b.w.x * dt * .5, b.w.y * dt * .5, b.w.z * dt * .5, 0).multiply(b.q);
      b.q.x += dq.x; b.q.y += dq.y; b.q.z += dq.z; b.q.w += dq.w; b.q.normalize();
      for (let k = 0; k < b.cols.length; k++) { const c = b.cols[k]; b.wc[k].set(c[0], c[1], c[2]).applyQuaternion(b.q).add(b.p); }
    }
    // pairs
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        const dx = b.p.x - a.p.x, dy = b.p.y - a.p.y, dz = b.p.z - a.p.z, rr = a.br + b.br;
        if (dx * dx + dy * dy + dz * dz > rr * rr) continue;
        for (let ka = 0; ka < a.cols.length; ka++) for (let kb = 0; kb < b.cols.length; kb++) {
          A.copy(a.wc[ka]); B.copy(b.wc[kb]);
          const R = a.cols[ka][3] + b.cols[kb][3];
          n.subVectors(B, A); const d = n.length();
          if (d >= R || d < 1e-5) continue;
          n.multiplyScalar(1 / d); const pen = R - d, sum = a.im + b.im;
          const corr = pen * .55 / sum;
          a.p.addScaledVector(n, -corr * a.im); b.p.addScaledVector(n, corr * b.im);
          for (const w of a.wc) w.addScaledVector(n, -corr * a.im); for (const w of b.wc) w.addScaledVector(n, corr * b.im);
          // contact impulse
          t3.copy(A).addScaledVector(n, a.cols[ka][3]);
          ra.subVectors(t3, a.p); rb.subVectors(t3, b.p);
          va.crossVectors(a.w, ra).add(a.v); vb.crossVectors(b.w, rb).add(b.v);
          rel.subVectors(vb, va); const vn = rel.dot(n);
          if (vn < 0) {
            const jn = -(1 + .25) * vn / sum;
            J.copy(n).multiplyScalar(jn);
            // friction
            rel.addScaledVector(n, -vn); const vt = rel.length();
            if (vt > 1e-4) J.addScaledVector(rel, -Math.min(.35 * jn, vt / sum) / vt);
            a.v.addScaledVector(J, -a.im); b.v.addScaledVector(J, b.im);
            t3.crossVectors(ra, J); a.w.addScaledVector(t3, -a.im * 1.6);
            t3.crossVectors(rb, J); b.w.addScaledVector(t3, b.im * 1.6);
          }
        }
      }
    }
    // cursor sphere (kinematic)
    if (cur.on) {
      for (const b of bodies) {
        for (let k = 0; k < b.cols.length; k++) {
          n.subVectors(b.wc[k], cur.p); const d = n.length(), R = cur.r * (cur.down ? 1.3 : 1) + b.cols[k][3];
          if (d >= R || d < 1e-5) continue;
          n.multiplyScalar(1 / d);
          b.p.addScaledVector(n, (R - d) * .35);
          const push = Math.max(0, cur.v.dot(n)) * .35 + 1.0;
          b.v.addScaledVector(n, push * .5);
          b.v.addScaledVector(cur.v, .025);
          ra.subVectors(b.wc[k], b.p); t3.crossVectors(ra, n); b.w.addScaledVector(t3, push * .5);
          break;
        }
      }
    }
  }

  let visible = true, last = performance.now();
  const seen = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { rootMargin: '80px' });
  seen.observe(win);
  let W = 0, H = 0;
  function measure() {
    const w = win.clientWidth, h = win.clientHeight; if (!w || !h || (w === W && h === H)) return;
    W = w; H = h;
    renderer.setSize(w, h, false);
    aspect = w / h; cam.aspect = aspect;
    // fills a wider window the way the picture does
    cam.fov = set ? Math.atan(Math.tan(set.fov * Math.PI / 360) * Math.min(1, set.aspect / aspect)) * 360 / Math.PI : aspect < 1 ? 50 : 30;
    cam.updateProjectionMatrix(); wake();
  }
  // The pile rests when nobody touches it, so an open page does not keep the graphics card busy.
  const REST = smallScreen() ? 3000 : 9000;
  let woke = performance.now();
  function wake() { woke = performance.now(); }
  measure();
  // let the pile settle out of sight, in small slices so the page stays responsive, then start from that pose
  if (set === SHAPE.phone) {
    bodies.forEach((b, i) => { const [x, y, z, ...q] = PHONE_PILE[i]; b.p.set(x, y, z); b.q.set(q[0], q[1], q[2], q[3]).normalize(); b.v.set(0, 0, 0); b.w.set(0, 0, 0); });
    step(1e-4); // places the collision spheres
  } else for (let i = 0; i < 420 && !signal.aborted; i++) {
    step(1 / 60);
    await turn();
  }
  await nameBodies();
  const dispose = () => { seen.disconnect(); env.dispose(); disposeScene(scene, renderer); };
  const place = () => { bodies.forEach((b, i) => { blocks.spots[i].position.copy(b.p); blocks.spots[i].quaternion.copy(b.q); }); blocks.update(); names(); };
  place(); cam.lookAt(0, 0, 0);
  if (!signal.aborted) await warmUp(renderer, scene, cam, null, signal);
  // two trial frames behind the picture: the first one fills the graphics card, the second one shows how fast it is
  let took = 0;
  for (let i = 0; i < 2 && !signal.aborted; i++) { await quiet(signal, 150); if (signal.aborted) break; renderer.render(scene, cam); took = await settled(renderer, signal); }
  if (signal.aborted || took > 400) { dispose(); return null; }
  const pace = pacer(sharpest, (k) => renderer.setPixelRatio(k), tooSlow);
  if (took > 25) pace.start(took > 50 ? 2 : 1);
  const show = (on: boolean) => { win.classList.toggle(live, on && !signal.aborted); };
  const card = guard(canvas, signal, () => show(false), async () => {
    await warmUp(renderer, scene, cam, null, signal); renderer.render(scene, cam); await settled(renderer, signal); wake(); show(true);
  });
  requestAnimationFrame(() => show(card.ok));
  const orange = mats.orange.color, oc = new THREE.Color(C.orange), lc = new THREE.Color(C.lime);
  wake();
  return {
    measure,
    tick(now) {
      const left = REST - (now - woke);
      if (!visible || !card.ok || left < 0) { last = now; return; }
      const gap = now - last, dt = Math.min(.05, gap / 1000) * smooth(0, 1800, left); last = now;
      cur.v.subVectors(cur.p, cur.prev).multiplyScalar(1 / Math.max(dt, .001)); cur.v.clampLength(0, 40); cur.prev.copy(cur.p);
      const sub = set === SHAPE.phone ? 2 : 3; for (let i = 0; i < sub; i++) step(dt / sub);
      place();
      if (flash > 0) { flash = Math.max(0, flash - dt * 1.4); orange.copy(oc).lerp(lc, Math.sin(flash * Math.PI) ); }
      // gentle camera parallax with cursor
      const tx = cur.on ? clamp(cur.p.x / 6, -1, 1) * .45 : 0, ty = cur.on ? clamp(cur.p.y / 4, -1, 1) * .3 : 0;
      cam.position.x = lerp(cam.position.x, tx, .04); cam.position.y = lerp(cam.position.y, ty, .04); cam.lookAt(0, 0, 0);
      pace.frame(gap);
      renderer.render(scene, cam);
    },
    dispose,
  };
}
