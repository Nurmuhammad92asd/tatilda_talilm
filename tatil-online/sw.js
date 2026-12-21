const CACHE_NAME = 'tatil-online-v1';
const ASSETS = [
  './',
  './index.html',
  './admin.html',
  './css/style.css',
  './js/data.js',
  './js/app.js',
  './js/admin.js',
  './pages/sinflar.html',
  './pages/sinf.html',
  './pages/oqituvchilar.html',
  './pages/reyting.html',
  './pages/kitobxonlik.html',
  './pages/vazifalar.html',
  './pages/elonlar.html',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(console.error)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(resp => {
      return resp || fetch(e.request).then(fetchResp => {
        return caches.open(CACHE_NAME).then(cache => {
          if (e.request.method === 'GET') cache.put(e.request, fetchResp.clone());
          return fetchResp;
        });
      }).catch(() => caches.match('./index.html'));
    })
  );
});
