// Full-slide illustrations for the part openers. Each uses the same ink, paper and highlight.
const ink='#171936',paper='#fffbf2',gold='#ffdb73',mint='#83e3cb',lilac='#cabaff';
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c='none',w=5)=>`<path d="${d}" stroke-width="${w}" fill="${c}"/>`;
const group=(t,s)=>`<g transform="${t}">${s}</g>`;
const star=(x,y,r,c=gold)=>group(`translate(${x} ${y}) scale(${r/24})`,
 '<path d="M0 -24 Q2 -2 24 0 Q2 2 0 24 Q-2 2 -24 0 Q-2 -2 0 -24" stroke="none" fill="'+c+'"/>');
const gleam=(x,y)=>group(`translate(${x} ${y})`,
 '<path d="M-10 -29l-12 -22 M-28 -11l-23 -9 M11 -31l7 -18" stroke="'+paper+'" stroke-width="6"/>');
const sheet=(x,y,w,h,c=paper)=>rect(x+6,y+8,w,h,12,ink)+rect(x,y,w,h,12,c);
const tick=(x,y,r)=>group(`translate(${x} ${y}) scale(${r/42})`,
 circle(3,5,42,ink)+circle(0,0,42,mint)+path('M-19 0l13 14 26 -30','none',9));

const code=group('rotate(-6 230 210)',
 sheet(51,115,343,216)+path('M51 160h343')+
 [gold,mint,lilac].map((c,i)=>circle(78+24*i,138,6.5,c)).join('')+
 path('M130 211l-33 30 33 30 M200 211l33 30 -33 30 M176 196l-22 90','none',12)+
 path('M275 209h75 M275 241h54 M275 273h66','none',8))+
 group('rotate(7 351 95)',
 path('M288 37h113q22 0 22 22v65q0 22-22 22h-63l-40 29v-29h-10q-22 0-22-22V59q0-22 22-22Z',ink)+
 path('M282 30h113q22 0 22 22v65q0 22-22 22h-63l-40 29v-29h-10q-22 0-22-22V52q0-22 22-22Z',gold)+
 path('M341 46Q345 79 379 84Q345 89 341 121Q336 89 303 84Q336 79 341 46Z',paper,4))+
 group('rotate(-12 348 328)',path('M320 264l0 108 25-24 20 44 28-14-22-42 35-5Z',mint))+
 gleam(78,106)+star(141,45,21)+star(433,228,19,paper)+star(61,363,16,mint);

const history=group('rotate(-13 200 207)',sheet(82,70,242,270,lilac))+
 group('rotate(-4 210 196)',sheet(99,52,242,278,mint))+
 group('rotate(6 235 194)',sheet(118,39,242,282)+
 path('M149 74h116','none',9)+path('M147 102h181','none',3)+
 circle(159,143,13,gold)+path('M193 136h126 M193 154h78','none',6)+
 circle(159,205,13,lilac)+path('M193 198h106 M193 216h74','none',6)+
 circle(159,266,13,gold)+path('M193 260h113 M193 278h58','none',6))+
 group('rotate(-42 336 245)',rect(318,295,36,121,14,gold)+
 circle(336,245,79,ink)+circle(336,241,77,gold)+circle(336,241,60,paper)+
 group('rotate(42 336 241)',path('M306 228h60M306 252h38','none',10)))+
 star(59,49,21,paper)+star(420,122,22)+star(139,384,18,mint);

const work=group('rotate(-5 236 225)',
 path('M58 143q0-15 15-15h91l35 34h180q16 0 16 16v161q0 17-17 17H75q-17 0-17-17Z',gold)+
 group('rotate(-9 207 158)',sheet(116,77,158,189,mint)+path('M140 107h86M140 130h105','none',6))+
 group('rotate(12 290 143)',sheet(207,44,160,214)+
 path('M232 76h72','none',8)+path('M231 100h110v84H231ZM231 128h110M231 156h110M299 100v84','none',3.5))+
 path('M56 339l25-121q3-14 18-14h310q15 0 12 15l-25 123q-3 14-18 14H72q-19 0-16-17Z',ink)+
 path('M57 330l25-121q3-14 18-14h310q15 0 12 15l-25 123q-3 14-18 14H73q-19 0-16-17Z',gold)+
 rect(112,232,108,36,6,paper)+path('M132 250h69','none',4))+
 tick(368,302,55)+gleam(94,110)+star(406,77,16,paper)+star(138,390,14,mint);

