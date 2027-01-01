// Revisit both loops, the shop tasks and a new decision for the audience.
// QR codes: data/qr.json (scripts/sci/qr.cjs).
import {S_,gonly,data,need,css,esc,illo,COL,fig,icon,arrow,line,path,label,nb,SITE,REPO} from '../kit.js';

const Q=need(await data('qr'),'slides','notebook');

css(`.w6-monday{display:grid;grid-template-columns:1.6fr 1fr;gap:44px;align-items:center}
.w6-mon{display:flex;flex-direction:column;gap:16px}
.w6-mon>div{display:grid;grid-template-columns:54px 1fr;gap:18px;align-items:center;border:2px solid var(--line);border-left:6px solid var(--c);border-radius:16px;background:#fff;padding:18px 24px}
.w6-mon>div{transition:opacity .38s ease}.scene[data-build="1"] .w6-mon>div:nth-child(n+2),.scene[data-build="2"] .w6-mon>div:nth-child(n+3){opacity:.3}
.w6-mon .n{width:50px;height:50px;border-radius:50%;background:var(--c);color:#fff;font-size:27px;font-weight:700;display:flex;align-items:center;justify-content:center}
.w6-mon h3{font-size:29px;line-height:1.2;margin:0 0 4px}.w6-mon p{font-size:23px;line-height:1.35;color:#374151}
.w6-qr{display:flex;gap:64px;justify-content:center;align-items:flex-start}
.w6-qr figure{margin:0;text-align:center}.w6-qr svg{width:250px;height:250px;display:block;margin:0 auto 12px}
.w6-monday .w6-qr svg{width:290px;height:290px}
.w6-qr figcaption{font-size:25px;font-weight:650;color:var(--ink)}.w6-qr figcaption small{display:block;font-size:20px;font-weight:400;color:var(--muted);margin-top:2px}
@media(max-width:760px){.reading .w6-monday{grid-template-columns:minmax(0,1fr)}.reading .w6-qr{flex-direction:column;align-items:center}.reading .w6-mon h3{font-size:21px}.reading .w6-mon p{font-size:18px}}`);

const qr=(k,color=COL.ink)=>`<svg viewBox="-2 -2 ${Q[k].size+4} ${Q[k].size+4}" role="img" aria-label="QR code for ${esc(Q[k].url)}"><rect x="-2" y="-2" width="${Q[k].size+4}" height="${Q[k].size+4}" fill="#fff"/><path d="${Q[k].path}" fill="${color}"/></svg>`;

// ---------------------------------------------------------------------------------------- the talk on one map
// Follow one proposed edit through both decisions. The tool can refuse a
// request. An independent check decides whether to accept the completed work.
const T=need(await data('traces'),'check','tidy','invoices');
const ink='#18233a',grey='#4b5e76';
const mid=(x,y,s,c=ink,size=23,weight=620)=>label(x,y,s,{anchor:'middle',fill:c,size,weight});
const link=(x,y,u,v,c=grey)=>arrow(x,y,u,v,{stroke:c,w:3,head:13});
// Match the two feedback paths so the audience can compare what comes back.
{
 const pair=(x,title,second,colour,ic,out,back,example,caption)=>{
  const y=196,r=63,l=x-163,h=x+163;
  const actor=(cx,name,c,glyph)=>
   `<circle cx="${cx}" cy="${y}" r="${r}" fill="${c}0a" stroke="${c}" stroke-width="3"/>`+
   icon(glyph,cx,y-16,34,c)+mid(cx,y+27,name,c,22,720);
  return mid(x,43,title,ink,32,740)+
   actor(l,'Model',COL.guess,'spark')+actor(h,second,colour,ic)+
   link(l+r+5,y-18,h-r-5,y-18,COL.guess)+mid(x,y-41,out,COL.guess,22,680)+
   link(h-r-5,y+18,l+r+5,y+18,colour)+mid(x,y+55,back,colour,22,680)+
   mid(x,331,example,ink,26,660)+mid(x,370,caption,grey,22,530);
 };
 const inner=pair(277,'Within one reply','Text',COL.data,'chat','Next token','Updated text',
  '“Paste the” becomes “Paste the code”','The next prediction uses the added token.');
 const outer=pair(875,'Across model calls','Program',COL.target,'code','Tool request','Result or refusal',
  'The model asks to read billing.py','The next call can use the file contents.');
 S_('two-loops','wrap','How does a model go from words to actions?',{builds:1,
  body:fig(1152,410,inner+line(576,12,576,390,{stroke:'#cdd7e3',w:2})+outer,
   'Within a reply the model predicts the next token from the text so far. Across calls a program checks and runs a requested tool or refuses it. That response becomes context for the next call.'),
  lines:['The model writes a request one token at a time. The program decides whether to act on it.'],
  ask:['What comes back to the model in each loop?'],
  expected:['A new token extends the text. A tool result or refusal gives the next model call new information.'],
  point:'Each model call can generate many tokens. When a program resends the full history with equal additions, total input across calls grows quadratically.',
  transition:'If the program allows an edit and the model stops asking for tools, how do we know the fix worked?'});
}

