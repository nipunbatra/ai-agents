// The opening: the cover, Alex Albert’s videos, two failing tests, the one-sentence request, the
// agent fixing it, and the plan. The billing example uses the recorded run in data/traces.json (scripts/sci/traces.py).
import {S_,widget,register,ps,request,at,only,data,need,meta,css,esc,word,Word,num,kG,kA,
 COL,iconHTML,nb,PARTS,term,diff,tree,toolCall,callText,statement,tailLines,isTest,testRows,hl} from '../kit.js';

const T=need(await data('traces'),'agent','check','alone','model','date_text'),A=T.agent;
const tests=A.steps.filter(isTest),fail=tests[0],pass=tests.at(-1);
const failed=(fail.result.match(/(\d+) failed/)||[])[1]||'2';
/** The project, as the agent first finds it. */
export const PROJECT=['README.md','billing.py','test_billing.py','data/','  purchase_orders.csv','inbox/','  10 files, badly named','invoices/','  6 supplier invoices'];
/** Terminal rows for a failing test run: the command, each failing test's name with its assertion, and the summary. */
export function failRows(s,{at=0,cmd=s.args.command}={}){
 const base=testRows(s,{at}),rows=[];let name='';
 for(const l of s.result.split('\n').map(x=>x.trimEnd())){
  const h=l.match(/^_{3,}\s+(\S+)\s+_{3,}$/);if(h){name=h[1];continue;}
  if(name&&/^E\s+\w*Error/.test(l)){rows.push({out:`____ ${name} ____`,at},{out:l.replace(/^E\s+/,'E   '),kind:'hot',at});name='';}
 }
 return rows.length?[{cmd,at},...rows,base.at(-1)]:[{cmd,at},...base.slice(1)];
}

css(`.p0-cover{display:grid;grid-template-columns:1fr 1.13fr;gap:44px;align-items:center}
.p0-cover h1{font-size:102px;font-weight:700;letter-spacing:-4px;line-height:1.04;margin-bottom:24px}
.p0-cover .sub{font-size:35px;font-weight:550;line-height:1.25;color:#ffe589;text-wrap:balance}
.p0-cover .who{font-size:27px;font-weight:630;margin-top:48px;line-height:1.3}
.p0-cover .who small{display:block;font-size:21px;font-weight:500;color:#e4e8ff;margin-top:5px}
.p0-cover .term{border:2px solid #a5b5ff;box-shadow:9px 10px 0 #141769}
.p0-cover .term .out.dim{color:#bfcae0}
.p0-cover .win-bar{padding:14px 18px}
.p0-cover .term.win.s .win-body{padding:18px 21px 20px;font-size:19px}
.p0-terminal{position:relative;min-width:0}
.p0-terminal>svg{position:absolute;top:-62px;right:12px;width:94px}
@media screen and (max-width:1080px){
 .reading .p0-cover h1{font-size:68px}
 .reading .p0-cover .sub{font-size:27px}
 .reading .p0-cover .term.win.s .win-body{font-size:15px}
}
@media screen and (max-width:760px){
 .reading .p0-cover .who{margin-top:23px;font-size:23px}
 .reading .p0-cover .who small{font-size:18px}
 .reading .p0-cover .sub{font-size:22px}
 .reading .p0-terminal>svg{display:none}
 .reading .p0-cover .term.win.s .win-body{padding:12px;font-size:14px}
}
.p0-broken{align-items:stretch}.p0-broken .win{flex:1;display:flex;flex-direction:column}.p0-broken .win-body{flex:1}
.p0-q{display:flex;justify-content:center}
.p0-q .req{width:fit-content;max-width:900px;font-size:46px;line-height:1.25;padding:34px 44px 38px;border-radius:30px 30px 30px 8px;gap:18px;text-wrap:balance}.p0-q .req b{font-size:17px;margin-bottom:8px}.p0-q .req>svg{width:34px;height:34px;margin-top:0}
.p0-calls{display:flex;flex-direction:column;gap:10px;counter-reset:call}
.p0-calls .tc{flex-direction:row;align-items:center;gap:12px;padding:8px 14px;counter-increment:call;animation:slidein .35s ease both;animation-delay:calc(var(--i)*.42s)}
.p0-calls .tc::before{content:counter(call);flex:none;width:28px;height:28px;border-radius:50%;background:var(--q);color:#fff;font:700 16px/28px var(--font);text-align:center}
.p0-calls .tc code{font-size:18px;white-space:pre}.p0-calls .tc-who{display:none}
.p0-watch .state-slot{align-items:center}.p0-watch .state-slot>div{display:flex;flex-direction:column;gap:16px}
.reveal-hidden .p0-calls .tc{animation:none}
.p0-route{display:grid;grid-template-columns:repeat(${PARTS.length},minmax(0,1fr));gap:14px}
.p0-route>a{color:inherit;text-decoration:none;border:2px solid var(--line);border-top:6px solid var(--part);border-radius:16px;background:#fff;padding:22px 18px 18px;min-width:0;display:flex;flex-direction:column;gap:12px;min-height:250px}
.p0-route>a:hover,.p0-route>a:focus-visible{border-color:var(--part)}
.p0-route b{font-size:16px;letter-spacing:1px;text-transform:uppercase;color:var(--part)}
.p0-route p{font-size:26px;line-height:1.25;font-weight:650;text-wrap:balance}.p0-route small{font-size:18px;color:var(--muted);margin-top:auto}
.p0-nb{display:flex;align-items:center;gap:14px;font-size:24px;line-height:1.35;margin-top:26px;color:#374151}
@media(max-width:760px){.reading .p0-cover,.reading .p0-route{grid-template-columns:minmax(0,1fr)}.reading .p0-cover h1{font-size:44px}.reading .p0-q .req{font-size:24px;padding:18px 20px}.reading .p0-calls .tc code{white-space:pre-wrap;font-size:14px}}`);

