// ECC Policy Review Map — offline support. Caches the app and its libraries so it opens without internet.
// Nothing the user enters passes through here: assessment data lives in the browser storage, not in this cache.
const CACHE="ecc-map-v10"; // v3: old caches (which could hold opaque copies of libraries) are deleted on activation
const CORE=["./","./index.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./fonts/fonts.css","./vendor/jszip-3.10.2.min.js","./vendor/html2canvas-pro-2.6.5.min.js","./vendor/jspdf-4.2.1.umd.min.js","./vendor/pdf-6.5.438.min.mjs","./vendor/pdf.worker-6.5.438.min.mjs"];
const LIBS=[
  "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.2/jszip.min.js",
  "https://cdn.jsdelivr.net/npm/html2canvas-pro@2.6.5/dist/html2canvas-pro.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/4.2.1/jspdf.umd.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.min.mjs",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.worker.min.mjs"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(async c=>{
  await c.addAll(CORE).catch(()=>{});
  await Promise.all(LIBS.map(u=>fetch(u,{mode:"cors"}).then(r=>{if(r.ok)return c.put(u,r)}).catch(()=>{})))}).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(/goatcounter\.com$|(^|\.)zgo\.at$/.test(u.hostname))return; // visit counting: never cached
  if(r.mode==="navigate"){ // the app page: newest from the network, the cached copy when offline
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put("./index.html",cp));return res}).catch(()=>caches.match("./index.html").then(m=>m||caches.match("./"))));return}
  const ok=u.origin===self.location.origin||/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)$/.test(u.hostname);if(!ok)return;
  // Only complete, readable (CORS) responses are cached. An opaque cached copy is never served to a CORS
  // request (scripts with an integrity check are CORS requests), otherwise the browser would reject it.
  e.respondWith(caches.match(r).then(hit=>{const usable=hit&&!(hit.type==="opaque"&&r.mode==="cors");
    const net=fetch(r).then(res=>{if(res&&res.ok&&res.type!=="opaque"){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>usable?hit:Response.error());
    return usable?hit:net}))});
