/* Герой: причёски, одежда, рисунок героя и окно «Шкаф» */
'use strict';
/* Вид героя: {hair, top, col, bot} выбирают при создании, {hat, suit} покупают в магазине.
   Чтобы добавить вещь в магазин, допиши её в WEAR, тексты w_… и рисунок в drawHero */
const HAIRS=[['short','messy','curly'],['tails','long','bob']],TOPS=['hood','tee','swet'],BOTS=[['pants','shorts'],['skirt','lskirt','pants']];
const TOPCOL=['#5fa548','#e46fa2','#4a8ad0','#eda02c'];
const WEAR={cap:{p:15,slot:'hat'},ears:{p:25,slot:'hat'},jacket:{p:40,slot:'suit'},over:{p:50,slot:'suit'},paw:{p:60,slot:'suit'}};
const defLook=girl=>({hair:0,top:'hood',col:girl?1:0,bot:girl?'skirt':'pants',hat:null,suit:null});
const randLook=girl=>({hair:rand(0,3)|0,top:pick(TOPS),col:rand(0,4)|0,bot:pick(BOTS[girl?1:0]),hat:null,suit:null});

/* ---------- drawing: front view, straight onto a context. who = {girl, look} ---------- */
function drawHero(c,x,y,who,ph,flip){const R=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(a),Math.round(b),w,h)},P=(a,b,col)=>R(a,b,1,1,col);
 const girl=!!who.girl,k=who.look||defLook(girl),hs=HAIRS[girl?1:0][k.hair]||HAIRS[girl?1:0][0];
 const O='#2a1a10',suit=k.suit,hood=suit==='jacket'?'#8a7a48':suit==='paw'?'#7a5cc0':TOPCOL[k.col]||TOPCOL[0],hoodL=shade(hood,28),hoodD=shade(hood,-36),hair=girl?'#c2452d':'#7a4a22',hairD=girl?'#9a3420':'#6b3f1c',hairL=shade(hair,30),skin='#f0c8a0',skinD='#e0b890';
 const J='#3d5a8a',JD='#2f4870',JL='#5a78a8',bot=suit==='over'?'over':k.bot,top=suit==='jacket'?'jacket':suit==='paw'?'hood':k.top;
 c.save();if(flip){c.translate(Math.round(x)*2,0);c.scale(-1,1)}
 const s=ph%2?1:0;
 c.globalAlpha=.3;c.fillStyle='#000';c.fillRect(x-8,y-1,17,3);c.globalAlpha=1;
 // long hair hangs behind the back
 if(hs==='long'){R(x-9,y-44,19,23,O);R(x-8,y-43,17,21,hairD);R(x-8,y-43,4,21,hair);for(let q=0;q<4;q++)R(x-7+q*4,y-24,2,3,hair)}
 // shoes and legs
 R(x-6,y-3-s,6,3,O);R(x+1,y-3+s-1,6,3,O);R(x-5,y-3-s,4,1,'#e2574c');R(x+2,y-4+s,4,1,'#e2574c');
 const bare=bot==='shorts'||bot==='lskirt'||(bot==='skirt'&&0);
 R(x-5,y-15,11,12-s,O);if(bare){R(x-4,y-15,4,11-s,skin);R(x+1,y-15,4,11,skinD);R(x-4,y-6-s,4,2,'#ffffff');R(x+1,y-6,4,2,'#e8e8e8')}else{const a=bot==='over'?(girl?'#d77a94':'#4a7a52'):J,b=bot==='over'?shade(a,-26):JD;R(x-4,y-15,4,11-s,a);R(x+1,y-15,4,11,b);R(x-3,y-14,1,8,bot==='over'?shade(a,26):JL)}
 if(bot==='shorts'){R(x-6,y-16,13,8,O);R(x-5,y-16,5,7,'#a8834c');R(x+1,y-16,5,7,'#8a6a3a');R(x-4,y-15,1,5,'#c8a264')}
 if(bot==='skirt'){R(x-7,y-17,15,8,O);R(x-5,y-16,11,3,'#5a78b8');R(x-6,y-13,13,3,'#5a78b8');R(x-5,y-16,2,6,'#7f9cd6');R(x+3,y-15,1,5,'#44609a');R(x-1,y-14,1,4,'#44609a')}
 if(bot==='lskirt'){for(let q=0;q<11;q++){const w=5+Math.round(q*.35);R(x-w-1,y-17+q,w*2+3,1,O);R(x-w,y-17+q,w*2+1,1,q%11===9?'#f2d7e4':'#8a5aa8');R(x-w,y-17+q,2,1,'#a87cc4');for(const z of [-2,2])P(x+z+(z>0?1:-1)*(q>>2),y-17+q,'#6b4488')}R(x-9,y-6,19,1,O)}
 if(bot!=='over'){R(x-5,y-16,11,2,'#4a2a15');R(x,y-16,2,2,'#ffd36b')}
 // top
 const tee=top==='tee',aw=tee?5:11;
 R(x-7,y-31,15,16,O);R(x-6,y-30,13,14,hood);R(x-6,y-30,3,14,hoodL);R(x+4,y-30,3,14,hoodD);
 if(top==='hood'){R(x-2,y-22,5,3,hoodD);R(x-4,y-31,9,2,hoodD);R(x-1,y-30,3,3,skin);R(x-2,y-28,1,4,'#f4f1e8');R(x+2,y-28,1,4,'#f4f1e8')}
 else if(tee){R(x-2,y-31,5,2,skin);R(x-1,y-29,3,1,skin);R(x-3,y-23,7,1,'#ffffff');R(x-3,y-21,7,1,'#ffffff')}
 else if(top==='swet'){R(x-3,y-32,7,3,hoodD);R(x-2,y-32,5,1,hoodL);for(let q=0;q<6;q++){P(x-5+q*2,y-25+(q%2),'#ffffff');P(x-5+q*2,y-21+(q%2),shade(hood,60))}R(x-6,y-17,13,1,hoodD)}
 else{R(x-4,y-31,9,2,hoodD);R(x-1,y-30,3,3,skin);R(x,y-27,1,11,'#4a3f22');for(const z of [-5,3]){R(x+z,y-27,3,3,hoodD);R(x+z,y-27,3,1,hoodL);R(x+z,y-21,3,4,hoodD);R(x+z,y-21,3,1,hoodL)}}
 for(const [a,z,col] of [[-10,-9,hood],[7,8,hoodD]]){R(x+a,y-29,4,13,O);if(tee){R(x+z,y-28,2,11,a<0?skin:skinD);R(x+z,y-28,2,5,col)}else R(x+z,y-28,2,11,col);if(top==='swet'||top==='jacket')R(x+z,y-19,2,1,hoodL);R(x+z,y-18,2,3,a<0?skin:skinD)}
 if(suit==='over'){const a=girl?'#d77a94':'#4a7a52',d=shade(a,-26),l=shade(a,26);R(x-5,y-25,11,10,a);R(x-5,y-25,11,1,l);R(x+4,y-24,2,9,d);R(x-5,y-30,2,5,a);R(x+4,y-30,2,5,d);P(x-5,y-25,'#ffd36b');P(x+5,y-25,'#ffd36b');if(girl){R(x-1,y-21,1,1,'#fff');R(x+1,y-21,1,1,'#fff');P(x,y-20,'#ffd36b');R(x-1,y-19,3,1,'#fff')}else{R(x-2,y-22,5,4,d);R(x-2,y-22,5,1,l)}}
 if(suit==='paw'){R(x-3,y-22,5,3,'#ffffff');for(const z of [-4,-2,0,2])R(x+z,y-25+(z===-4||z===2?1:0),1,2,'#ffffff')}
 for(let q=0;q<7;q++)P(x-5+q,y-30+q,'#2a2a30');
 if(suit!=='paw'){R(x+1,y-25,7,5,O);R(x+2,y-24,5,3,'#3a3a44');R(x+3,y-24,2,2,'#9fd4f0');P(x+3,y-24,'#ffffff');R(x+6,y-26,1,1,'#e2574c')}
 // head
 R(x-6,y-44,13,13,O);R(x-5,y-43,11,11,skin);R(x+4,y-42,2,9,skinD);R(x-7,y-39,2,3,skinD);R(x+6,y-39,2,3,'#d8a880');
 // hair
 if(hs==='curly'){for(const [a,b,r] of [[-6,-43,3],[-4,-47,3],[0,-49,3],[4,-47,3],[6,-43,3],[-7,-40,2],[7,-40,2]]){c.fillStyle=O;c.fillRect(x+a-r,y+b-r,r*2+1,r*2+1)}for(const [a,b,r] of [[-6,-43,2],[-4,-47,2],[0,-49,2],[4,-47,2],[6,-43,2],[-7,-40,1],[7,-40,1]]){R(x+a-r,y+b-r,r*2+1,r*2+1,a>2?hairD:hair);P(x+a-r+1,y+b-r+1,hairL)}R(x-5,y-46,11,4,hair);R(x-3,y-43,2,2,hair);R(x+1,y-43,3,2,hairD)}
 else{R(x-6,y-47,13,6,O);R(x-5,y-46,11,5,hair);R(x-4,y-46,4,1,hairL);R(x-6,y-42,2,4,hair);R(x+5,y-42,2,3,hairD);R(x-3,y-42,3,1,hair);R(x+1,y-42,2,1,hairD);P(x-1,y-48,hair);P(x,y-49,hair);
  if(hs==='messy'){for(const [a,h] of [[-5,3],[-2,4],[1,3],[4,4]]){R(x+a-1,y-46-h-1,4,h+1,O);R(x+a,y-46-h,2,h+1,a>0?hairD:hair)}R(x-5,y-42,2,4,hair);R(x-2,y-42,2,3,hair);R(x+2,y-42,3,2,hairD);P(x-7,y-44,hair);P(x+7,y-45,hairD)}
  if(hs==='tails'){R(x-8,y-44,3,16,O);R(x-7,y-43,2,14,hair);R(x+6,y-44,3,16,O);R(x+6,y-43,2,14,hairD);R(x-4,y-49,3,2,'#ffd36b')}
  if(hs==='long'){R(x-7,y-43,2,16,hair);R(x+6,y-43,2,16,hairD);R(x-6,y-43,1,9,hair);R(x-5,y-43,5,2,hair);R(x+3,y-48,3,2,'#ffd36b')}
  if(hs==='bob'){R(x-8,y-45,4,12,O);R(x-7,y-44,3,10,hair);R(x+5,y-45,4,12,O);R(x+5,y-44,3,10,hairD);R(x-5,y-43,11,2,hair);R(x-7,y-35,4,1,hairD);R(x-4,y-45,6,1,hairL)}}
 // face
 R(x-3,y-39,2,2,'#ffffff');R(x+2,y-39,2,2,'#ffffff');P(x-2,y-39,O);P(x+3,y-39,O);P(x-2,y-38,'#3a5a8a');P(x+3,y-38,'#3a5a8a');
 if(hs!=='bob'&&hs!=='long'){R(x-3,y-41,2,1,'#5a3418');R(x+2,y-41,2,1,'#5a3418')}
 P(x,y-37,'#d8a880');R(x-4,y-36,2,1,'#f0a090');R(x+3,y-36,2,1,'#f0a090');R(x-1,y-35,3,1,'#a8483a');P(x-2,y-36,'#a8483a');P(x+2,y-36,'#a8483a');
 // hat
 if(k.hat==='cap'){R(x-7,y-50,15,7,O);R(x-6,y-49,13,5,'#e2574c');R(x-6,y-49,13,1,'#f5877c');R(x+3,y-48,4,4,'#b83c32');R(x-6,y-44,17,3,O);R(x-5,y-44,15,2,'#b83c32');R(x-1,y-48,3,3,'#ffffff')}
 if(k.hat==='ears'){for(const z of [-7,4]){R(x+z-1,y-54,6,7,O);R(x+z,y-53,4,6,'#c98a52');R(x+z+1,y-52,2,4,'#f4c9b0')}R(x-8,y-50,17,8,O);R(x-7,y-49,15,6,'#c98a52');R(x-7,y-49,15,1,'#e0a870');R(x-7,y-44,15,2,'#f6ecd8');R(x-8,y-43,2,8,'#c98a52');R(x+7,y-43,2,8,'#a86e3c')}
 c.restore()}