// ---------------------------------------------------------------------------------------- the cover
const replay=[{cmd:'python -m pytest -q'},{out:testRows(fail).at(-1).out,kind:'bad'},{cmd:'agent "fix the failing tests"'},
 ...A.steps.map(s=>({out:'  → '+callText(s.name,s.args,34),kind:'dim'})),{out:testRows(pass).at(-1).out,kind:'ok'}];
S_('title','open',meta.title,{builds:1,
 body:`<div class="p0-cover"><div><h1>${meta.title}</h1><p class="sub">${meta.subtitle}</p>
  <p class="who">Nipun Batra<small>${meta.kicker.includes("203")?meta.series:"nipunbatra.github.io/ai-agents"}</small></p></div>
  <div class="p0-terminal"><svg viewBox="0 0 94 62" aria-hidden="true">
   <path fill="#ffe589" d="M58 0Q60 27 87 29Q60 31 58 58Q56 31 29 29Q56 27 58 0"/>
   <path fill="#82efd3" d="M17 19Q18 35 34 36Q18 37 17 53Q16 37 0 36Q16 35 17 19"/></svg>
   ${term(replay,{title:'Recorded billing fix',size:'s'})}</div></div>`,
 lines:['What would you let a model do on your computer to fix these tests?'],
 ask:['Who here has used ChatGPT, Gemini or Claude this week? Who has let one of them finish a whole task for them?'],
 expected:['Most hands go up for the first question and few for the second. That gap is what today is about.'],
 point:'Follow one recorded repair from the failing tests through an independent check.',
 transition:'First, let’s look at two finished videos. What can we learn from the result alone?',
 source:`Recorded with ${esc(T.model)} · ${T.date_text} · github.com/nipunbatra/ai-agents`});

