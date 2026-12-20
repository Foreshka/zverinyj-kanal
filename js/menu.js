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
function menuM(){modal(`<h2>${t('menuT')}</h2><p class="hint">${t('saved')}</p><div class="col"><button id="mR" class="go">${t('resume')}</button><button id="mV">💾 ${t('savesB')}</button><button id="mH">${S.noHints?'🔕 '+t('hintOff'):'💡 '+t('hintOn')}</button><button id="mS">${SND.on?'🔊 '+t('sndOn'):'🔇 '+t('sndOff')}</button><div class="langs"><span>${t('lang')}</span>${['ru','en','fi'].map(l=>`<button data-l2="${l}" class="${l===lang?'on':''}">${l.toUpperCase()}</button>`).join('')}</div><button id="mM">${t('toMenu')}</button></div>`,
 m=>{m.querySelector('#mR').onclick=closeModal;m.querySelector('#mV').onclick=()=>{SND.play('click');savesM()};m.querySelector('#mH').onclick=()=>{S.noHints=S.noHints?0:1;if(S.noHints)hideHint();saveSoon();SND.play('click');menuM()};m.querySelector('#mS').onclick=()=>{SND.on=!SND.on;try{localStorage.setItem(MK,SND.on?'1':'0')}catch(e){}menuM()};
  m.querySelector('#mM').onclick=()=>{save();closeModal();hideHint();S=null;ents=[];cat=otter=fox=null;showScene('menu');applyLang()};m.querySelectorAll('[data-l2]').forEach(b=>b.onclick=()=>{setLang(b.dataset.l2);menuM();hud()})},'menu')}
let sure=0;
$('bNew').onclick=()=>{SND.resume();SND.play('click');if(load()&&!sure){sure=1;$('bNew').textContent=t('sure');setTimeout(()=>{sure=0;applyLang()},4000);return}sure=0;$('iname').value='';$('ichan').value='';newLook=defLook(girl);showScene('newg');syncNew()};
$('bCont').onclick=()=>{SND.resume();SND.play('click');const s=load();if(s)startGame(s)};
$('bLoad').onclick=()=>{SND.resume();SND.play('click');savesM()};
/* ---------- save slots: separate copies of the game next to the autosave ---------- */
const SLOTS=4,slotKey=n=>KEY+'-slot'+n;
function readSlot(n){try{const d=JSON.parse(localStorage.getItem(slotKey(n)));return d&&d.s&&d.s.v===3?d:null}catch(e){return null}}
function writeSlot(n){save();try{localStorage.setItem(slotKey(n),JSON.stringify({t:Date.now(),s:S}));return true}catch(e){return false}}
function startGame(s){hideHint();ents=[];fx=[];cat=otter=fox=null;catWait=0;achQ.length=0;liveVid=null;dirty=false;S=s;migrate();if(S.camX!=null){camX=S.camX;camY=S.camY}if(S.scene==='forest')goForest();else goHome()}
// arm = the button waiting for a second tap, e.g. 'load2'
function savesM(arm){const game=!!S,auto=game?null:load();
 const btn=(a,n,label,off)=>`<button data-a="${a}" data-n="${n}" class="${arm===a+n?'arm':''}" ${off?'disabled':''}>${arm===a+n?t('slY'):label}</button>`;
 const row=(title,s,when,btns)=>`<div class="card">${s?`<img class="sv" src="${heroIcon(s)}" alt="">`:'<span></span>'}<div><b class="px">${title}</b><br>${s?`<span>${esc(s.name)} · ${esc(s.chan)}</span><br><span class="hint">${t('dayN',{n:s.day})} · 🪙 ${fmt(s.money)} · 👥 ${fmt(s.subs)}${when?'<br>'+when:''}</span>`:`<span class="hint">${t('slotE')}</span>`}</div><div class="slotB">${btns}</div></div>`;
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
 // большая карта, выдра, лиса, одежда, подсказки (20.12.2026)
 S.look=S.look||defLook(S.girl);S.wear=S.wear||{};S.otter=S.otter||{stage:0,feeds:0,own:0,fed:0};S.fox=S.fox||{stage:0,feeds:0,steals:0,own:0,scarf:0};
 S.rare2=S.rare2||0;if(S.cat.near)meetRare(); // выдра и лиса приходят, когда кот доверяет полностью
 if(!S.map2){S.map2=1;if(S.camX!=null)S.camX+=(N-N0)*16;if(!S.cat.near)newCatSpot()}
 const dry=o=>{for(let r=1;r<9&&!walkable(o.i,o.j);r++)[o.i,o.j]=randNear(o.i,o.j,r)};for(const o of [...S.world.trash,...S.world.picks,...S.world.placed.filter(p=>p.k!=='ball')])dry(o);if(S.hurt)dry(S.hurt);for(const p of S.world.placed)p.z=0;
 if(!S.hints)hintsOld();
 // карта памяти, новые звёзды, история подсказок (20.12.2026)
 S.mem=S.mem||0;if(!S.star6){S.star6=1;for(const c of S.clips)if(AN[c.a].rare)c.stars=Math.min(c.stars,rareStar(c.st))}
 if(!S.hlog)S.hlog=HINTS.filter(h=>S.hints[h.id]).map(h=>({id:h.id}));
 tickSP()}
$('gB').onclick=()=>{girl=0;newLook=defLook(0);syncNew()};$('gG').onclick=()=>{girl=1;newLook=defLook(1);syncNew()};
$('bBack').onclick=()=>showScene('menu');
$('bStart').onclick=()=>{SND.resume();SND.play('level');const name=$('iname').value.trim()||t('defName'),chan=$('ichan').value.trim()||t('defChan');S=newState(name,chan,girl);S.look={...newLook};genDay(true);save();goHome();setTimeout(()=>toast(t('homeHi'),4200),500)};
document.querySelectorAll('#menu .langs button').forEach(b=>b.onclick=()=>{setLang(b.dataset.l)});
function setLang(l){lang=l;try{localStorage.setItem(LK,l)}catch(e){}applyLang()}
function applyLang(){document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.documentElement.lang=lang;document.title=t('title');document.querySelectorAll('#menu .langs button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));$('bCont').disabled=!load();if(S)hud()}

