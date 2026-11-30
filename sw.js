const CACHE='holdfast-v10';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.startsWith('holdfast-v')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const isPage=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html');
 if(isPage){
  // network first so updates apply on the next open; cached copy when offline or slow
  e.respondWith(new Promise(resolve=>{
   let done=false;
   const fallback=()=>caches.match('./index.html').then(r=>{if(!done&&r){done=true;resolve(r);}});
   const t=setTimeout(fallback,3500);
   fetch(e.request).then(r=>{clearTimeout(t);if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));}if(!done){done=true;resolve(r);}}).catch(()=>{clearTimeout(t);caches.match('./index.html').then(r=>{if(!done){done=true;resolve(r||Response.error());}});});
  }));
  return;
 }
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
  const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;}).catch(()=>hit);
  return hit||net;
 }));
});
