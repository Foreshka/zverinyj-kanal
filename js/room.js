/* Комната: нажатия на предметы, поведение героя, сон */
'use strict';
/* ---------- room ---------- */
const hero={i:3,j:5,state:'idle',since:0,goal:null,ph:0,pt:0,dir:1};
let hoverObj=null,hoverT=0,menuSpot=null,lastInput=0;
const SPOT={pc:[2.8,2.7],shelf:[1.7,5.4],map:[1.3,2.9],door:[1.5,7.6],ward:[2.1,9.1],bed:[9.2,2.9],pet:[9.6,7.6]};
function boxRect(i0,j0,wi,wj,z0,z1){const pts=[];for(const i of[i0,i0+wi])for(const j of[j0,j0+wj])for(const z of[z0,z1])pts.push(ROOM.S(i,j,z));const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}}
let RHIT=[];
function buildRoomHits(){const [px,py]=ROOM.S(...LAY.pet);RHIT=[['pet',{x:px-20,y:py-14,w:40,h:22}],['bed',boxRect(7,0.15,4.6,2.4,0,22)],['pc',boxRect(1.0,0.15,3.2,1.5,0,36)],['shelf',boxRect(0.1,LAY.shelf,0.8,1.9,0,50)],['map',boxRect(0,LAY.map,0.02,3,26,64)],['door',boxRect(0,6.6,0.02,2,0,60)],['ward',boxRect(0.1,LAY.ward,0.9,1.25,0,50)]]}
const roomOff=()=>[Math.round((VW-480)/2),Math.round((VH-270)/2)-14];
function roomHit(p){const [ox,oy]=roomOff();p={x:p.x-ox,y:p.y-oy};for(const [k,r] of RHIT)if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h)return k;return null}
function roomHover(p){const k=roomHit(p);if(k!==hoverObj){hoverObj=k;hoverT=0}cv.style.cursor=k?'pointer':'default';if(k){const r=RHIT.find(q=>q[0]===k)[1],[ox,oy]=roomOff();showTip(t('o_'+k),r.x+r.w/2+ox,r.y-2+oy)}else $('tip').hidden=true}
function roomTap(p){const k=roomHit(p);if(!k)return;SND.play('click');$('tip').hidden=true;
 if(k==='pc')pcM();else if(k==='map')mapM();else if(k==='door')shopM();else if(k==='ward')wardM();else if(k==='shelf'){menuSpot='shelf';bookM()}
 else if(k==='pet'){menuSpot='pet';flashTip(t('petEmpty'),p.x,p.y-20)}else if(k==='bed')sleepM()}
function heroWant(){if(menuSpot)return menuSpot;if(hoverObj&&hoverT>.45)return hoverObj;if(nowS-lastInput>25)return'bed';return null}
function upHero(dt){const want=heroWant(),el=nowS-hero.since;hero.pt+=dt;
 if(hero.state==='walk'){const sp=SPOT[hero.goal]||hero.wp;const di=sp[0]-hero.i,dj=sp[1]-hero.j,d=Math.hypot(di,dj);
  if(d<.06){hero.state=hero.goal?'do':'idle';hero.since=nowS;hero.dur=rand(3,6)}else{const k=Math.min(d,2.4*dt)/d;hero.i+=di*k;hero.j+=dj*k;const sx=di-dj;if(Math.abs(sx)>.01)hero.dir=sx>0?1:-1;hero.ph=Math.floor(hero.pt*8)}
  if(want&&want!==hero.goal&&el>1.5){hero.goal=want;hero.since=nowS}return}
 hero.ph=0;
 if(want&&want!==hero.goal&&el>3.2){hero.goal=want;hero.state='walk';hero.since=nowS;return}
 if(!want&&el>(hero.dur||4)){if(Math.random()<.5){hero.goal=null;hero.wp=[rand(3,8.5),rand(3,8)];hero.state='walk';hero.since=nowS}else{hero.goal=pick(['pc','shelf','map','pet','ward']);hero.state='walk';hero.since=nowS}}}
function drawRoom(){const g=ctx;g.fillStyle='#2a1d16';g.fillRect(0,0,VW,VH);const [ox,oy]=roomOff();g.drawImage(ROOM.canvas,ox,oy);
 if(hero.state==='do'&&hero.goal==='bed'){const [x,y]=ROOM.S(8.2,1.2,20);g.fillStyle='#f0c8a0';g.fillRect(ox+x-4,oy+y-8,9,8);g.fillStyle=S.girl?'#c2452d':'#7a4a22';g.fillRect(ox+x-5,oy+y-10,11,4);if(S.girl||S.look.hair===2)g.fillRect(ox+x-7,oy+y-9,3,S.girl&&S.look.hair<2?9:6);if(!S.girl&&S.look.hair)g.fillRect(ox+x-3,oy+y-12,6,2);
  const k=(nowS%2.4)/2.4;g.fillStyle='#fff';g.font='bold 10px Nunito,monospace';g.globalAlpha=1-k;g.fillText('z',ox+x+6+k*6,oy+y-12-k*12);g.fillText('Z',ox+x+10+k*8,oy+y-20-k*14);g.globalAlpha=1;return}
 const [x,y]=ROOM.S(hero.i,hero.j);drawHero(g,ox+Math.round(x),oy+Math.round(y),S,hero.ph,hero.dir<0);
 if(hero.state==='do'&&hero.goal==='pc'){/* typing sparkle */if((nowS*4|0)%2){const [sx,sy]=ROOM.S(2.65,0.56,30);g.fillStyle='#fff';g.fillRect(ox+sx-1,oy+sy-12,2,2)}}}
function sleepM(){menuSpot='bed';modal(`<h2>${t('bedT')}</h2><p>${t('bedQ')}</p><div class="foot"><button id="nB">${t('notYet')}</button><button id="sB" class="go">${t('sleep')}</button></div>`,m=>{m.querySelector('#nB').onclick=closeModal;m.querySelector('#sB').onclick=()=>{closeModal();sleep()}},'bed')}
function sleep(){const f=$('fade');f.classList.add('on','night');hero.goal='bed';hero.state='do';
 setTimeout(()=>{let add=0;for(const v of S.videos){const age=S.day-v.day;const n=Math.round(v.base*.12*Math.pow(.6,age));if(n>0){v.views+=n;add+=n}}
  for(const p of S.pending){const v=S.videos.find(q=>q.id===p.id);if(v)v.views+=p.left;add+=p.left}S.pending=[];
  const m0=S.money,s0=S.subs;gain(add,false);S.day++;genDay(false);save();hud();
  setTimeout(()=>{f.classList.remove('on','night');lastInput=nowS;
   modal(`<h2>${t('morning',{n:S.day})}</h2>${add?`<div class="res"><div><b>+${fmt(add)}</b>${t('viewsL')}</div><div><b>+${S.subs-s0}</b>${t('subsL')}</div><div><b>+${S.money-m0}</b>${t('coinsL')}</div></div>`:`<p>${t('morningNo')}</p>`}<p class="hint">${t('morningHint')}</p><div class="foot"><span></span><button id="okB" class="go">${t('ok')}</button></div>`,m=>m.querySelector('#okB').onclick=closeModal,'morning')},900)},1200)}

