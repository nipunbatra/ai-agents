// Revisit the exact flowchart and sentence from Part 1, then leave the resources up for Q&A.
import {S_,data,need,css,esc,illo,COL,loopMap,agentDefinition,SITE,REPO} from '../kit.js';

S_('summary','wrap','The agent loop',{builds:1,
 body:loopMap({onDark:true}),
 lines:[agentDefinition],
 ask:['What gets sent back to the model when a tool finishes?'],
 expected:['The program adds the result or refusal to the history. The model can then ask for another tool or reply.'],
 point:'Trace the billing example once around the loop. The test failure guided the edit. The next test run supplied evidence for the final reply.',
 transition:'I’ll leave the slides and notebook on screen for questions.'});

// QR codes are generated from the resource URLs in scripts/sci/qr.cjs.
const Q=need(await data('qr'),'slides','notebook');
const qr=(k,color=COL.ink)=>`<svg viewBox="-2 -2 ${Q[k].size+4} ${Q[k].size+4}" role="img" aria-label="QR code for ${esc(Q[k].url)}"><rect x="-2" y="-2" width="${Q[k].size+4}" height="${Q[k].size+4}" fill="#fff"/><path d="${Q[k].path}" fill="${color}"/></svg>`;

// Leave both resources in reach while the audience asks questions.
const lab='https://sustainability-lab.github.io/';
const external=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${text}</a>`;
const resource=(k,title,caption)=>external(Q[k].url,
 `<figure>${qr(k)}<figcaption>${title}<small>${caption}</small></figcaption></figure>`);
css(`
#thanks .prompt a{color:#194ea2;text-underline-offset:4px;font-weight:620}\n.w6-finish{display:grid;grid-template-columns:490px 1fr;gap:35px 56px;align-items:center}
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
 lines:[`Try a local coding agent in your browser · ${external(SITE+'lab/', 'nipunbatra.github.io/ai-agents/lab/ ↗')}`],
 ask:['What questions would you like to discuss?'],
 expected:['Leave the links and QR codes visible while answering questions.'],
 point:'Open Agent Lab for a live repair. Choose Qwen 0.5B or use the scripted Guided demo. For the separate billing notebook, run Setup and sections 1.5 to 1.7.',
 transition:'',
 source:`${external(REPO,'Code and data · github.com/nipunbatra/ai-agents')} &nbsp; · &nbsp; ${external(lab+'memories.html','Photo · Sustainability Lab, February 2026')}`});
