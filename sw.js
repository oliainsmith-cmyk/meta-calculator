const CACHE="awtd-meta-v6.11.0";
const CORE=["./","./index.html","./manifest.webmanifest","./icon.svg","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/icon-180.png","./wiki-icons.js"];
// v6.11.0: pictures and fonts live in their own cache that is KEPT across app updates, so portraits/keyart do not re-download and pop in after every release. Picture files are never overwritten in place (a changed picture gets a new name), so cached copies never go stale.
const IMG="awtd-img-v1", IMG_MAX=1200;
const KEYART=["./keyart/00.webp", "./keyart/00-s.webp", "./keyart/01.webp", "./keyart/01-s.webp", "./keyart/02.webp", "./keyart/02-s.webp", "./keyart/03.webp", "./keyart/03-s.webp", "./keyart/04.webp", "./keyart/04-s.webp", "./keyart/05.webp", "./keyart/05-s.webp", "./keyart/06.webp", "./keyart/06-s.webp", "./keyart/07.webp", "./keyart/07-s.webp", "./keyart/08.webp", "./keyart/08-s.webp", "./keyart/09.webp", "./keyart/09-s.webp", "./keyart/10.webp", "./keyart/10-s.webp", "./keyart/11.webp", "./keyart/11-s.webp", "./keyart/12.webp", "./keyart/12-s.webp", "./keyart/13.webp", "./keyart/13-s.webp", "./keyart/14.webp", "./keyart/14-s.webp", "./keyart/15.webp", "./keyart/15-s.webp", "./keyart/16.webp", "./keyart/16-s.webp", "./keyart/17.webp", "./keyart/17-s.webp", "./keyart/18.webp", "./keyart/18-s.webp", "./keyart/19.webp", "./keyart/19-s.webp", "./keyart/20.webp", "./keyart/20-s.webp", "./keyart/21.webp", "./keyart/21-s.webp", "./keyart/22.webp", "./keyart/22-s.webp", "./keyart/23.webp", "./keyart/23-s.webp", "./keyart/24.webp", "./keyart/24-s.webp", "./keyart/25.webp", "./keyart/25-s.webp", "./keyart/26.webp", "./keyart/26-s.webp", "./keyart/27.webp", "./keyart/27-s.webp", "./keyart/28.webp", "./keyart/28-s.webp", "./keyart/29.webp", "./keyart/29-s.webp", "./keyart/30.webp", "./keyart/30-s.webp"];
// New versions install in the background and WAIT; the page asks for them to take over when the user presses Enter on the lock screen.
self.addEventListener("install",e=>{ e.waitUntil(Promise.all([caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>fetch(new Request(u,{cache:"reload"})).then(r=>{ if(!r.ok) throw new Error(u); return c.put(u,r); })))),
  caches.open(IMG).then(c=>Promise.all(KEYART.map(u=>c.match(u).then(h=>h||fetch(u).then(r=>r.ok?c.put(u,r):null).catch(()=>null)))))])); });
self.addEventListener("message",e=>{ if(e.data&&e.data.type==="SKIP") self.skipWaiting(); });
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const url=new URL(r.url);
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  const pic=url.origin===location.origin&&/\.(webp|png|jpe?g|gif|svg|avif)$/i.test(url.pathname)&&!/\/icons?\//.test(url.pathname);
  if(font||pic){ e.respondWith(caches.open(IMG).then(c=>c.match(r,{ignoreSearch:pic}).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok||(font&&res.type==="opaque")){ c.put(r,res.clone()); c.keys().then(k=>{ if(k.length>IMG_MAX) k.slice(0,k.length-IMG_MAX).forEach(x=>c.delete(x)); }); }
    return res; })))); return; }
  if(url.origin!==location.origin) return; // other sites (wiki pictures): straight to network
  if(url.pathname.endsWith("/sw.js")) return;
  // Everything (the page included) comes from the cache first, so the app opens instantly; updates arrive through the waiting service worker.
  const nav=r.mode==="navigate"||url.pathname.endsWith("index.html")||url.pathname.endsWith("/");
  e.respondWith(caches.match(nav?"./index.html":r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{ if(res.ok&&!nav){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; })));
});