function heroIcon(who){const c=mk(44,60);drawHero(c.getContext('2d'),22,58,typeof who==='object'?who:{girl:who},0,false);return c.toDataURL()}

/* ---------- creation screen ---------- */
let girl=0,newLook=defLook(0);
const LOOKROWS=g=>[['hair',[0,1,2],v=>t('h_'+HAIRS[g?1:0][v])],['top',TOPS,v=>t('c_'+v)],['col',[0,1,2,3],v=>t('tc_'+v)],['bot',BOTS[g?1:0],v=>t('c_'+v)]];
function syncNew(){$('gB').classList.toggle('on',!girl);$('gG').classList.toggle('on',!!girl);
 const c=$('pv'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;drawHero(x,22,58,{girl,look:newLook},0,false);
 $('looks').innerHTML=LOOKROWS(girl).map(([k,,f])=>`<div class="lk"><span>${t('l_'+k)}</span><button data-l="${k}" data-d="-1" aria-label="‹">‹</button><b>${esc(f(newLook[k]))}</b><button data-l="${k}" data-d="1" aria-label="›">›</button></div>`).join('')+`<button id="bRnd">🎲 ${t('random')}</button>`;
 $('looks').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{SND.play('click');const k=b.dataset.l,a=LOOKROWS(girl).find(r=>r[0]===k)[1];newLook[k]=a[(a.indexOf(newLook[k])+ +b.dataset.d+a.length)%a.length];syncNew()});
 $('bRnd').onclick=()=>{SND.play('pop');newLook=randLook(girl);syncNew()}}