const node=(x,y,w,c,title,sub)=>{
 const center=x+w/2;
 return `<rect x="${x}" y="${y}" width="${w}" height="98" rx="16" fill="${c}0a" stroke="${c}" stroke-width="2.6"/>`+
  mid(center,y+40,title,c,26,720)+mid(center,y+73,sub,ink,21,520);
};
const feedback=(points,endY,caption,c,gap)=>{
 const [x,y]=points.at(-1),center=(points[0][0]+x)/2;
 return path(points,{stroke:c,w:3})+link(x,y,x,endY,c)+
  `<rect x="${center-gap/2}" y="${y-18}" width="${gap}" height="36" fill="#fafafb"/>`+
  mid(center,y+7,caption,c,21,680);
};
const requestPath=
 node(6,78,183,COL.amber,'Goal','Fix billing.py')+link(194,127,250,127)+
 node(255,78,240,COL.guess,'Model','Propose an edit')+link(500,127,590,127)+
 node(595,78,243,COL.target,'Program','Is the edit allowed?')+
 link(843,127,931,127,COL.target)+mid(887,111,'Yes',COL.target,21,700)+
 node(936,78,209,COL.target,'Tool','Edit billing.py')+
 feedback([[1040,73],[1040,25],[375,25]],73,'Return the edit result',COL.data,255)+
 feedback([[715,181],[715,232],[454,232]],181,'Return a refusal',COL.loss,193)+mid(745,213,'No',COL.loss,21,700);
const verdict=
 link(306,181,306,306)+mid(195,251,'No tool request',grey,21)+
 node(183,312,246,COL.guess,'Final reply','“I fixed it.”')+link(434,361,502,361)+
 node(507,312,310,COL.amber,'Independent check','Check diff and rerun tests')+
 link(822,361,890,361)+node(895,312,250,COL.green,`${T.check.passed} tests pass`,'Test file unchanged');
S_('summary','wrap','Who decides whether the job is done?',{builds:2,
 body:fig(1152,425,requestPath+gonly('1',mid(576,357,'Would you let the model change the tests?',ink,30))+
  gonly('2',verdict),'The model proposes an edit. The program permits or refuses it and returns the result. When the model stops asking for tools, independently inspect the diff and rerun the protected tests.'),
 lines:['The program checks each request. The next model call sees the history plus the result or refusal.',
  'A final reply ends the loop. The diff and the original tests tell us whether to accept the fix.'],
 ask:['What if the model edits the expected answer instead of the discount?','Would you accept a confident reply without a diff?'],
 expected:['Protect the test file and return a refusal. The model can try a different edit within the round limit.',
  'Inspect the changed files, rerun the original tests and check a fresh example.'],
 point:'The program controls permission. An independent check tells us whether the outcome meets the goal. A round limit can also stop the run.',
 transition:'What would count as evidence for another job in the shop?'});

// The same three shop tasks, with proposed access limits and concrete checks.
const jobs=[
 ['code','Fix billing.py','Edit the billing code','Keep the tests read-only.',`${T.check.passed} tests pass`,'Check the diff for other edits.'],
 ['folder','Tidy the inbox','Move files in a copy','Keep the originals.',`${T.tidy.right} files accounted for`,'Check each date and sender.'],
 ['file','Check invoices','Write a report','Leave payment to a person.',`${T.invoices.problems} exceptions`,'Price, quantity, missing order.']
];
const headings=[['Task',12,grey],['What to allow',385,COL.target],['What to verify',795,COL.green]]
 .map(([s,x,c])=>label(x,33,s,{fill:c,size:23,weight:700})).join('');
