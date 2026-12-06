// About page toolbox: projects on the left, tools on the right.
// Selecting a project lights the tools it used; hovering a tool lights the projects that used it.
// Only list a tool against a project it was really used on.
(function(){
  var projects = [
    { id:'paperweight', name:'Paperweight', sub:'FRC 6632 robot', tools:['Onshape','Fusion 360','Fabrication','Robot programming','Team leadership','Budgeting'] },
    { id:'ornamental', name:'Ornamental', sub:'FTC 22150 robot', tools:['3D printing','Robot programming','Team leadership','Budgeting'] },
    { id:'macropad', name:'Custom Macropad', sub:'PCB and case', tools:['KiCad','PCB design','3D printing','Firmware'] },
    { id:'maze', name:'Maze Solving Robot', sub:'1st place, UofT RSX SEEK', tools:['Sensors','Mechanical design'] },
    { id:'scouting', name:'Scouting App', sub:'FRC Rebuilt 2026', tools:['HTML','Web apps'] },
    { id:'platform', name:'Smart Scouting Platform', sub:'Full-stack', tools:['React','GraphQL','Gemini API','Web apps'] },
    { id:'icac', name:'Steam ICAC', sub:'Engineering exec', tools:['3D printing','Prototyping','Team leadership'] }
  ];
  var pList = document.getElementById('tbProjects'), tBox = document.getElementById('tbTools'), box = document.getElementById('tb');
  if (!pList || !tBox) return;
  var tools = [];
  projects.forEach(function(p){ p.tools.forEach(function(t){ if (tools.indexOf(t) < 0) tools.push(t); }); });
  var used = function(t){ return projects.filter(function(p){ return p.tools.indexOf(t) >= 0; }); };

  var pBtns = projects.map(function(p, i){
    var li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.className = 'tb-p'; b.setAttribute('aria-pressed', 'false');
    var n = document.createElement('span'); n.className = 'tb-n mono'; n.textContent = String(i + 1).padStart(2, '0');
    var t = document.createElement('span'); t.className = 'tb-name'; t.textContent = p.name;
    var s = document.createElement('span'); s.className = 'tb-sub'; s.textContent = p.sub;
    var bar = document.createElement('i'); bar.className = 'tb-bar';
    b.append(n, t, s, bar); li.appendChild(b); pList.appendChild(li);
    return b;
  });
  var tEls = tools.map(function(t){
    var e = document.createElement('button'); e.type = 'button'; e.className = 'tb-t';
    var label = document.createElement('span'); label.textContent = t;
    var c = document.createElement('span'); c.className = 'tb-c mono'; c.textContent = '×' + used(t).length;
    e.append(label, c); tBox.appendChild(e); return e;
  });

  var active = -1, auto = true, timer = null;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function selectProject(i){
    active = i; box.classList.toggle('has-sel', i >= 0);
    pBtns.forEach(function(b, j){ b.setAttribute('aria-pressed', String(j === i)); b.classList.toggle('on', j === i); b.classList.remove('lit'); });
    tEls.forEach(function(e, j){ var on = i >= 0 && projects[i].tools.indexOf(tools[j]) >= 0; e.classList.toggle('on', on); e.style.transitionDelay = on ? (projects[i].tools.indexOf(tools[j]) * 45) + 'ms' : '0ms'; });
  }
  function lightTool(j){
    box.classList.toggle('has-tool', j >= 0);
    tEls.forEach(function(e, k){ e.classList.toggle('hot', k === j); });
    pBtns.forEach(function(b, k){ b.classList.toggle('lit', j >= 0 && projects[k].tools.indexOf(tools[j]) >= 0); });
  }
  function stopAuto(){ auto = false; clearInterval(timer); box.classList.remove('cycling'); }
  pBtns.forEach(function(b, i){ b.addEventListener('click', function(){ stopAuto(); selectProject(active === i ? -1 : i); }); });
  tEls.forEach(function(e, j){
    e.addEventListener('mouseenter', function(){ if (auto) stopAuto(); lightTool(j); });
    e.addEventListener('mouseleave', function(){ lightTool(-1); });
    e.addEventListener('focus', function(){ lightTool(j); });
    e.addEventListener('blur', function(){ lightTool(-1); });
    e.addEventListener('click', function(){ stopAuto(); selectProject(-1); lightTool(j); });
  });
  // cycle through projects until someone interacts, once the toolbox is on screen
  selectProject(0);
  if (!reduce) {
    new IntersectionObserver(function(es, obs){ if (!es[0].isIntersecting || !auto) return; obs.disconnect();
      box.classList.add('cycling');
      timer = setInterval(function(){ if (auto) selectProject((active + 1) % projects.length); }, 2600);
    }, { threshold:.35 }).observe(box);
  }
})();
