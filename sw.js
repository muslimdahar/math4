/* المسائل الواضحات — offline support. VERSION is replaced at build time so every update installs fresh. */
const VERSION='1797403810';
const CACHE='masail-'+VERSION;
const CORE=['./','index.html','lab.html','book.css','book.js','labs.js','cover-art.jpg','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-180.png'];
const FONT_CSS='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Crimson+Text:ital,wght@1,400;1,600&family=Tajawal:wght@800&display=swap';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(CORE);
  try{const r=await fetch(FONT_CSS);if(r.ok){await c.put(FONT_CSS,r.clone());const css=await r.text();
    const urls=[...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(m=>m[1]);
    await Promise.all(urls.map(u=>fetch(u,{mode:'cors'}).then(x=>x.ok&&c.put(u,x)).catch(()=>{})))}}catch(_){}
  await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE&&k.startsWith('masail-'))await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin){ /* network first, cache as fallback (offline) */
    e.respondWith((async()=>{const c=await caches.open(CACHE);
      try{const r=await fetch(req);if(r.ok)c.put(req.mode==='navigate'?(u.pathname.endsWith('lab.html')?'lab.html':'index.html'):u.pathname.endsWith('/')?'./':req,r.clone());return r}
      catch(_){return (await c.match(req,{ignoreSearch:true}))||(req.mode==='navigate'&&await c.match(u.pathname.endsWith('lab.html')?'lab.html':'index.html'))||Response.error()}})());return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ /* fonts: cache first */
    e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(req.url);if(hit)return hit;
      try{const r=await fetch(req);c.put(req.url,r.clone());return r}catch(_){return Response.error()}})())}});
