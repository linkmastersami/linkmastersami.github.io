/* Tácticas Mágicas: abre el juego guardado en el aparato (también sin internet). La copia la cambia version.js cuando hay una versión nueva. */
const CAJA='tacticas-magicas',BASE=new URL('./',self.location.href).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.mode!=='navigate'||e.request.method!=='GET'||![BASE,BASE+'index.html'].includes(u.origin+u.pathname)) return;
  e.respondWith((async()=>{ const h=await (await caches.open(CAJA)).match(BASE).catch(()=>null); if(h&&!(+u.searchParams.get('v')>+h.headers.get('x-n'))) return h; try{ return await fetch(e.request); }catch(x){ if(h) return h; throw x; } })()); });
