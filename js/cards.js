/* Карточки дополнений к ролику: обложки, озвучка, мемы */
'use strict';
/* s — крутость карточки от 0 до 10: каждая единица даёт +5% просмотров; need — сколько нужно подписчиков, чтобы открыть */
const CARDS=[
 {id:'cvPlain',c:'cover',s:3,need:0},{id:'cvName',c:'cover',s:5,need:60},{id:'cvSun',c:'cover',s:7,need:300},{id:'cvGold',c:'cover',s:9,need:1200},
 {id:'vFx',c:'voice',s:4,need:100},{id:'vVoice',c:'voice',s:5,need:200},{id:'vJingle',c:'voice',s:6,need:500},{id:'vMelody',c:'voice',s:8,need:1000},
 {id:'mShock',c:'memes',s:5,need:600},{id:'mToast',c:'memes',s:7,need:1400},{id:'mCool',c:'memes',s:9,need:3000}
];
const CARDCATS=['cover','voice','memes'],cardBy=id=>CARDS.find(k=>k.id===id),cardMult=k=>1+.05*k.s;

/* ---------- covers: drawn over the best shot of the video ---------- */
const loadImg=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
function cardText(g,txt,x,y,size,fill,line,maxW){g.textAlign='center';g.textBaseline='middle';do{g.font=`700 ${size}px Handjet, Nunito, sans-serif`}while(g.measureText(txt).width>maxW&&--size>11);
 g.lineJoin='round';g.lineWidth=4;g.strokeStyle=line;g.strokeText(txt,x,y,maxW);g.fillStyle=fill;g.fillText(txt,x,y,maxW)}
