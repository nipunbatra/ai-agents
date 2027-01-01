// Check actual playback in the browser, including the standalone version with the network off.
import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const b=await puppeteer.launch({executablePath:process.env.PUPPETEER_EXECUTABLE_PATH});
try{
 const base=process.env.DECK_URL||'http://127.0.0.1:8795';
 for(const url of [base+'/',...process.env.DECK_URL?[]:[pathToFileURL('exports/ai-agents.html').href]]){
  const p=await b.newPage(), errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.setViewport({width:1280,height:720});
  if(url.startsWith('file:'))await p.setOfflineMode(true);
  await p.goto(url);await p.waitForFunction(()=>window.deckReady);
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(()=>lecture.current.id),'pelicans');
  const allPaused=()=>p.$$eval('#pelicans video',vs=>vs.every(v=>v.paused));
  const playing=()=>p.waitForFunction(()=>[...document.querySelectorAll('#pelicans video')].every(v=>!v.paused&&v.currentTime>.25&&v.videoWidth===1920&&v.videoHeight===1080),{timeout:30000});
  assert(await allPaused());
  await p.click('.p0-play button');await playing();
  const times=await p.$$eval('#pelicans video',vs=>vs.map(v=>Math.round(v.duration)));
  assert.deepEqual(times,[15,113]);
  await p.click('.p0-play button');assert(await allPaused());
  await p.click('.p0-play button+button');await playing();
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(()=>lecture.current.id),'broken');
  assert(await allPaused());assert.deepEqual(errors,[]);
  console.log(url,'both 1080p videos played, paused, restarted and stopped on advance');
  await p.close();
 }
}finally{await b.close()}
