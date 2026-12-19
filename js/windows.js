/* Окна: изучение, книга, магазин, карта биомов, монтаж */
'use strict';
/* ---------- examine & care ---------- */
function bigPic(a,st){return spriteURL(animalSprite({kind:a.kind,st:st||a.st,ph:0,v:a.v}),4)}
function factsHtml(k){const fs=T[lang]['f_'+k]||T.ru['f_'+k],n=S.book[k]||0;return`<ul class="facts">${fs.map((f,i)=>i<n?`<li>${esc(f)}</li>`:'').join('')}</ul>`}
function examM(a){const k=a.kind,first=!S.known[k];S.known[k]=1;S.book[k]=Math.max(S.book[k]||0,1);if(first)SND.play('level');if(AN[k].snd)SND.play(AN[k].snd);saveSoon();
 let extra='';
 if(a.hurtBird){extra=`<p class="warn">${t(S.hurt.sev==='light'?'hurtLight':'hurtHeavy')}</p><div class="btns"><button class="go" id="xHeal">${t('heal')}</button></div>`}
 else if(k==='cat'){extra=S.cat.near?`<p>${t('catTrusts')}</p><div class="btns"><button class="go" id="xCare">${t('closer')}</button></div>`:`<p class="warn">${t('catNoTrust')}</p>${trustHtml()}`}
 else extra=`<p class="hint">${t('bgAnimal')}</p>`;
 modal(`<div class="close"><div class="pic"><img src="${bigPic(a)}" alt=""></div><div><h2>${esc(a.hurtBird?t('hurtBird'):nm(k))}</h2><p class="now"><b>${t('nowDoing')}</b> ${esc(beh(a.st))}</p>${factsHtml(k)}${extra}</div></div>`,
  m=>{const h=m.querySelector('#xHeal');if(h)h.onclick=()=>careM(a,'heal');const c=m.querySelector('#xCare');if(c)c.onclick=()=>careM(a,'care')},'exam')}
function trustHtml(){const c=S.cat,st=[[c.stage>=1,'tr1'],[c.feeds>=1,'tr2'],[c.feeds>=2,'tr3'],[c.played,'tr4']];return`<ul class="trust">${st.map(([ok,k])=>`<li class="${ok?'ok':''}">${ok?'✔':'○'} ${t(k)}</li>`).join('')}</ul>`}

/* ---------- book ---------- */
function bookM(){tickSP();const sp=S.sp;
 modal(`<h2>${t('bookT')}</h2><p class="hint">${t('bookHint')} <b>${t('spN',{n:sp})}</b></p><div class="list">${ORDER.map(k=>{const n=S.book[k]||0,fs=T[lang]['f_'+k]||T.ru['f_'+k];
  return`<div class="card ${n?'':'gray'}"><img src="${animIcon(k,!n)}" alt=""><div><b class="px">${n?esc(nm(k)):'???'}</b>${AN[k].rare?` · <i>${t('rare')}</i>`:''}${n?factsHtml(k):`<p class="hint">${t('bookLocked')}</p>`}</div>${n&&n<fs.length?`<button data-s="${k}" ${sp?'':'disabled'}>${t('study')}</button>`:'<span></span>'}</div>`}).join('')}</div>`,
  m=>m.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(S.sp<1)return;S.sp--;S.book[b.dataset.s]++;SND.play('level');saveSoon();bookM()}),'book',1)}

/* ---------- shop ---------- */
function shopM(){menuSpot='door';modal(`<h2>${t('shopT')}</h2><p class="hint">${t('shopHint')}</p><div class="list">${SHOP.map(k=>`<div class="card"><img src="${iconURL(k)}" alt=""><div><b class="px">${esc(itemName(k))}</b><br><span class="hint">${esc(t('d_'+k))}</span><br><span>${t('have',{n:S.inv[k]||0})}</span></div><button data-b="${k}" ${S.money<IT[k].p?'disabled':''}>🪙 ${IT[k].p}</button></div>`).join('')}</div>`,
 m=>m.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const k=b.dataset.b;if(S.money<IT[k].p){toast(t('noMoney'));return}S.money-=IT[k].p;S.inv[k]=(S.inv[k]||0)+1;SND.play('coin');hud();saveSoon();shopM()}),'door',1)}

/* ---------- map ---------- */
function mapM(){menuSpot='map';const B=[['forest',1],['lake',0],['town',0],['hills',0]];
 modal(`<h2>${t('mapT')}</h2><div class="maps">${B.map(([k,open])=>`<div class="biome ${open?'':'lock'}"><canvas width="120" height="64" data-k="${k}"></canvas><b class="px">${t('bi_'+k)}</b>${open?`<button class="go" data-go="${k}">${t('go')}</button>`:`<span>🔒 ${t('soon')}</span>`}</div>`).join('')}</div>`,
 m=>{m.querySelectorAll('canvas').forEach(c=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;if(c.dataset.k==='forest'){const [sx,sy]=scr(18,16);x.drawImage(MAP.canvas,sx-120,sy-64,240,128,0,0,120,64)}else{x.fillStyle={lake:'#4391cf',town:'#b0a8a0',hills:'#9aa390'}[c.dataset.k];x.fillRect(0,0,120,64);x.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<6;i++)x.fillRect(10+i*18,20+(i%3)*8,10,20)}});
  m.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{closeModal();goForest()})},'map')}

