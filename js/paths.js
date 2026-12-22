// Clean section links on the home page: /projects and /contact load index.html (see vercel.json)
// and scroll to their section; clicking those links here scrolls and updates the address bar
// without a reload. Old #projects / #contact links still work.
(function () {
  var map = { '/projects': 'projects', '/contact': 'contact' };
  function go(id, smooth) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' }); }
  var start = map[location.pathname.replace(/\/$/, '')];
  if (start) {
    history.scrollRestoration = 'manual';
    go(start, false); addEventListener('load', function () { go(start, false); });   // again once images have sized the page
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var p = a.getAttribute('href');
    if (map[p]) { e.preventDefault(); go(map[p], true); history.pushState(null, '', p); }
    else if (p === '/' && a.classList.contains('brand')) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); history.pushState(null, '', '/'); }
  });
  addEventListener('popstate', function () { var id = map[location.pathname]; if (id) go(id, true); else scrollTo({ top: 0, behavior: 'smooth' }); });
})();