// The two finished outputs in Alex Albert’s comparison. Posters also link to the live slide in PDFs.
const comparison=await data('pelicans');
css(`
#pelicans .content{padding:10px 0}
.p0-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px}
.p0-pair figure{margin:0}
.p0-pair figcaption{display:flex;align-items:baseline;justify-content:space-between;font-size:28px;font-weight:650;letter-spacing:-.6px;margin-bottom:10px}
.p0-pair time{font-size:19px;color:#566079;font-weight:500;font-variant-numeric:tabular-nums}
.p0-pair :is(video,img){display:block;aspect-ratio:16/9;width:100%;background:#11172a;border-radius:12px}
.p0-play{display:flex;gap:20px;align-items:center;margin-top:12px;font-size:20px}
.p0-play button{border:0;border-radius:9px;background:#3334b8;color:white;padding:9px 19px;font-weight:600;cursor:pointer;min-width:158px}
.p0-play button:hover{background:#22258e}
.p0-play a,.p0-play button+button{color:#3334b8;text-decoration:underline;text-underline-offset:4px;font-weight:600}
.p0-play button+button{background:transparent;padding:8px;min-width:0}
.p0-play .p0-credit{margin-left:auto;color:#38445a}
#pelicans .source{font-size:15px;color:#505a71}
@media screen and (max-width:850px){
 .reading .p0-pair{grid-template-columns:1fr}
 .reading .p0-pair figcaption{font-size:22px}
 .reading .p0-play{flex-wrap:wrap;font-size:17px;gap:10px}
 .reading .p0-play .p0-credit{margin-left:0;width:100%}
}`);
register('pelicans',(el,{printing,reading})=>{
 const asset=path=>window.assets?.[path]||path;
 const watch='https://nipunbatra.github.io/ai-agents/#pelicans';
 el.innerHTML=`<div class="p0-pair">${comparison.clips.map(c=>{
  const poster=asset('exports/clips/'+c.file+'.jpg');
  return `<figure><figcaption>${esc(c.name)}<time>${c.duration}</time></figcaption>${printing?
   `<a href="${watch}"><img src="${poster}" alt="${esc(c.alt)}"></a>`:
   `<video controls muted playsinline preload="none" poster="${poster}" aria-label="${esc(c.name+' · '+c.alt)}"></video>`}</figure>`;
 }).join('')}</div><div class="p0-play">${printing?`<a href="${watch}">Watch both videos ↗</a>`:
 '<button type="button">▶ Play both</button><button type="button">Restart</button>'}
 <span class="p0-credit">Videos shared by <a target="_blank" rel="noopener" href="${comparison.post}">Alex Albert (@alexalbert__) ↗</a></span></div>`;
 if(printing)return;
 const videos=[...el.querySelectorAll('video')], [toggle,restart]=el.querySelectorAll('button');
 const playing=()=>videos.some(v=>!v.paused&&!v.ended);
 const update=()=>{toggle.textContent=playing()?'Pause both':videos.every(v=>v.ended)?'Replay both':'▶ Play both'};
 const pause=()=>videos.forEach(v=>v.pause());
 function start(reset){
  for(const v of videos){
   if(!reset&&v.ended)continue;
   if(reset)v.currentTime=0;
   v.play().catch(err=>{if(err.name!=='AbortError')toggle.textContent='Retry both'});
  }
 }
 videos.forEach((v,i)=>{
  v.src=asset('exports/clips/'+comparison.clips[i].file+'.mp4');
  for(const event of ['play','pause','ended'])v.addEventListener(event,update);
  v.addEventListener('keydown',e=>{if(e.key===' ')e.stopPropagation()});
 });
 toggle.onclick=()=>{if(playing())pause();else start(videos.every(v=>v.ended));toggle.blur()};
 restart.onclick=()=>{start(true);restart.blur()};
 const scene=el.closest('.scene');
 if(!reading)new MutationObserver(()=>{if(!scene.classList.contains('current'))pause()})
  .observe(scene,{attributes:true,attributeFilter:['class']});
});
S_('pelicans','open','One prompt, two pelicans',{
 body:widget('pelicans','Compare two videos of a pelican riding a bicycle'),
 lines:['Can we tell which tools each model used just by watching the finished video?'],
 ask:['What can you see in the result? What would you need to see to explain how it was made?'],
 expected:['We can compare the animation and camera work. To identify the tools or the steps, we would need a record of the run.'],
 point:'Select Play both. For a short comparison, pause when the first video ends. Alex Albert reports using the same prompt. These two examples show the outputs. They do not establish how either system produced them.',
 transition:'Let’s open a project where we can follow every tool call, starting with two failing tests.',
 source:comparison.date+' · Alex Albert reports giving both models the same prompt.'});

