const CACHE_NAME = 'tatil-online-v5';
const ASSETS = [
  './','./index.html','./admin.html','./css/style.css','./js/data.js','./js/app.js','./js/admin.js',
  './pages/sinflar.html','./pages/sinf.html','./pages/oqituvchilar.html','./pages/reyting.html',
  './pages/kitobxonlik.html','./pages/vazifalar.html','./pages/elonlar.html','./pages/shaxmat.html','./manifest.json'
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS)).catch(console.error));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(resp=>resp||fetch(e.request).then(res=>{if(res.ok)caches.open(CACHE_NAME).then(c=>c.put(e.request,res.clone()));return res}).catch(()=>caches.match('./index.html'))))});
