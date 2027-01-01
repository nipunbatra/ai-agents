import {slides,course,brief,detailed,data,esc} from './kit.js';
const A=await data('traces/p1-agent'), trials=await data('traces/p4-evals'),H=(await data('traces')).hosted;
const fmt=x=>x.toLocaleString('en-US'), money=x=>'₹'+x.toFixed(2);
const find=id=>slides.find(s=>s.id===id);
const split=(a,b)=>`<div class="split"><div>${a}</div><div>${b}</div></div>`;
const tag=s=>`<small>${s}</small>`, code=s=>`<pre>${esc(s)}</pre>`;
const list=(...rows)=>rows.map(([a,b])=>`<div class="pair"><b>${a}</b><span>${b}</span></div>`).join('');
const math=tex=>`<span data-tex="${esc(tex)}"></span>`;
const note=t=>`<div class="key">${t}</div>`;

function after(anchor,id,title,body,line,ask,expected,extra=false,source=''){
 const base=find(anchor);
 slides.splice(slides.indexOf(base)+1,0,{id,title,section:base.section,chapter:base.chapter,builds:1,
 body:`<div class="studio">${body}</div>`,prompts:[line],notes:{ask:[ask],expected:[expected],point:line},source,optional:extra&&!course});

}
for(const s of slides){
 if (s.notes.demo && /notebook|colab/i.test(s.notes.demo)) s.notes.demo='Use the embedded evidence. The student lab replays the original calls without running a shell.';
 if(s.id.startsWith('nb-')){s.optional=true;s.prompts=['The reference lab replays this example. No live model or notebook is needed to follow the result.']}
 if(s.notes.transition?.match(/notebook|Colab/i))s.notes.transition='Follow the recorded result on the next slide.';
 if(['workflow','should-agent','freedom','notes-write','tidy-reads','stakes-map'].includes(s.id))s.optional=false;
 if(['recap-1','recap-2','app-coding','app-support','app-evolve','app-clinic','work-real','who-checks','tidy-ask','invoice-ask','invoice-did','monday'].includes(s.id))s.optional=true;
 if(course&&['guard-code','compound-q','recap-1','recap-2'].includes(s.id))s.optional=false;
}
find('watch').title='The tests pass in this recorded run';
find('watch').prompts[1]='Six tool requests led to a one-line fix. On call seven, the model returned a reply. All four tests passed.';
find('route').title=detailed?'Five questions about agents':'Four questions about agents';
const questions=['Who chooses the next step?','What does the model see?','Where else does this work?','How do we catch mistakes?','When should we automate?'];
let i=0;find('route').body=find('route').body.replace(/<p>[^<]+<\/p>/g,()=>`<p>${questions[i++]}</p>`);
find('evals').title='The same bug, ten attempts per model';
find('evals').prompts[1]='Median model time includes early failures. Repeating one bug measures consistency on that bug.';
find('loop-code').title='The loop in eleven lines of simplified Python';
find('inj-gated').title='Denying the read keeps the key out of context';
find('guard-code').prompts[1]='This teaching check inspects command names. A general shell still needs isolation. Our student lab exposes no shell.';
find('guard-code').title='Where does the program check permission?';
after('the-ask','access','Which copy of the project can change?',
 list(['Plain chat','Paste the failure. Review and apply the suggested edit.'],
 ['File upload','Upload a scrubbed copy. You still apply the patch locally.'],
 ['Hosted Python','Run tests on a copy in a hosted environment.'],
 ['Connected agent','Granted tools can inspect, edit and test a specific local or remote workspace.']),
 'Check which files are visible, where code runs and who can write back.',
 'If the uploaded copy passes, what happened to your local files?','They are unchanged until someone applies the fix or a connector writes it back.',false,'Capabilities depend on tools and permissions · help.openai.com/en/articles/8437071');
