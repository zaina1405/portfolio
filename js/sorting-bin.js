// Sorting trash can: 3 CAD versions, a "Put trash" button, and the bin's own screen in the corner.
// Angles, speeds, dump moves and screen text come from the project's repo (hardware/bin_config.py, gimbal.py, lcd.py).
// Models: models/sorting-bin-v*.glb. Millimetres, z up, servo horns zeroed. Nodes are named <part>__<material>.
import * as THREE from 'three';
import { OrbitControls } from '../robots/vendor/three/jsm/controls/OrbitControls.js';
import { GLTFLoader } from '../robots/vendor/three/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../robots/vendor/three/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from '../robots/vendor/three/jsm/environments/RoomEnvironment.js';

const rad = THREE.MathUtils.degToRad, V = (x, y, z) => new THREE.Vector3(x, y, z), Z = V(0, 0, 1);

// ---------- the bin itself ----------
// dir: which way each bin is from the middle (degrees). yaw/tilt: bin_config.py
const BINS = {
  recycling: { dir: 30,  yaw: 60,  tilt: 80,  color: '#1c62e0' },
  landfill:  { dir: 270, yaw: -60, tilt: 80,  color: '#5b616d' },
  organics:  { dir: 150, yaw: 0,   tilt: -65, color: '#2fa84a' },
};
const YAW_SPEED = 120, TILT_SPEED = 110, DUMP_SPEED = 200, JERK = 20, JERKS = 3;
const PLATE_TILT = 35;   // V1 and V2: the linkage runs out of travel a few degrees past this
const LEG_DIRS = [V(0, 1, 0), V(Math.sqrt(3) / 2, -.5, 0), V(-Math.sqrt(3) / 2, -.5, 0)];
const legs = tops => LEG_DIRS.map((d, i) => ({ d, c: d.clone().multiplyScalar(36).setZ(45), ax: d.clone().cross(Z), t: V(...tops[i], 195) }));
const VERSIONS = {
  v1: { url: 'models/sorting-bin-v1.glb', lens: [-92.9, 17.5, 334.6], edge: 64, legs: legs([[-12.495, 75.99], [72.079, -27.183], [-59.564, -48.837]]), rod: 150 },
  v2: { url: 'models/sorting-bin-v2.glb', lens: [-92.9, 17.5, 461.1], edge: 64, legs: legs([[-12.509, 80.988], [76.396, -29.684], [-63.908, -51.335]]), rod: 150.083 },
  v3: { url: 'models/sorting-bin-v3.glb', lens: [-87.6, 15.7, 469.2], edge: 96, pivot: 216, axis: V(.5, Math.sqrt(3) / 2, 0) },
};

// ---------- trash ----------
// Scripted: no model runs on this page. label/conf/guess: what the small model on the Pi thinks. object/cloud: what the cloud
// model answers, which picks the bin (the --cloud mode of sort_demo.py). `unsure`: the cloud can't tell either, so landfill.
const std = (color, roughness = .5, metalness = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide, ...more });
const lathe = (pts, mat, seg = 32) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), mat);   // axis along y, so bottles and cans lie on their side
const crumple = (geo, amount, seed) => { const p = geo.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * .31 + seed) * Math.cos(v.y * .37 + seed * 2) * Math.sin(v.z * .29 + seed * 3) + .5 * Math.sin(v.x * .9 + v.y * .7 + v.z * .8);
    v.multiplyScalar(1 + n * amount); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; };
