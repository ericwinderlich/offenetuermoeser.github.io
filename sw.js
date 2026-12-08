/*
  Service Worker: Beim ersten Öffnen wird die ganze Rallye in den Speicher geladen, danach läuft sie ohne Internet.
  App-Seite zuerst vom Server (nach 3 s oder offline aus dem Cache, falls dort schon da), andere Seiten aus dem Netz, Dateien aus dem Cache.
  CACHE und ?v=N erhöht scripts/bump.js (npm run bump).
*/
const CACHE = 'rallye-v29';
const DATEIEN = [
  './', 'index.html',
  'style.css?v=29', 'ruhig.js?v=29', 'stationen.js?v=29', 'logik.js?v=29', 'stempel.js?v=29', 'scanner.js?v=29', 'app.js?v=29',
  'lib/jsQR.js?v=29', 'manifest.json?v=29', 'icon.svg?v=29', 'icon-180.png?v=29',
  'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'fonts/archivo.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(namen => Promise.all(namen.filter(n => n.startsWith('rallye-') && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const anfrage = e.request;
  const url = new URL(anfrage.url);
  if (anfrage.method !== 'GET' || url.origin !== location.origin) return;

  if (anfrage.mode === 'navigate') {
    const istApp = /\/(index\.html)?$/.test(url.pathname);
    // Andere Seiten (Einreichen, Drucken) ganz normal aus dem Netz, nur offline aus dem Cache
    if (!istApp) {
      e.respondWith(fetch(anfrage, { cache: 'no-cache' }).catch(async () => (await caches.match(anfrage)) || Response.error()));
      return;
    }
    // App: frisch vom Server (nie aus dem Browser-Zwischenspeicher, sonst bleibt eine alte Version hängen).
    // Dauert das länger als 3 s und die App liegt schon im Cache, sofort die gespeicherte nehmen.
    // Liegt noch nichts im Cache, weiter auf das Netz warten. Nie einen Fehler zeigen, nur weil das Netz langsam ist.
    e.respondWith((async () => {
      const netz = fetch(anfrage, { cache: 'no-cache' }).then(async antwort => {
        if (antwort.ok) (await caches.open(CACHE)).put('index.html', antwort.clone());
        return antwort;
      });
      const gespeichert = await caches.match('index.html');
      if (!gespeichert) return netz;
      const langsam = new Promise(ja => setTimeout(() => ja(gespeichert), 3000));
      return Promise.race([netz.catch(() => gespeichert), langsam]);
    })());
    return;
  }

  e.respondWith(caches.match(anfrage).then(r => r || fetch(anfrage)));
});
