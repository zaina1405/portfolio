// About page: skills as a slowly turning 3D neural network shaped like a brain.
// Hover (or tap) a bright neuron to see the skill. Its links to skills from the same projects light up.
// Edit SKILLS below: `used` must only list projects the skill was really used on.
import * as THREE from '../robots/vendor/three/build/three.module.min.js';

const SKILLS = [
  { name: 'Onshape', used: ['Paperweight'], blurb: 'Paperweight was designed top to bottom in Onshape: swerve frame, custom gearboxes, the intake and hopper linkage.' },
  { name: 'Fusion 360', used: ['Paperweight'], blurb: 'CAD and photoreal renders. Every turntable on this site came out of Fusion.' },
  { name: 'Fabrication', used: ['Paperweight'], blurb: "6632's first year machining its own parts, plus laser-cut, aggressively pocketed plates." },
  { name: 'Robot programming', used: ['Paperweight', 'Ornamental'], blurb: 'Shooter maps, swerve X-lock, vision odometry, homing and state LEDs.' },
  { name: 'Team leadership', used: ['Paperweight', 'Ornamental', 'Steam ICAC'], blurb: 'Two seasons as one of two captains of FRC 6632, and co-founder of FTC 22150.' },
  { name: 'Budgeting', used: ['Paperweight', 'Ornamental'], blurb: 'Ran a budget of over $35k for 6632, and made a sponsorless FTC team work.' },
  { name: '3D printing', used: ['Ornamental', 'Macropad', 'Steam ICAC'], blurb: 'Most of Ornamental, printed overnight on a very loud printer. Also the macropad case.' },
  { name: 'KiCad', used: ['Macropad'], blurb: 'Laid out the macropad on a 2-layer PCB.' },
  { name: 'PCB design', used: ['Macropad'], blurb: 'Schematic to board: the custom macropad, from switch matrix to routing.' },
  { name: 'Firmware', used: ['Macropad'], blurb: 'Got the macropad talking to a computer and doing its macros.' },
  { name: 'Sensors', used: ['Maze Robot'], blurb: 'Ultrasonic and IR sensing on the maze robot that took 1st at UofT RSX SEEK.' },
  { name: 'Mechanical design', used: ['Maze Robot'], blurb: 'Modified wheels and a sled so the maze robot could handle rough terrain.' },
  { name: 'Prototyping', used: ['Steam ICAC'], blurb: 'Quick builds to test an idea before committing to it.' },
  { name: 'HTML', used: ['Scouting App'], blurb: 'The FRC Rebuilt 2026 scouting app.' },
  { name: 'Web apps', used: ['Scouting App', 'Scouting Platform'], blurb: 'Scouting tools the team used to pick alliance partners.' },
  { name: 'React', used: ['Scouting Platform'], blurb: 'Front end of the smart scouting platform.' },
  { name: 'GraphQL', used: ['Scouting Platform'], blurb: 'Live Blue Alliance data, pulled through GraphQL.' },
  { name: 'Gemini API', used: ['Scouting Platform'], blurb: 'AI match strategy breakdowns in the scouting platform.' }
];

