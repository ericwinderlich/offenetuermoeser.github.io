// Die Rallye ist umgezogen nach https://offenetuermoeser.github.io/
// Dieser Service Worker ersetzt den alten, räumt dessen Speicher ab, meldet sich ab
// und lädt offene Seiten neu, damit sie zur neuen Adresse weiterleiten.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
  })());
});
