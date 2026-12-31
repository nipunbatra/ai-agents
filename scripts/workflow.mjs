// A synchronized, simulated editor and conversation. One time unit is a tenth of a second.
export function workflow(key,t){
 const upload=key==='upload', agent=key==='connected';
 const original='amount = amount - discount_percent',fix='amount = amount * (1 - discount_percent / 100)';
 const prompt=agent?'Fix the failing tests. Leave the tests unchanged.':upload?'Fix the discount in this copy. Run its tests.':'Why does 10% off ₹500 give ₹490 before tax?';
 const at=(...sequence)=>sequence.filter(([i])=>i<=t).at(-1)[1];
 const text=(s,i,n)=>s.slice(0,Math.max(0,Math.floor((t-i)*s.length/n)));
 const instruction=at([0,'Two tests fail. Inspect the discount in billing.py.'],
 ...(agent?[[22,'Grant access to this project only.'],[44,'Give the agent a goal.'],[82,'The agent runs the original tests and reads the failure.'],[110,'The agent reads billing.py and proposes a one-line edit.'],[156,'Review the proposed change before allowing the edit.'],[180,'The agent writes the approved change to your project.'],[200,'The agent reruns the tests in the same folder.']]:
 upload?[[22,'Select the code and its tests.'],[44,'Attach both files to the message.'],[79,'The hosted workspace receives a copy.'],[115,'The copy passes. Your local project is still unchanged.'],[150,'Download the corrected file.'],[168,'Compare the downloaded file with your local version.'],[185,'Apply the change to your original file and save.'],[200,'Rerun the tests locally.']]:
 [[22,'Select the relevant code and copy it.'],[43,'Switch to chat and paste the code.'],[61,'Type the question and send it with the excerpt.'],[96,'Read the explanation. Your editor has not changed.'],[138,'Copy the replacement line from the reply.'],[161,'Switch back and select the faulty line.'],[182,'Paste the replacement and save billing.py.'],[200,'Return to the terminal and rerun the tests.']]),
 [220,agent?'Review the diff and the passing tests.':'Check the local result. Only the discount line changed.']);
 const saved=agent?180:193, changed=t>=(agent?180:upload?185:182),selected=t>=22&&t<43&&!agent;
 const cmd=at([0,'LOCAL PROJECT'],[22,agent?'Grant access':upload?'Select files':'⌘ C'],[43,agent?'Project attached':upload?'Attach':'⌘ V'],[60,'Compose'],[agent||upload?79:92,'Send ↑'],[110,agent?'Read':'Review'],[145,agent?'Review diff':upload?'Download':'⌘ C'],[163,agent?'Approve edit':upload?'Compare':'⌘ Tab'],[180,agent?'Write file':upload?'Apply edit':'⌘ V'],[193,agent?'Saved':'⌘ S'],[200,'Run tests'],[220,'Verified ✓']);
 const line=(num,s,cls='')=>`<div class="row ${cls}"><i>${num}</i>${s}</div>`;
 const failure='2 failed, 2 passed';
 const send=agent||upload?79:92;
 const context=agent?'▣  shop/   ·   scoped access':upload?'▤  billing.py    +    test_billing.py':'amount = subtotal(items)<br>'+original;
 const right=t<43? (t<22?'<div class="empty">What can I help with?</div>':agent?'<div class="pick">Allow this project?<b>shop/ · read, edit, test</b></div>':upload?'<div class="pick">Choose files<b>✓ billing.py<br>✓ test_billing.py</b></div>':'<div class="empty">Switch to chat &nbsp; ⌘ Tab</div>'):
 `<div class="${t<send?'compose':'sent'}"><div class="excerpt">${context}</div>${text(prompt,agent||upload?46:60,agent||upload?29:28)}${t<send?'<b>▏</b><span class="up">↑</span>':''}</div>`;
 const reply=agent?at([0,''],[79,'Running pytest…'],[90,'2 failures · reading billing.py…'],[110,'The discount is a percentage. Apply this edit?'],[180,'Edit applied. Running the original tests…'],[220,'4 passed. One line changed. Tests untouched.']):
 upload?at([0,''],[79,'Reading the uploaded files…'],[96,'Testing the corrected copy…'],[115,'4 passed in the uploaded copy. Download the fix.'],[163,'Downloaded to Downloads/billing.py.']):
 text('You subtract ₹10 instead of 10%. Multiply by 0.90.',96,26);
 const response= t<send?'':`<div class="response">${reply}${t<(agent?117:upload?115:123)?'':`<div class="fix">${fix}</div><div class="copy">${agent?(t<180?'Allow edit':'✓ Applied'):upload?(t<163?'↓ Download billing.py':'✓ Downloaded'):t<149?'Copy code':'✓ Copied'}</div>`}</div>`;
 const pos=agent?[[0,385,178],[20,415,177],[32,884,182],[45,864,176],[74,1106,194],[100,780,245],[165,1040,310],[190,477,221],[220,394,292]]:
 [[0,409,175],[22,121,146],[36,455,175],[47,721,118],[75,1087,196],[116,830,238],[142,1052,309],[152,1052,309],[162,120,176],[177,463,176],[190,512,217],[194,512,217],[203,324,273],[221,411,302]];
 const j=pos.findIndex(a=>a[0]>t);
 let cursor='';
 if(j>0){const [start,x,y]=pos[j-1],[end,u,v]=pos[j],r=(t-start)/(end-start),w=r*r*(3-2*r);
 cursor=`<svg style="left:${Math.round(x+w*(u-x))}px;top:${Math.round(y+w*(v-y))}px" width="22" height="27" viewBox="0 0 26 32"><path d="M2 2L3 26 10 20 15 30 20 27 15 18 24 17Z" stroke="white" stroke-width="2" fill="#101826"/></svg>`}
 return `<style>
 *{box-sizing:border-box}body{margin:0;background:#edf1f7;font:19px -apple-system,system-ui;color:#15223a}main{display:block!important;padding:0!important;height:354px!important}
 .top{height:48px;display:flex;align-items:center;gap:14px;padding:0 15px;font-size:21px;font-weight:650}
 .top b{margin-left:auto;color:#17468d;background:#dae7ff;border-radius:7px;padding:4px 14px;font-size:17px}
 .wrap{display:grid;grid-template-columns:1fr 1fr;gap:12px;height:300px}
 .editor,.chat{border-radius:15px;position:relative;overflow:hidden}
 .editor{background:#111c31;color:#e6efff}
 .head{height:44px;display:flex;align-items:center;padding:0 18px;font-size:19px;font-weight:650;border-bottom:1px solid #8b99b655}
 .head span{margin-left:auto;font-size:16px;font-weight:600}
 .editor .head{color:#9fd2ff;background:#1e2c45}
 .row,.term,.excerpt,.fix{font:18px/1.52 Menlo,monospace;white-space:nowrap}
 .row{line-height:30px;font-size:17.5px;letter-spacing:-.35px}.row i{display:inline-block;width:29px;text-align:right;margin-right:9px;font-style:normal;color:#97a8c4}
 .bad{background:#5d253b;color:#ffd1d6}.good{background:#124c49;color:#9ffce1}.selected{background:#245bb0;color:white}
 .term{font-size:19px;line-height:1.45;position:absolute;bottom:0;width:100%;height:103px;padding:9px 18px;background:#0b1220;border-top:1px solid #40516b}
 .ok{color:#7ceaca}.err{color:#ffa2a3}
 .chat{background:white;border:1px solid #d4ddea}
 .chat .head span{color:#546580}
 .empty{text-align:center;margin-top:94px;font-size:24px;color:#52617a}
 .pick,.sent,.compose{margin:9px 13px 0;padding:9px 13px;border-radius:13px;font-size:18px;line-height:1.4;position:relative}
 .compose,.pick{border:2px solid #a0b6d3;box-shadow:0 4px 15px #122c5911}.compose{margin-top:96px;padding-bottom:30px}
 .pick{margin:48px auto;width:350px}.pick b{display:block;background:#e6f1ff;color:#20539d;padding:10px;margin-top:8px}
 .sent{background:#edf2f8}.excerpt{color:#153d78;font-size:18px;margin-bottom:4px}
 .up{position:absolute;right:9px;bottom:5px;border-radius:50%;background:#172942;color:white;padding:0 7px}
 .response{margin:12px 17px;font-size:19px;line-height:1.3}
 .fix{background:#e4f6ef;color:#075747;font-size:18px;padding:6px 10px;margin-top:8px;border-radius:6px}
 .copy{text-align:right;color:#164c9d;font-size:17px;font-weight:600;margin:6px 10px}
 svg{position:absolute;filter:drop-shadow(0 1px 2px #15214366)}
 </style><div class="top">${instruction}<b>${cmd}</b></div>
 <div class="wrap"><div class="editor"><div class="head">▤ &nbsp; shop / billing.py ${changed&&t<saved?'●':''}<span>${changed?t<saved?'Unsaved':'Saved locally':'Original file'}</span></div>
 ${line(11,'<span style="color:#c1acff">def</span> invoice_total(items, discount_percent=0):')}
 ${line(12,' &nbsp; &nbsp;…') }
 ${line(13,' &nbsp; &nbsp;amount = subtotal(items)',selected?'selected':'')}
 ${line(14,' &nbsp; &nbsp;'+(changed?fix:original),changed?'good':selected||(!agent&&t>=162)?'selected':'bad')}
 ${line(15,' &nbsp; &nbsp;amount = amount * (1 + GST_PERCENT / 100)')}
 <div class="term">${t<200?'$ python -m pytest -q<br><span class="err">expected ₹531.00 &nbsp; received ₹578.20<br>'+failure+'</span>':'$ '+text('python -m pytest -q',200,13)+(t>=220?'<br><span class="ok">.... &nbsp; 4 passed<br>test_billing.py unchanged</span>':t>=213?'<br>Running…':'▏')}</div></div>
 <div class="chat"><div class="head">${agent?'Workspace agent':'ChatGPT'}<span>Simulation · ${agent?'Connected project':upload?'Uploaded copy':'Plain chat'}</span></div>${right}${response}</div></div>${cursor}`;
}
