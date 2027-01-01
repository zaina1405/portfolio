// Shared by the robot pages and the sorting trash can page.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// A turntable made of real renders: one ring of frames per camera height, lowest first.
// Drag sideways to spin, up/down (mouse) to move between heights. While you drag it shows one real
// frame at a time; the idle spin cross-fades between neighbouring frames so it turns smoothly.
//
// Speed: frames are cut out of their sheet once, off the main thread, into their own ImageBitmaps,
// sized to what the screen can show, so drawing one is a cheap copy. (Drawing straight from the
// 4608x2160 sheets made the browser decode and upload ~40 MB images mid-spin: the freezes and flicker.)
// Sheets are decoded one at a time, always the one you are looking at first, so tilting up and down
// shows the new height as soon as that one sheet is ready instead of queueing whole rings behind it.
// Decoded frames are capped (oldest sheets of other heights go first); downloaded files are kept.
const spins = [];
if (/debug/.test(location.search)) window.__spins = spins;
const frac = a => ((a % 1) + 1) % 1;
const canTilt = matchMedia('(pointer: fine)').matches && !(navigator.connection && navigator.connection.saveData);
export function turntable(canvas, counts, url, o = {}) {
  const ctx = canvas.getContext('2d'); const max = counts.length - 1;
  const t = { rings: counts.map(n => ({ n, files: [], frames: Array(n).fill(null), st: Array(Math.ceil(n / 12)).fill(0), used: [] })),
    // tilt is the height on screen (fractional while it moves), goal is where the mouse has asked for;
    // tilt glides toward goal every frame and the two heights either side are cross-faded
    ang: o.angle || 0, extra: 0, tilt: o.start ?? (max >> 1), goal: o.start ?? (max >> 1), vel: 0, need: true, active: !o.lazy, touched: false, dragging: false,
    shown: null, shownRing: -1, key: '', started: false, gen: 0, busy: false, count: 0, prefetched: false };
  const budget = canTilt ? 120 : 72;   // decoded frames kept at once (a hero ring is 36-72)
  let fw = 0, fh = 0;   // one frame's size in the sheet (sheets are 4 across, 3 down)
  // o.strips: tilt previews, one file per angle (36 round) holding every height at half size in one column.
  // Tilting then needs one small decode for all heights; the full-size frame replaces it once its sheet is decoded.
  const S = o.strips ? { n: 36, bm: new Map(), busy: false } : null;
  const stripAt = () => Math.round(frac(t.ang + t.extra) * S.n) % S.n;
  const needStrip = () => { if (!S || !t.tilted || S.busy || !t.started || S.bm.has(stripAt())) return;
    const a = stripAt(), gen = t.gen; S.busy = true;
    fetch(o.strips(a)).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => createImageBitmap(b))
      .then(bm => { if (gen !== t.gen) { bm.close(); return; } S.bm.set(a, bm);
        for (const [k, v] of S.bm) if (S.bm.size > 3 && k !== a) { v.close(); S.bm.delete(k); }   // keep the last 3
        t.need = true; t.key = ''; })
      .catch(() => {}).finally(() => { if (gen === t.gen) { S.busy = false; needStrip(); } }); };
  // a scratch canvas for cross-fades: the two frames are mixed exactly there ('lighter' adds them)
  const mix = document.createElement('canvas'), mctx = mix.getContext('2d');
  // the downloaded sheet (compressed, small) for ring r, sheet k
  const file = (r, k) => { const rg = t.rings[r]; return rg.files[k] || (rg.files[k] = fetch(url(r, k)).then(res => { if (!res.ok) throw new Error(res.status); return res.blob(); })
    .catch(e => { rg.files[k] = null; throw e; })); };
  // frames are stored at the size they are shown at (x2 for retina, x zoom), never bigger than the render
  const scale = () => { const css = canvas.clientWidth * (o.zoom || 1); if (!css || !fw) return 1;
    const s = css * Math.min(devicePixelRatio || 1, 2) / fw; return s > 0.85 ? 1 : s; };
  const sheetAt = r => Math.floor(frac(t.ang + t.extra) * t.rings[r].n / 12) % t.rings[r].st.length;
  // the next sheet to decode. Tilting only moves between heights at (almost) the same angle, so the sheet
  // you're looking at on the heights above and below is worth more than the far side of your own height:
  // that way the next height up or down is already decoded when you get there and can be cross-faded.
  const near = canTilt ? [1, -1, 2, -2] : [];
  const nextJob = () => { const c = Math.round(t.goal), rg = t.rings[c], S = rg.st.length, at = sheetAt(c);
    const side = () => { for (const d of near) { const r = c + d, q = t.rings[r]; if (!q) continue; const k = sheetAt(r); if (!q.st[k]) return [r, k]; } return null; };
    if (!rg.st[at]) return [c, at];
    if (t.tilted) { const j = side(); if (j) return j; }
    for (let d = 1; d <= S >> 1; d++) for (const k of [at + d, at - d]) { const m = ((k % S) + S) % S; if (!rg.st[m]) return [c, m]; }
    return side(); };
  const freeSheet = (r, k) => { const rg = t.rings[r];
    if (rg.st[k] === 2) for (let p = k * 12; p < Math.min(rg.n, k * 12 + 12); p++) if (rg.frames[p]) { rg.frames[p].close(); rg.frames[p] = null; t.count--; }
    rg.st[k] = 0; };
  // drop the least recently used sheets, but never your height or the sheet you're looking at one height up or down
  const evict = () => { const c = Math.round(t.goal);
    while (t.count > budget) { let best = null;
      t.rings.forEach((rg, r) => { if (r === c) return; rg.st.forEach((s, k) => { if (Math.abs(r - c) === 1 && k === sheetAt(r)) return;
        if (s === 2 && (!best || rg.used[k] < best[2])) best = [r, k, rg.used[k]]; }); });
      if (!best) return; freeSheet(best[0], best[1]); } };
  const pump = () => { if (t.busy || !t.started) return; const job = nextJob(); if (!job) { prefetch(); return; }
    const [r, k] = job, rg = t.rings[r], gen = t.gen; rg.st[k] = 1; t.busy = true;
    const live = () => gen === t.gen && rg.st[k] === 1;
    (async () => {
      try {
        const sheet = await createImageBitmap(await file(r, k));
        if (!live()) { sheet.close(); return; }
        if (!fw) { fw = sheet.width / 4; fh = sheet.height / 3; canvas.width = mix.width = fw; canvas.height = mix.height = fh; t.shown = null; t.key = ''; }
        const s = scale(), opt = s < 1 ? { resizeWidth: Math.round(fw * s), resizeHeight: Math.round(fh * s), resizeQuality: 'high' } : undefined, cuts = [];
        for (let p = 0; p < 12 && k * 12 + p < rg.n; p++) { const x = (p % 4) * fw, y = (p >> 2) * fh;
          cuts.push(createImageBitmap(sheet, x, y, fw, fh, opt).catch(() => createImageBitmap(sheet, x, y, fw, fh)).catch(() => null)); }
        const bms = await Promise.all(cuts); sheet.close();
        if (!live()) { bms.forEach(b => b && b.close()); return; }
        bms.forEach((b, p) => { if (b) { rg.frames[k * 12 + p] = b; t.count++; } });
        rg.st[k] = 2; rg.used[k] = performance.now(); t.need = true; t.key = ''; evict();
      } catch { if (gen === t.gen && rg.st[k] === 1) rg.st[k] = 3; }   // missing sheet: skip it
      finally { if (gen === t.gen) { t.busy = false; pump(); } }
    })(); };
  // once you start tilting, download every height in the background (nearest first) so tilting never waits on the network
  const prefetch = () => { if (t.prefetched || !canTilt || !t.tilted) return; t.prefetched = true; const c = Math.round(t.tilt), q = [];
    t.rings.forEach((rg, r) => rg.st.forEach((_, k) => q.push([Math.abs(r - c), r, k]))); q.sort((a, b) => a[0] - b[0]);
    const go = () => { const j = q.shift(); if (j) file(j[1], j[2]).catch(() => {}).then(go); }; go(); go(); go(); };
  t.near = () => { if (!t.started) return; t.key = ''; pump(); needStrip(); prefetch(); };
  t.load = () => { if (t.started) return; t.started = true; t.busy = false; pump();
    // the heights either side are fetched early so the first tilt is quick
    const gen = t.gen; if (canTilt) setTimeout(() => { if (gen !== t.gen) return; const c = Math.round(t.tilt);
      for (const r of [c - 1, c + 1]) if (t.rings[r]) t.rings[r].st.forEach((_, k) => file(r, k).catch(() => {})); }, 1200); };
  // free the decoded frames when this turntable is off screen (the small downloaded files stay)
  t.unload = () => { if (!t.started) return; t.started = false; t.gen++; t.busy = false; t.shown = null; t.shownRing = -1; t.key = '';
    t.rings.forEach((rg, r) => rg.st.forEach((_, k) => freeSheet(r, k)));
    if (S) { S.busy = false; S.bm.forEach(b => b.close()); S.bm.clear(); } };
  // nearest decoded frame to a fractional position in a ring
  const pick = (rg, f) => { const n = rg.n, c = Math.round(f); for (let d = 0; d <= Math.min(3, n / 2); d++) { const x = rg.frames[((c - d) % n + n) % n]; if (x) return x; const y = rg.frames[(c + d) % n]; if (y) return y; } return null; };
  // o.bg: paint the page colour into the canvas and lighten the render over it, so the canvas is an
  // opaque box of exactly the page colour (black-background renders then match the page everywhere,
  // even mid-fade, when a CSS blend mode would only see the fading layer)
  const paint = (src, sr) => { if (o.bg) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = o.bg; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalCompositeOperation = 'lighten'; }
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (sr) ctx.drawImage(src, ...sr, 0, 0, canvas.width, canvas.height); else ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over'; };
  // mix A*(1-f) + B*f on the scratch canvas, then paint it
  const fade = (A, B, f) => { mctx.globalCompositeOperation = 'source-over'; mctx.clearRect(0, 0, mix.width, mix.height);
    mctx.globalAlpha = 1 - f; mctx.drawImage(A, 0, 0, mix.width, mix.height);
    mctx.globalCompositeOperation = 'lighter'; mctx.globalAlpha = f; mctx.drawImage(B, 0, 0, mix.width, mix.height);
    mctx.globalAlpha = 1; mctx.globalCompositeOperation = 'source-over'; paint(mix); };
  t.draw = smooth => {
    // between two heights: cross-fade the same angle on the height below and the one above. The fade is
    // squeezed into the middle of the gap (smoothstep) so most of the time you see one crisp real render.
    const r0 = Math.floor(t.tilt), ft = t.tilt - r0;
    if (ft > 0.01 && ft < 0.99 && t.rings[r0 + 1]) { const a = frac(t.ang + t.extra), ra = t.rings[r0], rb = t.rings[r0 + 1];
      const ia = Math.round(a * ra.n) % ra.n, ib = Math.round(a * rb.n) % rb.n, A = ra.frames[ia], B = rb.frames[ib];
      if (A && B) { const x = Math.min(1, Math.max(0, (ft - 0.2) / 0.6)), w = x * x * (3 - 2 * x), key = 'v' + r0 + ':' + ia + ':' + ib + ':' + Math.round(w * 64);
        if (key === t.key) return; t.key = key; const top = w >= 0.5; t.shown = top ? B : A; t.shownRing = top ? r0 + 1 : r0;
        ra.used[ia / 12 | 0] = rb.used[ib / 12 | 0] = performance.now();
        if (w <= 0 || w >= 1) paint(top ? B : A); else fade(A, B, w); return; }
    }
    const r = Math.round(t.tilt), rg = t.rings[r], p = frac(t.ang + t.extra) * rg.n;
    if (smooth) {   // cross-fade the two frames either side of where the spin is
      const i0 = Math.floor(p) % rg.n, f = Math.max(0, (p - Math.floor(p) - 0.6) / 0.4), A = rg.frames[i0], B = rg.frames[(i0 + 1) % rg.n];
      if (A && B && f === 0) { const key = r + ':' + i0 + ':0'; if (key === t.key) return; t.key = key; t.shown = A; t.shownRing = r; paint(A); return; }
      if (A && B) { const key = r + ':' + i0 + ':' + Math.round(f * 64); if (key === t.key) return; t.key = key; t.shown = A; t.shownRing = r;
        rg.used[i0 / 12 | 0] = performance.now(); fade(A, B, f); return; }
    }
    // this height's exact frame; else its tilt preview; else the nearest decoded frame
    const exact = rg.frames[Math.round(p) % rg.n];
    if (!exact && S && S.bm.has(stripAt())) { const bm = S.bm.get(stripAt()), h = bm.height / t.rings.length, key = 's' + r + ':' + stripAt();
      if (key === t.key) return; t.key = key; t.shown = null; t.shownRing = r; paint(bm, [0, r * h, bm.width, h]); return; }
    let im = exact || pick(rg, p), ri = r;
    // new height still decoding: keep turning the one you came from so the picture never blanks or sticks
    if (!im && t.shownRing >= 0 && t.shownRing !== r) { const pr = t.rings[t.shownRing]; im = pick(pr, frac(t.ang + t.extra) * pr.n); ri = t.shownRing; }
    if (!im && !t.shown) { im = rg.frames.find(Boolean); ri = r; }
    if (!im || (im === t.shown && !t.key)) return; t.shown = im; t.shownRing = ri; t.key = '';
    paint(im); };
  let last = null;
  canvas.addEventListener('pointerdown', e => { t.dragging = t.touched = true; last = e; t.vel = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); if (o.onGrab) o.onGrab(); });
  canvas.addEventListener('pointermove', e => { if (!t.dragging) return;
    const dx = e.clientX - last.clientX, dy = e.clientY - last.clientY, d = dx / canvas.clientWidth * 0.9;
    t.ang += d; t.vel = d;
    if (e.pointerType === 'mouse') { const r0 = Math.round(t.goal); t.goal = Math.min(max, Math.max(0, t.goal + dy / canvas.clientHeight * Math.max(2.2, max * 0.9)));
      if (Math.round(t.goal) !== r0) { t.tilted = true; t.near(); } }
    if (t.tilted) needStrip();
    last = e; t.need = true; });
  // let go: settle on the nearest real height, so a still picture is never a mix of two renders
  const up = () => { t.dragging = false; t.goal = Math.round(t.goal); t.lastUp = performance.now(); canvas.classList.remove('drag'); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  if (!o.lazy) t.load();
  spins.push(t); return t;
}
// turns per second when nobody is touching it. The renders are 5 or 10 degrees apart, so a slow spin holds each
// picture long enough to see it step; at this speed they go by about three times as fast and read as motion.
const SPIN = 0.13;
let lastT = performance.now();
(function loop(now){
  const dt = Math.min(0.1, Math.max(0, ((now ?? performance.now()) - lastT) / 1000)); lastT = now ?? performance.now();
  for (const t of spins) { if (!t.active) continue;
    let smooth = false;
    if (!t.dragging) {
      if (Math.abs(t.vel) > 1e-4) { t.ang += t.vel; t.vel *= 0.92; t.need = true; }
      // idle spin (back 3 s after a drag): time-based, so it turns at the same speed on any screen refresh rate
      else if (!reduce && (!t.touched || performance.now() - t.lastUp > 3000)) { t.drift = Math.min(1, (t.drift || 0) + dt * 1.2); t.ang += SPIN * t.drift * dt; t.need = true; smooth = true; }
      else t.drift = 0;
    }
    // ease the height on screen toward where the mouse is: time-based, so it feels the same at 60 or 144 Hz
    if (t.tilt !== t.goal) { const d = t.goal - t.tilt; t.tilt = Math.abs(d) < 2e-3 ? t.goal : t.tilt + d * Math.min(1, dt * 14); t.need = true; }
    if (t.need) { t.need = false; t.draw(smooth); }
  }
  requestAnimationFrame(loop);
})();
