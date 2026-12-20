/* Подсказки по ходу игры: короткое облачко, если игрок долго не знает, что делать */
'use strict';
/* HINTS — по важности. id — текст hn_<id>, on — когда подсказка уместна, was — шаг уже сделан (для старых сохранений),
   wait — сколько секунд ждать (обычно HINTWAIT), now — показать сразу, btn — какая кнопка мигает. HINTGAP — пауза между подсказками, HINTSHOW — сколько секунд подсказка висит, HINTBIG — сколько висит увеличенная. Все показанные подсказки остаются в S.hlog (кнопка-облачко вверху) */
const HINTWAIT=10,HINTGAP=8,HINTSHOW=14,HINTBIG=45;
const inF=()=>scene==='forest',inH=()=>scene==='home',filmed=()=>Object.keys(S.obs).length>0;
const HINTS=[
 {id:'edit',now:1,modal:'pc',on:()=>S.clips.length>0&&!S.edits,was:()=>S.edits>0},
 {id:'rare',now:1,btn:'tCam',on:()=>inF()&&rareOut(),was:()=>S.cat.stage>0||!!S.obs.cat},
 {id:'hurt',wait:1.2,btn:'tExam',on:()=>inF()&&S.hurt&&!S.hurt.nest&&ents.some(a=>a.hurtBird&&a.st==='hurt'&&onScreen(a)),was:()=>S.day>1||S.edits>0},
 {id:'go',btn:'tGo',on:()=>inH()&&!S.tip1,was:()=>!!S.tip1},
 {id:'pc',on:()=>inH()&&S.clips.length>0&&!S.edits,was:()=>S.edits>0},
 {id:'ball',wait:3,on:()=>inF()&&S.otter.stage===2&&S.otter.feeds>=2},
 {id:'more',wait:4,on:()=>inF()&&S.newRare},
 {id:'full',btn:'tHome',on:()=>inF()&&S.clips.length>=3&&!S.edits,was:()=>S.edits>0},
 {id:'film',btn:'tCam',on:()=>inF()&&!filmed(),was:filmed},
 {id:'litter',btn:'trash',on:()=>inF()&&filmed()&&S.world.trash.length>=MAP.litter.length,was:()=>S.world.trash.length<MAP.litter.length},
 {id:'tracks',on:()=>inF()&&filmed()&&!S.seen.tracks&&S.cat.stage===0&&cluesOn(),was:()=>!!S.seen.tracks||S.cat.stage>0},
 {id:'lure',on:()=>inF()&&S.seen.tracks&&S.cat.stage===0&&!cat&&!catFoodNearSpot(),was:()=>S.cat.stage>0}
];
const hintT={};let hintNow=null,hintEnd=-99,trackT=0;
function hintsOld(){S.hints={};for(const h of HINTS)if(h.was&&h.was())S.hints[h.id]=1}
function hideHint(){if(!hintNow)return;const b=hintNow.btn&&$(hintNow.btn);if(b)b.classList.remove('blink');hintNow=null;hintEnd=nowS;$('hintB').hidden=true;$('hlogB').classList.remove('blink');$('toast').style.top=''}
function showHint(h){hideHint();hintNow=h;h.t0=nowS;h.big=0;S.hints[h.id]=1;S.hlog.push({id:h.id,d:S.day});if(h.id==='more')S.newRare=0;const e=$('hintB');e.innerHTML=`<span>${esc(t('hn_'+h.id))}</span><i>🔍</i>`;e.classList.remove('big');e.hidden=false;const b=h.btn&&$(h.btn);if(b)b.classList.add('blink');$('hlogB').classList.add('blink');placeHint();SND.play('pop');saveSoon()}
// the cloud comes out of the button with the history; messages of the game go below it
function placeHint(){const e=$('hintB');if(!hintNow)return;const sr=stage.getBoundingClientRect(),r=$('hlogB').getBoundingClientRect();e.style.setProperty('--tail',clamp(sr.right-8-r.left-r.width/2,18,e.offsetWidth-18)+'px');$('toast').style.top=e.offsetTop+e.offsetHeight+10+'px'}
// first tap makes the hint bigger, the second one closes it
$('hintB').onclick=()=>{const h=hintNow;SND.play('click');if(!h||h.big){hideHint();return}h.big=1;h.t0=nowS;$('hintB').classList.add('big');$('hintB').querySelector('i').textContent='✕';placeHint()};
// everything that has been said before
function hlogM(){modal(`<h2>${t('hlogT')}</h2><div class="hlog">${S.hlog.map(q=>`<div class="hmsg">${q.d?`<small>${t('dayN',{n:q.d})}</small>`:''}${esc(t('hn_'+q.id))}</div>`).join('')||`<p>${t('hlogE')}</p>`}</div>`,null,'hlog');const p=$('modal').querySelector('.panel');p.scrollTop=p.scrollHeight}
$('hlogB').onclick=()=>{SND.resume();SND.play('click');hlogM()};
function hintTick(dt){if(!S)return;
 // prints or the tail seen on the screen for a while = tracks found
 if(inF()&&!S.seen.tracks&&trk&&cluesOn()){const on=q=>q.x>camX+10&&q.x<camX+VW-10&&q.y>camY+10&&q.y<camY+VH-40;if(visiblePrints().some(on)||(trk.tail&&on(trk.tail)))trackT+=dt;if(trackT>3.5){S.seen.tracks=1;saveSoon()}}
 const h=hintNow;if(h){const busy=h.modal?modalKind!==h.modal:!!modalKind;if(nowS-h.t0>(h.big?HINTBIG:HINTSHOW)||drag||(!h.big&&!h.on()&&nowS-h.t0>3.5)||(busy&&nowS-h.t0>.3))hideHint();else placeHint();if(!h.now&&!h.big){const n=HINTS.find(q=>q.now&&!q.modal&&!S.noHints&&!S.hints[q.id]&&!modalKind&&q.on());if(n)showHint(n)}return}
 if(S.noHints||drag||!$('ach').hidden)return;
 for(const q of HINTS){if(S.hints[q.id])continue;if((q.modal||null)!==(modalKind||null)||!q.on()){hintT[q.id]=0;continue}
  hintT[q.id]=(hintT[q.id]||0)+dt;if(q.now?hintT[q.id]>.3:hintT[q.id]>=(q.wait||HINTWAIT)&&nowS-hintEnd>HINTGAP&&$('inv').hidden){showHint(q);return}}}