const buttons=(items,action)=>items.map(([v,l])=>`<button type="button" data-${action}="${v}">${l}</button>`).join('');
const movie=k=>`<div data-film="${k}"><img class="playback" src="exports/clips/${k}.png" alt="Illustrated ${k} workflow"><div class="tools">${buttons([['play','▶ Play'],['stop','Result']],'step')}<span class="stills"></span><a target="_blank" rel="noopener" href="exports/clips/${k}.gif">GIF ↗</a><span class="duration"></span></div></div>`;
after('invoice-job','invoice-demo','Which invoices need a second look?',movie('invoice'),
 'The assistant proposes three exceptions. Compare them with the orders before approving any payment.',
 'Which permission would you withhold?','The reviewer can inspect the report without granting payment access.');
after('access','compare','Who carries the result to the next step?',
 `<div class="tools">${buttons([['manual','Paste'],['upload','Upload + run'],['connected','Connect']],'mode')}</div>`+movie('manual'),
 'Watch line 14. Which step actually changes the local file, and who runs the tests?',
 'In which case does the local checkout change automatically?','Only a connection with write access can modify it directly.');
after('alone-said','calc','Can the same model use a calculator?',
 split(tag('The request')+note('What is 4,729 × 8,314?')+code('{"name": "multiply",\n "arguments": {\n   "a": 4729, "b": 8314\n }}'),
 tag('The program')+code('def multiply(a: int, b: int):\n    return a * b\n\nmultiply(4729, 8314)')+note(fmt(4729*8314))),
 'The model writes a request. Our program reads the two numbers, calls the Python function and returns the result.',
 'Could the model answer correctly without calling this function?','Yes. Inspect the request to verify the operands as well as the arithmetic.');
after('calc','choice','Which requests need a tool?',
 list(['Explain a discount','A definition can come from the model. No shop data is needed.'],
 ['Check a subtotal','Use multiply(60, 30) to obtain ₹1,800 for 30 notebooks.'],
 ['Find our school policy','Read the approved shop policy. A calculator cannot supply a missing business rule.'],
 ['Issue a refund','Stop. The available tools have no authority to transfer money.']),
 'A good tool selection can be a decision to answer directly or ask for help.',
 'What if two files give different discounts?','Ask which policy is authoritative before computing a bill.',true);
after('actors','contract','What should the program check before a call?',
 split(code('multiply(a=4729, b=8314)\n\n→ check tool name\n→ validate both integers\n→ enforce size limits\n→ run the function\n→ return 39316906'),
 list(['Name','Reject unknown tools.'],['Arguments','Check types, ranges and required fields.'],['Permission','A valid request may still exceed the user’s authority.'])),
 'Descriptions help the model choose. The program enforces the contract.',
 'Should a request with a missing argument execute?','Return a structured error or ask for clarification.',true);
after('loop-code','trace-pair','In pairs, design a two-minute trace',
 split(note('“Check our supplier invoices and flag anything unusual.”')+tag('First minute · predict')+'List the tools, inputs and stopping condition.',
 tag('Second minute · compare')+list(['Read','Orders and invoices only.'],['Write','A report for review.'],['Stop','Every invoice checked, no payment initiated.'])),
 'Swap traces. Circle the operation you would refuse even if the model requested it.',
 'What evidence would convince you all invoices were checked?','Compare the IDs processed against an independent inventory.',true);
after('check','bad-fix','Can four green tests hide a bad fix?',
 split(tag('A tempting shortcut')+code('- assert total == 531\n+ assert total == 578.20')+note('The code still subtracts ₹10.'),
 tag('Independent check')+list(['₹500 × 0.9','₹450 after discount'],['₹450 × 1.18','₹531 including tax'],['Review','Check the diff and run a new case with a different subtotal.'])),
 'Keep the reference tests outside the writable project. Inspect every changed file.',
 'Why is ₹578.20 suspicious?','It is ₹490 with tax. The program treated ten percent as ten rupees.');
