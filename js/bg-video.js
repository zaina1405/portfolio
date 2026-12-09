// Drop-in background videos.
//
// Put data-bg-video on any element and a muted, looping video plays behind its content:
//   <section data-bg-video="videos/clip.webm, videos/clip.mp4" data-poster="images/clip.jpg" data-dim="0.45">…</section>
//
// - List several files (comma separated) and the browser picks the first it can play. webm then mp4 is a good pair.
// - data-poster: still shown before the video loads, and instead of it for people who turn off animations.
// - data-dim: 0 to 1, how much to darken the video so text on top stays readable (default 0.5, 0 = none).
// - data-fit: "cover" (default, fills and crops) or "contain" (whole frame visible).
// - data-label: describe the video for screen readers. Leave it out for purely decorative clips.
//
// Videos only download when they get near the screen and pause when they leave it, so an unused one costs nothing.
// Pages that build their HTML in JavaScript call bgVideo.scan(root) afterwards.
(function () {
  if (window.bgVideo) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = document.createElement('style');
  css.textContent =
    // :where() keeps these at zero specificity, so a page's own position (sticky, absolute…) always wins
    ':where(.has-bgv){position:relative;overflow:hidden}.has-bgv{isolation:isolate}' +
    '.has-bgv>.bgv{position:absolute;inset:0;z-index:-1;pointer-events:none}' +
    '.has-bgv>.bgv video{width:100%;height:100%;object-fit:var(--bgv-fit,cover);display:block;opacity:0;transition:opacity .8s ease}' +
    '.has-bgv>.bgv video.ready{opacity:1}' +
    '.has-bgv>.bgv::after{content:"";position:absolute;inset:0;background:#000;opacity:var(--bgv-dim,.5)}';
  document.head.appendChild(css);

  var type = function (src) { var ext = src.split('?')[0].split('.').pop().toLowerCase(); return ext === 'webm' ? 'video/webm' : ext === 'mov' ? 'video/quicktime' : 'video/mp4'; };

  function load(v) {
    if (v._loaded) return; v._loaded = true;
    v._srcs.forEach(function (s) { var so = document.createElement('source'); so.src = s; so.type = type(s); v.appendChild(so); });
    v.load();
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target._bgv; if (!v) return;
      if (e.isIntersecting) { load(v); if (!reduce) { var p = v.play(); if (p) p.catch(function () {}); } }
      else if (!v.paused) v.pause();
    });
  }, { rootMargin: '250px 0px' }) : null;

  function attach(el) {
    if (el._bgv) return el._bgv;
    var srcs = (el.getAttribute('data-bg-video') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!srcs.length) return null;
    var wrap = document.createElement('div'); wrap.className = 'bgv';
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    var poster = el.getAttribute('data-poster'); if (poster) { v.poster = poster; v.classList.add('ready'); }
    var label = el.getAttribute('data-label');
    if (label) v.setAttribute('aria-label', label); else wrap.setAttribute('aria-hidden', 'true');
    v.addEventListener('loadeddata', function () { v.classList.add('ready'); });
    v._srcs = srcs;
    wrap.appendChild(v);
    el.classList.add('has-bgv');
    var dim = el.getAttribute('data-dim'); if (dim !== null) el.style.setProperty('--bgv-dim', dim);
    var fit = el.getAttribute('data-fit'); if (fit) el.style.setProperty('--bgv-fit', fit);
    el.insertBefore(wrap, el.firstChild);
    el._bgv = v;
    // with animations off, keep the poster and never download the video
    if (reduce && poster) return v;
    if (io) io.observe(el); else { load(v); if (!reduce) v.play().catch(function () {}); }
    return v;
  }

  function scan(root) { (root || document).querySelectorAll('[data-bg-video]').forEach(attach); }

  window.bgVideo = { scan: scan, attach: attach };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { scan(); });
  else scan();
})();