// ---------------------------------------------------------------------------------------- a real problem
S_('broken','open','A small project, and two failing tests',{builds:2,
 body:`<div class="duo p0-broken" style="--l:.8fr;--r:1.5fr"><div>${tree('workspace/',PROJECT,{marks:{'test_billing.py':[['2','run']]}})}</div>
  <div>${term(failRows(fail,{at:2,cmd:'python -m pytest -q'}),{size:'l'})}</div></div>`,
 lines:['This folder belongs to a small stationery shop: its billing code, some tests, an inbox and some invoices.',
  `Both failing tests involve discounts. Can a model see the files if we send just our request?`],
 ask:['What would you do first if this were your project?','What do the two failing tests have in common?'],
 expected:['Read the error, then open the code it points to. Remember that order: the agent will do the same.','Both involve a discount. The two tests without a discount pass.'],
 point:'A real, small problem: the code runs, but two tests say the answers are wrong.',
 transition:'We could debug it ourselves. Instead we ask in one sentence.',
 source:`Real output from our run on ${T.date_text}. The notebook includes the recorded example.`});

S_('the-ask','open','We ask in one sentence',{builds:1,
 body:`<div class="p0-q">${request(esc(A.goal),{who:'Our request'})}</div>`,
 lines:['We do not say which file, which test, or what is wrong.'],
 ask:['Could a chatbot do this, if we typed this sentence into it?'],
 expected:['No: it cannot see the folder or run anything. Hold that thought; we try it in a few minutes.'],
 point:'The request names a goal. It gives no steps.',
 transition:'Here is what happened when we gave that sentence to an agent.'});

S_('watch','open',`${num(A.seconds,0)} s of model time, the tests pass`,{builds:2,
 body:`<div class="duo p0-watch" style="--l:1.05fr;--r:1.2fr"><div class="p0-calls">${A.steps.map((s,i)=>toolCall(s.name,s.args,{max:40,i})).join('')}</div>
  <div>${only('1',term(testRows(fail),{size:'s',title:'Terminal · before'}))}
   ${only('2',diff('billing.py',[['-',T.check.minus[0]],['+',T.check.plus[0]]],{size:'s'})+term(testRows(pass),{size:'s',title:`Terminal · ${num(A.seconds,0)} s of model time`}))}</div></div>`,
 lines:[`The agent made ${word(A.calls)} requests, one after another. Nobody told it which ones.`,
  `It changed one line of the billing code, and all ${word(T.check.passed)} tests pass.`],
 ask:['Read the six requests. What is it doing?','Is the new line right?'],
 expected:['Looking around, running the tests, reading the code, changing it, and running the tests again. What a careful programmer does.',
  'Yes. A 10 percent discount should take off 10 percent of the amount. The old line took off the number 10.'],
 point:'Given a goal and a few tools, the model chose the steps itself and checked its own work.',
 misconception:'That this needed a huge model in a data centre. This run used an open model, Gemma 4, on a laptop.',
 transition:'How does that work? That is the plan for today.',
 source:`Our recorded run: ${esc(T.model)}, ${T.date_text}, ${A.rounds} rounds, ${num(A.seconds,1)} seconds of model time on a laptop.`});

// ---------------------------------------------------------------------------------------- the plan
const ICON=['spark','zap','building','alert','approve'];
const mins=meta.sections.filter(s=>PARTS.some(pp=>pp[0]===s.id)).map(s=>s.minutes);
S_('route','open','Today’s plan',{builds:1,nb:nb('part-0','▶ The notebook'),
 body:`<div class="p0-route">${PARTS.map(([id,name],i)=>`<a href="#part-${i+1}" data-section="${id}">${iconHTML(ICON[i],'var(--part)',40)}<b>Part ${i+1}</b><p>${name}</p><small>${mins[i]} minutes</small></a>`).join('')}</div>
  <p class="p0-nb">${iconHTML('code',COL.target,30)}<span>Select a part to jump ahead. The optional lab lets you run the code yourself.</span></p>`,
 lines:['We will predict the next action, inspect the result and decide what counts as success.'],
 ask:['Which part matters most for your work?'],
 expected:['Invite one example. Return to it at the end and ask what evidence would count as success.'],
 point:'A map of the talk, and its rhythm: the demonstrations are embedded in the slides.',
 transition:'Part 1: from a model to an agent.',source:'Notebook: github.com/nipunbatra/ai-agents (notebook/agents.ipynb). Open it in Colab from the link at the top right.'});
