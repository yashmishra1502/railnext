const version='railnext-7-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['/','/hero.jpg','/manifest.webmanifest','/192.png','/512.png']))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('railnext-')&&k!==version).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url);
 if(u.origin!==location.origin||e.request.method!=='GET'||!['/','/index.html','/hero.jpg','/192.png','/512.png','/manifest.webmanifest'].includes(u.pathname))return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok)(await caches.open(version)).put(e.request,r.clone());return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/'))))
})
