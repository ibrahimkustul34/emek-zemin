(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toastEl = document.getElementById('toast'), toastTimer;
  function notify(msg){
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2400);
  }
  function copyText(text, okMsg){
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ notify(okMsg); }, function(){ fallbackCopy(text, okMsg); });
    } else fallbackCopy(text, okMsg);
  }
  function fallbackCopy(text, okMsg){
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); notify(okMsg); } catch(e){}
    document.body.removeChild(ta);
  }

  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click', function(){ copyText(btn.dataset.copy, 'Kopyalandı: ' + btn.dataset.copy); });
  });

  /* Hide fixed mobile bar while user types on virtual keyboard */
  document.addEventListener('focusin', function(e){
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'){
      if (e.target.type !== 'range' && e.target.type !== 'checkbox' && e.target.type !== 'radio'){
        document.body.classList.add('kbd-open');
      }
    }
  });
  document.addEventListener('focusout', function(){
    setTimeout(function(){
      var ae = document.activeElement, tag = ae && ae.tagName;
      if (!tag || (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT')){
        document.body.classList.remove('kbd-open');
      }
    }, 120);
  });

  /* Mobile drawer with iOS-safe scroll lock */
  var drawer = document.getElementById('drawer'), menuBtn = document.getElementById('menuBtn');
  var drawerClose = document.getElementById('drawerClose'), drawerBg = document.getElementById('drawerBg');
  var savedY = 0;
  if (drawer && menuBtn){
    function setDrawer(open){
      if (open){
        savedY = scrollY;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
      }
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && drawerClose) drawerClose.focus();
    }
    menuBtn.addEventListener('click', function(){ setDrawer(true); });
    if (drawerClose) drawerClose.addEventListener('click', function(){ setDrawer(false); menuBtn.focus(); });
    if (drawerBg) drawerBg.addEventListener('click', function(){ setDrawer(false); });
    drawer.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setDrawer(false); }); });
    addEventListener('keydown', function(e){ if (e.key === 'Escape' && drawer.classList.contains('open')){ setDrawer(false); menuBtn.focus(); } });
  }

  /* Scroll reveals */
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (!reduce && 'IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -4% 0px'});
    els.forEach(function(el){
      if (el.getBoundingClientRect().top > innerHeight * .95) io.observe(el); else el.classList.add('in');
    });
  } else els.forEach(function(el){ el.classList.add('in'); });

  /* Adaptive navbar, reading bar and mobile bar */
  var hero = document.getElementById('top'), navbar = document.getElementById('navbar'), mobBar = document.getElementById('mobBar'), readProg = document.getElementById('readProg');
  var ticking = false;
  function updateChrome(){
    if (navbar){
      if (navbar.classList.contains('nav-static')){
        navbar.classList.toggle('nav-light', scrollY > 12);
      } else if (hero){
        navbar.classList.toggle('nav-light', hero.getBoundingClientRect().bottom < 90);
      }
    }
    if (mobBar){
      if (hero) mobBar.classList.toggle('show', hero.getBoundingClientRect().bottom < 120);
      else mobBar.classList.toggle('show', scrollY > 200);
    }
    if (readProg){
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      readProg.style.width = Math.min(100, Math.max(0, (scrollY / max) * 100)) + '%';
    }
  }
  function onScroll(){ if (!ticking){ ticking = true; requestAnimationFrame(function(){ ticking = false; updateChrome(); }); } }
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  updateChrome();

  /* Active section spy (homepage) */
  var navLinks = [].slice.call(document.querySelectorAll('#navlinks a, .drawer nav a'));
  var secIds = ['cozumler','hizmetler','park','kesit','surec','bolgeler','blog','sss','iletisim'];
  if ('IntersectionObserver' in window && document.getElementById('hizmetler')){
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){
          var id = en.target.id;
          navLinks.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
        }
      });
    }, {rootMargin:'-30% 0px -58% 0px'});
    secIds.forEach(function(id){ var el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* Problem -> Solution Interactive Finder */
  var tabs = [].slice.call(document.querySelectorAll('.finder-tab'));
  var panels = [].slice.call(document.querySelectorAll('.finder-panel'));
  tabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      var key = tab.dataset.tab;
      tabs.forEach(function(t){
        var on = t.dataset.tab === key;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function(p){ p.classList.toggle('active', p.dataset.panel === key); });
    });
  });

  /* Cross-Section Engineering Tool */
  var svg = document.getElementById('sec');
  if (svg){
    var depth = document.getElementById('depth'), out = document.getElementById('depthout');
    var nb = document.getElementById('nb'), gw = document.getElementById('gw');
    var waterNote = document.getElementById('waterNote'), legYass = document.getElementById('legYass');
    var presetBtns = [].slice.call(document.querySelectorAll('.preset-btn'));
    var NS = 'http://www.w3.org/2000/svg', lastSummary = '';
    function el(n, a, txt){ var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; }
    function soil(){ var r = document.querySelector('input[name=soil]:checked'); return r ? r.value : 'ayrisma'; }
    function fmt(n){ return String(Math.round(n * 10) / 10).replace('.', ','); }

    function applyPreset(d, s, hasNb, hasGw, jump){
      depth.value = d;
      var rad = document.querySelector('input[name=soil][value="' + s + '"]');
      if (rad) rad.checked = true;
      nb.checked = !!hasNb;
      gw.checked = !!hasGw;
      draw();
      if (jump){
        var target = document.getElementById('kesit');
        if (target) target.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
      }
    }

    presetBtns.forEach(function(btn){
      btn.addEventListener('click', function(){
        presetBtns.forEach(function(b){ b.classList.remove('active'); });
        btn.classList.add('active');
        applyPreset(btn.dataset.d, btn.dataset.s, btn.dataset.nb === '1', btn.dataset.gw === '1', false);
      });
    });

    document.querySelectorAll('[data-open-preset]').forEach(function(btn){
      btn.addEventListener('click', function(){
        presetBtns.forEach(function(b){ b.classList.remove('active'); });
        applyPreset(btn.dataset.d, btn.dataset.s, btn.dataset.nb === '1', btn.dataset.gw === '1', true);
      });
    });

    function plan(H, s, nbr, wet){
      var p = {};
      var nails = (!wet && s === 'kaya') || (!wet && s === 'ayrisma' && H <= 10 && !nbr) || (!wet && s === 'dolgu' && H <= 5 && !nbr);
      if (nails){
        p.type = 'nail';
        p.sp = s === 'kaya' ? 2 : s === 'ayrisma' ? 1.75 : 1.5;
        p.L = Math.max(s === 'kaya' ? 3 : 4, Math.round(H * (s === 'kaya' ? .5 : s === 'ayrisma' ? .7 : .8)));
        p.rows = [];
        for (var d = 1; d <= H - .7; d += p.sp) p.rows.push(d);
        p.sys = (s === 'kaya' ? 'Kaya çivili şev' : 'Zemin çivili şev') + ' ve hasırlı püskürtme beton';
        p.norms = 'TS EN 14490 · TS EN 14487';
        p.facts = [
          ['Çivi sırası', p.rows.length + ' sıra (' + fmt(p.sp) + ' m arayla)'],
          ['Çivi boyu', 'yaklaşık ' + p.L + ' m'],
          ['Yüzey kaplama', 'hasırlı shotcrete (şaptirik)']
        ];
        p.teams = 'rok delgi ve zemin çivisi, püskürtme beton';
      } else {
        p.type = 'pile';
        p.emb = Math.max(3, Math.round(H * (s === 'kaya' ? .3 : wet ? .48 : .4)));
        p.rows = [];
        if (H > 4.5) for (var d2 = 2.2; d2 <= H - 1.5; d2 += 3) p.rows.push(d2);
        p.L = Math.round(H * .45 + (wet ? 7 : 6));
        p.pileDia = H <= 8 ? 'Ø65 cm (ön fikir)' : H <= 15 ? 'Ø80 cm (ön fikir)' : 'Ø100–120 cm (ön fikir)';
        p.sys = p.rows.length
          ? (wet ? 'Bitişik veya kesişen fore kazık ve ' : 'Fore kazıklı iksa ve ') + p.rows.length + ' sıra öngermeli ankraj'
          : (wet ? 'Bitişik veya kesişen konsol fore kazık' : 'Konsol fore kazıklı iksa');
        p.norms = p.rows.length ? 'TS EN 1536 · TS EN 1537 · TS EN 14487' : 'TS EN 1536 · TS EN 14487';
        p.facts = [
          ['Kazık boyu', 'yaklaşık ' + Math.round(H + p.emb) + ' m'],
          ['Tahmini çap', p.pileDia]
        ];
        if (p.rows.length) p.facts.push(['Ankraj boyu', 'yaklaşık ' + p.L + ' m (kuşak kirişli)']);
        p.facts.push(['Yüzey kaplama', 'kazık arası püskürtme beton']);
        p.teams = 'fore kazık' + (p.rows.length ? ', rok delgi ve ankraj' : '') + ', püskürtme beton';
      }
      return p;
    }

    function addDefs(){
      var defs = el('defs', {});
      var pGrid = el('pattern', {id:'patGrid', width:'32', height:'32', patternUnits:'userSpaceOnUse'});
      pGrid.appendChild(el('path', {d:'M 32 0 L 0 0 0 32', fill:'none', stroke:'#115d82', 'stroke-width':'.7', opacity:'.12'}));
      defs.appendChild(pGrid);
      var p1 = el('pattern', {id:'patDolgu', width:'16', height:'16', patternUnits:'userSpaceOnUse'});
      p1.appendChild(el('path', {d:'M0 8h6M10 4h5M4 14h6', stroke:'#8b6e4e', 'stroke-width':'1.2', opacity:'.42'}));
      defs.appendChild(p1);
      var p2 = el('pattern', {id:'patAyr', width:'18', height:'18', patternUnits:'userSpaceOnUse'});
      p2.appendChild(el('path', {d:'M0 18L18 0M-4 4L4 -4M14 22L22 14', stroke:'#5d564c', 'stroke-width':'1', opacity:'.26'}));
      defs.appendChild(p2);
      var p3 = el('pattern', {id:'patKaya', width:'20', height:'20', patternUnits:'userSpaceOnUse'});
      p3.appendChild(el('path', {d:'M0 20L20 0M0 0L20 20', stroke:'#45423d', 'stroke-width':'1', opacity:'.24'}));
      defs.appendChild(p3);
      var pExc = el('pattern', {id:'patExc', width:'12', height:'12', patternUnits:'userSpaceOnUse'});
      pExc.appendChild(el('path', {d:'M0 12L12 0', stroke:'#cfd4d6', 'stroke-width':'1', opacity:'.45'}));
      defs.appendChild(pExc);
      svg.appendChild(defs);
    }

    var first = true;
    function draw(){
      var H = parseFloat(depth.value), s = soil(), nbr = nb.checked, wet = gw.checked;
      var P = plan(H, s, nbr, wet);
      out.textContent = fmt(H) + ' m';
      document.getElementById('rng').style.setProperty('--p', ((H - 3) / 27 * 100) + '%');
      legYass.style.display = wet ? 'inline-flex' : 'none';

      var top = 148, wall = 452;
      var full = H + (P.type === 'pile' ? P.emb : 1.8);
      var k = Math.min(22, (625 - top) / full);
      var Y = function(m){ return top + m * k; };

      while (svg.lastChild && svg.lastChild.nodeName !== 'title') svg.removeChild(svg.lastChild);
      addDefs();
      svg.appendChild(el('rect', {x:0, y:0, width:800, height:top, fill:'url(#patGrid)'}));

      var cols = {dolgu:['#c3a47d','#b0916b','#9e805c'], ayrisma:['#c3a47d','#a59a86','#8f8677'], kaya:['#c3a47d','#9e9990','#837f78']}[s];
      var pats = {dolgu:['patDolgu','patDolgu','patDolgu'], ayrisma:['patDolgu','patAyr','patKaya'], kaya:['patDolgu','patAyr','patKaya']}[s];
      var bands = s === 'dolgu' ? [0, .44, .78] : s === 'ayrisma' ? [0, 3 / full, .55] : [0, 1.5 / full, .3];
      for (var b = 0; b < 3; b++){
        var y0 = top + bands[b] * full * k, y1 = b < 2 ? top + bands[b + 1] * full * k : 650;
        svg.appendChild(el('rect', {x:0, y:y0, width:800, height:y1 - y0, fill:cols[b]}));
        svg.appendChild(el('rect', {x:0, y:y0, width:800, height:y1 - y0, fill:'url(#' + pats[b] + ')'}));
      }

      svg.appendChild(el('rect', {x:wall, y:top, width:800 - wall, height:H * k, fill:'#f4f3ef'}));
      svg.appendChild(el('rect', {x:wall, y:top, width:800 - wall, height:H * k, fill:'url(#patExc)'}));
      svg.appendChild(el('rect', {x:0, y:top - 6, width:wall, height:6, fill:'#0e1418'}));
      svg.appendChild(el('text', {x:wall + 18, y:top - 15}, 'Sokak kotu ±0,00'));

      if (nbr){
        svg.appendChild(el('rect', {x:76, y:top - 114, width:246, height:108, rx:5, fill:'#ffffff', stroke:'#b8c6cc', 'stroke-width':'1.5'}));
        for (var r2 = 0; r2 < 2; r2++) for (var w = 0; w < 4; w++) svg.appendChild(el('rect', {x:98 + w * 56, y:top - 98 + r2 * 46, width:28, height:25, rx:3, fill:'#d8ebf5'}));
        svg.appendChild(el('rect', {x:76, y:top, width:246, height:Math.min(2.6 * k, 58), fill:'#e8e5de', stroke:'#8b8375', 'stroke-width':'1', opacity:'.88'}));
        svg.appendChild(el('text', {x:80, y:top - 124}, 'Komşu yapı ve parsel'));
      }

      var yassLabel = null;
      if (wet){
        var gwDepth = Math.min(H - 1.2, Math.max(2.2, H * .32));
        var gy = Y(gwDepth);
        svg.appendChild(el('rect', {x:0, y:gy, width:wall - 18, height:650 - gy, fill:'#1c80b3', opacity:'.14'}));
        svg.appendChild(el('line', {x1:0, y1:gy, x2:wall - 18, y2:gy, stroke:'#1c80b3', 'stroke-width':'2.5', 'stroke-dasharray':'9 6'}));
        yassLabel = el('g', {});
        yassLabel.appendChild(el('rect', {x:14, y:gy - 36, width:206, height:30, rx:7, fill:'rgba(255,255,255,.96)', stroke:'#9ecbe2', 'stroke-width':'1.2'}));
        yassLabel.appendChild(el('polygon', {points:'26,' + (gy - 25) + ' 36,' + (gy - 25) + ' 31,' + (gy - 15), fill:'#1c80b3'}));
        yassLabel.appendChild(el('text', {x:44, y:gy - 14, fill:'#0f5275'}, 'YASS −' + fmt(gwDepth) + ' m'));
      }

      var face = wall;
      if (P.type === 'pile'){
        svg.appendChild(el('rect', {x:wall - 20, y:top, width:20, height:(H + P.emb) * k, fill:'#56646b'}));
        svg.appendChild(el('rect', {x:wall - 26, y:top, width:26, height:13, rx:2, fill:'#0e1418'}));
        svg.appendChild(el('text', {x:wall - 30, y:Math.min(636, Y(H + P.emb) + 4), 'text-anchor':'end'}, 'Kazık ucu −' + fmt(H + P.emb) + ' m'));
      } else {
        svg.appendChild(el('rect', {x:wall - 8, y:top, width:8, height:H * k, fill:'#56646b'}));
      }

      var ang = (P.type === 'pile' ? 15 : 10) * Math.PI / 180;
      P.rows.forEach(function(d, idx){
        var x0 = face - (P.type === 'pile' ? 20 : 8), y0 = Y(d), len = P.L * k;
        var x1 = x0 - Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
        var Ltot = Math.hypot(x1 - x0, y1 - y0);
        var line = el('line', {x1:x0, y1:y0, x2:x1, y2:y1, stroke:'#115d82', 'stroke-width':3, class:'anc'});
        svg.appendChild(line);
        var frac = P.type === 'pile' ? .55 : 0;
        var bx = x0 - Math.cos(ang) * len * frac, by = y0 + Math.sin(ang) * len * frac;
        var bond = el('line', {x1:bx, y1:by, x2:x1, y2:y1, stroke:'#2b86b5', 'stroke-width':P.type === 'pile' ? 9.5 : 5.5, 'stroke-linecap':'round', class:'anc'});
        svg.appendChild(bond);
        svg.appendChild(el('rect', {x:face - 2, y:y0 - 9, width:14, height:18, rx:2, fill:'#0e1418'}));
        svg.appendChild(el('rect', {x:face + 9, y:y0 - 5, width:7, height:10, rx:1, fill:'#58afdb'}));
        if (!reduce && !first) [line, bond].forEach(function(l){
          l.style.strokeDasharray = Ltot; l.style.strokeDashoffset = Ltot;
          requestAnimationFrame(function(){ requestAnimationFrame(function(){ l.style.transitionDelay = (idx * 30) + 'ms'; l.style.strokeDashoffset = 0; }); });
        });
      });

      svg.appendChild(el('rect', {x:wall, y:Y(H) - 4, width:800 - wall, height:4, fill:'#0e1418'}));
      svg.appendChild(el('text', {x:wall + 18, y:Y(H) - 14}, 'Kazı tabanı −' + fmt(H) + ' m'));
      var stepM = H > 18 ? 5 : H > 8 ? 3 : 1;
      for (var m = stepM; m < H; m += stepM){
        svg.appendChild(el('rect', {x:762, y:Y(m) - 1.5, width:18, height:3, fill:'#8a8172'}));
        svg.appendChild(el('text', {x:754, y:Y(m) + 5, 'text-anchor':'end'}, '−' + m + ' m'));
      }

      var soilName = {dolgu:'Dolgu ve kil', ayrisma:'Ayrışmış kaya', kaya:'Sağlam kaya'}[s];
      svg.appendChild(el('text', {x:22, y:Math.min(634, Y(full * .86))}, soilName));
      if (yassLabel) svg.appendChild(yassLabel);

      document.getElementById('sys').textContent = P.sys;
      document.getElementById('normTag').textContent = P.norms;
      var dl = document.getElementById('facts'); dl.innerHTML = '';
      P.facts.forEach(function(f){
        dl.appendChild(Object.assign(document.createElement('dt'), {textContent:f[0]}));
        dl.appendChild(Object.assign(document.createElement('dd'), {textContent:f[1]}));
      });
      if (wet){
        waterNote.classList.add('show');
        waterNote.textContent = 'Yüksek yeraltı suyu notu: Geçici çelik muhafaza borusu, drenaj ve barbakan detayları ile gerekirse kesişen kazık veya jet grout geçirimsizlik perdesi değerlendirilir.';
      } else {
        waterNote.classList.remove('show');
      }
      document.getElementById('teams').textContent = 'Çalışacak ekipler: ' + P.teams + '.';

      lastSummary = 'Merhaba, yaklaşık ' + fmt(H) + ' m derinliğinde, ' + soilName.toLowerCase() + ' zeminde'
        + (nbr ? ', komşu yapılı' : '') + (wet ? ', yeraltı suyu yüksek' : '')
        + ' bir kazı için keşif ve teklif istiyoruz. (Ön kesit aracı: ' + P.sys + ')';
      document.getElementById('ask').href = 'https://api.whatsapp.com/send?phone=905435339269&text=' + encodeURIComponent(lastSummary);
      first = false;
    }

    function clearPresets(){ presetBtns.forEach(function(b){ b.classList.remove('active'); }); }
    depth.addEventListener('input', function(){ clearPresets(); draw(); });
    document.querySelectorAll('input[name=soil]').forEach(function(r){ r.addEventListener('change', function(){ clearPresets(); draw(); }); });
    nb.addEventListener('change', function(){ clearPresets(); draw(); });
    gw.addEventListener('change', function(){ clearPresets(); draw(); });
    var copyPlanBtn = document.getElementById('copyPlan');
    if (copyPlanBtn) copyPlanBtn.addEventListener('click', function(){ copyText(lastSummary, 'Kesit özeti panoya kopyalandı.'); });
    draw();
  }

  /* Quick WhatsApp brief form */
  var briefForm = document.getElementById('briefForm');
  if (briefForm){
    briefForm.addEventListener('submit', function(){
      var loc = document.getElementById('bLoc').value.trim();
      var svc = document.getElementById('bSvc').value;
      var note = document.getElementById('bNote').value.trim();
      var lines = ['Merhaba Emek Zemin,', 'Proje için keşif ve teklif almak istiyoruz.'];
      if (loc) lines.push('Konum / İlçe: ' + loc);
      lines.push('Hizmet: ' + svc);
      if (note) lines.push('Not: ' + note);
      var url = 'https://api.whatsapp.com/send?phone=905435339269&text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
      notify('WhatsApp mesajınız hazırlandı.');
    });
  }
})();
