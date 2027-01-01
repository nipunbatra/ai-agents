import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
const base=process.env.DECK_URL||'http://127.0.0.1:8795';
const browser=await puppeteer.launch({headless:true,executablePath:process.env.PUPPETEER_EXECUTABLE_PATH});
try{
 const p=await browser.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/review.html');
 const paths=await p.$$eval('a,video',els=>els.map(e=>e.href||e.src));
 for(const path of new Set(paths))assert((await fetch(path,{method:'HEAD'})).ok,path);
 for(const query of ['','?reading','?course=stt','?short','?course=stt&reading','?short&reading']){
  await p.goto(base+'/'+query);
  await p.waitForFunction(()=>window.deckReady);
  // The deck can finish mounting before this image has loaded on a cold visit.
  await p.$eval('#thanks .w6-lab img',photo=>photo.decode());
  const info=await p.evaluate(()=>{
   const q=s=>document.querySelector(s);
   const ids=lecture.slides.map(x=>x.id),check=(test,name)=>{if(!test)throw Error(name)};
   check(ids.length===(location.search.includes('stt')?92:location.search.includes('short')?25:63),'route count '+ids.length);
   if(ids.includes('deny'))check(ids.indexOf('inj-open')<ids.indexOf('deny')&&ids.indexOf('deny')<ids.indexOf('inj-gated'),'security example order');
   check(ids.includes('capstone')===location.search.includes('stt'),'STT scope');
   check(ids.every(id=>!id.startsWith('nb-')),'no mandatory lab');
   check(lecture.meta.sections.reduce((total,s)=>total+s.minutes,0)===lecture.meta.minutes,'planned timing');
   const count=ids.includes('capstone')?5:4;
   const covers=[...document.querySelectorAll('.chapter-cover')];
   check(covers.length===(ids.includes('route')?count:0),'section count');
   if(covers.length)check(q('#route .p0-route').children.length===count,'agenda length');
   covers.forEach((el,i)=>{
    const link=q('#route .p0-route').children[i];
    check(link.hash==='#'+el.id&&el.querySelector('.part-art'),'agenda destination and illustration');
    check(getComputedStyle(link).borderTopColor===getComputedStyle(el).backgroundColor,'matching section colours');
    check(el.querySelector('.part-index').textContent==='Part '+(i+1)+' of '+count,'part number');
    check(el.querySelectorAll('.act-strip .done').length===i&&el.querySelector('.act-strip [aria-current]').hash===link.hash,'map position');
    check(el.querySelectorAll('.act-strip a').length===count,'map length');
   });
   const progress=[...document.querySelectorAll('.talk-progress')].map(el=>{
    const marked=[...el.querySelectorAll('i')].reduce((sum,x)=>sum+Number(x.style.flexGrow)*parseFloat(x.firstChild.style.width)/100,0);
    return Math.round(marked)===ids.indexOf(el.closest('.scene').id)+1;
   });
   check(progress.length+covers.length===ids.length&&progress.every(Boolean),'slide progress by selected route');
   const close=q('#thanks'),links=[...close.querySelectorAll('a')].map(a=>a.href);
   check(close.querySelector('.w6-lab img').naturalWidth>0,'lab photo');
   check(['https://sustainability-lab.github.io/','https://x.com/nipun_batra','https://www.linkedin.com/in/nipunbatra0/'].every(url=>links.includes(url)),'speaker and lab links');
   const resources=[...close.querySelectorAll('.w6-resources a')];
   check(resources.length===2&&resources.every(a=>a.querySelector('svg').getAttribute('aria-label').endsWith(a.href)),'resource links match the QR labels');
   const pos=ids.indexOf('permit');
   check(pos>=0&&ids.slice(pos,pos+3).join(' ')==='permit paper-prompt peer-review','permission and peer review examples');
   check(q('#paper-prompt').dataset.builds==='2'&&q('#paper-prompt .p4-extracted')&&q('#paper-prompt .prompt').textContent.includes('prompt injection'),'hidden prompt reveal');
   check(q('#peer-review .content').textContent.includes('Desk rejection')&&q('#peer-review .content').textContent.includes('Retraction'),'case and conference policy');
   check(['two-loops','summary','exit','takeaways'].every(id=>q('#'+id+' .content svg')),'closing diagrams');
   check(ids.slice(-3).join(' ')==='exit takeaways thanks'&&q('#takeaways').dataset.builds==='2','audience exercise before questions');
   check(ids[ids.indexOf('summary')-1]==='two-loops','recap before checking the fix');
   check(lecture.mathsErrors.length===0,'widget errors');
   const input=(s,v)=>{q(s).value=v;q(s).dispatchEvent(new Event('input',{bubbles:true}))};
   if(ids.includes('alone')){
    const j=ids.indexOf('alone');
    check(ids.slice(j,j+4).join(' ')==='alone next-token alone-said calc','same model, first tool');
    check(q('#next-token').dataset.builds==='3'&&q('#next-token').textContent.includes('Paste the code'),'token animation');
   }
   check(q('#triangle .input-growth').textContent.includes('10 calls · 55 blocks'),'quadratic example');
   check(q('#triangle').dataset.builds==='1','one-step example');
   if(ids.includes('capstone')){
    input('#growth [name=n]',20);
    check(q('#growth-result').textContent.includes('21,000'),'twenty rounds');
   }else{
    check(!ids.some(id=>['stakes-map','early','evals','invoice-same-agent'].includes(id)),'removed comparisons');
    check(!lecture.slides.some(s=>s.section==='adopt'),'no separate Part 5');
    check(ids[pos+3]==='two-loops','peer review leads into wrap-up');
    if(ids.includes('route'))check(q('#part-4 .act-strip').children.length===4,'four-part outline');
    check(!['proof','growth','read-total','ledger','context-short'].some(id=>ids.includes(id)),'condensed section');
    if(ids.includes('reread'))check(ids[31]==='triangle'&&ids[32]==='instructions'&&q('#reread').textContent.includes('8,400'),'main sequence');
   }
   for(const mode of ['upload','connected','manual']){
    q('[data-mode='+mode+']').click();q('#compare [data-step=play]').click();
    check(q('#compare img').src.includes(mode+'.gif'),mode);
    q('#compare [data-step=stop]').click();
    check(q('#compare img').src.endsWith(mode+'.png'),mode);
   }
   q('[data-permission=open]').click();
   check(q('#decision').textContent.includes('key in context'),'open');
   q('[data-permission=gated]').click();
   check(q('#decision').textContent.includes('refusal'),'denial');
   if(ids.includes('trial')){
    q('[data-model="0"]').click();
    check(q('#trials').textContent.includes('Passed'),'large model');
    q('[data-model="1"]').click();q('[data-trial="9"]').click();
    check(q('#trials').textContent.includes('stopped after 12'),'small model');
    input('[name=share]',100);
    check(q('#estimate').textContent.includes('8,400'),'cache');
   }
   return [ids.length,lecture.meta.minutes];
  });
  console.log(query||'general',info);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
