/* Pawlk · service worker mínimo: permite instalar la app y abrir la carcasa sin conexión.
   Nunca guarda datos de la cuenta: solo archivos propios del sitio (red primero) y la librería de Supabase. */
const V='pawlk-v1',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 const own=u.origin===location.origin,lib=u.hostname==='cdn.jsdelivr.net'&&u.pathname.includes('/@supabase/supabase-js@');
 if(!own&&!lib)return;                                   // Supabase, fotos y demás: siempre a la red, sin tocar
 if(lib){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(r,c));return n})));return}
 e.respondWith(fetch(r).then(n=>{if(n.ok){const c=n.clone();caches.open(V).then(x=>x.put(r,c))}return n}).catch(()=>caches.match(r).then(h=>h||caches.match('index.html'))))});
