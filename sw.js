const CACHE_NAME = 'qc-scan-v5-final';
const urlsToCache = [
  './index.html',
  './scan.html',
  './riwayat.html',
  './manifest.json',
  './logo.png',
  './html5-qrcode.min.js',
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(key => { if (key !== CACHE_NAME) return caches.delete(key); })
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(cached => {
      const fetchPromise = fetch(event.request).then(res => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
// TAMBAHAN - Tukang kirim otomatis
self.addEventListener('sync', (event) => {
  if (event.tag === 'kirim-antrian') {
    event.waitUntil(
      // Ngomong neng index.html: "Eh, sinyal wes bali, ndang kirim!"
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({ type: 'SYNC_KIRIM' });
        });
      })
    );
  }
});
