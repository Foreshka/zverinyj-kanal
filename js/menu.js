/* Кнопки, меню, новая игра и сохранения в ячейках */
'use strict';
/* ---------- buttons ---------- */
$('tInv').onclick=()=>{SND.resume();SND.play('click');toggleInv()};
$('tCam').onclick=()=>{SND.resume();SND.play('click');if(scene==='home'){goForest();return}setMode(mode==='cam'?null:'cam');camPt=camPt||{x:VW/2,y:VH/2}};
$('tExam').onclick=()=>{SND.resume();SND.play('click');setMode(mode==='exam'?null:'exam')};
$('tHome').onclick=()=>{SND.resume();SND.play('click');save();goHome()};
$('tGo').onclick=()=>{SND.resume();SND.play('click');goForest()};
$('mbtn').onclick=()=>{SND.play('click');menuM()};
$('cSubs').onclick=()=>chanM();$('trash').onclick=()=>{if(!drag)panToLitter()};$('cView').onclick=()=>chanM();
function menuM(){modal(`<h2>${t('menuT')}</h2><p class="hint">${t('saved')}</p><div class="col"><button id="mR" class="go">${t('resume')}</button><button id="mV">💾 ${t('savesB')}</button><button id="mS">${SND.on?'🔊 '+t('sndOn'):'🔇 '+t('sndOff')}</button><div class="langs"><span>${t('lang')}</span>${['ru','en','fi'].map(l=>`<button data-l2="${l}" class="${l===lang?'on':''}">${l.toUpperCase()}</button>`).join('')}</div><button id="mM">${t('toMenu')}</button></div>`,
 m=>{m.querySelector('#mR').onclick=closeModal;m.querySelector('#mV').onclick=()=>{SND.play('click');savesM()};m.querySelector('#mS').onclick=()=>{SND.on=!SND.on;try{localStorage.setItem(MK,SND.on?'1':'0')}catch(e){}menuM()};
  m.querySelector('#mM').onclick=()=>{save();closeModal();S=null;ents=[];cat=null;showScene('menu');applyLang()};m.querySelectorAll('[data-l2]').forEach(b=>b.onclick=()=>{setLang(b.dataset.l2);menuM();hud()})},'menu')}
let girl=0,sure=0;
$('bNew').onclick=()=>{SND.resume();SND.play('click');if(load()&&!sure){sure=1;$('bNew').textContent=t('sure');setTimeout(()=>{sure=0;applyLang()},4000);return}sure=0;$('iname').value='';$('ichan').value='';showScene('newg');syncNew()};
$('bCont').onclick=()=>{SND.resume();SND.play('click');const s=load();if(s)startGame(s)};
$('bLoad').onclick=()=>{SND.resume();SND.play('click');savesM()};
/* ---------- save slots: separate copies of the game next to the autosave ---------- */
const SLOTS=4,slotKey=n=>KEY+'-slot'+n;
function readSlot(n){try{const d=JSON.parse(localStorage.getItem(slotKey(n)));return d&&d.s&&d.s.v===3?d:null}catch(e){return null}}
function writeSlot(n){save();try{localStorage.setItem(slotKey(n),JSON.stringify({t:Date.now(),s:S}));return true}catch(e){return false}}
function startGame(s){ents=[];fx=[];cat=null;catWait=0;achQ.length=0;liveVid=null;dirty=false;S=s;if(S.camX!=null){camX=S.camX;camY=S.camY}migrate();if(S.scene==='forest')goForest();else goHome()}
function heroIcon(g){const c=mk(44,56);drawHero(c.getContext('2d'),22,54,g,0,false);return c.toDataURL()}
// arm = the button waiting for a second tap, e.g. 'load2'
function savesM(arm){const game=!!S,auto=game?null:load();
 const btn=(a,n,label,off)=>`<button data-a="${a}" data-n="${n}" class="${arm===a+n?'arm':''}" ${off?'disabled':''}>${arm===a+n?t('slY'):label}</button>`;
 const row=(title,s,when,btns)=>`<div class="card">${s?`<img class="sv" src="${heroIcon(s.girl)}" alt="">`:'<span></span>'}<div><b class="px">${title}</b><br>${s?`<span>${esc(s.name)} · ${esc(s.chan)}</span><br><span class="hint">${t('dayN',{n:s.day})} · 🪙 ${fmt(s.money)} · 👥 ${fmt(s.subs)}${when?'<br>'+when:''}</span>`:`<span class="hint">${t('slotE')}</span>`}</div><div class="slotB">${btns}</div></div>`;
 let rows=auto?row(t('slAuto'),auto,'',btn('load',0,t('slL'))):'';
 for(let n=1;n<=SLOTS;n++){const d=readSlot(n);if(!d&&!game){rows+=row(t('slotN',{n}),null,'','');continue}
  const when=d?new Date(d.t).toLocaleString(lang,{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
  rows+=row(t('slotN',{n}),d&&d.s,when,(game?btn('save',n,t(d?'slO':'slS')):'')+(d?btn('load',n,t('slL'))+btn('del',n,t('slD')):''))}
 modal(`<h2>${t('savesT')}</h2><p class="hint">${t(game?'slHint':'slHintM')}</p><div class="list">${rows}</div>`,m=>m.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
  const a=b.dataset.a,n=+b.dataset.n,ok=arm===a+n;SND.play('click');
  const warn=a==='save'?readSlot(n)&&'slOver':a==='del'?'slDel':n&&(game||load())&&'slLose';
  if(warn&&!ok){toast(t(warn),4200);savesM(a+n);return}
  if(a==='save'){toast(t(writeSlot(n)?'slSaved':'slFail',{n}),2600);savesM();return}
  if(a==='del'){try{localStorage.removeItem(slotKey(n))}catch(e){}savesM();return}
  const d=n?readSlot(n):{s:load()};if(!d||!d.s)return;closeModal();startGame(d.s)}),'saves',1)}
function migrate(){S.seen=S.seen||{};S.pending=S.pending||[];S.cat=S.cat||{stage:0,feeds:0,played:0,near:0,bow:0};if(!S.cat.spot)S.cat.spot=chooseCatSpot();
 if(!S.star10){S.star10=1;for(const c of S.clips)c.stars=clipStars(c.a,c.st,c.v)} // old shots had up to 3 stars
 tickSP()}
function syncNew(){$('gB').classList.toggle('on',!girl);$('gG').classList.toggle('on',!!girl);const c=$('pv'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;drawHero(x,22,54,girl,0,false)}
$('gB').onclick=()=>{girl=0;syncNew()};$('gG').onclick=()=>{girl=1;syncNew()};
$('bBack').onclick=()=>showScene('menu');
$('bStart').onclick=()=>{SND.resume();SND.play('level');const name=$('iname').value.trim()||t('defName'),chan=$('ichan').value.trim()||t('defChan');S=newState(name,chan,girl);genDay(true);save();goHome();setTimeout(()=>toast(t('homeHi'),4200),500)};
document.querySelectorAll('#menu .langs button').forEach(b=>b.onclick=()=>{setLang(b.dataset.l)});
function setLang(l){lang=l;try{localStorage.setItem(LK,l)}catch(e){}applyLang()}
function applyLang(){document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.documentElement.lang=lang;document.title=t('title');document.querySelectorAll('#menu .langs button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));$('bCont').disabled=!load();if(S)hud()}