const group = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };
const TRASH = [
  { bin: 'recycling', name: 'aluminum can', label: 'METAL', conf: .94, guess: 'recycling', object: 'aluminum or steel can', cloud: .98, r: 17, make: () => group(
      lathe([[0, -30], [13, -30], [17, -26], [17, 25], [13, 30], [12, 29], [0, 28]], std('#d0342c', .3, .65)),
      lathe([[17.2, -6], [17.2, 6]], std('#f4f4f4', .35, .4)), lathe([[13.1, 30.1], [12, 29.2], [0, 28.3]], std('#d5d9de', .25, .9))) },
  { bin: 'recycling', name: 'plastic bottle', label: 'PLASTIC', conf: .91, guess: 'recycling', object: 'plastic bottle', cloud: .97, r: 15, make: () => group(
      lathe([[0, -38], [14, -38], [15, -35], [14, -20], [15, -18], [15, 12], [6, 27], [6, 33]], new THREE.MeshStandardMaterial({ color: '#bfe3f5', roughness: .08, transparent: true, opacity: .5, side: THREE.DoubleSide })),
      lathe([[15.3, -12], [15.3, 6]], std('#2b7de9', .5)), lathe([[7, 29], [7, 38], [0, 38]], std('#f2f2f2', .4))) },
  { bin: 'recycling', name: 'crumpled paper', label: 'BIODEGRADABLE', conf: .58, guess: 'organics', object: 'crumpled paper', cloud: .93, r: 21, make: () => new THREE.Mesh(crumple(new THREE.IcosahedronGeometry(22, 5), .17, 2), std('#f7f5ee', .9)) },
  { bin: 'recycling', name: 'cardboard box', label: 'CARDBOARD', conf: .96, guess: 'recycling', object: 'cardboard box', cloud: .97, r: 16, make: () => group(
      new THREE.Mesh(new THREE.BoxGeometry(46, 36, 32), std('#b98a56', .9)), new THREE.Mesh(new THREE.BoxGeometry(46.6, 8, 32.6), std('#d8b98a', .6))) },
  { bin: 'organics', name: 'banana peel', label: 'BIODEGRADABLE', conf: .92, guess: 'organics', object: 'fruit scraps', cloud: .98, r: 8, make: () => { const g = new THREE.Group();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .3, c = Math.cos(a), s = Math.sin(a);
        const curve = new THREE.CatmullRomCurve3([V(0, 0, 20), V(c * 7, s * 7, 17), V(c * 20, s * 20, 3), V(c * 36, s * 36, -5), V(c * 46, s * 46, -3)]);
        const geo = new THREE.TubeGeometry(curve, 20, 6.5, 8), p = geo.attributes.position, v = V();
        for (let k = 0; k < p.count; k++) { const u = Math.floor(k / 9) / 20, mid = curve.getPoint(u); v.fromBufferAttribute(p, k).sub(mid).multiplyScalar(u > .9 ? .35 : 1); v.z *= .4; v.add(mid); p.setXYZ(k, v.x, v.y, v.z); }
        geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, std(i % 2 ? '#f2c928' : '#ecbd1c', .6))); }
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 4, 13, 10), std('#7a5a1e', .8)); stem.rotation.x = Math.PI / 2; stem.position.z = 24; g.add(stem); return g; } },
  { bin: 'organics', name: 'apple core', label: 'BIODEGRADABLE', conf: .89, guess: 'organics', object: 'fruit scraps', cloud: .96, r: 16, make: () => group(
      lathe([[2, -24], [13, -23], [17, -17], [14, -11]], std('#c62828', .4)), lathe([[14, -11], [8, -5], [7, 2], [9, 8], [14, 12]], std('#f3e3b3', .7)),
      lathe([[14, 12], [17, 17], [13, 23], [2, 21]], std('#c62828', .4)), lathe([[1.4, 20], [1.2, 33], [0, 33]], std('#5d4020', .9), 8)) },
  { bin: 'landfill', name: 'chip bag', label: 'PLASTIC', conf: .67, guess: 'recycling', object: 'chip bag', cloud: .95, r: 9, make: () => { const geo = new THREE.BoxGeometry(50, 66, 2, 16, 20, 1), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 25, y = p.getY(i) / 33, z = Math.sign(p.getZ(i)); p.setZ(i, z * (.6 + 9 * (1 - x * x) ** .6 * (1 - y ** 4)) + 1.4 * Math.sin(x * 9 + y * 5) * (1 - y * y)); }
      geo.computeVertexNormals(); const band = new THREE.Mesh(new THREE.CircleGeometry(13, 32), std('#ffd23e', .4)); band.position.z = 12.2; return group(new THREE.Mesh(geo, std('#7b2cbf', .28, .45)), band); } },
  { bin: 'landfill', name: 'mystery item', label: 'PLASTIC', conf: .54, guess: 'recycling', object: 'something else', cloud: .38, unsure: true, r: 20, make: () => group(
      new THREE.Mesh(crumple(new THREE.TorusKnotGeometry(12, 5.5, 90, 10), .05, 5), std('#ff5fa2', .35)), new THREE.Mesh(new THREE.BoxGeometry(16, 16, 16), std('#3ad1c2', .5))) },
];

