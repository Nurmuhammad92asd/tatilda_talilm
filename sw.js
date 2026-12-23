// Retire the legacy cache-first worker so old login pages and private data are not retained.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (/tatil|talilm|school/i.test(name)) await caches.delete(name);
  }
  await self.clients.claim();
  await self.registration.unregister();
})()));
