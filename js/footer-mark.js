// Footer wordmark: a wide, flat ZAIN ALI that is solid at the top and dissolves into drifting glyphs, like smoke,
// over a faint moving haze. It wipes in the first time the footer scrolls into view; the cursor parts
// the glyphs and burns a soft hole in the letters. Pauses off screen, still image with reduced motion.
(function () {
  var foot = document.querySelector('.site-foot'), base = foot && foot.querySelector('.foot-base');
  if (!foot || !base) return;
  var WORD = 'ZAIN ALI', TRACK = -0.035, SPACE = 0.26;   // tracking and word gap, in em
  var stage = document.createElement('div'); stage.className = 'foot-mark'; stage.setAttribute('aria-hidden', 'true');
  var c = document.createElement('canvas'); stage.appendChild(c);
  base.parentNode.insertBefore(stage, base);
  var x = c.getContext('2d'); if (!x) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GLYPHS = '+*=#%-:.', STRAY = '01[]{}<>/=*.|';
  var SOLID_END = 0.5, FADE_END = 0.97, INTRO_MS = 2400;
  var FONT = "'Inter Tight', system-ui, sans-serif";
  var W = 0, H = 0, dpr = 1, cell = 6, pts = [], dust = [], sparks = [], solid = null, work = null, wx = null, haze = null, hz = null, hzx = null, hmask = null;
  var ptr = { x: -9999, y: -9999, sx: -9999, sy: -9999, on: false, h: 0, lx: 0, ly: 0 };
  var introStart = reduce ? -1e9 : null, raf = 0, visible = false;
  var font = function (s) { return '700 ' + s + 'px ' + FONT; };
  // canvas letterSpacing isn't everywhere yet, so lay the letters out by hand
  function wordW(m, fs) { var w = 0; for (var i = 0; i < WORD.length; i++) w += WORD[i] === ' ' ? fs * SPACE : m.measureText(WORD[i]).width + (i < WORD.length - 1 ? fs * TRACK : 0); return w; }
  function drawWord(g, fs, left, y0) { var px = left; for (var i = 0; i < WORD.length; i++) { if (WORD[i] === ' ') { px += fs * SPACE; continue; } g.fillText(WORD[i], px, y0); px += g.measureText(WORD[i]).width + fs * TRACK; } }
  var rg = function (a) { return a[(Math.random() * a.length) | 0]; };

  function build() {
    var r = c.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    W = Math.round(r.width); H = Math.round(r.height); dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = Math.max(5, Math.round(W / 170));
    // size the caps to 84% of the band (never taller), or to the width, whichever is smaller
    var m = document.createElement('canvas').getContext('2d'), fs = 100; m.font = font(fs);
    var cap = (m.measureText('ZAINL').actualBoundingBoxAscent || 72) / 100;
    fs = Math.min((H * 0.84) / cap, (W * 0.98) / (wordW(m, 100) / 100)); m.font = font(fs);
    var tw = wordW(m, fs), asc = cap * fs;
    var left = (W - tw) / 2, y0 = H * 0.08 + asc;
    // sample the letters into a grid of glyph cells
    var o = document.createElement('canvas'); o.width = W; o.height = H; var ox = o.getContext('2d');
    ox.font = font(fs); ox.fillStyle = '#fff'; drawWord(ox, fs, left, y0);
    var d = ox.getImageData(0, 0, W, H).data; pts = [];
    // safety net for fonts that report their height wrong: if ink touches the top edge, shift down and redraw
    for (var ty = 0, hit = false; ty < 3 && !hit; ty++) for (var tx = 0; tx < W; tx++) if (d[(ty * W + tx) * 4 + 3] > 40) { hit = true; break; }
    if (hit) { y0 += H * 0.06; ox.clearRect(0, 0, W, H); drawWord(ox, fs, left, y0); d = ox.getImageData(0, 0, W, H).data; }
    for (var y = 0; y < H; y += cell) for (var xx = 0; xx < W; xx += cell * 0.62) {
      if (d[((Math.min(H - 1, y | 0)) * W + Math.min(W - 1, xx | 0)) * 4 + 3] > 110)
        pts.push({ x: xx, y: y, top: y + cell / 2 < H * SOLID_END, g: rg(GLYPHS), ox: 0, oy: 0, rv: (xx / W) * 0.55 + Math.random() * 0.2, dr: Math.random() * 6.28 });
    }
    // the solid part: white at the top fading to nothing by FADE_END
    solid = document.createElement('canvas'); solid.width = c.width; solid.height = c.height;
    var sx = solid.getContext('2d'); sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var gr = sx.createLinearGradient(0, H * 0.08, 0, H * FADE_END);
    gr.addColorStop(0, '#f4f4f5'); gr.addColorStop(0.35, '#e4e4e8'); gr.addColorStop(0.55, 'rgba(200,200,208,.6)');
    gr.addColorStop(0.8, 'rgba(160,160,170,.18)'); gr.addColorStop(1, 'rgba(140,140,150,0)');
    sx.font = font(fs); sx.fillStyle = gr; drawWord(sx, fs, left, y0);
    work = document.createElement('canvas'); work.width = c.width; work.height = c.height;
    wx = work.getContext('2d'); wx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // smoke: a few soft blobs drawn once at low res, drifted and stretched each frame
    haze = document.createElement('canvas'); haze.width = 160; haze.height = 60; var hx = haze.getContext('2d');
    for (var i = 0; i < 14; i++) { var bx = Math.random() * 160, by = 20 + Math.random() * 40, br = 14 + Math.random() * 26;
      by = 30 + (Math.random() - 0.5) * 8; br = Math.min(br, 26);   // keep every blob inside the tile, so it has no hard edge
      var g = hx.createRadialGradient(bx, by, 0, bx, by, br); var lime = i % 5 === 0;
      g.addColorStop(0, lime ? 'rgba(212,255,58,.10)' : 'rgba(190,200,215,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      hx.fillStyle = g; hx.fillRect(0, 0, 160, 60); }
    // the haze is drawn at quarter size through a soft oval mask, so it has no box edges
    hz = document.createElement('canvas'); hz.width = Math.max(1, W >> 2); hz.height = Math.max(1, H >> 2); hzx = hz.getContext('2d');
    hmask = hzx.createRadialGradient(hz.width / 2, hz.height * 0.75, 0, hz.width / 2, hz.height * 0.75, hz.width * 0.5);
    hmask.addColorStop(0, 'rgba(0,0,0,1)'); hmask.addColorStop(0.6, 'rgba(0,0,0,.6)'); hmask.addColorStop(1, 'rgba(0,0,0,0)');
    dust = []; for (var k = 0; k < Math.round(W / 40); k++) dust.push({ x: W * (0.15 + Math.random() * 0.7), y: H * (0.02 + Math.random() * 0.45), g: rg(STRAY), p: Math.random() * 6.28 });
    sparks = [];
    return true;
  }

  var ease = function (v) { return 1 - Math.pow(1 - v, 3); };
  function frame(t) {
    raf = 0;
    if (!solid && !build()) { if (visible && !reduce) raf = requestAnimationFrame(frame); return; }
    if (introStart === null) { if (!visible) return; introStart = t; }   // the wipe plays the first time it's on screen
    var ip = Math.min(1, Math.max(0, (t - introStart) / INTRO_MS)), wp = ease(Math.min(1, Math.max(0, (ip - 0.3) / 0.7)));
    var front = -W * 0.15 + wp * W * 1.35, soft = W * 0.12;
    ptr.sx += (ptr.x - ptr.sx) * 0.22; ptr.sy += (ptr.y - ptr.sy) * 0.22;
    ptr.h += ((ptr.on && ip >= 1 ? 1 : 0) - ptr.h) * 0.08;
    var R = Math.max(90, W * 0.12) * (0.4 + 0.6 * ptr.h), hov = ptr.h > 0.01;
    x.clearRect(0, 0, W, H);

    // haze drifting sideways under the letters
    var drift = (t / 60000) % 1;
    var hw = hz.width, hh = hz.height; hzx.globalCompositeOperation = 'source-over'; hzx.clearRect(0, 0, hw, hh);
    hzx.drawImage(haze, -drift * hw, 0, hw, hh); hzx.drawImage(haze, hw - drift * hw, 0, hw, hh);
    hzx.globalCompositeOperation = 'destination-in'; hzx.fillStyle = hmask; hzx.save(); hzx.scale(1, 1.6); hzx.translate(0, -hh * 0.28); hzx.fillRect(0, 0, hw, hh * 2); hzx.restore();
    x.globalAlpha = Math.min(1, ip * 1.5); x.drawImage(hz, 0, 0, W, H); x.globalAlpha = 1;

    // solid top, wiped in left to right, with a hole where the cursor is
    if (ip > 0) {
      if (hov || wp < 1) {
        wx.save(); wx.setTransform(1, 0, 0, 1, 0, 0); wx.clearRect(0, 0, work.width, work.height); wx.drawImage(solid, 0, 0); wx.restore();
        if (wp < 1) { wx.globalCompositeOperation = 'destination-in'; var wipe = wx.createLinearGradient(front - soft, 0, front, 0);
          wipe.addColorStop(0, 'rgba(0,0,0,1)'); wipe.addColorStop(1, 'rgba(0,0,0,0)'); wx.fillStyle = wipe; wx.fillRect(0, 0, W, H); }
        if (hov) { wx.globalCompositeOperation = 'destination-out'; var hole = wx.createRadialGradient(ptr.sx, ptr.sy, 0, ptr.sx, ptr.sy, R);
          for (var s = 0; s <= 10; s++) { var f = 1 - s / 10; hole.addColorStop(s / 10, 'rgba(0,0,0,' + (ptr.h * 0.95 * f * f * (3 - 2 * f)).toFixed(3) + ')'); }
          wx.fillStyle = hole; wx.fillRect(0, 0, W, H); }
        wx.globalCompositeOperation = 'source-over'; x.drawImage(work, 0, 0, W, H);
      } else x.drawImage(solid, 0, 0, W, H);
    }

    // glyphs: the dissolving lower part, plus the top where the wipe front or cursor is
    x.font = (cell * 1.05) + "px 'Red Hat Mono', ui-monospace, monospace";
    var sweep = ((t / 5600) % 1) * (W * 1.6) - W * 0.3;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], age = ip - p.rv; if (age <= 0) continue;
      var arrive = Math.min(1, age / 0.12), fresh = 1 - arrive, near = 0;
      if (hov) { var dx = p.x - ptr.sx, dy = p.y - ptr.sy, dd = Math.hypot(dx, dy) || 1, f2 = Math.max(0, 1 - dd / R);
        near = f2 * f2 * (3 - 2 * f2) * ptr.h; var push = near * near * cell * 1.6;
        p.ox += ((dx / dd) * push - p.ox) * 0.2; p.oy += ((dy / dd) * push - p.oy) * 0.2; }
      else { p.ox *= 0.85; p.oy *= 0.85; }
      // a slow sideways sway lower down, so the bottom reads as smoke
      var depth = Math.max(0, (p.y / H - SOLID_END) / (1 - SOLID_END));
      var sway = reduce ? 0 : Math.sin(t / 1400 + p.dr + p.y * 0.04) * depth * cell * 0.9;
      if (p.top) {
        var edge = wp < 1 ? Math.max(0, 1 - Math.abs(p.x - (front - soft * 0.3)) / soft) : 0, show = Math.max(near, edge * 0.9, fresh * 0.8);
        if (show <= 0.02) continue;
        if (Math.random() < 0.12 * show + fresh * 0.5) p.g = rg(GLYPHS);
        x.fillStyle = near > 0.3 ? 'rgba(212,255,58,' + Math.min(1, show * 1.2) + ')' : 'rgba(235,235,240,' + Math.min(1, show * 1.2) + ')';
        x.fillText(p.g, p.x + p.ox, p.y + cell + p.oy); continue;
      }
      var lit = Math.max(0, 1 - Math.abs(p.x - sweep) / (W * 0.16)) * (ip >= 1 ? 1 : 0);
      var r0 = Math.min(1, Math.max(0, (p.y / H - SOLID_END) / (FADE_END - SOLID_END))), ramp = r0 * r0 * (3 - 2 * r0);
      var glow = Math.max(lit * 0.6, near, fresh);
      var a = Math.min(1, ((0.8 - depth * 0.62 + lit * 0.25) * ramp + near * 0.6 + fresh * 0.6) * arrive + fresh * 0.4);
      // grey glyphs, warming to the site's lime where the light sweeps or the cursor is
      var lr = Math.round(120 + glow * 92), lg = Math.round(122 + glow * 133), lb = Math.round(130 - glow * 72);
      x.fillStyle = 'rgba(' + lr + ',' + lg + ',' + lb + ',' + a + ')';
      if ((lit > 0.4 && Math.random() < 0.04) || Math.random() < 0.1 * near + fresh * 0.6) p.g = rg(GLYPHS);
      x.fillText(p.g, p.x + p.ox + sway, p.y + cell + p.oy);
    }
    var da = Math.min(1, Math.max(0, (ip - 0.5) / 0.5));
    if (da > 0) { x.font = Math.max(9, cell * 1.3) + "px 'Red Hat Mono', ui-monospace, monospace";
      for (var j = 0; j < dust.length; j++) { var q = dust[j]; x.fillStyle = 'rgba(200,202,210,' + ((0.12 + 0.25 * (0.5 + 0.5 * Math.sin(t / 900 + q.p))) * da) + ')'; x.fillText(q.g, q.x, q.y); } }
    for (var k = sparks.length - 1; k >= 0; k--) { var sp = sparks[k]; sp.x += sp.vx; sp.y += sp.vy; sp.vy -= 0.02; sp.life -= 0.018;
      if (sp.life <= 0) { sparks.splice(k, 1); continue; } x.fillStyle = 'rgba(212,255,58,' + sp.life * 0.6 + ')'; x.fillText(sp.g, sp.x, sp.y); }
    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }
  var play = function () { if (!raf) raf = requestAnimationFrame(frame); };

  addEventListener('pointermove', function (e) {
    var r = c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    var inside = px >= 0 && py >= -r.height * 0.15 && px <= r.width && py <= r.height;
    if (inside && !ptr.on) { ptr.sx = px; ptr.sy = py; }
    ptr.on = inside; ptr.x = px; ptr.y = py;
    if (inside && Math.hypot(px - ptr.lx, py - ptr.ly) > 3 && sparks.length < 60 && Math.random() < 0.6) {
      var ang = Math.random() * 6.28, dd = Math.random() * W * 0.05;
      sparks.push({ x: px + Math.cos(ang) * dd, y: py + Math.sin(ang) * dd, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, g: rg(STRAY), life: 1 }); }
    ptr.lx = px; ptr.ly = py;
  }, { passive: true });
  document.addEventListener('pointerleave', function () { ptr.on = false; });

  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) play(); }, { rootMargin: '100px 0px' }).observe(stage);
  var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(function () { solid = null; if (visible || reduce) play(); }, 120); }).observe(stage);
  if (document.fonts) document.fonts.ready.then(function () { solid = null; play(); });
})();
