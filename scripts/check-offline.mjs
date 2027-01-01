import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const b=await puppeteer.launch({executablePath:process.env.PUPPETEER_EXECUTABLE_PATH});
try{
const p=await b.newPage(),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,250))});
p.on('requestfailed',r=>{if(!r.url().startsWith('blob:'))errors.push(r.url().slice(0,100))});
await p.setViewport({width:1280,height:720});await p.setOfflineMode(true);
const url=pathToFileURL('exports/ai-agents.html').href;
for(const [route,n] of [['',69],['?course=stt',97],['?short',23],['?reading',69]]){
 await p.goto(url+route);await p.waitForFunction(()=>window.deckReady,{timeout:4500});
 const output=await p.evaluate(()=>[lecture.meta.kicker,lecture.slides.length,lecture.mathsErrors,[...document.images].filter(i=>!i.naturalWidth).length]);
 console.log(route,output);assert.equal(output[1],n);assert.equal(output[2].length+output[3],0);
 if(route)continue;
 await p.evaluate(()=>lecture.goTo('quiz-1'));
 const hidden=()=>p.$eval('.current .w6-key [data-at]',el=>el.classList.contains('reveal-hidden'));
 assert.equal(await hidden(),true);
 await p.keyboard.press('ArrowRight');
 assert.equal(await hidden(),false);
 for(const [id,k] of [['compare','manual'],['compare','upload'],['compare','connected'],['invoice-demo','invoice'],['deny','permission']]){
 await p.evaluate((id,k)=>{lecture.goTo(id);const box=document.querySelector('.current');(box.querySelector('[data-mode='+k+']')||box.querySelector('[data-step=play]')).click()},id,k);
 await p.waitForFunction(()=>{const x=document.querySelector('.current .playback');return x.src.startsWith('blob:')&&x.complete&&x.naturalWidth>0},{timeout:3000});
 const el=await p.$('.current .playback');assert.deepEqual(await el.evaluate(x=>[x.naturalWidth,x.naturalHeight]),[3456,1062]);
 const a=await el.screenshot();await new Promise(r=>setTimeout(r,600));const c=await el.screenshot();assert(!Buffer.from(a).equals(Buffer.from(c)));console.log(k,'animated');
 if(id==='compare')for(let i=0;i<4;i++){
  await p.click('.current [data-still="'+i+'"]');
  await p.waitForFunction(()=>{const im=document.querySelector('.current .playback');return im.src.startsWith('data:image/png')&&im.complete&&im.naturalWidth===3456&&im.naturalHeight===1062});
 }
 }
}
console.log(errors.slice(0,6));assert.equal(errors.length,0);
}finally{await b.close()}
