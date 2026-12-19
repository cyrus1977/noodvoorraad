// Bewaart de app op het toestel, zodat hij ook zonder internet opent.
// VERSION = gelijk aan APP_VERSION in index.html: bij élke wijziging beide één ophogen.
const VERSION = 3;
const PREFIX = 'noodvoorraad-';
const CACHE = PREFIX + 'v' + VERSION;

self.addEventListener('install', e => {
  // cache: 'reload' = altijd de nieuwste bestanden van de server, niet uit de browsercache.
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(['./', 'index.html'].map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Alleen eigen oude caches weggooien: andere apps op hetzelfde adres blijven met rust.
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Eerst het netwerk (zodat updates binnenkomen), anders de bewaarde versie.
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
