// nav background after the hero
var nav = document.getElementById('nav');
addEventListener('scroll', function(){ nav.classList.toggle('solid', scrollY > 40); }, { passive:true });
// hero text rise-in
requestAnimationFrame(function(){ document.body.classList.add('loaded'); });
// reveal on scroll
var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin:'0px 0px -8% 0px' });
document.querySelectorAll('.rv').forEach(function(el, i){ el.style.transitionDelay = ((i % 3) * 70) + 'ms'; io.observe(el); });