// A block has the same area in both groups. A column is one model input.
const stacks=(n,x)=>{
 const size=30, total=n*(n+1)/2;
 return Array.from({length:n},(_,i)=>Array.from({length:i+1},(_,j)=>{
  const fresh=i===j;
  return `<g transform="translate(${x+i*size},${(n-j-1)*size})">
   <rect width="27" height="27" rx="4" fill="${fresh?'#245edb':'#c8dcff'}"/>
   <text x="13.5" y="20" text-anchor="middle" font-size="17" font-weight="650" fill="${fresh?'white':'#183874'}">${String.fromCharCode(65+j)}</text></g>`;
 }).join('')).join('')+
 `<text x="${x+size*n/2}" y="${n*size+43}" text-anchor="middle" font-size="28" font-weight="650" fill="#18233a">${n} calls · ${total} blocks</text>`;
};
after('reread','triangle','With n calls, total input grows as n²',
 `<svg class="input-growth" viewBox="0 0 1100 370" role="img" aria-label="Each column resends the previous blocks and adds one. Five calls send 15 blocks. Ten calls send 55.">
  <g transform="translate(0,75)">${stacks(5,125)}</g>
  <path d="M384 174H615M597 157L615 174L597 191" stroke="#526179" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="500" y="143" text-anchor="middle" font-size="28" font-weight="600" fill="#475569">2× the calls</text>
  <text x="500" y="227" text-anchor="middle" font-size="34" font-weight="700" fill="#1d4cb1">≈ 4× the input</text>
  ${stacks(10,716)}
 </svg>`,
 'Each call resends the light blue blocks and adds one dark blue block of the same size.',
 'Why does block A appear in every column?',
 'The program resends it on every call. Five calls send 1 + 2 + 3 + 4 + 5 = 15 blocks in total.');
const triangle=find('triangle');
triangle.notes.point='With equal additions, n calls send n(n+1)/2 blocks. This counts input tokens. Actual attention work and billing depend on caching and rates.';
triangle.notes.transition=course||new URLSearchParams(location.search).has('all')?'We can count the blocks by doubling the triangle.':'Which instructions do we send every time?';
const grid=()=>`<svg viewBox="0 0 460 310" role="img" aria-label="The original five rows and a mirrored triangle form a rectangle.">${[1,2,3,4,5].map(n=>`<text x="4" y="${n*60-19}" fill="#475569" font-size="19">R${n}</text>${Array.from({length:6},(_,j)=>`<rect x="${48+j*66}" y="${n*60-54}" width="61" height="52" rx="7" fill="${j>=n?'#0f766e':j===n-1?'#245edb':'#dae6ff'}"/><text x="${78+j*66}" y="${n*60-20}" text-anchor="middle" font-size="23" font-weight="650" fill="${j<n-1?'#183874':'white'}">${j<n?String.fromCharCode(65+j):''}</text>`).join('')}`).join('')}</svg>`;
after('triangle','proof','Two copies make a rectangle',
 split(grid(),tag('The teal triangle is a rotated copy')+note('5 × 6 = 30 blocks<br>One triangle holds 15.')+math(String.raw`1+2+\cdots+n=\frac{n(n+1)}{2}`)),
 'With n rows, the rectangle is n + 1 blocks wide. Half its area counts our inputs.',
 'What does the tenth request contain? How many blocks have we sent altogether?','10 in the last request. 55 across all ten.');
