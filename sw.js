// Bewaart het spel op het apparaat, zodat het ook zonder internet start.
// Verander dit nummer bij elke nieuwe versie, dan wordt alles vernieuwd.
const VERSIE = 'blokkenwereld-v3';
const BESTANDEN = ['./', 'index.html', 'game.js', 'three.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(namen => Promise.all(namen.filter(n => n !== VERSIE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
// Eerst de opgeslagen versie (snel en offline), op de achtergrond verversen
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(opgeslagen => {
    const nieuw = fetch(e.request).then(r => {
      if (r.ok) { const kopie = r.clone(); caches.open(VERSIE).then(c => c.put(e.request, kopie)); }
      return r;
    }).catch(() => opgeslagen);
    return opgeslagen || nieuw;
  }));
});
