// Notification-only worker: no caching of private school pages or responses.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{
for(const name of await caches.keys())if(/tatil|talilm|school/i.test(name))await caches.delete(name);
await self.clients.claim();
})()));
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{
const url=new URL('pages/shaxmat.html#olimpiada',self.registration.scope).href;
const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
for(const client of windows){if(client.url.startsWith(self.registration.scope)){await client.focus();await client.navigate(url);return}}
await self.clients.openWindow(url);
})())});
