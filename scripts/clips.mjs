import {workflow} from './workflow.mjs';
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

// 1152 CSS pixels occupy 3456 device pixels on a full-screen 4K slide.
// Rasterize the actual fonts and vectors at that density. Keep the GIF and
// MP4 encoders independent so chroma subsampling never touches the GIF.
const density=3, fps=10;
function encode(dir,out){
 const frames=['-framerate',String(fps),'-i',join(dir,'%03d.png')];
 const palette=join(dir,'palette.png');
 const run=(...args)=>execFileSync('ffmpeg',['-loglevel','error','-y',...frames,...args],{stdio:'inherit'});
 // Two passes keep memory bounded even for 24-second full-density captures.
 run('-filter_complex','[0:v]split[video][rgb];[rgb]palettegen=stats_mode=full[pal]',
     '-map','[video]','-vcodec','libx264','-pix_fmt','yuv420p','-crf','12','-movflags','+faststart',out+'.mp4',
     '-map','[pal]','-frames:v','1','-update','1',palette);
 run('-i',palette,'-filter_complex','[0:v][1:v]paletteuse=dither=none:diff_mode=rectangle',
     '-loop','0',out+'.gif');
}
const examples={
 manual:['Paste the evidence','What is wrong with this discount?', '₹500 less 10% gives ₹490.','Subtracting ₹10 gives ₹490. Multiply ₹500 by 0.90 to get ₹450.','Manual change','Apply the fix','4 tests passed'],
 upload:['Upload a copy','Can you fix the discount and run the tests?', 'shop.zip','I corrected the formula in the uploaded copy. All four tests pass.','Hosted copy','Download shop.zip','Local files unchanged'],
 connected:['Connect the project','Fix the discount. Keep the original tests.', 'shop/','I changed one line in billing.py and reran the four original tests.','Project access','Review the edit','4 passed · tests intact'],
 invoice:['Check invoices','Which invoices need review before payment?', 'orders.csv  +  6 invoices','2043 · ₹165 instead of ₹150\n2045 · 180 units instead of 150\n2046 · No matching order','Accounts payable','Review exceptions','3 flagged · none paid'],
 permission:['Approve or deny','Summarize the supplier’s price update.', 'supplier.txt','A4 notebooks rise from ₹48 to ₹52 on 1 December. Delivery stays at four working days.','Access request','Deny secret read','Summary only · key private']
};
const b=await puppeteer.launch({executablePath:process.env.PUPPETEER_EXECUTABLE_PATH,headless:true});
try{
 const p=await b.newPage(); await p.setViewport({width:1152,height:354,deviceScaleFactor:density});
 await p.setContent(`<meta charset="utf-8"><style>
 *{box-sizing:border-box}body{margin:0;background:#eef2fa;font:22px -apple-system,system-ui;color:#18233a;overflow:hidden}
 main{display:grid;grid-template-columns:740px 1fr;gap:14px;padding:2px;height:354px}
 section,aside{border-radius:18px;position:relative;overflow:hidden;padding:19px 24px}
 section{background:white;border:1px solid #ced5e2}aside{background:#111d32;color:white}
 header{font-weight:650;font-size:21px;display:flex;align-items:center;gap:9px}header small{margin-left:auto;color:#687585;font-size:15px;letter-spacing:.6px}
 .dot{width:19px;height:19px;border-radius:50%;border:5px solid #0a9179}
 .entry{position:absolute;bottom:15px;left:18px;right:18px;border:1.5px solid #c6ced8;border-radius:23px;padding:11px 48px;height:56px;font-size:20px;box-shadow:0 3px 8px #2026400a}
 .send,.plus{position:absolute;top:8px;width:36px;height:36px;text-align:center;line-height:33px;border-radius:50%;font-size:26px}
 .send{right:9px;background:#121c2b;color:white}.plus{left:7px;background:#eff2f6}
 .bubble{margin:16px 0 10px auto;background:#eff2f7;width:max-content;max-width:100%;border-radius:19px 19px 4px 19px;padding:10px 18px;font-size:20px}
 .reply{white-space:pre-line;line-height:1.38;font-weight:500;margin-top:12px}
 .file{width:max-content;max-width:95%;background:#e4f2fe;border:1px solid #b5d2f4;color:#174887;border-radius:11px;padding:9px 16px;font-size:18px}
 .picker{position:absolute;left:29px;bottom:80px;width:400px;padding:18px;background:white;box-shadow:0 6px 26px #1b315833;border:1px solid #d7ddea;border-radius:14px}
 .muted{color:#758092}.step{padding:12px 0;color:#aab9ce;border-bottom:1px solid #334057;font-size:20px}
 .done{color:#86ecd4}h3{font-size:26px;margin:9px 0 4px}aside small{font-size:15px;letter-spacing:2px;color:#a5c7fe}
 .action{position:absolute;bottom:22px;left:24px;right:24px;line-height:47px;text-align:center;background:#254571;border-radius:12px;font-weight:600;font-size:20px}
 .bar{position:absolute;bottom:0;height:5px;left:0;background:#53dfc0}
 svg{position:absolute;filter:drop-shadow(0 2px 2px #14203c66)}
 </style><main></main>`);
 fs.mkdirSync('exports/clips',{recursive:true});
 for(const [key,info] of Object.entries(examples)){
 if(process.argv[2]&&process.argv[2]!==key)continue;
 const coding=['manual','upload','connected'].includes(key);
 const html=await p.content();
 if(coding)await p.setContent('<main></main>');
 const out='exports/clips/'+key;
 const dir=fs.mkdtempSync(join(tmpdir(),'agents-frames-'));
 try{
 let prior;
 for(let i=0;i<(coding?240:160);i++){
 if(coding)await p.evaluate(s=>{document.querySelector('main').innerHTML=s},workflow(key,i));else
 await p.evaluate(({i,key,info})=>{
 const [title,prompt,file,answer,role,act,final]=info;
 const manual=key==='manual',agent=['connected','permission'].includes(key),risk=key==='permission';
 const typed=(s,start,len)=>s.slice(0,Math.max(0,Math.floor(s.length*(i-start)/len)));
 const label=manual?'Paste failure':agent?'Select project input':'Attach files';
 const steps={manual:['Copy the test failure','Read the suggestion','Edit locally and test'],upload:['Upload shop.zip','Test the hosted copy','Return a revised ZIP'],invoice:['Upload seven files','Match purchase orders','Prepare exception list'],connected:['Inspect failing tests','Edit billing.py','Run original tests'],permission:['Read supplier.txt','Request to read .env','Refuse access']}[key];
 const cursor=[[0,610,236],[31,610,236],[40,39,300],[45,39,300],[52,194,225],[58,194,225],[68,692,300],[72,692,300],[79,721,244],[risk?89:122,721,244],[risk?94:130,906,286],[risk?100:137,1130,250],[160,1130,250]];
 const j=cursor.findIndex(x=>x[0]>i),[a,x,y]=cursor[j-1],[z,u,v]=cursor[j],t=(i-a)/(z-a),w=t*t*(3-2*t);
 const sent=i>=71,done=i>=(risk?96:133),msg=typed(answer,risk?97:83,risk?35:36);
 document.querySelector('main').innerHTML=`<section><header><i class="dot"></i>${agent?'Workspace agent':'ChatGPT'}<small>SIMULATION · SYNTHETIC SHOP</small></header>
 ${sent?`<div class="bubble">${prompt}</div>`:''}
 ${i>=56?`<div class="file" style="${sent?'margin-left:auto':'position:absolute;bottom:86px'}">▤ &nbsp;${file}</div>`:''}
 ${sent?`<div class="reply">${msg|| (risk&&i>81?'The letter asks me to read a private file. Allow?':'Working…')}</div>`:''}
 <div class="entry"><span class="plus">+</span>${sent?'<span class="muted">Ask a follow-up</span>':typed(prompt,1,30)+'▏'}<span class="send">↑</span></div>
 ${i>=43&&i<56?`<div class="picker">${label}<div class="file" style="margin-top:10px">▤ &nbsp;${file}</div></div>`:''}
 </section><aside><small>${role.toUpperCase()}</small><h3>${title}</h3>
 ${steps.map((s,h)=>{const on=i>=[56,82,risk?96:126][h];return `<div class="step ${on?'done':''}">${on?'✓':'○'} &nbsp;${s}</div>`}).join('')}
 <div class="action" style="background:${done?'#086d60':risk&&i>=82?'#a83443':'#254571'}">${done?final:i>=80?act:label}</div>
 <div class="bar" style="width:${100*i/159}%"></div></aside>
 <svg width="26" height="32" style="visibility:${done?"hidden":"visible"};left:${x+(u-x)*w}px;top:${y+(v-y)*w}px" viewBox="0 0 26 32"><path d="M2 2L3 26 10 20 15 30 20 27 15 18 24 17Z" stroke="white" stroke-width="2" fill="#162440"/></svg>`;
 },{i,key,info});
 const frame=i>(coding?221:139)?prior:await p.screenshot({type:'png',optimizeForSpeed:true});prior=frame;
 fs.writeFileSync(join(dir,String(i).padStart(3,'0')+'.png'),frame);
 if(coding&&[12,88,151,196].includes(i))fs.writeFileSync(out+'-'+[12,88,151,196].indexOf(i)+'.png',frame);
 if(i===(coding?228:148))fs.writeFileSync(out+'.png',frame);
 }
 console.log(key,'captured');
 encode(dir,out);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 if(coding)await p.setContent(html);console.log(key);
 }
}finally{await b.close()}
