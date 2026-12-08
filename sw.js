// AWTD Meta Calculator service worker: works offline once opened, picks up updates when online.
const CACHE="awtd-meta-v3.2.5";
const CORE=["./","./index.html","./manifest.webmanifest","./icon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-180.png","./keyart/00.webp","./keyart/00-s.webp","./keyart/01.webp","./keyart/01-s.webp","./keyart/02.webp","./keyart/02-s.webp","./keyart/03.webp","./keyart/03-s.webp","./keyart/04.webp","./keyart/04-s.webp","./keyart/05.webp","./keyart/05-s.webp","./keyart/06.webp","./keyart/06-s.webp","./keyart/07.webp","./keyart/07-s.webp","./keyart/08.webp","./keyart/08-s.webp","./keyart/09.webp","./keyart/09-s.webp","./keyart/10.webp","./keyart/10-s.webp","./keyart/11.webp","./keyart/11-s.webp","./keyart/12.webp","./keyart/12-s.webp","./keyart/13.webp","./keyart/13-s.webp","./keyart/14.webp","./keyart/14-s.webp","./keyart/15.webp","./keyart/15-s.webp","./keyart/16.webp","./keyart/16-s.webp","./keyart/17.webp","./keyart/17-s.webp","./art/00.webp","./art/01.webp","./art/02.webp","./art/03.webp","./art/04.webp","./art/05.webp","./art/06.webp","./art/07.webp","./art/08.webp","./art/09.webp","./art/10.webp","./art/11.webp","./art/12.webp"];
self.addEventListener("install",e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const url=new URL(r.url);
  if(url.origin!==location.origin) return; // fonts, wiki images: straight to network
  if(r.mode==="navigate"||url.pathname.endsWith("index.html")||url.pathname.endsWith("/")){
    // network first so new versions arrive, cache fallback for offline
    e.respondWith(fetch(r,{cache:"no-store"}).then(res=>{ const cp=res.clone(); caches.open(CACHE).then(c=>c.put("./index.html",cp)); return res; }).catch(()=>caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{ if(res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })));
});
