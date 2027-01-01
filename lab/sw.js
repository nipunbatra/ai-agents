// Cache only the static lab. Model downloads have their own removable cache.
const prefix='ai-agents/lab-shell-';
const key=prefix+'4e7ea4265d77e79f';
const files=["index.html","models.html","licences.txt","assets/esm-CQhk02s6.js","assets/index-BH-E8hgB.css","assets/index-Dy-KD0Ub.js","assets/inter-cyrillic-ext-wght-normal-BG0jYTdU.woff2","assets/inter-cyrillic-wght-normal-D0yUc97B.woff2","assets/inter-extra-wght-normal-DiP7pE2g.woff2","assets/inter-greek-ext-wght-normal-C3crNfvN.woff2","assets/inter-greek-wght-normal-BtSaepdR.woff2","assets/inter-latin-ext-wght-normal-CF-CbOKD.woff2","assets/inter-latin-wght-normal-mZ-sDnym.woff2","assets/inter-vietnamese-wght-normal-BnELliOh.woff2","assets/jetbrains-mono-latin-400-normal-5rp_7B-C.woff2","assets/mark-DsyKyVDP.svg","assets/wllama-DnzMz1nw.js","assets/wllama-_zt-pXcw.wasm"];
const paths=new Set(files.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(key);
 await store.addAll(files.map(p=>new Request(p,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==key)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==location.origin)return;
 url.search='';
 const file=url.href===self.registration.scope?url.href+'index.html':url.href;
 if(paths.has(file))event.respondWith(caches.open(key).then(async c=>(await c.match(file))||fetch(event.request)));
});