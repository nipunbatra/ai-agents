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
   check(ids.length===(location.search.includes('stt')?97:location.search.includes('short')?23:69),'route count '+ids.length);
   check(ids.slice(0,3).join(' ')==='title pelicans broken','opening order');
   check(q('#pelicans .p0-credit a').href==='https://x.com/alexalbert__/status/2135100921264971953','video credit');
   check(document.querySelectorAll('#pelicans video[controls][poster]').length===2,'opening videos');
   if(ids.includes('deny'))check(ids.indexOf('inj-open')<ids.indexOf('deny')&&ids.indexOf('deny')<ids.indexOf('inj-gated'),'security example order');
   check(ids.includes('part-5')===location.search.includes('stt'),'STT scope');
   check(ids.every(id=>!id.startsWith('nb-')),'no mandatory lab');
   check(lecture.meta.sections.reduce((total,s)=>total+s.minutes,0)===lecture.meta.minutes,'planned timing');
   const count=ids.includes('part-5')?5:4;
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
   check(links.includes('https://nipunbatra.github.io/ai-agents/lab/'),'browser lab on the final slide');
   const resources=[...close.querySelectorAll('.w6-resources a')];
   check(resources.length===2&&resources.every(a=>a.querySelector('svg').getAttribute('aria-label').endsWith(a.href)),'resource links match the QR labels');
   const pos=ids.indexOf('permit');
   check(pos>=0&&ids.slice(pos,pos+3).join(' ')==='permit paper-prompt peer-review','permission and peer review examples');
   check(q('#paper-prompt').dataset.builds==='2'&&q('#paper-prompt .p4-extracted')&&q('#paper-prompt .prompt').textContent.includes('prompt injection'),'hidden prompt reveal');
   check(q('#peer-review .content').textContent.includes('Desk rejection')&&q('#peer-review .content').textContent.includes('Retraction'),'case and conference policy');
   const quiz=location.search.includes('short')?[]:Array.from({length:8},(_,i)=>'quiz-'+(i+1));
   const closing=['summary',...quiz,'thanks'].join(' ');
   check(lecture.slides.filter(s=>s.section==='wrap').map(s=>s.id).join(' ')===closing,'wrap-up order');
   check(ids.slice(-quiz.length-2).join(' ')===closing&&q('#summary').dataset.builds==='1','final slides');
   for(const id of quiz){
    const el=q('#'+id);
    check(el.dataset.builds==='2'&&el.querySelectorAll('.w6-picks li').length===3&&el.querySelectorAll('.w6-key').length===1,id+' choices');
    if(location.search.includes('reading'))check(el.dataset.build==='2'&&el.querySelector('.w6-key [data-at]:not(.reveal-hidden)')&&el.querySelector('.prompt [data-only="2"]:not(.reveal-hidden)'),id+' reading answer');
   }
   check(q('#summary .loopmap svg').textContent===q('#loop-map .loopmap svg').textContent,'Part 1 flowchart reused');
   const definition=q('#summary .prompt').textContent.trim();
   check(definition==='An agent is a model that uses tools in a loop.','agent definition');
   if(q('#agent-is'))check(q('#agent-is .content').textContent.includes(definition),'same definition as Part 1');
   const colours=['#title','#summary',...covers.map(el=>'#'+el.id)].map(id=>getComputedStyle(q(id)).backgroundColor);
   check(!colours.includes('rgba(0, 0, 0, 0)')&&new Set(colours).size===colours.length,'distinct full-colour slides');
   const input=(s,v)=>{q(s).value=v;q(s).dispatchEvent(new Event('input',{bubbles:true}))};
   if(ids.includes('alone')){
    const j=ids.indexOf('alone');
    check(ids.slice(j,j+4).join(' ')==='alone next-token alone-said calc','same model, first tool');
    check(q('#next-token').dataset.builds==='3'&&q('#next-token').textContent.includes('Paste the code'),'token animation');
   }
   check(q('#triangle .input-growth').textContent.includes('10 calls · 55 blocks'),'quadratic example');
   check(q('#triangle').dataset.builds==='1','one-step example');
   if(ids.includes('part-5')){
    input('#growth [name=n]',20);
    check(q('#growth-result').textContent.includes('21,000'),'twenty rounds');
   }else{
    check(!ids.some(id=>['stakes-map','early','evals','invoice-same-agent'].includes(id)),'removed comparisons');
    check(!lecture.slides.some(s=>s.section==='adopt'),'no separate Part 5');
    check(ids[pos+3]==='summary','peer review leads into wrap-up');
    if(ids.includes('route'))check(q('#part-4 .act-strip').children.length===4,'four-part outline');
    check(!['proof','growth','read-total','ledger','context-short'].some(id=>ids.includes(id)),'condensed section');
    if(ids.includes('reread'))check(ids[ids.indexOf('reread')+1]==='triangle'&&ids[ids.indexOf('reread')+2]==='instructions'&&q('#reread').textContent.includes('8,400'),'main sequence');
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
  if(!query.includes('reading')&&!query.includes('short')){
   await p.evaluate(()=>{document.activeElement.blur();lecture.goTo('summary')});
   for(const [i,key] of Array.from('BACBCABC').entries()){
    for(const build of [1,2]){
     await p.keyboard.press('ArrowRight');
     const state=await p.$eval('.scene.current',s=>{
      const visible=selector=>getComputedStyle(s.querySelector(selector)).visibility==='visible';
      return [s.id,Number(s.dataset.build),s.querySelector('.w6-key .w6-letter').textContent,
       visible('.w6-key [data-at]'),visible('.prompt [data-only="1"]'),visible('.prompt [data-only="2"]'),
       s.querySelector('.prompt [data-only="2"] strong').textContent];
     });
     assert.deepEqual(state,['quiz-'+(i+1),build,key,build===2,build===1,build===2,key+'.']);
    }
   }
   await p.keyboard.press('ArrowRight');
   assert.equal(await p.$eval('.scene.current',s=>s.id),'thanks');
  }
  console.log(query||'general',info);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
