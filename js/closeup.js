/* Окно крупного плана: гладить жестом, фото с сердечками, лечение перетаскиванием */
'use strict';
/* stroke — сколько точек провести рукой, чтобы животному стало приятно, joy — сколько секунд видны сердечки (и можно снять фото),
   healJoy — то же после лечения, reach — как близко к ранке надо отпустить лекарство */
const CU={stroke:48,joy:3.5,healJoy:5,reach:30};
let wantMed=0; // не хватило лекарств: магазин откроется сразу на «Медицине»
let cu=null; // открытое окно: {a, kind, t, joy, hearts, hand, …}

function careM(a,kind){
 modal(`<h2>${esc(t(kind==='heal'?'healT':'careT'))}</h2><div class="cuWrap"><div class="cuBox"><canvas id="cuC" width="${CUW}" height="${CUH}"></canvas><button id="cuShot" class="red" hidden>📷 ${t('snap')}</button></div><div id="cuBody"></div></div>`,null,'care',1);
 cu={a,kind,c:$('cuC'),sev:S.hurt&&S.hurt.sev,t:0,joy:0,shotAt:-9,purrAt:-9,hearts:[],sparks:[],stroke:0,lean:0,blink:2,hand:null,press:0,zone:null,brush:0,drag:null,done:0};
 cuBind();cuTools()}
// called by modal() and closeModal(): a healed bird flies off when the window goes away
function endCu(){const c=cu;if(!c)return;cu=null;if(c.unbind)c.unbind();if(c.done)healed(c.a)}
function healed(a,vet){S.hurt=null;closeModal();SND.play('heal');if(vet){a.gone=1;toast(t('vetDone'),3400)}else{a.st='thanks';a.nest=0;toast(t('healedT'),3400);addFx('heart',a)}saveSoon()}

/* ---------- text and buttons under the picture ---------- */
function cuTools(){const el=$('cuBody'),h=S.hurt;if(!cu||!el)return;const q=id=>el.querySelector('#'+id);
 if(cu.done){el.innerHTML=`<p>${t('healWin')}</p>`;return}
 if(cu.kind==='care'&&cu.a.kind==='otter'){el.innerHTML=`<p>${t('careHow')}</p><div class="tools"><button id="cB" class="${cu.brush?'go':''}" aria-pressed="${!!cu.brush}">🧺 ${t('towel')}</button><button id="cP">🐾 ${t('holdPaw')}</button></div>`;
  q('cB').onclick=()=>{cu.brush=cu.brush?0:1;SND.play('click');cuTools()};q('cP').onclick=()=>{cu.hold=cu.t+3;cu.zone='back';SND.play('squeak');cuJoy()};return}
 if(cu.kind==='care'&&cu.a.kind==='fox'){el.innerHTML=`<p>${t('careHow')}</p><div class="tools"><button id="cB" class="${cu.brush?'go':''}" aria-pressed="${!!cu.brush}">🪮 ${t('brushTail')}</button><button id="cW">🧣 ${t(S.fox.scarf?'scarfOff':'scarfOn')}</button></div>`;
  q('cB').onclick=()=>{cu.brush=cu.brush?0:1;SND.play('click');cuTools()};q('cW').onclick=()=>{S.fox.scarf=S.fox.scarf?0:1;SND.play('yip');cuJoy();saveSoon();cuTools()};return}
 if(cu.kind==='care'){el.innerHTML=`<p>${t('careHow')}</p><div class="tools"><button id="cB" class="${cu.brush?'go':''}" aria-pressed="${!!cu.brush}">🪮 ${t('brush')}</button><button id="cW">🎀 ${t(S.cat.bow?'bowOff':'bowOn')}</button></div>`;
  q('cB').onclick=()=>{cu.brush=cu.brush?0:1;SND.play('click');cuTools()};
  q('cW').onclick=()=>{S.cat.bow=S.cat.bow?0:1;SND.play('meow');cuJoy();saveSoon();cuTools()};return}
 if(h.sev==='light'){const btn=(k,f)=>{const n=S.inv[k]||0;return`<div class="cuTool ${h[f]||!n?'off':''}" data-k="${k}"><img src="${iconURL(k)}" alt=""><span>${esc(itemName(k))}${h[f]?' ✔':` ×${n}`}</span></div>`};
  const need=(!h.ant&&!S.inv.antiseptic)||(!h.ban&&!S.inv.bandage);if(need)wantMed=1;
  el.innerHTML=`<p>${t('healHow')}</p><div class="tools">${btn('antiseptic','ant')}${btn('bandage','ban')}</div>${need?`<p class="hint">${t('needShop')}</p>`:''}`;
  el.querySelectorAll('.cuTool:not(.off)').forEach(d=>d.addEventListener('pointerdown',e=>cuGrab(e,d.dataset.k)));return}
 el.innerHTML=`<p>${t('heavyHow')}</p><div class="btns"><button class="go" id="uV">${t('vet',{n:VET})}</button>${h.nest?'':`<button id="uN">${t('toNest')}</button>`}</div>${h.nest?`<p class="hint">${t('inNest')}</p>`:''}`;
 q('uV').onclick=()=>{if(S.money<VET){toast(t('noMoney'),1800);return}S.money-=VET;hud();healed(cu.a,1)};
 if(q('uN'))q('uN').onclick=()=>{h.nest=1;cu.a.nest=1;SND.play('heal');closeModal();toast(t('nestDone'),3400);saveSoon()}}

