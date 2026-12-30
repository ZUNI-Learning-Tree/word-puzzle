/* Curious Vocab offline support.
   Pages: always try the network first, so updates show right away; use the saved copy only when offline.
   Pictures and other files: show the saved copy, refresh it in the background. */
const CACHE='curious-vocab-v2';
const FILES=['./','index.html','manifest.webmanifest','logo-112.png','icon-192.png','icon-512.png','apple-touch-icon.png','favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const page=r.mode==='navigate'||(r.headers.get('accept')||'').includes('text/html');
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(page){
      try{const res=await fetch(r,{cache:'no-cache'});if(res.ok)c.put('index.html',res.clone());return res}
      catch(err){return (await c.match('index.html'))||(await c.match('./'))||Response.error()}
    }
    const hit=await c.match(r);
    const net=fetch(r).then(res=>{if(res.ok&&new URL(r.url).origin===location.origin)c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
