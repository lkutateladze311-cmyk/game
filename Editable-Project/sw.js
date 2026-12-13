const cacheName='lumaline-4.0.0-'+self.registration.scope;
const assets='index.html style.css art.js scenery.js levels.js audio.js physics.js scene.js menu.js arcade.js community.js script.js icon.svg icon192.png icon512.png manifest.webmanifest LumaLine-Cover.webp'.split(' ').map(file=>new URL(file,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lumaline-')&&k.endsWith('-'+self.registration.scope)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=e.request.url===self.registration.scope?assets[0]:e.request.url;
  if(!assets.includes(url))return;
  e.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(url))||fetch(e.request)));
});