const risk=group('rotate(-5 229 213)',
 path('M64 160L222 47Q233 39 244 47L401 160V332Q401 350 382 350H82Q64 350 64 332Z',ink)+
 path('M58 154L216 41Q227 33 238 41L395 154V326Q395 344 376 344H76Q58 344 58 326Z',lilac)+
 sheet(105,78,243,235)+
 path('M217 107Q227 90 237 107L283 188Q289 201 274 201H180Q165 201 171 188Z',gold)+
 path('M227 132v29','none',9)+circle(227,181,3.5,ink)+
 path('M58 154l169 119 168-119v172q0 18-19 18H76q-18 0-18-18Z',gold)+
 path('M63 339l151-104q13-10 26 0l150 104',gold))+
 group('rotate(10 363 295)',
 path('M362 216Q402 241 432 239V291Q432 347 362 378Q292 347 292 291V239Q324 241 362 216Z',mint)+
 path('M342 282v-10a20 20 0 0 1 40 0v10','none',7)+rect(332,280,60,45,7,paper)+path('M362 298v10','none',7))+
 gleam(94,92)+star(386,59,23)+star(113,388,16,paper);

const scales=path('M231 92v242 M178 344h106','none',14)+rect(157,335,148,27,11,paper)+
 path('M85 124L376 86','none',12)+circle(231,105,19,gold)+
 path('M85 124L22 270h126Z M376 86l-63 146h126Z','none',4)+
 circle(85,220,47,paper)+path('M85 189v31l23 14','none',7)+
 path('M17 270h136q-10 54-68 54t-68-54Z',gold)+
 tick(376,185,44)+path('M308 232h136q-10 54-68 54t-68-54Z',gold)+
 star(145,62,23,mint)+star(317,324,18)+star(259,42,14,paper);

export const sectionArt=k=>`<svg class="part-art" viewBox="0 0 468 420" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${[code,history,work,risk,scales][k-1]}</svg>`;

// The printed slides, reading view and interactive deck use the same route.
// Get the progress denominator from the actual mounted scenes, not the full reference.
export function mountProgress(stage,slides,parts,meta){
 const sections=meta.sections.map(s=>s.id);
 const scenes=[...stage.querySelectorAll('.scene')];
 const byId=new Map(slides.map(s=>[s.id,s.section]));
 const active=scenes.map(el=>byId.get(el.id));
 const counts=sections.map(id=>active.filter(section=>id===section).length);
 const seen=sections.map(()=>0);
 for(const [i,el] of scenes.entries()){
  const section=active[i],index=sections.indexOf(section),number=parts.findIndex(([id])=>id===section)+1;
  seen[index]++;
  el.dataset.section=section;
  const opener=el.querySelector('.part-copy');
  const kicker=el.querySelector('.kicker');
  if(el.id==='title')kicker.textContent=meta.kicker==='AI agents'?'IIT Gandhinagar':`IIT Gandhinagar · ${meta.kicker}`;
  if(el.id==='summary')kicker.textContent='Wrap-up';
  if(opener){
   el.classList.add('chapter-cover');
   kicker.textContent=meta.kicker;
   const title=el.querySelector('h2');
   title.textContent=title.textContent.split(' · ').slice(1).join(' · ');
   opener.append(title,el.querySelector('.prompt'));
   continue;
  }
  if(number)kicker.firstChild.textContent=kicker.firstChild.textContent.replace(/Part \d+ ·/, `Part ${number} of ${parts.length} ·`);
  const meter=document.createElement('div');
  meter.className='talk-progress';
  meter.setAttribute('aria-hidden','true');
  meter.innerHTML=counts.map((total,j)=>total?`<i data-section="${sections[j]}" style="flex:${total}"><b style="width:${100*seen[j]/total}%"></b></i>`:'').join('');
  el.prepend(meter);
 }
}