/* ---------- stroking ---------- */
function cuPos(e){const r=cu.c.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*CUW,y:(e.clientY-r.top)/r.height*CUH}}
function cuZone(p){if(p.x>186&&p.x<238&&p.y>8&&p.y<126)return'tail';if(Math.hypot((p.x-78)/44,(p.y-58)/38)<1)return'head';if(p.x>60&&p.x<200&&p.y>56&&p.y<134)return'back';return null}
function cuBind(){const c=cu.c;
 c.addEventListener('pointerdown',e=>{if(!cu||cu.kind!=='care')return;e.preventDefault();SND.resume();c.setPointerCapture(e.pointerId);cu.press=1;cu.hand=cuPos(e)});
 c.addEventListener('pointermove',e=>{if(!cu||cu.kind!=='care')return;const p=cuPos(e),o=cu.hand;cu.hand=p;if(!cu.press||!o)return;
  const z=cuZone(p);if(!z)return;cu.zone=z;cu.touch=cu.t;cu.stroke+=Math.hypot(p.x-o.x,p.y-o.y);if(cu.stroke>CU.stroke){cu.stroke=0;cuJoy()}});
 const up=e=>{if(!cu)return;cu.press=0;if(e.pointerType!=='mouse')cu.hand=null};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('pointerleave',()=>{if(cu&&!cu.press)cu.hand=null});
 $('cuShot').onclick=cuPhoto}
function cuJoy(sec){const c=cu;if(c.t>c.joy||c.t-c.shotAt>1.5)c.shot=0;c.joy=c.t+(sec||CU.joy);if(c.kind==='care'&&c.t-c.purrAt>1.6){c.purrAt=c.t;SND.play({otter:'squeak',fox:'yip'}[c.a.kind]||'purr')}}

/* ---------- photo while the hearts are visible ---------- */
function cuPhoto(){if(!cu||cu.t>cu.joy||cu.shot)return;SND.play('shutter');if(S.clips.length>=memMax()){toast(t('memFull'),2600);return}
 const a=cu.a,full=mk(CUW,CUH),th=mk(160,96);cuDraw(full.getContext('2d'),true);const x=th.getContext('2d');x.drawImage(full,0,0,160,96);
 const v=shotV(a.kind,'happy')*1.2*(a.hurtBird?1.6:1)*(a.kind==='cat'&&S.cat.bow?1.1:1);
 cu.shot=1;cu.shotAt=cu.t;cu.flash=cu.t+.25;addClip({a,st:'happy',v},th.toDataURL('image/jpeg',.86),0)}