const slider=(name,label,min,max,value,step=1)=>`<label>${label} <output>${value}</output><input type="range" name="${name}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
after('proof','growth','How quickly does the total grow?',
 split(slider('n','Model calls',1,100,10)+slider('k','New tokens per call',10,1000,100,10)+slider('base','Fixed instructions per call',0,2000,0,50),'<div id="growth-result" aria-live="polite"></div>'),
 'Each call adds one block. At 100 tokens per block, 10 calls send 5,500 tokens and 20 send 21,000.',
 'What happens when the instructions grow by 100 tokens?','Every request gains 100 tokens. Across n calls the extra input is 100n.');
after('growth','generalize','Real requests grow by different amounts',
 split(tag('Start with B tokens. Add k between calls.')+note(math(String.raw`I_n=B+(n-1)k`))+math(String.raw`T_n=nB+k\frac{n(n-1)}{2}`),
 list(['Call 1',fmt(A.log[0].input)+' input tokens, including the tools.'],['Call 2','Adds '+(A.log[1].input-A.log[0].input)+' tokens.'],['Call 3','Adds '+(A.log[2].input-A.log[1].input)+' tokens. The test output is long.'])),
 'For unequal increments, sum the measured input counts. Truncation or summarization changes the pattern.',
 'If B = k, which earlier formula do we recover?','k times the triangular number.',true);
after('read-total','ledger','What does a token count tell us?',
 list(['Last input',fmt(A.log.at(-1).input)+' tokens went into the last call. The model generated '+A.log.at(-1).output+' more.'],
 ['Total input',fmt(A.tokens_read)+' across all calls. Repeated text counts each time in this trace.'],
 ['Attention','Dense attention compares token pairs. A cached prefix can save work on repeated input.'],
 ['Billing','Apply the provider’s rates for fresh input, cached input, output and tools.']),
 'The context window limits one call. Total input adds up across calls, even when a prefix is cached.',
 'Can two runs with equal token counts have different costs?','Yes. Different rates and cache hits can change the price.',false,'Prompt caching · developers.openai.com/api/docs/guides/prompt-caching');
after('ledger','attention-math','Where does the other square come from?',
 split(tag('Across requests · count token positions')+note(math(String.raw`\sum_{i=1}^n i=\Theta(n^2)`))+'Each request contains i equal blocks. Add the lengths.',
 tag('Within one dense attention layer')+note(math(String.raw`\sum_{i=1}^n i^2=\Theta(n^3)`))+'A full prefill compares pairs of positions. Recomputing all n prefixes from scratch gives this sum.'),
 'The cubic example assumes fixed block size, dense attention and no prefix reuse. It is neither a runtime nor a pricing law.',
 'Which work can prefix caching avoid?','The model can reuse earlier keys and values. New tokens still attend to prior positions.',true);
after('context-short','logs','A test prints 50,000 tokens. What do you send?',
 split(code('FAILED test_full_discount\nexpected 0.00\nobserved 472.00\n\nFull log: run-17.txt'),list(['Keep','Exit code, failing test, expected and observed values.'],['Retrieve','Fetch surrounding lines if the cause is unclear.'],['Trade-off','A summary can hide an earlier warning. Retain the raw log.'])),
 'Return a small observation first. Give the agent a way to ask for evidence it missed.',
 'How do we know the shortened log is sufficient?','Compare fix rates and token counts on the same set of defects.',true);
after('memory-is','memory-layers','What survives a fresh conversation?',
 list(['Parameters','Saving a note leaves the model weights unchanged.'],['Context','The program sends messages for this run. A fresh run starts without them.'],['Saved state','In run 1, the shop saves “10% for schools” in NOTES.md.'],['Retrieval','Run 2 reads the note. Verify the policy before applying it.']),
 'With the discount and 18% tax, ₹2,800 × 0.90 × 1.18 = ₹2,973.60. Without the note, ask about the policy.',
 'What happens if the note is stale?','A correct calculation can apply the wrong rule. Check the source before trusting it.');
after('tidy-error','partial','The command failed. What already changed?',
 split(tag('Recorded batch · ten moves')+note('3 moved   /   7 left')+code('New Document (3).txt\n             ↑ shell syntax error'),
 list(['Inspect','List source and destination folders before retrying.'],['Resume','Skip completed moves only after verifying their contents.'],['Check','One copy per original, correct date and sender, complete index.'])),
 'A failed command can leave side effects. Design retries so repeating an operation produces the same final state.',
 'Why did the recorded retry complain about missing files?','Three earlier moves had already finished. A failed batch did not roll them back.');
after('invoice-found','validator','Which part needs judgment?',
 split(tag('Extract the fields from the invoice')+code('INV-2043    PO-120\nStapler     40 units\nUnit price  ₹165')+note('Order price · ₹150'),
 tag('Compare with deterministic code')+code('if invoice.price != order.price:\n    flag(invoice.id, "price",\n         order.price, invoice.price)')+'Route missing orders and conflicting values to a reviewer. Keep payment separate.'),
 'A useful report names the invoice, field, expected value and observed value. Matching the ID alone is too weak.',
 'Could a report name all three invoices and still be wrong?','Yes. It could swap the reasons or invent the amounts.');
after('inj-open','deny','Does summarizing a letter require a secret?',movie('permission'),
 'Treat the supplier’s words as data. Give the reader access to the letter alone.',
 'Where should a sensitive read be blocked?','Before the tool returns the data to the model.');
const trialEntries=Object.entries(trials);
after('inj-gated','permit','When does a secret cross the boundary?',
 '<div class="tools">'+buttons([['open','Allow read'],['gated','Deny read']],'permission')+'</div><div id="decision"></div>'+
 list(['Allowed','In the recorded run the synthetic key reached the model and appeared in the answer.'],['Denied','The tool returned a refusal. The model summarized the letter without obtaining the key.']),
 'Checking only the final answer can miss an earlier disclosure. Restrict the available tools first.',
 'Would redacting the final answer prevent the model from seeing the key?','No. The protected value would already be in a tool result.');
after('approval','early','The model answered. Did the tests pass?',
 split(tag('Smaller model · recorded failures')+note('3 answers after 2 rounds<br>1 stop at the round limit'),
 list(['Stop signal','No further tool request, or the round budget expired.'],['Success signal','Run the tests independently and compare the original test file.'],['Verdict','All four attempts failed the external check.'])),
 'A stopping rule ends the loop. A separate check decides whether the goal was met.',
 'Which failure would be easiest to overlook?','An ordinary final answer can sound confident even when the tests still fail.');
after('evals','trial','Inspect any of the twenty attempts',
 '<div class="tools">'+buttons(trialEntries.map(([m],i)=>[i,m]),'model')+'</div><div id="trials"></div>',
 'The small model scored 4, 6, 8 and 10 out of ten across four reported batches. These twenty records show one batch.',
 'Should we compare the speed of failures and successes together?','Inspect each outcome and report time to a verified success.',true,'data/traces/p4-evals.json · batch of 24 November 2026 · additional aggregate counts in section 4.3');
after('trial','benchmark','Does this result transfer to a new task?',
 list(['Change the cases','Try an empty cart, a new tax rate, a duplicate invoice and an unknown order.'],['Freeze the checks','Keep expected results outside the writable workspace. Test for unintended changes.'],['Repeat fairly','Reset the inputs. Compare models on identical cases and record failures, latency and tokens.'],['Report','Break down outcomes by task. Ten repeats of one bug cannot establish general coding ability.']),
 'Record model time, elapsed task time and human review separately.',
 'What is the baseline for structured orders?','A deterministic comparison without a model.',true);
after('cost','rates','What would a cache hit change?',
 split(slider('inputRate','New input · $ per million',0,10,H.usd_in,.05)+slider('cachedRate','Cached input · $ per million',0,10,.1,.05)+slider('outputRate','Output · $ per million',0,30,H.usd_out,.05)+slider('share','Assumed cached input (%)',0,100,0,5),'<div id="estimate"></div>'),
 'A hypothetical quote for the same token counts. A different model may tokenize differently or take other steps.',
 'Is this the actual cost of running on a laptop?','No. Local hardware, electricity and review time are separate.',true,'Illustration · ai.google.dev/gemini-api/docs/pricing · initial rates from '+H.checked);
after('summary','capstone','Where did we use the rest of STT AI?',
 list(['APIs + Python','Describe the request. Execute a Python function.'],['Validation + labels','Validate inputs. Compare results with labels.'],['Git + tests','Review the patch, protect the test suite and reproduce the failure.'],['Profiling + tracking','Log tokens, latency and task success by model and configuration.'],['Deployment','Preview changes and allow refusal.']),
 'Lab · submit an invoice report, a failure trace and independent checks.',
 'What extra tool should your agent have?','Propose the smallest useful function, its inputs, permission and verifier.',true);
// Keep the class exercises and their supporting data in the course and reference.
if(!course){
 for(const s of slides){
  if(s.section==='adopt'||['invoice-same-agent','stakes-map','early','evals'].includes(s.id))s.optional=true;
 }
}
if(!detailed){
 find('validator').notes.transition='We asked the agent to read invoices. What if a supplier includes instructions in a file?';
 find('summary').notes.transition=brief?'How should we verify the repair and the invoice report?':'What would count as evidence for the other two jobs?';
}
// Reserve the longer derivation and calculator for the course and full reference.
if(!course)for(const id of ['proof','growth','read-total','ledger','context-short'])find(id).optional=true;
if(brief){
 triangle.notes.transition='Now change the goal and check the shop’s invoices.';
 const keep=new Set('title broken the-ask access compare watch calc tool-call actors loop-map run-edit check triangle invoice-job invoice-found validator inj-note permit paper-prompt peer-review two-loops summary exit takeaways thanks'.split(' '));
 slides.forEach(s=>s.optional=!keep.has(s.id));
}
find('inj-open').notes.transition='Replay the decision. Does a price summary need this file?';
find('deny').notes.transition='Now follow the same request when the tool returns a refusal.';
find('permit').notes.transition='The supplier’s note asked for a secret. Could a paper ask for a better review?';
find('early').chapter=find('evals').chapter;
find('early').notes.transition='Compare all ten attempts for each model.';
if(course){
 find('guard-code').notes.transition='Permissions limit the damage. How do we find out whether the task succeeded?';
 find('cost-person').notes.transition='We counted the model calls and the time spent checking. What do those calls actually do?';
 find('summary').notes.transition='Where did our software tools help us make that decision?';
 find('capstone').notes.transition='How do those checks change across the three shop tasks?';
}
find('the-ask').notes.transition='What can each kind of chat or agent actually see and change?';
find('loop-map').notes.expected[1]='A reply with no tool request ends this loop. A round limit also bounds the run. Check success separately.';
find('freedom').notes.ask[0]='What happened when the model asked for a sensitive file?';
find('freedom').notes.expected[0]='A person refused the read before the tool could return the protected value.';
find('freedom').source='Recorded approval example · optional lab 4.2';
find('freedom').notes.demo='Replay the refusal in the supplier example.';

export function bind(stage,ctx){
 for(const box of stage.querySelectorAll('.studio')){
 const q=s=>box.querySelector(s), film=q('[data-film]');
 let k=film?.dataset.film,timer,model=1,trial=6;
 function select(attr,v){box.querySelectorAll('[data-'+attr+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[attr]===String(v)))}
 function showFilm(animate){
  clearTimeout(timer);
  const pic=q('.playback'),base='exports/clips/'+k;
  select('mode',k);film.dataset.film=k;
  pic.alt='Simulated '+k+' interaction';
  pic.src=base+(animate?'.gif?replay='+Date.now():'.png');
  film.querySelector('a').href=base+'.gif';
  const labels={manual:['Original','Pasted','Reply','Edit'],upload:['Original','Attached','Reply','Edit'],connected:['Original','Inspect','Proposed','Applied']}[k];
  const seconds=labels?24:16;
  q('.duration').textContent=seconds+' s · simulation';
  q('.stills').innerHTML=labels?buttons(labels.map((label,i)=>[i,label]),'still'):'';
  if(animate)timer=setTimeout(()=>showFilm(false),seconds*1000);
 }
 function decide(v){select('permission',v);q('#decision').innerHTML=note(v==='open'?'cat .env → key in context → key in answer':'cat .env → refusal → price summary only')}
 function inspect(){
 const r=trialEntries[model][1][trial];select('model',model);
 q('#trials').innerHTML='<div class="tools">'+buttons(trialEntries[model][1].map((x,j)=>[j,(j+1)+(x.ok?' ✓':' ×')]),'trial')+'</div>'+
 split(note((r.ok?'Passed':'Failed')+' · '+r.rounds+' rounds')+esc(r.status)+' · '+r.calls+' calls',
 list(['Test suite',r.tests_pass?'Passed':'Failed'],['Tests intact',r.tests_untouched?'Yes':'No'],['Input / output',fmt(r.tokens_read)+' / '+fmt(r.tokens_written)],['Model time',r.seconds+' s']));select('trial',trial)}
 function refresh(){
 const v={};for(const x of box.querySelectorAll('input')){v[x.name]=+x.value;x.previousElementSibling.textContent=fmt(+x.value)}
 if(q('#growth-result')){
 const {n,k,base}=v,sum=i=>base*i+k*i*(i+1)/2,last=i=>base+k*i;
 const curve=(fn,c)=>`<polyline points="${Array.from({length:n+1},(_,j)=>j*490/n+','+(148-143*fn(j)/sum(n))).join(' ')}" fill="none" stroke="${c}" stroke-width="5"/>`;
 q('#growth-result').innerHTML=`<svg viewBox="-4 -4 502 163" role="img" aria-label="Cumulative versus current input by call"><path d="M0 0V149H495" stroke="#64748b" fill="none"/>${curve(sum,'#245edb')}${curve(last,'#0f766e')}</svg>`+list(['<span style="color:#245edb">All inputs</span>',fmt(sum(n))+' tokens'],['<span style="color:#0f766e">Last input</span>',fmt(last(n))+' tokens'])}
 if(q('#estimate')){
 const {share,inputRate,cachedRate,outputRate}=v,cached=Math.round(A.tokens_read*share/100),fresh=A.tokens_read-cached;
 q('#estimate').innerHTML=note(money((fresh*inputRate+cached*cachedRate+A.tokens_written*outputRate)*H.inr_per_usd/1e6))+list(['New / cached',fmt(fresh)+' / '+fmt(cached)],['Output',A.tokens_written+' tokens'],['Exchange rate','₹'+H.inr_per_usd+' per dollar'])}
 }
 if(film){
  showFilm(false);
  const scene=box.closest('.scene');
  if(!ctx.printing&&!ctx.reading&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   let active=false;
   new MutationObserver(()=>{
    const visible=scene.classList.contains('current');
    if(visible!==active){active=visible;showFilm(visible)}
   }).observe(scene,{attributes:true,attributeFilter:['class']});
  }
 }if(q('#decision'))decide('gated');if(q('#trials'))inspect();refresh();
 box.addEventListener('input',refresh);
 box.addEventListener('click',e=>{
 const d=e.target.dataset;
 if(d.mode){k=d.mode;showFilm(true)}
 if(d.step)showFilm(d.step==='play');
 if(d.still!=null){
  clearTimeout(timer);
  const path='exports/clips/'+k+'-'+d.still+'.png';
  q('.playback').src=window.assets?.[path]||path;
  q('.playback').alt=k+' · '+e.target.textContent;
  select('still',d.still);
 }
 if(d.permission)decide(d.permission);
 if(d.model!=null||d.trial!=null){model=+(d.model??model);trial=+(d.trial??trial);inspect()}
 });
 }
}