function cardStar(g,x,y,r,col){g.fillStyle=col;g.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,q=k%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
function drawCover(c,img,id){const g=c.getContext('2d'),W=c.width,H=c.height,name=S.chan||'';g.imageSmoothingEnabled=false;g.fillStyle='#7cbb58';g.fillRect(0,0,W,H);
 const pic=(x,y,w,h,z)=>{if(!img)return;const sw=img.width/z,sh=sw*h/w;g.drawImage(img,(img.width-sw)/2,clamp((img.height-sh)/2,0,img.height),sw,Math.min(sh,img.height),x,y,w,h)};
 const frame=(col,w)=>{g.strokeStyle=col;g.lineWidth=w*2;g.strokeRect(0,0,W,H)};
 if(id==='cvPlain'){pic(0,0,W,H,1);frame('#ffffff',4)}
 else if(id==='cvName'){pic(0,0,W,H,1);g.fillStyle='#6b3f22';g.fillRect(0,H-27,W,27);g.fillStyle='#ffd36b';g.fillRect(0,H-29,W,2);cardText(g,name,W/2,H-13,21,'#fff6dc','#3a2312',W-12)}
 else if(id==='cvSun'){for(let k=0;k<20;k++){g.fillStyle=k%2?'#ffd36b':'#ff9a3c';g.beginPath();g.moveTo(W/2,H/2+8);const a=k*Math.PI/10,b=a+Math.PI/10;g.lineTo(W/2+Math.cos(a)*160,H/2+8+Math.sin(a)*160);g.lineTo(W/2+Math.cos(b)*160,H/2+8+Math.sin(b)*160);g.fill()}
  g.fillStyle='#fff';g.fillRect(24,25,W-48,H-33);pic(27,28,W-54,H-39,1.35);cardText(g,name,W/2,13,23,'#ffffff','#b8322a',W-10);cardStar(g,16,H-17,12,'#e2574c');cardStar(g,W-15,42,9,'#e2574c')}
 else{pic(0,0,W,H,1.25);const sh=g.createLinearGradient(0,H-50,0,H);sh.addColorStop(0,'rgba(40,12,60,0)');sh.addColorStop(1,'rgba(40,12,60,.85)');g.fillStyle=sh;g.fillRect(0,H-50,W,50);
  frame('#8a5a10',8);frame('#ffd36b',6);frame('#fff3c0',2);cardText(g,name,W/2,H-21,25,'#ffe48a','#5a2a08',W-26);
  for(const [x,y,r] of [[16,16,9],[W-16,16,9],[32,12,5],[W-32,12,5]])cardStar(g,x,y,r,'#fff3c0');for(const [x,y] of [[46,28],[118,36],[130,58],[26,50]]){g.fillStyle='#fff';g.fillRect(x-3,y,7,1);g.fillRect(x,y-3,1,7)}}}
// finished cover as a picture for the video list; null = no cover card
async function coverURL(src,id){if(!id)return null;const img=await loadImg(src);if(!img)return null;const c=mk(160,96);drawCover(c,img,id);return c.toDataURL('image/jpeg',.86)}

/* ---------- sound and meme cards ---------- */
function cardThick(b,pts,w,col){for(let s=0;s<pts.length-1;s++){const [x0,y0]=pts[s],[x1,y1]=pts[s+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let q=0;q<=n;q++)b.e(x0+(x1-x0)*q/n,y0+(y1-y0)*q/n,w,w,col)}}
function cardNote(b,x,y,col){b.e(x,y,6,4.6,col);b.r(x+3,y-26,3,26,col);cardThick(b,[[x+5,y-25],[x+11,y-20],[x+12,y-13]],1.8,col)}
function cardArt(id){return spr('card'+id,()=>{const c=mk(160,96),g=c.getContext('2d'),b=new PB(160,96),O='#2a1a10';
 const bg=(a,z)=>{for(let y=0;y<96;y+=4)for(let x=0;x<160;x+=4){g.fillStyle=(x+y)/4%2?a:z;g.fillRect(x,y,4,4)}};
 if(id==='vFx'){bg('#f2a541','#ee9a34');b.r(30,38,16,22,'#4a4a56');triP(b,[44,48],[72,20],[72,77],'#5f6070');b.r(70,20,5,58,'#9a9cae');for(const [r,k] of [[14,.9],[25,.95],[36,1]])for(let a=-.8;a<=.8;a+=.02)b.e(78+Math.cos(a)*r,49+Math.sin(a)*r*k,2.2,2.2,'#fff6dc');for(const [x,y] of [[128,24],[138,62],[126,78]]){b.r(x-5,y,11,2,'#e2574c');b.r(x,y-5,2,11,'#e2574c')}}
 else if(id==='vVoice'){bg('#7fb8e6','#74afe0');b.e(80,32,17,19,'#5f6070');for(let y=16;y<48;y+=5)for(let x=66;x<96;x+=5)if(b.g(x,y))b.r(x,y,2,2,'#b8bac8');b.r(63,36,35,4,'#ffd36b');for(let a=0;a<=3.15;a+=.02)b.e(80+Math.cos(a)*25,38+Math.sin(a)*25,2,2,'#4a4a56');b.r(78,62,5,16,'#4a4a56');b.r(64,78,33,5,'#4a4a56');for(const s of [-1,1])for(const [d,h] of [[40,9],[49,16],[58,7]])b.r(80+s*d-1,40-h,4,h*2,'#ffffff')}
 else if(id==='vJingle'){bg('#e98bb2','#e480aa');for(const [x,y] of [[58,40],[98,48]]){b.e(x,y-4,17,17,'#ffd36b');b.r(x-17,y-4,35,18,'#ffd36b');b.r(x-21,y+13,43,6,'#e0a530');b.e(x,y+22,5,4.5,'#8a5a10');b.r(x-11,y-11,4,16,'#fff3c0');b.r(x-2,y-25,5,6,'#8a5a10')}cardNote(b,130,38,'#ffffff');cardNote(b,20,74,'#ffffff')}
 else if(id==='vMelody'){bg('#7a68c8','#7260c2');for(let k=0;k<5;k++)b.r(8,26+k*11,144,2,'#d9d0ff');const P=[[49,57],[43,62],[36,58],[36,49],[45,42],[56,47],[57,60],[47,70],[34,67],[27,55],[31,41],[44,27],[50,15],[46,7],[40,14],[42,34],[49,66],[51,80],[45,88],[37,84]];cardThick(b,P,2.4,'#ffe48a');cardNote(b,82,70,'#ffffff');cardNote(b,108,59,'#ffffff');cardNote(b,134,48,'#ffffff')}
 else if(id==='mShock'){bg('#f0574c','#e84e44');for(let k=0;k<26;k++){const a=k*.2417;g.fillStyle='#ffd36b';g.beginPath();g.moveTo(80+Math.cos(a)*58,48+Math.sin(a)*40);g.lineTo(80+Math.cos(a-.05)*120,48+Math.sin(a-.05)*120);g.lineTo(80+Math.cos(a+.05)*120,48+Math.sin(a+.05)*120);g.fill()}
  g.drawImage(cuCatHead('open',0),24,4);for(const x of [66,94]){b.e(x,52,11,11,O);b.e(x,52,9.5,9.5,'#ffffff');b.e(x,52,3.2,3.2,O)}b.e(80,78,6,7.5,O);b.e(80,80,4,4,'#c2453c');cardText(g,'!?',142,24,38,'#ffffff','#2a1a10',40)}
 else if(id==='mToast'){bg('#8fd0c8','#86c8c0');const t=(x,y,w,h,col)=>{b.e(x+w*.27,y+h*.2,w*.29,h*.22,col);b.e(x+w*.73,y+h*.2,w*.29,h*.22,col);b.r(Math.round(x+w*.05),Math.round(y+h*.2),Math.round(w*.9),Math.round(h*.8),col)};t(10,3,140,90,'#a8662e');t(17,9,126,79,'#f3d9a4');for(let k=0;k<60;k++)b.p(22+hash(k,5)*116,16+hash(k,8)*70,'#dcb878')}
 else{for(let y=0;y<96;y++){g.fillStyle=['#3b2a78','#6a3a9a','#a8489c','#e2608a','#f58a6a','#ffc060'][Math.min(5,y/16|0)];g.fillRect(0,y,160,1)}g.fillStyle='#ffe48a';g.beginPath();g.arc(80,62,44,0,7);g.fill();g.drawImage(cuCatHead('happy',0),24,4);
  for(const x of [49,83]){b.r(x,44,28,4,'#15131c');b.r(x+1,48,26,6,'#15131c');b.r(x+4,54,20,4,'#15131c');b.r(x+5,47,5,3,'#9fd4f0');b.r(x+9,50,5,3,'#9fd4f0')}b.r(44,43,72,3,'#15131c');for(let k=0;k<15;k++)b.e(52+k*4,84+Math.sin(k/14*Math.PI)*7,2.4,2.4,k%2?'#ffd36b':'#e0a530')}
 b.out(O);g.drawImage(b.cv(),0,0);if(id==='mToast')g.drawImage(cuCatHead('happy',1),24,6);return c})}
const CARDURL={},cardURL=id=>CARDURL[id]||(CARDURL[id]=cardArt(id).toDataURL());

/* ---------- rows of cards in the editing window ---------- */
function cardsHtml(){return`<div class="extras"><b class="px">${t('extrasT')}</b> <span class="hint">${t('extrasHint')}</span>${CARDCATS.map(c=>`<h3>${t('x_'+c)}</h3><div class="xcards">${CARDS.filter(k=>k.c===c).map(k=>{const open=S.subs>=k.need;
 return`<button class="clip ${open?'':'lock'}" data-x="${k.id}" aria-pressed="false">${c==='cover'?'<canvas width="160" height="96"></canvas>':`<img src="${cardURL(k.id)}" alt="">`}<span>${t('k_'+k.id)}</span>${open?starsHtml(k.s):`<span class="need">🔒 ${t('needSubs',{n:k.need})}</span>`}<b class="num"></b></button>`}).join('')}</div>`).join('')}</div>`}
// returns {ex, shot}: ex = chosen cards {cover,voice,memes}; shot(src) redraws covers with that picture
function bindCards(m){const ex={cover:CARDS.filter(k=>k.c==='cover'&&S.subs>=k.need).at(-1).id,voice:null,memes:null};let cur=null;
 const upd=()=>m.querySelectorAll('[data-x]').forEach(b=>{const on=ex[cardBy(b.dataset.x).c]===b.dataset.x;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.querySelector('.num').textContent=on?'✔':''});
 m.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const k=cardBy(b.dataset.x);if(S.subs<k.need){toast(t('cardLock',{n:k.need}),2000);return}
  ex[k.c]=ex[k.c]===k.id?null:k.id;SND.play(k.c==='voice'&&ex[k.c]?k.id:k.c==='memes'&&ex[k.c]?'meow':'click');upd()});upd();
 const shot=async src=>{if(src===cur)return;cur=src;const img=await loadImg(src);try{await document.fonts.load('700 20px Handjet',S.chan||'a')}catch(e){}if(cur===src)m.querySelectorAll('[data-x] canvas').forEach(c=>drawCover(c,img,c.parentNode.dataset.x))};
 return{ex,shot}}
