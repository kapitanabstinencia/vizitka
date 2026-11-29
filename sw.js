// Appka Kapitána: nič si nepamätá, stránky ide vždy čerstvé z webu. Bez internetu ukáže krátku správu.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<!doctype html><html lang="sk"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bez internetu</title>' +
      '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0A0B0D;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:24px">' +
      '<div><h1 style="font-size:24px">Si bez internetu</h1><p style="color:#aab">Výzva potrebuje pripojenie. Keď naskočí, obnov stránku.</p>' +
      '<button onclick="location.reload()" style="margin-top:12px;padding:12px 22px;border:0;border-radius:99px;background:#D33A44;color:#fff;font-weight:700;font-size:16px">Skúsiť znova</button></div></body></html>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }));
});
