/* Prémiová vrstva: pohyb pri posúvaní, živý úvod, počítadlo, detaily na tlačidlách */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var root = document.documentElement, body = document.body;
  body.classList.add('prem');

  var hero = document.querySelector('.hero-kapitan');
  var fig = hero && hero.querySelector('.kapitan-fig');
  var bg = hero && hero.querySelector('.hero-bg');
  var textCol = hero && hero.querySelector('.wrap > div');

  /* --- 2. Svetlo za Kapitánom --- */
  if (fig) { var halo = document.createElement('div'); halo.className = 'prem-halo'; fig.insertBefore(halo, fig.firstChild); }

  /* --- 3. Počítadlo abstinencie naživo --- */
  var OD = new Date(2014, 0, 25, 0, 0, 0); // Kamil abstinuje od 25. 1. 2014
  var note = hero && hero.querySelector('.hero-note');
  if (note) {
    var live = document.createElement('p');
    live.className = 'prem-live';
    live.setAttribute('aria-label', 'Ako dlho abstinujem');
    live.innerHTML = '<span class="dot" aria-hidden="true"></span><span>Triezvy už</span> <span><b class="r"></b> rokov</span> · <span><b class="d"></b> dní</span> · <span><b class="h"></b> h</span> · <span><b class="m"></b> min</span> · <span><b class="s"></b> s</span>';
    var za = hero.querySelector('.hero-blizki') || note;
    za.parentNode.insertBefore(live, za.nextSibling);
    var el = {}; ['r', 'd', 'h', 'm', 's'].forEach(function (k) { el[k] = live.querySelector('b.' + k); });
    var tik = function () {
      var now = new Date(), r = now.getFullYear() - OD.getFullYear();
      var vyrocie = new Date(OD); vyrocie.setFullYear(OD.getFullYear() + r);
      if (vyrocie > now) { r--; vyrocie.setFullYear(OD.getFullYear() + r); }
      var sek = Math.floor((now - vyrocie) / 1000);
      var d = Math.floor(sek / 86400); sek %= 86400;
      var h = Math.floor(sek / 3600); sek %= 3600;
      var m = Math.floor(sek / 60), s = sek % 60;
      el.r.textContent = r; el.d.textContent = d;
      el.h.textContent = String(h).padStart(2, '0'); el.m.textContent = String(m).padStart(2, '0');
      el.s.textContent = String(s).padStart(2, '0');
      if (!reduce) { el.s.classList.remove('tik'); void el.s.offsetWidth; el.s.classList.add('tik'); }
    };
    tik(); setInterval(tik, 1000);
  }

  /* --- 1. Nadpisy sa odkrývajú po slovách --- */
  function rozdel(h) {
    var n = 0;
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'), i = document.createElement('span');
            o.className = 'pw'; i.textContent = w; i.style.setProperty('--w', n++);
            if (/ď$/.test(w)) o.style.marginRight = '.1em'; // mäkčeň prečnieva do medzery
            o.appendChild(i); frag.appendChild(o);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && c.tagName !== 'SVG') walk(c);
      });
    })(h);
    h.classList.add('prem-split');
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var heads = document.querySelectorAll('main h1, main h2');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target;
        requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('pw-go'); }); });
        io.unobserve(t);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    heads.forEach(function (h) { rozdel(h); io.observe(h); });
  }

  /* --- Ukazovateľ prečítania a parallax v úvode --- */
  var bar = document.createElement('div'); bar.className = 'prem-bar'; body.appendChild(bar);
  var tl = document.querySelector('#cesta .timeline-v'), line;
  if (tl) { line = document.createElement('div'); line.className = 'prem-line'; tl.insertBefore(line, tl.firstChild); }
  var queued = false;
  function frame() {
    queued = false;
    var y = window.scrollY, vh = window.innerHeight, max = root.scrollHeight - vh;
    cesta();
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0).toFixed(4) + ')';
    if (!reduce && hero && y < vh * 1.3) {
      if (fig) fig.style.transform = 'translate3d(0,' + (y * 0.16).toFixed(1) + 'px,0)';
      if (bg) bg.style.transform = 'translate3d(0,' + (y * 0.35).toFixed(1) + 'px,0)';
      if (textCol && window.innerWidth > 900) { textCol.style.transform = 'translate3d(0,' + (y * 0.06).toFixed(1) + 'px,0)'; textCol.style.opacity = Math.max(0, 1 - y / (vh * 1.1)).toFixed(3); }
    }
  }
  function cesta() {
    if (!tl) return;
    var vh = window.innerHeight, r = tl.getBoundingClientRect(), mark = vh * 0.62;
    var p = reduce ? 1 : Math.min(1, Math.max(0, (mark - r.top) / r.height));
    tl.style.setProperty('--p', p.toFixed(4));
    tl.querySelectorAll('li').forEach(function (li) { li.classList.toggle('lit', reduce || li.getBoundingClientRect().top + 10 < mark); });
  }
  function onScroll() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  /* --- 12 týždňov: keď vidno všetky, obehne ich zlaté svetlo a týždne sa po jednom rozsvietia (raz) --- */
  var voy = document.getElementById('voyage');
  if (voy && !reduce && voy.animate) {
    var kolo = function () {
      var NS = 'http://www.w3.org/2000/svg', obal = voy.parentNode, o = obal.getBoundingClientRect(), v = voy.getBoundingClientRect();
      var mob = window.innerWidth <= 700, m = mob ? 6 : 14, r = 16;
      var x1 = v.left - o.left - m, x2 = v.right - o.left + m, y1 = v.top - o.top - m, y2 = v.bottom - o.top + m;
      x1 = Math.max(x1, 3 - o.left); x2 = Math.min(x2, document.documentElement.clientWidth - 3 - o.left); // na mobile nech čiara nevytŕča z obrazovky
      // začína pri červenej guľôčke: na jej strane a v jej výške
      var bod = document.querySelector('.snake .dot'), b = bod && bod.getBoundingClientRect();
      var vpravo = !b || b.left > window.innerWidth / 2, y0 = b ? b.top + b.height / 2 - o.top : y1 + 40;
      y0 = Math.min(y2 - r - 4, Math.max(y1 + r + 4, y0));
      var a = vpravo ? x2 : x1, c = vpravo ? x1 : x2, s = vpravo ? -1 : 1;
      var d = 'M' + a + ' ' + y0 + ' L' + a + ' ' + (y2 - r) + ' Q' + a + ' ' + y2 + ' ' + (a + s * r) + ' ' + y2 +
        ' L' + (c - s * r) + ' ' + y2 + ' Q' + c + ' ' + y2 + ' ' + c + ' ' + (y2 - r) + ' L' + c + ' ' + (y1 + r) +
        ' Q' + c + ' ' + y1 + ' ' + (c - s * r) + ' ' + y1 + ' L' + (a + s * r) + ' ' + y1 + ' Q' + a + ' ' + y1 + ' ' + a + ' ' + (y1 + r) + ' Z';
      var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'kolo'); svg.setAttribute('aria-hidden', 'true');
      var cesta = function (trieda, dash) {
        var p = document.createElementNS(NS, 'path'); p.setAttribute('class', trieda); p.setAttribute('d', d);
        p.setAttribute('pathLength', 1000); p.style.strokeDasharray = dash; svg.appendChild(p); return p;
      };
      var stopa = cesta('stopa', '1000 2000'), kometa = cesta('kometa', '90 3000'), gul = cesta('gulicka', '0.1 3000');
      obal.appendChild(svg);
      var T = 3600, e = { duration: T, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'backwards' };
      stopa.animate([{ strokeDashoffset: 1000, opacity: .8 }, { strokeDashoffset: 0, opacity: .8 }], e);
      stopa.animate([{ opacity: .8 }, { opacity: mob ? 0 : .35 }], { delay: T, duration: 1200, easing: 'ease-out', fill: 'forwards' });
      kometa.animate([{ strokeDashoffset: 90 }, { strokeDashoffset: -910 }], e);
      gul.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1000 }], e);
      [kometa, gul].forEach(function (p) { p.animate([{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .93 }, { opacity: 0 }], { duration: T }); });
      var wk = voy.querySelectorAll('.wk');
      wk.forEach(function (k, i) {
        var posl = i === wk.length - 1, del = 250 + i * 235, dl = posl ? 1700 : 1100;
        k.animate([
          { transform: 'scale(1)', filter: 'brightness(1)', boxShadow: '0 0 0 0 rgba(216,177,60,0)' },
          { transform: 'scale(' + (posl ? 1.02 : 1.045) + ')', filter: 'brightness(' + (posl ? 1.5 : 1.35) + ')', boxShadow: '0 14px 44px -12px rgba(216,177,60,' + (posl ? .6 : .45) + ')', offset: .4 },
          { transform: 'scale(1)', filter: 'brightness(1)', boxShadow: '0 0 0 0 rgba(216,177,60,0)' }
        ], { delay: del, duration: dl, easing: 'ease-in-out' });
        setTimeout(function () { k.classList.add('zlaty'); }, del + dl * .25);
      });
      // po otočení mobilu alebo zmene okna by čiara nesedela, týždne ostanú zlaté
      var sirka = window.innerWidth;
      window.addEventListener('resize', function () { if (window.innerWidth !== sirka) svg.style.display = 'none'; });
    };
    var vidno = function () {
      var v = voy.getBoundingClientRect(), vh = window.innerHeight;
      return v.top < vh * .6 && v.bottom > vh * .4 && (v.bottom < vh - 30 || v.top + v.height / 2 < vh * .5);
    };
    var caka = null, skus = function () {
      if (caka || !vidno()) return;
      voy.querySelectorAll('.wk').forEach(function (k) { k.classList.add('in'); });
      // počkaj, kým sa týždne zobrazia, a spusti len vtedy, ak na nich človek ostal
      caka = setTimeout(function () {
        caka = null;
        if (!vidno()) return;
        window.removeEventListener('scroll', skus); kolo();
      }, 900);
    };
    window.addEventListener('scroll', skus, { passive: true });
  }

  if (fine && !reduce) {
    /* --- 1. Mäkké posúvanie kolieskom myši --- */
    var cur = 0, tgt = 0, anim = false;
    var scrollable = function (n) {
      while (n && n !== body && n !== root) {
        var s = getComputedStyle(n);
        if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return true;
        n = n.parentElement;
      }
      return false;
    };
    var loop = function () {
      cur += (tgt - cur) * 0.09;
      if (Math.abs(tgt - cur) < 0.5) { cur = tgt; anim = false; root.style.scrollBehavior = ''; }
      window.scrollTo(0, cur);
      if (anim) requestAnimationFrame(loop);
    };
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollable(e.target)) return;
      e.preventDefault();
      if (!anim) { cur = tgt = window.scrollY; root.style.scrollBehavior = 'auto'; }
      var max = root.scrollHeight - window.innerHeight;
      tgt = Math.min(max, Math.max(0, tgt + e.deltaY * (e.deltaMode === 1 ? 40 : 1)));
      if (!anim) { anim = true; requestAnimationFrame(loop); }
    }, { passive: false });

    /* --- 6. Tlačidlá sa „prilepia“ k myši, balíky sa nakláňajú --- */
    document.addEventListener('pointermove', function (e) {
      var b = e.target.closest && e.target.closest('.btn');
      if (b) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.06).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.1).toFixed(1) + 'px)';
        b.onpointerleave = function () { b.style.transform = ''; };
      }
      var c = e.target.closest && e.target.closest('.price');
      if (c) {
        var cr = c.getBoundingClientRect();
        var rx = ((e.clientY - cr.top) / cr.height - 0.5) * -3, ry = ((e.clientX - cr.left) / cr.width - 0.5) * 3;
        c.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
        c.onpointerleave = function () { c.style.transform = ''; };
      }
    }, { passive: true });
  }
})();
