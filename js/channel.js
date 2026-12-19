/* Канал: просмотры, монеты, подписчики, очки изучения */
'use strict';
/* ---------- views, money, achievements ---------- */
let viewTick=0;
function tickViews(dt){if(!S||!S.pending.length)return;viewTick+=dt;if(viewTick<.45)return;viewTick=0;
 let add=0;for(const p of S.pending){const v=S.videos.find(q=>q.id===p.id);const ch=Math.min(p.left,Math.ceil(p.left*.085)+1);p.left-=ch;add+=ch;if(v)v.views+=ch}
 S.pending=S.pending.filter(p=>p.left>0);gain(add,true);saveSoon()}
function gain(views,anim){if(views<=0)return;S.views+=views;S.mf+=views*.057;S.sf+=views/12;const m=Math.floor(S.mf),s=Math.floor(S.sf);S.mf-=m;S.sf-=s;
 const before=S.subs;S.money+=m;S.subs+=s;
 if(anim){floatUp('#cView','+'+fmt(views));if(m)floatUp('#cMoney','+'+m);if(s)floatUp('#cSubs','+'+s);if(Math.random()<.5)SND.play('coin')}
 for(const a of ACH)if(before<a&&S.subs>=a&&!S.ach[a]){S.ach[a]=1;S.sp+=2;achQ.push(a)}
 hud()}
const fmt=n=>n>=10000?(n/1000).toFixed(n>=100000?0:1).replace('.0','')+'k':String(n);
function floatUp(sel,txt){const el=document.querySelector(sel);if(!el||el.offsetParent===null)return;const r=el.getBoundingClientRect(),d=document.createElement('div');d.className='floaty';d.textContent=txt;d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.bottom)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1400);el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse')}
const achQ=[];let achOn=0;
function achTick(){if(achOn||!achQ.length||!S)return;const a=achQ.shift();achOn=1;const el=$('ach');
 el.innerHTML=`<div class="trophy">🏆</div><b>${t('achT',{n:fmt(a)})}</b><span>${t('achS')}</span><div class="conf">${Array.from({length:28},(_,i)=>`<i style="left:${Math.random()*100}%;animation-delay:${Math.random()*.6}s;background:${pick(['#e2574c','#ffd36b','#5fa548','#4391cf','#f29bc4'])}"></i>`).join('')}</div>`;
 el.hidden=false;SND.play('applause');const close=()=>{el.hidden=true;achOn=0};el.onclick=close;setTimeout(close,4600)}

/* ---------- study points ---------- */
const SPMAX=6,SPMS=20*60000;
function tickSP(){if(!S)return;const n=Date.now();if(S.sp>=SPMAX){S.spT=n;return}const k=Math.floor((n-S.spT)/SPMS);if(k>0){S.sp=Math.min(SPMAX,S.sp+k);S.spT+=k*SPMS}}

