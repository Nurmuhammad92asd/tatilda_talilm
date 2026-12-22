// Retire the legacy cache-first service worker; never retain account pages or rosters.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for(const key of await caches.keys()) if (/tatil|talilm|school/i.test(key)) await caches.delete(key);
  await self.clients.claim();
  await self.registration.unregister();
})()));
