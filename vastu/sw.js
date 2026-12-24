// Change this name with every release so phones pick up the new version.
const C='vastu-compass-1.4.0',F=['./','index.html','app.js','wmm.js','manifest.webmanifest','icon-192.png','icon-512.png','playfair.woff2','archivo.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vastu-compass-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.host);if(u.origin!==location.origin&&!font)return;
  e.respondWith(caches.open(C).then(async c=>{const h=await c.match(e.request,{ignoreSearch:!font});if(h)return h;const r=await fetch(e.request);if(font&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}))});