const checks=jobs.map(([ic,job,act,limit,proof,how],i)=>{
 const y=112+i*122;
 return line(10,y-60,1140,y-60,{stroke:'#d6deea',w:1.6})+
  `<circle cx="41" cy="${y}" r="29" fill="#efe6fc"/>`+icon(ic,41,y,30,COL.guess)+
  label(87,y+9,job,{fill:ink,size:26,weight:700})+link(297,y,356,y)+
  label(385,y-6,act,{fill:COL.target,size:25,weight:700})+label(385,y+26,limit,{fill:ink,size:21})+
  link(698,y,766,y)+label(795,y-6,proof,{fill:COL.green,size:25,weight:700})+
  label(795,y+26,how,{fill:ink,size:21});
}).join('');
S_('exit','wrap','Same loop, different permissions and checks',{builds:1,
 body:fig(1152,420,headings+checks,'For each shop task, grant only the necessary actions and check the result against independent evidence.'),
 lines:['We let the agent flag an invoice mismatch. Who should decide whether money changes hands?'],
 ask:['Which step would you still want to approve yourself?'],
 expected:['For invoices, use code to compare values and let the agent explain the mismatches. Keep the payment decision with a person.'],
 point:'These are recommended limits for the three jobs. The examples used a controlled workspace with synthetic files.',
 transition:'Let’s apply those same checks to a customer who wants a refund.'});

// Give the audience a fresh decision to make before the Q&A.
{
 const questions=[
  ['eye',COL.data,'What can the agent see?','Only this order and its payment records.'],
  ['lock',COL.target,'What can it do on its own?','Draft a reply. A person approves any refund.'],
  ['check',COL.green,'How will we check the result?','Check the ledger for two settled payments.']
 ];
 const mail=
  '<rect x="6" y="46" width="445" height="326" rx="16" fill="white" stroke="#c4cfdf" stroke-width="2"/>'+
  icon('mail',55,93,34,COL.amber)+label(88,102,'Customer email',{fill:COL.amber,size:24,weight:690})+
  line(39,136,417,136,{stroke:'#d6deea',w:2})+
  label(39,190,'I was charged twice',{fill:ink,size:32,weight:730})+
  label(39,247,'I placed one order. Can you',{fill:ink,size:26})+
  label(39,285,'refund the extra payment?',{fill:ink,size:26})+
  label(39,340,'Stationery shop inbox',{fill:grey,size:19,weight:540});
 const prompts=questions.map(([ic,c,q,a],i)=>{
  const y=71+i*137;
  return icon(ic,537,y,37,c)+label(578,y+10,q,{fill:ink,size:28,weight:720})+
   gonly('1',line(578,y+60,1129,y+60,{stroke:'#aebacc',w:2,dash:'7 7'}))+
   gonly('2',label(578,y+55,a,{fill:c,size:23,weight:580}));
 }).join('');
 S_('takeaways','wrap','Three questions before you delegate a task',{builds:2,
  body:fig(1152,415,mail+prompts,
   'A customer reports a duplicate charge. Give the agent access only to the order and payment records. Let it draft a reply. Verify charges against the ledger and require approval for a refund.'),
  lines:['A customer asks for a refund. What would you let an agent do before you step in?',
   'For your first task, set the access limits and decide how to check the result before you run the agent.'],
  ask:['Would this email alone justify sending money?','What if one charge is still pending?'],
  expected:['No. Treat the email as a claim to investigate. Check the order and payment records before deciding anything.',
   'Check whether both payments actually settled. If the records are ambiguous, stop and ask a person to investigate.'],
  point:'Choose a narrow first task. Limit access to relevant records and put a person in charge of consequential actions.',
  transition:'Think of a task from your own week. Where would you want the agent to stop?',
  source:'Illustrative scenario · synthetic customer message'});
}

// ---------------------------------------------------------------------------------------- three things for Monday
const MON=[[COL.target,'Run the notebook','In Colab, with no key.'],
 [COL.amber,'Give it a task from your own work','Extend the challenge in 5.1.'],
 [COL.green,'Write down the checks first','How will you know it is right?']];