/* ---------- computer: editing ---------- */
const edLvl=()=>Math.min(6,1+Math.floor(S.edits/3)),edFrames=()=>Math.min(8,3+edLvl());
function pcM(){menuSpot='pc';if(!S.clips.length){modal(`<h2>${t('pcT')}</h2><p>${t('noClips')}</p>${chanHtml()}`,null,'pc',1);return}
 const sel=[],N2=edFrames();
 modal(`<h2>${t('pcT')}</h2><p class="hint">${t('editHint',{n:N2})} ${t('skill',{n:edLvl()})}</p><div class="clips">${S.clips.map((c,i)=>`<button class="clip" data-i="${i}"><img src="${c.img}" alt=""><span>${esc(nm(c.a))} · ${esc(beh(c.st))}${c.help?' · ❤':''}${c.tri?' · 🎥':''}</span>${starsHtml(c.stars)}<b class="num"></b></button>`).join('')}</div>
  ${cardsHtml()}
  <div class="foot stick"><span id="cnt">0/${N2}</span><button id="doE" class="go red" disabled>${t('doEdit')}</button></div>`,m=>{const top=a=>a.slice().sort((p,q)=>q.v-p.v)[0],{ex,shot}=bindCards(m);
  const upd=()=>{shot(top(sel.length?sel.map(i=>S.clips[i]):S.clips).img);m.querySelectorAll('[data-i]').forEach(b=>{const k=sel.indexOf(+b.dataset.i);b.classList.toggle('on',k>=0);b.querySelector('.num').textContent=k>=0?k+1:''});m.querySelector('#cnt').textContent=sel.length+'/'+N2;m.querySelector('#doE').disabled=!sel.length};upd();
  m.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,k=sel.indexOf(i);if(k>=0)sel.splice(k,1);else if(sel.length<N2)sel.push(i);else toast(t('maxFrames',{n:N2}),1500);SND.play('click');upd()});
  m.querySelector('#doE').onclick=()=>doEdit(sel.slice(),ex)},'pc',1)}
function doEdit(idx,ex){const G=S,used=idx.map(i=>S.clips[i]),best=used.slice().sort((p,q)=>q.v-p.v)[0],cards=CARDCATS.map(c=>ex[c]).filter(Boolean),side=cards.filter(k=>k!==ex.cover);let thumb=null;menuSpot='pc';coverURL(best.img,ex.cover).then(u=>thumb=u);
 modal(`<h2>${t('editing')}</h2><div class="strip">${used.map(c=>c.img).concat(side.map(cardURL)).map(u=>`<img src="${u}" alt="">`).join('')}</div><div class="prog"><i id="pb"></i></div>`,null,'pc',1);requestAnimationFrame(()=>requestAnimationFrame(()=>{const p=$('pb');if(p)p.style.width='100%'}));
 setTimeout(()=>{if(S!==G)return;const lvl=edLvl(),kinds=new Set(used.map(c=>c.a));let mult=1+.12*(lvl-1);for(const k of cards)mult*=cardMult(cardBy(k));
  const base=used.reduce((s,c)=>s+c.v,0),score=base*(1+.15*(kinds.size-1))*mult;
  const views=Math.round((score*4.5+7.5)*(1+S.subs/120)*rand(.85,1.15));
  const title=`${nm(best.a)}: ${beh(best.st)}${used.some(c=>c.help)?' ❤':''}`;
  const v={id:uid(),title,views:0,base:views,day:S.day,img:thumb||(ex.cover?best:used[0]).img};S.videos.push(v);S.videos.forEach((q,i)=>{if(i<S.videos.length-8)q.img=null});
  S.pending.push({id:v.id,left:views});S.clips=S.clips.filter((c,i)=>!idx.includes(i));S.edits++;const nl=edLvl();saveSoon();SND.play('level');
  modal(`<h2>${t('published')}</h2><div class="pub"><img src="${v.img}" alt=""><div><p class="big">«${esc(title)}»</p><p><b id="liveV">0</b> ${t('viewsL')}</p><p class="hint">${t('viewsGo')}</p></div></div>${side.length?`<div class="strip">${side.map(k=>`<img src="${cardURL(k)}" alt="${t('k_'+k)}">`).join('')}</div>`:''}${nl>lvl?`<p><b>${t('lvlUp',{n:nl,f:edFrames()})}</b></p>`:''}<div class="foot"><span></span><button id="okB" class="go">${t('ok')}</button></div>`,m=>{m.querySelector('#okB').onclick=closeModal;liveVid=v.id},'pc',1)},1700)}
let liveVid=null;
function chanHtml(){return S.videos.length?`<h3>${t('myVideos')}</h3><div class="list">${S.videos.slice().reverse().slice(0,8).map(v=>`<div class="card">${v.img?`<img src="${v.img}" alt="" class="th">`:'<span></span>'}<div><b class="px">${esc(v.title)}</b><br><span>👁 ${fmt(v.views)}</span></div><span></span></div>`).join('')}</div>`:''}
function chanM(){modal(`<h2>${esc(S.chan)}</h2><p class="hint">${t('chanStats',{s:fmt(S.subs),v:fmt(S.views),n:S.videos.length})} · ${t('skill',{n:edLvl()})}</p>${chanHtml()||`<p>${t('noVid')}</p>`}`,null,'chan',1)}