/* ---------- wardrobe in the room ---------- */
function wardM(){menuSpot='ward';const k=S.look,own=Object.keys(WEAR).filter(w=>S.wear[w]);
 const rows=LOOKROWS(S.girl).map(([id,,f])=>`<div class="lk"><span>${t('l_'+id)}</span><button data-l="${id}" data-d="-1">‹</button><b>${esc(f(k[id]))}</b><button data-l="${id}" data-d="1">›</button></div>`).join('');
 modal(`<h2>${t('wardT')}</h2><div class="ward"><img class="wv" src="${heroIcon(S)}" alt=""><div><div class="looks">${rows}</div>${own.length?`<div class="tools">${own.map(w=>`<button data-w="${w}" class="${k[WEAR[w].slot]===w?'go':''}" aria-pressed="${k[WEAR[w].slot]===w}">${esc(t('w_'+w))}</button>`).join('')}</div>`:`<p class="hint">${t('wardNone')}</p>`}</div></div><div class="foot"><span></span><button id="okB" class="go">${t('ok')}</button></div>`,m=>{
  m.querySelector('#okB').onclick=closeModal;
  m.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{SND.play('click');const id=b.dataset.l,a=LOOKROWS(S.girl).find(r=>r[0]===id)[1];k[id]=a[(a.indexOf(k[id])+ +b.dataset.d+a.length)%a.length];if(id!=='hair'&&id!=='bot')k.suit=k.suit==='over'?k.suit:null;if(id==='bot'&&k.suit==='over')k.suit=null;saveSoon();wardM()});
  m.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{SND.play('pop');const w=b.dataset.w,sl=WEAR[w].slot;k[sl]=k[sl]===w?null:w;saveSoon();wardM()})},'ward',1)}
