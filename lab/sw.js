// Cache only the static lab. Model downloads have their own removable cache.
const prefix='ai-agents/lab-shell-';
const key=prefix+'8e97ddc3ed7b0c98';
const files=["index.html","models.html","licences.txt","assets/esm-DApYWRcM.js","assets/index-C2aL-oZF.js","assets/index-m-XBEnut.css","assets/inter-cyrillic-ext-wght-normal-BG0jYTdU.woff2","assets/inter-cyrillic-wght-normal-D0yUc97B.woff2","assets/inter-extra-wght-normal-DiP7pE2g.woff2","assets/inter-greek-ext-wght-normal-C3crNfvN.woff2","assets/inter-greek-wght-normal-BtSaepdR.woff2","assets/inter-latin-ext-wght-normal-CF-CbOKD.woff2","assets/inter-latin-wght-normal-mZ-sDnym.woff2","assets/inter-vietnamese-wght-normal-BnELliOh.woff2","assets/jetbrains-mono-latin-400-normal-5rp_7B-C.woff2","assets/mark-DsyKyVDP.svg","assets/wllama-6O0p9dBW.js","assets/wllama-DS1xX3jb.wasm","assets/wllama-PiaDxA9P.wasm","assets/wllama-jr8L9PGu.js"];
const paths=new Set(files.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(key);
 await store.addAll(files.filter(p=>!p.endsWith('.wasm')).map(p=>new Request(p,{cache:'reload'})));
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
 if(!paths.has(file))return;
 event.respondWith((async()=>{
   const cache=await caches.open(key);
   let response=await cache.match(file);
   if(!response){
     response=await fetch(event.request);
     if(response.ok && file.endsWith('.wasm'))await cache.put(file,response.clone()).catch(()=>{});
   }
   if(event.request.mode!=='navigate')return response;
   const headers=new Headers(response.headers);
   headers.set('Cross-Origin-Opener-Policy','same-origin');
   headers.set('Cross-Origin-Embedder-Policy','require-corp');
   return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
 })());
});