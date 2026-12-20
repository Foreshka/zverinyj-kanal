/* Верхняя панель, подсказки, окна, переход между сценами, инвентарь */
'use strict';
/* ---------- HUD & UI helpers ---------- */
function hud(){if(!S)return;$('money').textContent=fmt(S.money);$('views').textContent=fmt(S.views);$('subs').textContent=fmt(S.subs);$('day').textContent=t('dayN',{n:S.day});
 $('trashN').textContent=S.world.trash.length;$('trashN').hidden=!S.world.trash.length}
let toastTO;function toast(m,ms){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(toastTO);toastTO=setTimeout(()=>e.classList.remove('on'),ms||2600)}
function modal(html,bind,kind,wide){endCu();$('mbody').innerHTML=html;$('modal').hidden=false;$('modal').querySelector('.panel').classList.toggle('wide',!!wide);modalKind=kind||'x';if(bind)bind($('mbody'));setMode(null)}
function closeModal(){$('modal').hidden=true;modalKind=null;menuSpot=null;endCu()}
$('mx').onclick=()=>{SND.play('click');closeModal()};
$('modal').addEventListener('pointerdown',e=>{if(e.target.id==='modal')closeModal()});
function setMode(m){mode=m;$('tCam').classList.toggle('on',m==='cam');$('tExam').classList.toggle('on',m==='exam');const tip=$('modeTip');tip.hidden=!m;if(m)tip.textContent=t(m==='cam'?'camTip':'examTip');if(m)closeInv()}
function starsHtml(n){return`<span class="stars" role="img" aria-label="${n}/10" title="${n}/10">${'★'.repeat(n)}<i>${'★'.repeat(10-n)}</i></span>`}
function fade(cb){const f=$('fade');f.classList.add('on');setTimeout(()=>{cb();setTimeout(()=>f.classList.remove('on'),60)},380)}
function spriteURL(c,sc,gray){const o=mk(c.width*sc+8,c.height*sc+8),x=o.getContext('2d');x.imageSmoothingEnabled=false;if(gray)x.filter='grayscale(1) brightness(.55)';x.drawImage(c,4,4,c.width*sc,c.height*sc);return o.toDataURL()}
function animIcon(k,gray){const st={cat:'sit',otter:'sit',fox:'sit',hog:'walk',sq:'sit',tit:'peck',robin:'peck',bfly:'flutter'}[k];return spriteURL(animalSprite({kind:k,st,ph:0,v:0}),2,gray)}

/* ---------- scenes ---------- */
function showScene(s){scene=s;const game=s==='forest'||s==='home';$('hud').hidden=!game;$('bar').hidden=!game;$('menu').hidden=s!=='menu';$('newg').hidden=s!=='newg';
 $('trash').hidden=s!=='forest';closeInv();setMode(null);
 document.querySelectorAll('.fo').forEach(e=>e.hidden=s!=='forest');document.querySelectorAll('.ho').forEach(e=>e.hidden=s!=='home');
 $('labels').innerHTML='';labelPool.length=0;if(S&&game){S.scene=s;saveSoon()}fit();hud()}
function goForest(){fade(()=>{buildForest();showScene('forest');if(S.camX==null||S.lastScene!=='forest'){const [x,y]=scr(18,16);camX=x-VW/2;camY=y-VH/2-20}else{camX=S.camX;camY=S.camY}clampCam();S.lastScene='forest';lastPan=nowS;
 if(!S.tip1){S.tip1=1;toast(t('forestHi'),4200)}})}
function goHome(){fade(()=>{cat=otter=fox=null;showScene('home');hero.i=1.6;hero.j=7.0;hero.state='idle';hero.since=nowS;hero.goal=null;lastInput=nowS;S.lastScene='home'})}

/* ---------- inventory ---------- */
function invKeys(){return Object.keys(IT).filter(k=>S.inv[k]>0)}
function refreshInv(){const el=$('inv');if(el.hidden)return;const ks=invKeys();
 el.innerHTML=`<div class="invh px">${t('invT')}<span>${t(scene==='forest'?'invHint':'invHintHome')}</span></div><div class="grid">${ks.length?ks.map(k=>`<div class="slot" data-k="${k}"><img src="${iconURL(k)}" alt=""><span>${esc(itemName(k))}</span>${S.inv[k]>1?`<i>×${S.inv[k]}</i>`:''}</div>`).join(''):`<p>${t('invEmpty')}</p>`}</div>`}
function closeInv(){const el=$('inv');el.hidden=true;el.classList.remove('away');$('tInv').classList.remove('on')}
function toggleInv(){const el=$('inv');el.classList.remove('away');el.hidden=!el.hidden;$('tInv').classList.toggle('on',!el.hidden);if(!el.hidden){setMode(null);refreshInv()}}

