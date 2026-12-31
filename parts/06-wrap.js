// Close with a concrete permission decision and three examples of independent checks.
// QR codes: data/qr.json (scripts/sci/qr.cjs).
import {S_,gonly,data,need,css,esc,COL,fig,icon,arrow,line,path,label,nb,SITE,REPO} from '../kit.js';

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
.w6-repo{text-align:center;margin-top:14px}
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
 lines:['Pick one task from your week. What would you let an agent do, and how would you check its work?'],
 ask:['Which step would you still want to approve yourself?'],
 expected:['For invoices, use code to compare values and let the agent explain the mismatches. Keep the payment decision with a person.'],
 point:'These are recommended limits for the three jobs. The examples used a controlled workspace with synthetic files.',
 transition:'Invite questions and share the slide and notebook links.'});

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

// ---------------------------------------------------------------------------------------- thanks
S_('thanks','wrap','Thank you. Questions?',{builds:1,
 body:`<div class="w6-qr"><figure>${qr('slides')}<figcaption>These slides<small>${esc(SITE.replace('https://',''))}</small></figcaption></figure>
  <figure>${qr('notebook')}<figcaption>The notebook<small>Opens in Colab</small></figcaption></figure></div>
  <p class="caption w6-repo">Slides, notebook, data and sources: ${esc(REPO.replace('https://',''))}</p>`,
 lines:['Thank you for your time. What would you like to ask?'],
 ask:['Which job in your own team would you like to talk through?'],
 expected:['Common asks: HR screening, legal contracts, sales outreach, manufacturing quality. Run each through the two questions of the map: how easy is the result to check, and what does a mistake cost?'],
 point:'Close, and open the floor.',transition:'',
 source:'Nipun Batra, IIT Gandhinagar · nipunbatra.github.io'});
