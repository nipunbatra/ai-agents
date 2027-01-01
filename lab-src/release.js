import { readdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { models, sizeText } from './model.js';
const dir = '../lab/';
renameSync(dir + '.vite/license.md', dir + 'licences.txt');
const licences = dir + 'licences.txt';
writeFileSync(
  licences,
  readFileSync(licences, 'utf8')
    .replace(/[ \t]+$/gm, '')
    .trimEnd() + '\n',
);
writeFileSync(
  dir + 'models.html',
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Models and licences · Agent Lab</title>
<style>body{max-width:680px;margin:6vh auto;padding:0 22px;font:17px/1.56 system-ui;color:#161735}h1,h2{line-height:1.2;letter-spacing:-.04em}li{margin:16px 0}a{color:#3521d4}small{display:block}code{font-size:.9em}</style>
<a href="./">← Agent Lab</a>
<h1>Local models</h1>
<p>Choose one model at a time. The browser downloads a four-bit GGUF file directly from Hugging Face. The model runs locally with <a href="https://github.com/ngxson/wllama">wllama</a> and WebAssembly. Your projects and prompts are not sent to a model server.</p>
<ul>${models.map((m) => `<li><a href="${m.url.split('/resolve/')[0]}/tree/${m.rev}">${m.name} Instruct</a> · ${m.quant} · ${sizeText(m.size)}<small>${m.url.includes('bartowski') ? 'Hugging Face TB, quantized by bartowski' : 'Qwen Team'} · Apache 2.0</small></li>`).join('')}</ul>
<h2>What to try</h2><p>Run the same task with different models. A smaller download saves bandwidth but may produce invalid code. Use Tasks to choose an editable prompt. The model selects a tool and writes its own edits. Expand the inference trace to inspect its input and output. The lab can narrow an edit to a marked line, a button or a CSS patch. Try the same request with WebGPU and CPU only, and compare the elapsed time.</p>
<p>Start with trusted code. The preview and tests run in separate sandboxed frames. A passing test is evidence about that check only. A broken script can hang a tab. Use the export button to back up projects. Browser storage can be cleared or evicted.</p>
<p><a href="licences.txt">Software licences</a> · <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a></p></html>`,
);
const assets = [
  'index.html',
  'models.html',
  'licences.txt',
  ...readdirSync(dir + 'assets').map((s) => 'assets/' + s),
];
const digest = createHash('sha256');
for (const path of assets) digest.update(readFileSync(dir + path));
writeFileSync(
  dir + 'sw.js',
  `// Cache only the static lab. Model downloads have their own removable cache.
const prefix='ai-agents/lab-shell-';
const key=prefix+'${digest.digest('hex').slice(0, 16)}';
const files=${JSON.stringify(assets)};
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
});`,
);