/* ---------- medicine is dragged onto the wound ---------- */
function cuGrab(e,k){if(!cu||cu.drag)return;e.preventDefault();SND.resume();const gh=$('ghost'),id=e.pointerId,mine=cu;
 const mv=ev=>{if(ev.pointerId===id)gh.style.transform=`translate(${ev.clientX-28}px,${ev.clientY-(ev.pointerType==='mouse'?28:50)}px)`};
 const off=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',no);gh.hidden=true;document.body.classList.remove('dragging');mine.drag=null;mine.unbind=null};
 const up=ev=>{if(ev.pointerId!==id)return;off();if(cu!==mine)return;const p=cuPos(ev),w=CUWOUND.light;if(ev.pointerType!=='mouse')p.y-=22/cu.c.getBoundingClientRect().height*CUH;
  if(Math.hypot(p.x-w[0],p.y-w[1])<=CU.reach)cuApply(k);else toast(t('toWound'),2200)};
 const no=ev=>{if(ev.pointerId===id)off()};
 gh.src=iconURL(k);gh.hidden=false;mv(e);document.body.classList.add('dragging');cu.drag=k;cu.unbind=off;
 window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',no)}
function cuApply(k){const h=S.hurt;if(!h||!(S.inv[k]>0))return;const f=k==='antiseptic'?'ant':'ban';if(h[f])return;
 if(f==='ban'&&!h.ant){toast(t('antFirst'),2400);return}
 S.inv[k]--;h[f]=1;SND.play('heal');for(let i=0;i<14;i++)cu.sparks.push({x:CUWOUND.light[0]+rand(-14,14),y:CUWOUND.light[1]+rand(-12,10),t:-rand(0,.4)});
 if(h.ant&&h.ban){cu.done=1;cu.bandaged=1;S.hurt=null;cuJoy(CU.healJoy);const s=AN[cu.a.kind].snd;if(s)SND.play(s)}saveSoon();cuTools()}

/* ---------- every frame ---------- */
function cuTick(dt){const c=cu;if(!c)return;c.t+=dt;const joy=c.t<c.joy;if(c.t-(c.touch||-9)>1)c.stroke=0;
 c.blink-=dt;if(c.blink<-.14)c.blink=rand(2,4.5);
 const want=joy&&c.zone==='head'&&c.hand?clamp((c.hand.x-78)/9,-4,4):0;c.lean+=(want-c.lean)*Math.min(1,dt*8);
 c.up=clamp((c.up||0)+(joy?dt*3:-dt*2),0,1);
 c.hb=(c.hb||0)-dt;if(joy&&c.hb<0){c.hb=.28;const z=c.kind==='heal'?[140,24]:c.zone==='tail'?[194,50]:c.zone==='back'?[135,64]:[78,30];c.hearts.push({x:z[0]+rand(-34,34),y:z[1]+rand(-8,12),t:0,s:Math.random()<.4?3:2})}
 for(const h of c.hearts)h.t+=dt;c.hearts=c.hearts.filter(h=>h.t<1.5);for(const s of c.sparks)s.t+=dt;c.sparks=c.sparks.filter(s=>s.t<.7);
 const b=$('cuShot');if(b)b.hidden=!joy||!!c.shot;
 cuDraw(c.c.getContext('2d'));if(c.done&&!joy)closeModal()}
function cuDraw(g,photo){const c=cu,joy=c.t<c.joy,T0=c.t;g.imageSmoothingEnabled=false;g.drawImage(cuBg(),0,0);
 g.fillStyle='rgba(20,50,16,.35)';const sh=(x,y,w,h)=>{for(let q=-h;q<=h;q++){const r=w*Math.sqrt(1-(q/h)**2)|0;g.fillRect(x-r,y+q,r*2,1)}};
 if(c.kind==='care'){sh(128,130,84,6);const hz=joy?3.4:1.3,sw=Math.round(Math.sin(T0*hz)*3),up=c.up>.5?1:0,br=Math.round(Math.sin(T0*1.9)*.5+.5),arch=joy&&c.zone==='back'?4:0;
  const A=CUPART[c.a.kind]||CUPART.cat;g.drawImage(A.tail(sw,up),184,-(joy&&c.zone==='tail'?2:0));g.drawImage(A.body(),0,0,CUW,CUH,0,-br-arch,CUW,CUH+br+arch);
  const eyes=joy?'happy':c.blink<0||(c.stroke>14)?'half':'open',hx=22+Math.round(c.lean),hy=10-br+(joy?Math.round(Math.sin(T0*5)*1):0);
  if(c.a.kind==='fox'&&S.fox.scarf)g.drawImage(cuScarf(),40+Math.round(c.lean*.5),80-br);g.drawImage(A.head(eyes,c.up>.3?1:0),hx,hy);if(c.hold>T0&&c.a.kind==='otter')cuHold(g,clamp(Math.min((T0-c.hold+3)*4,(c.hold-T0)*4),0,1)+Math.sin(T0*6)*.1);if(c.a.kind==='cat'&&S.cat.bow)g.drawImage(cuBow(),hx+39,hy+12)}
 else{const h=S.hurt||{},kd=c.a.kind,heavy=c.sev==='heavy',bob=joy?Math.abs(Math.round(Math.sin(T0*9)*3)):Math.round(Math.sin(T0*2)*.5+.5);sh(116,132,56,5);
  if(c.a.nest)g.drawImage(cuNest(),42,100);else cuLegs(g,c.bandaged);
  g.drawImage(cuBirdBody(kd,heavy?1:joy?2+((T0*7|0)%2):0),0,-10-bob);g.drawImage(cuBirdHead(kd,joy?'happy':c.blink<0?'shut':'sad'),108,10-bob+(joy?0:2));
  if(c.sev==='light'&&!c.bandaged){cuWound(g,'light',h.ant);if(c.drag&&!photo){const [x,y]=CUWOUND.light,r=15+Math.sin(T0*7)*2;g.fillStyle='#fff6c9';for(let a=0;a<6.28;a+=.2)g.fillRect(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r),2,2)}}
  if(heavy)cuWound(g,'heavy',0)}
 for(const s of c.sparks)if(s.t>0){g.globalAlpha=1-s.t/.7;g.fillStyle='#ffffff';g.fillRect(s.x-2|0,(s.y-s.t*14)|0,5,1);g.fillRect(s.x|0,(s.y-s.t*14-2)|0,1,5)}
 for(const h of c.hearts){g.globalAlpha=clamp((1.5-h.t)*1.6,0,1);const q=heartS();g.drawImage(q,Math.round(h.x+Math.sin(h.t*5+h.x)*3),Math.round(h.y-h.t*20),q.width*h.s,q.height*h.s)}g.globalAlpha=1;
 if(photo)return;
 if(c.kind==='care'&&c.hand)g.drawImage(c.brush&&c.a.kind==='otter'?cuTowel():cuHand(c.brush),Math.round(c.hand.x-16),Math.round(c.hand.y-(c.brush?6:10)));
 if(c.flash>T0){g.globalAlpha=(c.flash-T0)*3.4;g.fillStyle='#fff';g.fillRect(0,0,CUW,CUH);g.globalAlpha=1}}
