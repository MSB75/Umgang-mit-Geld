/* Service Worker: cache app and ARASAAC pictures for offline use */
const CACHE='geld-uebungen-v11-dice-screenfit';
const ARASAAC_CACHE='geld-arasaac-images-v2';
const FILES=[
 './','./index.html','./style.css','./source-data.js','./product-data.js','./arasaac.js','./app.js','./manifest.webmanifest','./.nojekyll',
 './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable.png','./icons/icon.svg',
 './assets/fussball.png','./assets/brezel.png','./assets/getraenkedose.png','./assets/smiley-anstecker.png','./assets/fruchtgummi-flaeschchen.png','./assets/schaumkuss.png','./assets/stiftebox.png',
 './assets/1-cent.png','./assets/2-cent.png','./assets/5-cent.png','./assets/10-cent.png','./assets/20-cent.png','./assets/50-cent.png',
 './assets/1-euro.png','./assets/2-euro.png','./assets/5-euro.png','./assets/10-euro.png','./assets/20-euro.png','./assets/50-euro.png'
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k!==ARASAAC_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(url.origin==='https://static.arasaac.org'){
   e.respondWith(caches.open(ARASAAC_CACHE).then(async cache=>{
      const saved=await cache.match(e.request);
      if(saved)return saved;
      const response=await fetch(e.request);
      if(response&& (response.ok||response.type==='opaque'))await cache.put(e.request,response.clone());
      return response;
   }));
   return;
 }
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
