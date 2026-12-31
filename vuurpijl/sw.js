// Eerst het netwerk, zonder verbinding de bewaarde versie
const C='vuurpijl-1',F=['./', 'baksteen-n.webp', 'baksteen.webp', 'hout-n.webp', 'hout.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'index.html', 'kern.js', 'kool-e.webp', 'kool-n.webp', 'kool.webp', 'leer-n.webp', 'leer.webp', 'manifest.webmanifest', 'montserrat.woff2', 'notokhmer.woff2', 'steen-n.webp', 'steen.webp', 'tempel-n.webp', 'tempel.webp', 'three.min.js', 'wereld.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vuurpijl-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