S_('monday','wrap','Three things to try on Monday',{builds:3,nb:nb('part-0','▶ The notebook'),
 body:`<div class="w6-monday"><div class="w6-mon">${MON.map(([c,t,d],i)=>`<div style="--c:${c}"><span class="n">${i+1}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div>
  <div class="w6-qr"><figure>${qr('notebook')}<figcaption>The notebook<small>Opens in Colab</small></figcaption></figure></div></div>`,
 lines:['Run the offline lab. The reference traces are embedded.',
  'Adapt the invoice challenge to a synthetic example from your own work.',
  'But before you run it, write down how you will check the result. Those checks are your first evals.'],
 ask:['Who has a laptop open? Scan the code and run the first cell now.','Which task from your week would you type in?','For that task, what would a correct result look like?'],
 expected:['A few will open it. Promise help after the session.','Reconciliations, weekly reports, sorting a shared folder, checking one document against another.',
  'A total that matches, a test that passes, a list with nothing missing. If nobody can say, the task is not ready for an agent.'],
 point:'Three next steps, none of which needs a budget: run the notebook, give the agent your own task, and write the checks first.',
 transition:'Thank you.'});

// Leave both resources in reach while the audience asks questions.
const lab='https://sustainability-lab.github.io/';
const external=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${text}</a>`;
const resource=(k,title,caption)=>external(Q[k].url,
 `<figure>${qr(k)}<figcaption>${title}<small>${caption}</small></figcaption></figure>`);
css(`
.w6-finish{display:grid;grid-template-columns:490px 1fr;gap:35px 56px;align-items:center}
.w6-finish a{text-decoration:none;color:#14529a;text-underline-offset:5px}
.w6-finish a:hover,.w6-finish a:focus-visible{text-decoration:underline}
.w6-lab .illo img{height:236px;object-fit:cover;object-position:center 38%;mix-blend-mode:normal;border-radius:12px}
.w6-lab h3{font-size:26px;line-height:1.2;letter-spacing:-.5px;margin:15px 0 6px;color:var(--ink)}
.w6-lab a{color:#006457}
.w6-lab p{color:#405066;font-size:21px;line-height:1.3}
.w6-resources{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}
.w6-resources figure{margin:0;text-align:center}
.w6-resources svg{width:236px;max-width:100%;display:block;margin:0 auto 16px}
.w6-resources figcaption{font-size:25px;font-weight:680;line-height:1.25;color:#14529a}
.w6-resources small{display:block;font-size:18px;font-weight:500;color:#405066;margin-top:7px}
.w6-contact{grid-column:1/-1;display:flex;justify-content:space-between;align-items:baseline;border-top:2px solid #d1d9e6;padding-top:21px;gap:16px;font-size:22px;color:#374151}
.w6-contact strong{font-size:26px;color:var(--ink);font-weight:700}
.w6-contact a{font-weight:620}
.w6-contact b{color:var(--ink);font-weight:620;margin-right:8px}
@media screen and (max-width:1160px){
 .reading .w6-finish{grid-template-columns:1fr 1.2fr;gap:24px}
 .reading .w6-contact{flex-wrap:wrap;font-size:19px}
 .reading .w6-resources small{overflow-wrap:anywhere}
}
@media screen and (max-width:890px){
 .reading .w6-finish{grid-template-columns:1fr;gap:28px}
 .reading .w6-resources svg{max-width:100%;width:190px}
 .reading .w6-resources figcaption{font-size:20px}
 .reading .w6-resources small{font-size:16px}
 .reading .w6-lab .illo img{height:auto;max-height:315px}
 .reading .w6-contact{flex-direction:column;gap:10px;font-size:18px}
}
@media screen and (max-width:500px){
 .reading .w6-resources{grid-template-columns:1fr}
}`);
S_('thanks','wrap','Thank you. Questions?',{builds:1,
 body:`<div class="w6-finish">
  <div class="w6-lab">${illo('sustainability-lab.jpg','Members of the Sustainability Lab celebrating a PhD defence at IIT Gandhinagar in February 2026.')}
   <h3>${external(lab,'Sustainability Lab')} · IIT Gandhinagar</h3>
   <p>We study air quality, energy and health with AI.</p></div>
  <div class="w6-resources">${resource('slides','These slides',esc(SITE.replace('https://','').replace(/\/$/,'')))}
   ${resource('notebook','Try the notebook','Colab · No API key needed')}</div>
  <div class="w6-contact">
   ${external('https://nipunbatra.github.io/','<strong>Nipun Batra</strong>')}
   ${external('https://x.com/nipun_batra','<b>X</b> @nipun_batra')}
   ${external('https://www.linkedin.com/in/nipunbatra0/','<b>LinkedIn</b> /in/nipunbatra0')}
   ${external(lab,'sustainability-lab.github.io')}
  </div>
 </div>`,
 lines:['Run Setup and sections 1.5 to 1.7. Which tests fail when the agent says “done” too soon?'],
 ask:['If the agent stopped before editing the billing rule, how would you find out?'],
 expected:['The discounted orders fail, including the full discount case. The last assertion in section 1.7 tries a policy that immediately says “done” and checks that the verifier catches it.'],
 point:'The default lab uses a replay and an in-memory shop. Leave it on replay to practise without an API key. Invite questions and leave the links on screen.',
 transition:'',
 source:`${external(REPO,'Code and data · github.com/nipunbatra/ai-agents')} &nbsp; · &nbsp; ${external(lab+'memories.html','Photo · Sustainability Lab, February 2026')}`});
