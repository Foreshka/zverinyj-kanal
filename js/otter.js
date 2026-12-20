/* Выдра в пруду: пузырьки, рыба, мячик, бревно-горка
   S.otter.stage: 0 пузырьки, 1 поела раз, 2 ест на берегу (ждёт мячик), 3 первый мячик уплыл, 4 дружит и гуляет */
'use strict';
let otter=null;
const otAngle=(i,j)=>Math.atan2(j-POND[1],i-POND[0]);
// point in direction ang: k = 1 is the edge of the water, less is in the pond, more is on the shore
function shorePt(ang,k){const c=Math.cos(ang),s=Math.sin(ang);let r=.3;while(r<14&&pondD(POND[0]+c*r,POND[1]+s*r)<k)r+=.12;return[POND[0]+c*r,POND[1]+s*r]}
function shoreSpot(k){for(let n=0;n<40;n++){const g=rand(0,6.283),p=shorePt(g,k);if(walkable(...p)&&streamD(...p)>1.3&&segD(p[0],p[1],LOG.a,LOG.b)>1.4&&inView(...p))return p}return shorePt(2.2,k)}
function spawnOtter(){const free=S.otter.stage>=4,g=rand(0,6.283),[i,j]=free?shoreSpot(1.35):shorePt(g,.8);otter=mkA('otter',i,j,free?'sit':'bub',{hide:free?0:1,plan:[],ang:g,nextPlay:nowS+rand(8,20),seed:Math.random()});ents.push(otter)}
const otDirty=()=>S.world.trash.some(o=>pondD(o.i,o.j)<1.8);
const otFood=()=>S.world.placed.find(p=>IT[p.k].otter&&nearWater(p));
const otBall=()=>S.world.placed.find(p=>p.k==='ball'&&pondD(p.i,p.j)<1.8);
function upOtter(a,dt){const o=S.otter;
 if(atEase(a)&&nowS>(a.chk||0)){a.chk=nowS+.4;const dirty=otDirty()&&o.stage<4,f=!dirty&&otFood(),b=!dirty&&!f&&o.stage>=2&&nowS>a.nextPlay&&otBall(),it=f||b;
  if(it){if(a.see!==it){a.see=it;a.seeT=nowS+(a.hide?rand(2.5,4.5):1)}else if(nowS>=a.seeT){a.see=null;if(f)otFeed(a,f);else otPlay(a,b)}}else a.see=null}
 if(!runPlan(a,dt))otThink(a)}

/* ---------- when there is nothing special ---------- */
function otThink(a){const o=S.otter,u={hide:1,w:1};
 if(o.stage>=4){otFree(a);return}
 a.ang=otAngle(a.i,a.j);
 if(otDirty()){setPlan(a,[{st:'under',...u,t:rand(6,10)},{st:'bub',...u,t:1.5}]);return}
 if(o.stage&&Math.random()<.34+o.stage*.06){setPlan(a,[{st:'bub',...u,t:1.2},{st:'peek',t:rand(3.5,6),w:1,face:Math.random()<.5?1:-1},{st:'under',...u,t:rand(1.5,4)}]);return}
 const g=a.ang+(Math.random()<.5?-1:1)*rand(.35,.9);setPlan(a,[{st:'bub',...u,go:shorePt(g,.84),sp:.6},{st:'bub',...u,t:rand(2,4)},...(Math.random()<.35?[{st:'under',...u,t:rand(2,4)},{st:'under',...u,go:shorePt(g+rand(1,3),.84),sp:3}]:[])])}
function otFree(a){const r=Math.random(),land=k=>{const inW=wet(a);return[{st:'auto',go:shoreSpot(k),sp:1.3,w:1},...(inW?[{st:'shake',t:1.3,w:1,on:()=>snd('rustle',a)}]:[])]};
 if(r<.2)setPlan(a,otSlideSteps());
 else if(r<.4)setPlan(a,[...land(1.4),{st:'sun',t:rand(7,11),w:1}]);
 else if(r<.55)setPlan(a,[...land(1.5),{st:'roll',t:rand(3,5),w:1}]);
 else if(r<.72)setPlan(a,[...land(1.35),{st:'sniff',t:rand(4,7),w:1}]);
 else{const g=rand(0,6.283);setPlan(a,[{st:'auto',go:shorePt(g,.5),sp:1.2,w:1},{st:'auto',go:shorePt(g+rand(1.5,3),.6),sp:1.1,w:1},{st:'swim',t:2,w:1}])}}