const box = document.getElementById('brain'), canvas = document.getElementById('brainCanvas'), card = document.getElementById('brainCard');
if (box && canvas && card) init();

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { box.classList.add('no-gl'); const l = document.getElementById('brainList');   // no WebGL: show the skills as a plain list
    if (l) SKILLS.forEach(s => { const li = document.createElement('li'); li.textContent = s.name + ': ' + s.blurb; l.appendChild(li); }); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  if (coarse) { const hint = box.querySelector('.brain-hint'); if (hint) hint.textContent = 'Tap a bright neuron to see a skill'; }
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0.25, 6.4);
  const brain = new THREE.Group(); scene.add(brain);

  // ---- a seeded random so the brain looks the same on every visit
  let seed = 6632; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---- brain shape: two hemispheres with folds, a cerebellum at the back, a short stem
  const inBrain = (x, y, z) => {
    const fold = 0.06 * Math.sin(x * 9 + y * 4) * Math.sin(z * 7 - y * 5);
    const hx = Math.abs(x) - 0.08;   // the gap between hemispheres
    const cer = ((x / 0.85) ** 2 + ((y + 0.62) / 0.42) ** 2 + ((z + 0.85) / 0.55) ** 2) < 1;   // cerebellum
    const stem = (x * x + (z + 0.45) ** 2) < 0.04 && y < -0.5 && y > -1.15;
    const hemi = hx > 0 && ((hx / 0.9) ** 2 + ((y - 0.05) / (y < 0 ? 0.78 : 0.98)) ** 2 + (z / 1.5) ** 2) < 1 + fold && !(y < -0.45 && z > 0.35);
    return hemi || cer || stem;
  };
  const N = coarse ? 420 : 760, pts = [];
  while (pts.length < N) {
    const x = (rnd() * 2 - 1) * 1.05, y = (rnd() * 2 - 1) * 1.2, z = (rnd() * 2 - 1) * 1.6;
    if (!inBrain(x, y, z)) continue;
    // favour the outer shell, where the folds are, so the shape reads
    const shell = inBrain(x * 1.12, y * 1.12, z * 1.12);
    if (shell && rnd() < 0.72) continue;
    pts.push(new THREE.Vector3(x, y, z));
  }
  // skills sit on the outer shell, spread out, so each is easy to point at
  const skillIdx = [];
  const outer = pts.map((p, i) => i).filter(i => !inBrain(pts[i].x * 1.1, pts[i].y * 1.1, pts[i].z * 1.1));
  for (const s of SKILLS) {
    let best = -1, bestD = -1;
    for (let t = 0; t < 40; t++) { const i = outer[Math.floor(rnd() * outer.length)]; if (skillIdx.includes(i)) continue;
      const d = Math.min(9, ...skillIdx.map(j => pts[j].distanceTo(pts[i]))); if (d > bestD) { bestD = d; best = i; } }
    skillIdx.push(best);
  }

  // ---- synapses: each neuron to a few near neighbours
  const edges = [], K = 3, seen = new Set();
  pts.forEach((p, i) => {
    const near = pts.map((q, j) => [j, p.distanceToSquared(q)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, K);
    for (const [j, d] of near) { if (d > 0.16) continue; const k = i < j ? i + ':' + j : j + ':' + i; if (seen.has(k)) continue; seen.add(k); edges.push([i, j]); }
  });
  const lpos = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], e) => { pts[a].toArray(lpos, e * 6); pts[b].toArray(lpos, e * 6 + 3); });
  const lgeo = new THREE.BufferGeometry(); lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  const lmat = new THREE.LineBasicMaterial({ color: 0x5b8fa8, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
  brain.add(new THREE.LineSegments(lgeo, lmat));

  // ---- neurons: round glowing points, skills bigger and lime
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  const ppos = new Float32Array(N * 3), pcol = new Float32Array(N * 3), psize = new Float32Array(N);
  const base = new THREE.Color(0x9fc9dc), skillC = new THREE.Color(0xd4ff3a);
  pts.forEach((p, i) => { p.toArray(ppos, i * 3); const s = skillIdx.includes(i); (s ? skillC : base).toArray(pcol, i * 3); psize[i] = s ? 0.2 : 0.03 + rnd() * 0.025; });
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(ppos, 3)); pgeo.setAttribute('color', new THREE.BufferAttribute(pcol, 3)); pgeo.setAttribute('size', new THREE.BufferAttribute(psize, 1));
  const pmat = new THREE.ShaderMaterial({
    uniforms: { map: { value: sprite }, scale: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float size; attribute vec3 color; varying vec3 vC; varying float vF; uniform float scale;' +
      'void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * scale / -mv.z;' +
      ' vF = clamp((-mv.z - 4.6) / 3.0, 0.0, 1.0); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vF;' +
      'void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC, t.a * (1.0 - vF * 0.75)); }'
  });
  brain.add(new THREE.Points(pgeo, pmat));

  // ---- signals: little pulses running along random synapses
  const P = reduce ? 0 : (coarse ? 40 : 90), pulses = [];
  const spos = new Float32Array(Math.max(1, P) * 3), scol = new Float32Array(Math.max(1, P) * 3), ssize = new Float32Array(Math.max(1, P));
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3)); sgeo.setAttribute('color', new THREE.BufferAttribute(scol, 3)); sgeo.setAttribute('size', new THREE.BufferAttribute(ssize, 1));
  for (let i = 0; i < P; i++) { pulses.push({ e: Math.floor(rnd() * edges.length), u: rnd(), v: 0.6 + rnd() * 1.2 }); new THREE.Color(0xcfeeff).toArray(scol, i * 3); ssize[i] = 0.05; }
  const sparks = new THREE.Points(sgeo, pmat); if (P) brain.add(sparks);

  // ---- hover links: a skill lights up the other skills it was used alongside
  const hgeo = new THREE.BufferGeometry(); hgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SKILLS.length * 6), 3));
  const hlines = new THREE.LineSegments(hgeo, new THREE.LineBasicMaterial({ color: 0xd4ff3a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  hlines.visible = false; brain.add(hlines);
  const related = SKILLS.map((s, i) => SKILLS.map((t, j) => j).filter(j => j !== i && SKILLS[j].used.some(u => s.used.includes(u))));

  // ---- size, drag to turn, hover to read
  let w = 1, h = 1;
  const resize = () => { const r = box.getBoundingClientRect(); w = r.width; h = r.height; renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.position.z = w < 640 ? 8.6 : 5.1; camera.updateProjectionMatrix(); pmat.uniforms.scale.value = h * 0.62; need = true; };
  let need = true, rotY = 1.35, rotX = -0.08, vel = reduce ? 0 : 0.12, drag = null, hover = -1, mouse = null, visible = false;
  new ResizeObserver(resize).observe(box);

  const _v = new THREE.Vector3();
  const screenOf = i => { _v.copy(pts[skillIdx[i]]).applyMatrix4(brain.matrixWorld); const z = _v.clone().applyMatrix4(camera.matrixWorldInverse).z; _v.project(camera);
    return { x: (_v.x + 1) / 2 * w, y: (1 - _v.y) / 2 * h, z }; };
  const pick = (mx, my) => { let best = -1, bd = coarse ? 34 : 24;
    SKILLS.forEach((s, i) => { const p = screenOf(i); const d = Math.hypot(p.x - mx, p.y - my) - (p.z + camera.position.z) * 4;   // nearer ones win ties
      if (d < bd) { bd = d; best = i; } }); return best; };

  const num = card.querySelector('.bc-n'), ttl = card.querySelector('.bc-t'), txt = card.querySelector('.bc-d'), used = card.querySelector('.bc-u');
  const setHover = i => { if (i === hover) return; hover = i; need = true; box.classList.toggle('hovering', i >= 0);
    document.querySelectorAll('#brainList button').forEach((b, k) => b.classList.toggle('on', k === i));
    psize.forEach((_, k) => { const s = skillIdx.indexOf(k); if (s >= 0) psize[k] = s === i ? 0.36 : (i >= 0 && related[i].includes(s) ? 0.27 : 0.2); });
    pgeo.attributes.size.needsUpdate = true;
    if (i < 0) { card.classList.remove('on'); hlines.visible = false; return; }
    const s = SKILLS[i]; num.textContent = String(i + 1).padStart(2, '0'); ttl.textContent = s.name; txt.textContent = s.blurb; used.textContent = 'Used on ' + s.used.join(' · ');
    const a = hgeo.attributes.position.array; a.fill(0); related[i].forEach((j, k) => { pts[skillIdx[i]].toArray(a, k * 6); pts[skillIdx[j]].toArray(a, k * 6 + 3); });
    hgeo.attributes.position.needsUpdate = true; hgeo.setDrawRange(0, related[i].length * 2); hlines.visible = related[i].length > 0;
    card.classList.add('on'); };
  const placeCard = () => { if (hover < 0) return; const p = screenOf(hover), cw = card.offsetWidth, ch = card.offsetHeight;
    let x = p.x + 18, y = p.y - ch - 14; if (x + cw > w - 8) x = p.x - cw - 18; if (y < 8) y = p.y + 18;
    card.style.transform = `translate(${Math.max(8, x)}px, ${Math.min(h - ch - 8, y)}px)`; };

  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
      rotY += dx * 0.008; rotX = Math.max(-0.7, Math.min(0.7, rotX + dy * 0.005)); vel = dx * 0.008 * 30; need = true; if (drag.moved > 6) setHover(-1); return; }
    if (e.pointerType === 'mouse') setHover(pick(mouse.x, mouse.y)); });
  const up = e => { if (drag && drag.moved < 6 && e.pointerType !== 'mouse') { const r = canvas.getBoundingClientRect(); setHover(pick(e.clientX - r.left, e.clientY - r.top)); }
    drag = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !drag) { mouse = null; setHover(-1); } });

  // the list of skill names under the brain: hovering or focusing one lights its neuron and shows its card
  const list = document.getElementById('brainList');
  if (list) SKILLS.forEach(s => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; li.appendChild(b); list.appendChild(li); });
  document.querySelectorAll('#brainList button').forEach((b, i) => {
    b.addEventListener('focus', () => setHover(i)); b.addEventListener('mouseenter', () => setHover(i));
    b.addEventListener('blur', () => setHover(-1)); b.addEventListener('mouseleave', () => setHover(-1)); });

  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) need = true; }, { rootMargin: '100px 0px' }).observe(box);
  let last = performance.now();
  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible) return;
    // idle spin, slowing right down while you read a skill
    if (!drag) { const target = reduce ? 0 : hover >= 0 ? 0.015 : 0.12; vel += (target - vel) * Math.min(1, dt * 2.5); if (Math.abs(vel) > 1e-4) { rotY += vel * dt; need = true; } }
    for (let i = 0; i < P; i++) { const q = pulses[i]; q.u += q.v * dt; if (q.u >= 1) { q.u = 0; q.e = Math.floor(Math.random() * edges.length); }
      const [a, b] = edges[q.e]; _v.lerpVectors(pts[a], pts[b], q.u).toArray(spos, i * 3); }
    if (P) { sgeo.attributes.position.needsUpdate = true; need = true; }
    if (!need) return; need = false;
    brain.rotation.set(rotX, rotY, 0); brain.updateMatrixWorld();
    renderer.render(scene, camera); placeCard();
  })(last);
  resize();
}
