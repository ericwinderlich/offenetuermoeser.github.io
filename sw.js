/*
  Service Worker: Beim ersten Öffnen wird die ganze Rallye in den Speicher geladen, danach läuft sie ohne Internet.
  Seite zuerst vom Server (nach 3 s oder offline aus dem Cache), alle anderen Dateien aus dem Cache.
  CACHE und ?v=N erhöht scripts/bump.js (npm run bump).
*/
const CACHE = 'rallye-v15';
const DATEIEN = [
  './', 'index.html',
  'style.css?v=15', 'ruhig.js?v=15', 'stationen.js?v=15', 'logik.js?v=15', 'stempel.js?v=15', 'scanner.js?v=15', 'app.js?v=15',
  'lib/jsQR.js?v=15', 'manifest.json?v=15', 'icon.svg?v=15', 'icon-180.png?v=15',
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
    e.respondWith((async () => {
      try {
        const antwort = await Promise.race([
          fetch(anfrage, { cache: 'no-cache' }),   // nie die Seite aus dem Browser-Zwischenspeicher, sonst bleibt eine alte Version hängen
          new Promise((_, nein) => setTimeout(() => nein(new Error('langsam')), 3000)),
        ]);
        if (istApp && antwort.ok) (await caches.open(CACHE)).put('index.html', antwort.clone());
        return antwort;
      } catch {
        return (istApp ? await caches.match('index.html') : await caches.match(anfrage)) || Response.error();
      }
    })());
    return;
  }

  e.respondWith(caches.match(anfrage).then(r => r || fetch(anfrage)));
});
