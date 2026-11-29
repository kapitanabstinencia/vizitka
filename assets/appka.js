// Appka Kapitána (PWA): zaregistruje service worker a v členskej sekcii ponúkne inštaláciu na plochu
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  var box = document.getElementById('appkaBox');
  if (!box) return;
  var ua = navigator.userAgent;
  var vAppke = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  function skryte() { try { return localStorage.getItem('ka_appka_skryt' + location.pathname) === '1'; } catch (e) { return false; } }
  if (vAppke || skryte()) return;
  var TEXT = box.dataset.text || '📲 Výzva ako appka v mobile alebo na počítači, jedným ťuknutím.';
  var ZDIELAT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="display:inline-block;vertical-align:-3px;margin:0 2px"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>';

  function pas(text, tlacidla) {
    box.innerHTML = '<div class="helpstrip"><span>' + text + '</span><span style="display:flex;gap:8px;flex-wrap:wrap">' + tlacidla + '</span></div>';
    var n = box.querySelector('[data-neskor]');
    if (n) n.onclick = function () { try { localStorage.setItem('ka_appka_skryt' + location.pathname, '1'); } catch (e) {} box.innerHTML = ''; };
  }

  if (iOS) {
    pas((box.dataset.text ? TEXT.replace(/\.$/, '') + ':' : '📲 Výzva ako appka na ploche:') + ' v Safari ťukni na <b>Zdieľať</b> ' + ZDIELAT + ' a potom na <b>Pridať na plochu</b>.',
      '<button class="btn small" type="button" data-neskor>Skryť</button>');
    return;
  }
  // Android a počítač: prehliadač dá vedieť, že sa appka dá nainštalovať
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    var vyzva = e;
    pas(TEXT,
      '<button class="btn btn-primary small" type="button" data-instaluj>Nainštalovať appku</button><button class="btn small" type="button" data-neskor>Neskôr</button>');
    box.querySelector('[data-instaluj]').onclick = function () {
      vyzva.prompt();
      vyzva.userChoice.then(function (v) { if (v.outcome === 'accepted') box.innerHTML = ''; });
    };
  });
  window.addEventListener('appinstalled', function () {
    box.innerHTML = '';
    if (window.KA) KA.toast('Appka je nainštalovaná. Nájdeš ju na ploche ✓');
  });
})();