// ---------- page ----------
const root = document.getElementById('sbin'), $ = s => root.querySelector(s);
const canvas = $('canvas.sb-gl'), stage = $('.sb-stage'), feed = $('.sb-feed'), over = $('.sb-over'), lcd = $('.sb-lcd canvas'), btn = $('.sb-drop'), live = $('.sb-live'), empty = $('.sb-empty');
const tabs = [...root.querySelectorAll('[data-v]')], notes = [...root.querySelectorAll('[data-note]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch { root.classList.add('no-gl'); }
if (renderer) start();

function start() {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.autoClear = false;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  const sun = new THREE.DirectionalLight('#fff', 1.9); sun.position.set(260, -420, 760); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -340, right: 340, top: 380, bottom: -340, near: 100, far: 1500 });
  const rim = new THREE.DirectionalLight('#9db8ff', .45); rim.position.set(-500, 400, 300);
  scene.add(sun, sun.target, rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(430, 96), new THREE.MeshStandardMaterial({ color: '#1b1c21', roughness: .85 }));
  floor.position.z = -5.4; floor.receiveShadow = true; floor.visible = false; scene.add(floor);   // only the webcam sees the table

  const cam = new THREE.PerspectiveCamera(30, 1, 20, 6000); cam.up.copy(Z);
  const orbit = new OrbitControls(cam, stage);
  orbit.enableZoom = false; orbit.enablePan = false; orbit.enableDamping = true; orbit.maxPolarAngle = rad(88); orbit.minPolarAngle = rad(12);
  stage.style.touchAction = 'pan-y';   // swiping up and down on a phone still scrolls the page
  const webcam = new THREE.PerspectiveCamera(46, 16 / 9, 5, 2000); webcam.up.set(1, 0, 0);

  // ---------- load a version ----------
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const cache = {}; let M = null, run = 0;
  const load = k => cache[k] ??= loader.loadAsync(new URL('../' + VERSIONS[k].url, import.meta.url).href).then(({ scene: g }) => {
    const parts = {}, model = new THREE.Group();
    const part = n => parts[n] ??= new THREE.Group();
    g.updateMatrixWorld(true);
    const meshes = []; g.traverse(o => { if (o.isMesh) meshes.push(o); });
    for (const m of meshes) { let n = m; while (n && !/__/.test(n.name)) n = n.parent; const w = m.matrixWorld.clone();
      m.castShadow = m.receiveShadow = true; part(n.name.split('__')[0]).add(m); w.decompose(m.position, m.quaternion, m.scale); }
    const cfg = VERSIONS[k], dish = part(cfg.legs ? 'plate' : 'tray');
    // height of the plate's top surface along each dump direction, so trash slides on the real shape
    const ray = new THREE.Raycaster(), prof = {}; dish.updateMatrixWorld(true);
    for (const [b, { dir }] of Object.entries(BINS)) { const a = cfg.legs ? dir : (BINS[b].tilt > 0 ? 330 : 150), h = [];
      for (let s = 0; s <= 130; s += 5) { ray.set(V(Math.cos(rad(a)) * s, Math.sin(rad(a)) * s, 400), V(0, 0, -1)); const hit = ray.intersectObject(dish, true)[0]; h.push(hit ? hit.point.z : h.at(-1)); }
      prof[b] = { u: V(Math.cos(rad(a)), Math.sin(rad(a)), 0), h }; }
    for (const p of Object.values(parts)) { const pivot = new THREE.Group(); pivot.add(p); p.pivot = pivot; model.add(pivot); pivot.matrixAutoUpdate = false; }
    return { k, cfg, model, parts, prof, dish: dish.pivot, yaw: 0, tilt: 0, dir: 0 };
  }).catch(e => { delete cache[k]; throw e; });

  // ---------- how each version moves ----------
  const about = (axis, deg, p) => new THREE.Matrix4().makeTranslation(p).multiply(new THREE.Matrix4().makeRotationAxis(axis, rad(deg))).multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
  function pose(m) {
    const set = (n, x) => m.parts[n].pivot.matrix.copy(x);
    if (!m.cfg.legs) {   // V3 gimbal: yaw turns the yoke, tilt tips the tray
      const y = new THREE.Matrix4().makeRotationZ(rad(m.yaw)); set('yaw', y);
      set('tray', y.clone().multiply(about(m.cfg.axis, m.tilt, V(0, 0, m.cfg.pivot)))); return; }
    // V1, V2: pick the plate's tilt, then solve each servo horn so its rod still reaches the plate
    const a = rad(m.dir), t = m.tilt / PLATE_TILT, c = V(0, 0, 195);
    const P = new THREE.Matrix4().makeTranslation(0, 0, -11 * t * t).multiply(about(V(-Math.sin(a), Math.cos(a), 0), m.tilt, c));
    set('plate', P);
    m.cfg.legs.forEach((g, i) => {
      const top = g.t.clone().applyMatrix4(P), rest = g.t.clone().sub(g.c), side = rest.clone().addScaledVector(g.d, -rest.dot(g.d)).setZ(0), o = g.c.clone().add(side);
      const q = top.clone().sub(o), u = q.dot(g.d), w = q.z, K = (q.lengthSq() + 1600 - m.cfg.rod ** 2) / 80;
      const mid = Math.atan2(w, u), d = Math.acos(THREE.MathUtils.clamp(K / Math.hypot(u, w), -1, 1));
      const ang = [mid - d, mid + d].sort((x, y) => Math.abs(x) - Math.abs(y))[0];
      const tip = o.clone().addScaledVector(g.d, 40 * Math.cos(ang)).addScaledVector(Z, 40 * Math.sin(ang)), home = o.clone().addScaledVector(g.d, 40);
      set('horn' + i, about(g.ax, THREE.MathUtils.radToDeg(ang), g.c));
      const turn = new THREE.Quaternion().setFromUnitVectors(g.t.clone().sub(home).normalize(), top.clone().sub(tip).normalize());
      set('rod' + i, new THREE.Matrix4().makeTranslation(tip).multiply(new THREE.Matrix4().makeRotationFromQuaternion(turn)).multiply(new THREE.Matrix4().makeTranslation(-home.x, -home.y, -home.z)));
    });
  }

  // ---------- animation helpers: everything runs off one clock, so it pauses when the viewer is off screen ----------
  const jobs = new Set();
  class Stopped extends Error {}
  const tween = (sec, fn = () => {}) => new Promise((res, rej) => jobs.add({ t: 0, sec: Math.max(sec, .001), fn, res, rej, run }));
  const tick = dt => { for (const j of [...jobs]) { if (j.run !== run) { jobs.delete(j); j.rej(new Stopped()); continue; }
    j.t += dt; const f = Math.min(1, j.t / j.sec); j.fn(f, dt); if (f === 1) { jobs.delete(j); j.res(); } } };
  const ease = t => t * t * (3 - 2 * t), fling = t => t ** 1.5;
  const move = (m, axis, to, speed, curve = ease) => { const from = m[axis]; if (from === to) return Promise.resolve();
    return tween(Math.max(.15, Math.abs(to - from) / speed), t => { m[axis] = from + (to - from) * curve(t); }); };

  // ---------- trash moves ----------
  let item = null; const binned = [];
  const G = 3200;   // gentler than real gravity so you can follow it
  function spawn() { const t = bag.length ? bag.pop() : refill().pop(), o = t.make();
    o.traverse(c => { if (c.isMesh) { c.castShadow = !c.material.transparent; c.receiveShadow = true; } });
    const g = new THREE.Group(); g.add(o); g.userData = t; return g; }
  let bag = []; const refill = () => { const last = item?.userData; do { bag = [...TRASH].sort(() => Math.random() - .5); } while (bag.at(-1) === last); return bag; };
  const surf = (p, s) => { const i = Math.min(s / 5, p.h.length - 1.001), k = Math.floor(i); return p.h[k] + (p.h[k + 1] - p.h[k]) * (i - k); };
  const discard = o => { o.removeFromParent(); o.traverse(c => { if (c.isMesh) { c.geometry.dispose(); c.material.dispose(); } }); };

  async function fall(m, o) {   // drops on to the plate with two small bounces
    const rest = surf(m.prof.recycling, 0) + o.userData.r; let z = 560, v = 0, n = 0; const spin = V(Math.random() - .5, Math.random() - .5, 0).multiplyScalar(2.4);
    o.rotation.z = Math.random() * 6.28; const rz = o.rotation.z; model3.add(o);
    const place = () => { const k = Math.max(0, (z - rest) / (560 - rest)); o.position.set(0, 0, z); o.rotation.set(spin.x * k, spin.y * k, rz); };
    place();
    await tween(1.05, (f, dt) => { for (let i = 0; i < 4; i++) { v -= G * dt / 4; z += v * dt / 4; if (z < rest) { z = rest; v = n++ < 2 ? -v * .28 : 0; } } if (f === 1) z = rest; place(); });
  }
  function slide(m, o, bin) {   // rides the tipping plate, then flies into the bin
    const p = m.prof[bin], dir = rad(BINS[bin].dir), r = o.userData.r; let s = 0, v = 0, air = null, done;
    const landed = new Promise(res => { done = res; });
    const stack = binned.filter(b => b.userData.in === bin).length;
    // the bins are triangles that narrow away from the middle, so keep to the wide end
    const [out, side] = [[98, -26], [102, 26], [128, 0]][stack % 3];
    const goal = V(Math.cos(dir) * out - Math.sin(dir) * side, Math.sin(dir) * out + Math.cos(dir) * side, 2 + r + Math.floor(stack / 3) * 24);
    const q0 = new THREE.Quaternion().copy(o.quaternion), pos = V(), tmp = new THREE.Matrix4();
    const step = dt => {
      if (air) { air.t = Math.min(air.T, air.t + dt); const t = air.t; o.position.copy(air.p).addScaledVector(air.v, t); o.position.z = air.p.z + air.v.z * t - G * t * t / 2;
        o.quaternion.copy(air.q).multiply(new THREE.Quaternion().setFromAxisAngle(air.ax, air.turn * t / air.T)); if (t === air.T) { o.userData = { ...o.userData, in: bin }; binned.push(o); return true; } return false; }
      const slope = Math.atan2(surf(p, s + 4) - surf(p, Math.max(0, s - 4)), 8), lean = rad(Math.abs(m.tilt)) - slope;
      if (lean > .3 || v > 0) v = Math.max(lean > .3 ? 60 : 0, v + 2.2 * G * (Math.sin(lean) - .12) * dt);
      s += v * dt; tmp.copy(m.dish.matrix);
      pos.copy(p.u).multiplyScalar(s).setZ(surf(p, s) + r).applyMatrix4(tmp); o.position.copy(pos);
      o.quaternion.setFromRotationMatrix(tmp).multiply(q0);
      if (s > m.cfg.edge) { const h = pos.z - goal.z, up = 60, T = (up + Math.sqrt(up * up + 2 * G * Math.max(h, 1))) / G;
        const turn = V(-Math.sin(dir), Math.cos(dir), 0).applyQuaternion(o.quaternion.clone().invert());
        air = { t: 0, T, p: pos.clone(), v: V((goal.x - pos.x) / T, (goal.y - pos.y) / T, up), q: o.quaternion.clone(), ax: turn, turn: 1.2 + Math.random() * 1.6 }; }
      return false; };
    const id = run; movers.add(dt => { if (id !== run) { done(); return true; } const end = step(dt); if (end) done(); return end; });
    return landed;
  }
  const movers = new Set();

  // ---------- the sort, in the same order as sort_demo.py + gimbal.py ----------
  let state = { mode: 'idle', since: 0 }, clock = 0, count = { recycling: 0, organics: 0, landfill: 0 };
  const say = (mode, more = {}) => { state = { mode, since: clock, ...more }; };
  async function dump(m, bin, o) {
    const b = BINS[bin]; let to = b.tilt;
    if (m.cfg.legs) { m.dir = b.dir; to = PLATE_TILT; } else { await move(m, 'yaw', b.yaw, YAW_SPEED); await tween(.3); }
    const landed = slide(m, o, bin);
    await move(m, 'tilt', to, DUMP_SPEED, fling);
    for (let i = 0; i < JERKS; i++) { await move(m, 'tilt', to - Math.sign(to) * (m.cfg.legs ? 10 : JERK), TILT_SPEED); await move(m, 'tilt', to, DUMP_SPEED, fling); }
    await landed; await tween(.35);
    await move(m, 'tilt', 0, TILT_SPEED); await tween(.3);
    if (!m.cfg.legs) await move(m, 'yaw', 0, YAW_SPEED);
  }
  let busy = false;
  async function putTrash() {
    if (busy || !M) return; busy = true; btn.disabled = true; btn.textContent = 'Sorting…';
    try {
      const m = M, o = spawn(), t = o.userData; item = o;
      say('falling'); await fall(m, o);
      say('checking', { t }); await tween(1.3);
      say('asking', { t }); await tween(1.1);
      say('sorting', { t }); const name = t.name[0].toUpperCase() + t.name.slice(1);
      live.textContent = t.unsure ? "Neither model is sure what that is, so it goes to landfill." : t.guess !== t.bin ? `${name}: the Pi guessed ${t.guess}, the cloud corrected it to ${t.bin}.` : `${name}: ${t.bin}.`; await tween(.6);
      await dump(m, t.bin, o); count[t.bin]++; empty.hidden = false;
      if (binned.length > 15) discard(binned.shift());
      say('idle');
    } catch (e) { if (!(e instanceof Stopped)) throw e; return; }   // switched version halfway: the switch resets everything
    busy = false; btn.disabled = false; btn.textContent = 'Put trash';
  }
  async function dance() {   // the easter egg from gimbal.py: tap the little screen
    if (busy || !M || M.cfg.legs) return; busy = true; btn.disabled = true; say('dance'); const m = M;
    try { for (const y of [20, -20, 20, -20, 0]) await move(m, 'yaw', y, YAW_SPEED); for (const t of [10, -10, 10, -10, 0]) await move(m, 'tilt', t, TILT_SPEED); say('idle'); }
    catch (e) { if (!(e instanceof Stopped)) throw e; return; }
    busy = false; btn.disabled = false;
  }
  const clearBins = () => { binned.splice(0).forEach(discard); empty.hidden = true; count = { recycling: 0, organics: 0, landfill: 0 }; };

  const model3 = new THREE.Group(); scene.add(model3);
  let want = '';
  async function show(k) {
    if (want === k) return; want = k; run++; if (item && !binned.includes(item)) discard(item); item = null; clearBins(); live.textContent = '';
    busy = true; btn.disabled = true; btn.textContent = 'Loading…';
    tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.v === k)); notes.forEach(n => { n.hidden = n.dataset.note !== k; });
    let m; try { m = await load(k); } catch { if (want === k) { want = ''; btn.textContent = "Couldn't load, pick a version to retry"; } return; }
    if (want !== k) return;
    if (M) model3.remove(M.model);
    M = m; m.yaw = m.tilt = 0; pose(m); model3.add(m.model); webcam.position.set(...m.cfg.lens); webcam.fov = k === 'v1' ? 74 : 46; webcam.lookAt(4, 0, 200);
    say('idle'); busy = false; btn.disabled = false; btn.textContent = 'Put trash'; root.classList.add('ready');
  }
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.v)));
  btn.addEventListener('click', putTrash); empty.addEventListener('click', clearBins); $('.sb-lcd').addEventListener('click', dance);

  // ---------- the bin's screen ----------
  const cx = over.getContext('2d'), lx = lcd.getContext('2d');
  const box = new THREE.Box3(), pt = V();
  function drawFeed() {
    const w = over.width, h = over.height, s = w / 320; cx.clearRect(0, 0, w, h);
    const t = state.t, final = state.mode === 'sorting', bin = t && (final ? t.bin : t.guess), C = bin ? BINS[bin].color : '#3a3d44';
    if (t && item?.parent && state.mode !== 'falling' && !(final && clock - state.since > .6)) {   // box around the item, from the webcam's point of view
      box.setFromObject(item); let a = 1, b = 1, c = -1, d = -1;
      for (let i = 0; i < 8; i++) { pt.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(webcam); a = Math.min(a, pt.x); c = Math.max(c, pt.x); b = Math.min(b, pt.y); d = Math.max(d, pt.y); }
      const X = (a + 1) / 2 * w, Y = (1 - d) / 2 * h, W = (c - a) / 2 * w, H = (d - b) / 2 * h;
      cx.strokeStyle = C; cx.lineWidth = 2.5 * s; cx.strokeRect(X, Y, W, H);
      cx.font = `600 ${11 * s}px "Red Hat Mono",monospace`; const txt = final ? `${t.object} ${t.cloud.toFixed(2)}` : `${t.label} ${t.conf.toFixed(2)}`, tw = cx.measureText(txt).width + 8 * s;
      const ty = Math.min(h - 16 * s, Y + H); cx.fillStyle = C; const tx = Math.min(X - 1.2 * s, w - tw); cx.fillRect(tx, ty, tw, 16 * s); cx.fillStyle = '#fff'; cx.fillText(txt, tx + 4 * s, ty + 12 * s); }
    cx.fillStyle = C; cx.globalAlpha = .92; cx.fillRect(0, 0, w, 24 * s); cx.globalAlpha = 1; cx.fillStyle = '#fff';
    cx.font = `700 ${13 * s}px "Red Hat Mono",monospace`; cx.fillText(bin ? bin.toUpperCase() : 'WAITING', 8 * s, 17 * s);
    cx.font = `500 ${10 * s}px "Red Hat Mono",monospace`; cx.textAlign = 'right';
    cx.fillText(t ? final ? `cloud ${Math.round(t.cloud * 100)}%` : state.mode === 'asking' ? 'asking cloud' : `Pi ${Math.round(t.conf * 100)}%` : state.mode === 'dance' ? 'dance time' : 'no item', w - 8 * s, 16 * s); cx.textAlign = 'left';
  }
  // 16x2 character LCD. The smiley is the same bitmap the real one loads into its custom characters.
  const SMILEY = ['...####...', '.##....##.', '.#......#.', '#........#', '#..#..#..#', '#..#..#..#', '#........#', '#........#', '#........#', '#.#....#.#', '#..####..#', '#........#', '.#......#.', '.##....##.', '...####...', '..........'];
  const FACTS = [['Canada recycles', 'only 9% plastic'], ['Not sure? Better', 'in the garbage'], ['than spoiling a', 'whole Blue Bin']];
  function lines() {
    const t = state.t, pct = t && `${Math.round(t.conf * 100)}%`;
    if (state.mode === 'dance') return [1, '    Dance time!', ''];
    if (state.mode === 'checking') return [0, 'Checking...', t.label.length > 12 ? t.label : `${t.label} ${pct}`];
    if (state.mode === 'asking') return [0, 'Thinking...', 'asking cloud'];
    if (state.mode === 'sorting') return [0, `> ${t.bin.toUpperCase()}`, t.unsure ? 'unsure' : `cloud ${Math.round(t.cloud * 100)}%`];
    const page = Math.floor((clock - state.since) / 6), n = count.recycling + count.organics + count.landfill;
    if (state.mode === 'idle' && page % 2) { const all = n ? [["I've sorted", `${n} item${n > 1 ? 's' : ''} so far!`], ...FACTS] : FACTS; return [0, ...all[(page >> 1) % all.length]]; }
    return [1, '    Ready!', '    Drop it in']; }
  let lcdKey = '';
  function drawLcd() {
    const [face, a, b] = lines(), key = face + a + '|' + b + lcd.width; if (key === lcdKey) return; lcdKey = key;
    const w = lcd.width, h = lcd.height, cw = w / 17, ch = h / 2.35, x0 = cw / 2, y0 = (h - 2 * ch) / 2;
    lx.fillStyle = '#1f49d8'; lx.fillRect(0, 0, w, h);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 16; c++) { lx.fillStyle = 'rgba(0,0,30,.16)'; lx.fillRect(x0 + c * cw + cw * .06, y0 + r * ch + ch * .05, cw * .88, ch * .9); }
    lx.fillStyle = '#eef4ff'; lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.font = `600 ${ch * .74}px "Red Hat Mono",monospace`;
    [a, b].forEach((s, r) => [...s.slice(0, 16)].forEach((k, c) => lx.fillText(k, x0 + (c + .5) * cw, y0 + (r + .54) * ch)));
    if (face) SMILEY.forEach((row, y) => [...row].forEach((k, x) => { if (k === '#') lx.fillRect(x0 + x * cw / 5 + 1, y0 + y * ch / 8 + 1, cw / 5 - 1, ch / 8 - 1); }));
  }

  // ---------- draw ----------
  let W = 0, H = 0, R = 1;
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; R = Math.min(devicePixelRatio || 1, 2); renderer.setPixelRatio(R); renderer.setSize(W, H, false);
    cam.aspect = stage.clientWidth / stage.clientHeight; const dist = Math.max(1290, 1120 / cam.aspect);
    const at = V(0, -25, 214), from = cam.position.lengthSq() && size.done ? cam.position.clone().sub(orbit.target).normalize() : V(.62, -.62, .48).normalize();
    orbit.target.copy(at); cam.position.copy(at).addScaledVector(from, dist); size.done = true;
    cam.updateProjectionMatrix(); orbit.update();
    for (const c of [over, lcd]) { const r = c.getBoundingClientRect(); c.width = Math.round(r.width * R); c.height = Math.round(r.height * R); } lcdKey = ''; };
  const ro = new ResizeObserver(size); ro.observe(canvas); ro.observe(stage); document.fonts?.ready.then(() => { lcdKey = ''; });
  function advance(dt) { clock += dt; tick(dt); if (M) pose(M); for (const f of [...movers]) if (f(dt)) movers.delete(f); }
  function draw() {
    orbit.update();
    const a = canvas.getBoundingClientRect();
    const view = el => { const b = el.getBoundingClientRect(), r = [b.left - a.left, a.bottom - b.bottom, b.width, b.height]; renderer.setViewport(...r); renderer.setScissor(...r); return b.width / b.height; };
    renderer.setClearColor(0, 0);   // the webcam pass leaves its own background colour behind
    renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
    view(stage); renderer.render(scene, cam);
    if (M) { const hide = M.parts.cam; hide.visible = false; floor.visible = true; scene.background = FEED_BG; renderer.shadowMap.autoUpdate = false;
      webcam.aspect = view(feed); webcam.updateProjectionMatrix(); renderer.clear(); renderer.render(scene, webcam);
      hide.visible = true; floor.visible = false; scene.background = null; renderer.shadowMap.autoUpdate = true; }
    drawFeed(); drawLcd();
  }
  const FEED_BG = new THREE.Color('#1a1c20');
  let last = 0, on = false, greeted = false;
  const loop = now => { if (!on) return; requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (now - last) / 1000 || 0)); last = now; advance(dt); if (W) draw(); };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(loop); if (!want) show('v3'); }
    // sort one item by itself the first time most of the viewer is on screen
    if (on && e.intersectionRatio > .5 && !greeted && !calm) { greeted = true; setTimeout(() => { if (!busy && !binned.length) putTrash(); }, 1600); }
  }, { threshold: [0, .5, .55] }).observe(stage);
  // ?test lets a script step the animation by hand
  if (/[?&]test\b/.test(location.search)) root.sbin = { show, advance, draw, cam, orbit, putTrash, dance, pick: n => bag.push(TRASH[n]), pause: () => { on = false; greeted = true; }, get m() { return M; }, get busy() { return busy; }, get state() { return state; }, get item() { return item; }, get binned() { return binned; } };
}