/* ---------- fish ---------- */
function otEnter(a,p){const g=otAngle(p.i,p.j),edge=shorePt(g,.88);return a.hide||S.otter.stage<4?[{st:'bub',hide:1,go:edge,sp:2.6}]:[{st:'auto',go:edge,sp:1.8}]}
const otBack=p=>({st:'auto',go:shorePt(otAngle(p.i,p.j),.8),sp:1.5,fin:()=>SND.play('splash')});
const otGoneStep=()=>S.otter.stage<4?[{st:'under',hide:1,t:rand(2,4)}]:[];
function otFeed(a,f){const o=S.otter,b=beside({i:shorePt(otAngle(f.i,f.j),.9)[0],j:shorePt(otAngle(f.i,f.j),.9)[1]},f),lost=()=>{if(!laid(f))setPlan(a,[otBack(f),...otGoneStep()])};
 const enter=wet(a)||a.hide?otEnter(a,f):[];
 if(!o.stage){setPlan(a,[...enter,{st:'walk',go:b.at,sp:3.2,on:()=>{SND.play('splash');toast(t('otCome'),3000)},fin:lost},{st:'ograb',t:.8,face:b.f,fin:()=>{if(!laid(f))return;unlay(f);a.carry=f.k;o.stage=1;markSeen('otter');toast(t('otGrab'),4000);snd('squeak',a);saveSoon()}},
   {...otBack(f),sp:3.4,st:'auto',fin:()=>{a.carry=null;SND.play('splash')}},...otGoneStep()]);return}
 setPlan(a,[...enter,{st:'auto',go:b.at,sp:1.5,on:()=>SND.play('splash'),fin:lost},{st:'eat',t:f.k==='shrimp'?12:7,face:b.f,fin:()=>{if(!laid(f))return;unlay(f);addFx('heart',a);otFed()}},{st:'shake',t:1.2},{st:'sit',t:rand(3,5)},...(o.stage<4?[otBack(f),...otGoneStep()]:[])])}
function otFed(){const o=S.otter;if(o.stage===1){o.stage=2;toast(t('otFed'),4200)}else if(o.stage===2)o.feeds++;else if(o.stage===3&&o.own){o.fed=1;if(otter)otter.nextPlay=nowS+6}saveSoon()}

/* ---------- ball ---------- */
function otPlay(a,b){const o=S.otter,g=otAngle(b.i,b.j),onLand=pondD(b.i,b.j)>1,c=beside({i:b.i-1,j:b.j+1},b),mid=shorePt(g+rand(-.4,.4),.48);
 const hold=()=>{if(laid(b)){b.i=a.i+(a.dir>0?.62:-.62);b.j=a.j-(a.dir>0?.62:-.62)+.02}else setPlan(a,[])};
 setPlan(a,[...(a.hide||wet(a)?otEnter(a,b):[]),...(onLand?[{st:'auto',go:c.at,sp:1.8,on:()=>SND.play('splash')},{st:'sniff',t:1.4,face:c.f}]:[]),
  {st:'auto',go:mid,sp:1.2,tick:hold},
  {st:o.stage>2?'oplay':'oplay1',t:rand(13,17),on:()=>{SND.play('splash');snd('squeak',a)},tick:()=>{if(!laid(b)){setPlan(a,[]);return}b.i=a.i+.12;b.j=a.j+.12;b.z=5+Math.abs(Math.sin(nowS*3.4))*15;b.f=Math.floor(nowS*7)},fin:()=>{b.z=0;otPlayed(a,b)}},
  ...otGoneStep()])}
function otPlayed(a,b){const o=S.otter;a.nextPlay=nowS+rand(35,60);addFx('heart',a);
 if(o.stage===2){unlay(b);o.stage=3;toast(t('otTook'),4600)}
 else{const g=otAngle(a.i,a.j);[b.i,b.j]=shorePt(g+.5,.6);
  if(!o.own){o.own=1;toast(t('otOwn'),4200)}
  else if(o.stage===3&&o.fed){setPlan(a,[{st:'swim',t:.5},...otSlideSteps(()=>{o.stage=4;toast(t('otFriend'),5200);SND.play('heal');saveSoon()})])}}
 saveSoon()}

/* ---------- slide ---------- */
function otSlideSteps(end){const up=LOG.h+5,foot=[LOG.a[0]-.35,LOG.a[1]+.75];return[{st:'auto',go:foot,sp:1.5,w:!end},{st:'walk',go:LOG.a,sp:.8,z:[0,up],lift:5},{st:'sit',t:1.3,lift:5,face:1},
  {st:'slide',go:LOG.b,sp:3.2,z:[up,2],lift:5,on:a=>snd('squeak',a)},{st:'swim',t:.2,on:()=>SND.play('splash')},{st:'swim',go:shorePt(.6,.5),sp:1.6,fin:end},{st:'swim',t:1,w:1}]}
