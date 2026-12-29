const C='hb360-6123e93bbf';
const F=["./", "index.html", "css/app.css", "lib/three.min.js", "js/app.js", "js/core.js", "js/t-blood.js", "js/t-brain.js", "js/t-food.js", "js/t-grow.js", "js/t-move.js", "js/t-sense.js", "js/t-sick.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-mask-512.png", "apple-touch-icon.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('hb360-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);return hit||net;}));});
