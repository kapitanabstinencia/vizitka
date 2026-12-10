// Appka Kapitána (PWA): zaregistruje service worker a v členskej sekcii ukáže, ako si appku dať do mobilu aj do počítača
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  var box = document.getElementById('appkaBox');
  if (!box) return;
  var ua = navigator.userAgent;
  var vAppke = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var mobil = iOS || /Android|Mobi/.test(ua);
  var KLUC = 'ka_appka_skryt' + location.pathname;
  // Skryť platí 30 dní, potom sa box ukáže znova (napr. keď si niekto appku zmazal)
  function skryte() { try { var t = +localStorage.getItem(KLUC); return t > 1 && Date.now() - t < 30 * 864e5; } catch (e) { return false; } }
  if (skryte()) return;
  var NAZOV = box.dataset.text || 'Výzva ako appka';
  var ZDIELAT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="display:inline-block;vertical-align:-3px;margin:0 2px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';
  var vyzva = null; // ponuka prehliadača na inštaláciu (Chrome, Edge), ak ju dá

  function riadok(ikona, nadpis, obsah) {
    return '<div style="display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start">' +
      '<span aria-hidden="true" style="font-size:22px;line-height:1.2">' + ikona + '</span>' +
      '<div style="display:grid;gap:8px"><b>' + nadpis + '</b>' + obsah + '</div></div>';
  }
  var t = function (s) { return '<span style="color:var(--muted);font-weight:400">' + s + '</span>'; };

  function vykresli() {
    var tlacidlo = vyzva ? '<button class="btn btn-primary small" type="button" data-instaluj style="justify-self:start">Nainštalovať</button>' : '';
    var doMobilu, doPC;
    if (mobil) {
      doMobilu = iOS
        ? t('V Safari ťukni na <b>Zdieľať</b> ' + ZDIELAT + ' a potom na <b>Pridať na plochu</b>.')
        : (tlacidlo || t('V Chrome ťukni vpravo hore na <b>⋮</b> a potom na <b>Pridať na plochu</b> alebo <b>Inštalovať aplikáciu</b>.'));
      doPC = t('Na počítači otvor <b>kapitanabstinencia.sk</b> v Chrome alebo Edge, prihlás sa a klikni tu na <b>Nainštalovať</b>.');
    } else {
      doPC = tlacidlo || t('V Chrome alebo Edge klikni v adresnom riadku vpravo na ikonku <b>Inštalovať</b>, alebo v menu <b>⋮</b> zvoľ <b>Inštalovať aplikáciu</b>.');
      doMobilu = t('V mobile otvor <b>kapitanabstinencia.sk</b>, prihlás sa a tu ťukni na <b>Nainštalovať</b>. Na iPhone v Safari: <b>Zdieľať</b> → <b>Pridať na plochu</b>.');
    }
    // V nainštalovanej appke netreba radiť, ako si ju nainštalovať na tom istom zariadení
    var riadky = [];
    if (!(vAppke && mobil)) riadky.push(riadok('📱', 'Do mobilu', doMobilu));
    if (!(vAppke && !mobil)) riadky.push(riadok('💻', 'Do počítača', doPC));
    box.innerHTML = '<div class="card" style="padding:clamp(18px,3vw,24px);display:grid;gap:16px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><b style="font-size:17px">📲 ' + NAZOV + '</b>' +
      '<button class="btn small" type="button" data-skryt>Skryť</button></div>' + riadky.join('') + '</div>';
    box.querySelector('[data-skryt]').onclick = function () { try { localStorage.setItem(KLUC, String(Date.now())); } catch (e) {} box.innerHTML = ''; };
    var b = box.querySelector('[data-instaluj]');
    if (b) b.onclick = function () {
      vyzva.prompt();
      vyzva.userChoice.then(function (v) { if (v.outcome === 'accepted') { vyzva = null; vykresli(); } });
    };
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); vyzva = e; vykresli(); });
  window.addEventListener('appinstalled', function () {
    vyzva = null; vykresli();
    if (window.KA) KA.toast('Appka je nainštalovaná. Nájdeš ju na ploche ✓');
  });
  vykresli();
})();
