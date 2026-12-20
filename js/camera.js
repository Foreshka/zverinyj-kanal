/* Камера: кадры, их оценка, штатив */
'use strict';
/* ---------- camera / shots ---------- */
function frameRect(lx,ly){const w=Math.min(FRAME.w,VW-8),h=Math.min(FRAME.h,VH-8);return{x:Math.round(clamp(lx-w/2,0,VW-w)),y:Math.round(clamp(ly-h/2,0,VH-h)),w,h}}
function scoreIn(wx,wy,w,h,list){let best=null;
 const seen=a=>{const [x,y,z]=entPos(a),c=animalSprite(a);return[x,y-z-c.height/2]},inF=([x,y])=>x>=wx&&x<=wx+w&&y>=wy&&y<=wy+h;
 for(const a of list){if(a.gone||a.hide)continue;const [cx,cy]=seen(a);
  if(cx<wx||cx>wx+w||cy<wy||cy>wy+h)continue;
  const off=Math.hypot((cx-(wx+w/2))/(w/2),(cy-(wy+h/2))/(h/2));let fr=1.2-.55*Math.min(1,off);if(a.st==='duo'&&list.some(b=>b!==a&&b.st==='duo'&&inF(seen(b))))fr=1.2; // выдра и лиса вдвоём
  let st=a.st==='eatp'?'peck':a.st==='goeat'||a.st==='flee'?'run':a.st==='down'?'climb':a.st;
  let v=shotV(a.kind,st)*fr;if(a.hurtBird)v*=1.6;if(a.kind==='cat'&&S.cat.bow)v*=1.1;
  if(!best||v>best.v)best={a,st,v}}
 return best}
function takeShot(r){const b=scoreIn(camX+r.x,camY+r.y,r.w,r.h,ents);SND.play('shutter');flash();
 if(!b){toast(t('noAnimal'),1800);return}
 if(S.clips.length>=memMax()){toast(t('memFull'),2600);return}
 const th=mk(160,96),x=th.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(cv,r.x,r.y,r.w,r.h,0,0,160,96);
 addClip(b,th.toDataURL('image/jpeg',.86),0)}
function addClip(b,img,tri){const v=+(b.v*(tri?.8:1)).toFixed(2);const k=b.a.hurtBird?'hurt':b.a.kind;
 S.clips.push({id:uid(),img,a:b.a.kind,st:b.st,v,stars:clipStars(b.a.kind,b.a.st==='eatp'?'eatp':b.st,v),help:b.a.hurtBird?1:0,tri:tri?1:0});
 const kind=b.a.kind,first=!S.known[kind];S.known[kind]=1;S.book[kind]=Math.max(S.book[kind]||0,1);S.obs[kind]=(S.obs[kind]||0)+1;
 const facts=T.ru['f_'+kind].length;const lvl=Math.min(facts,1+Math.floor(S.obs[kind]/3));let msg=(tri?t('triShot',{a:nm(kind)}):t('shot',{a:nm(kind),b:beh(b.st)}))+' · ★ '+S.clips.at(-1).stars+'/10';
 if(first)msg=t('newA',{a:nm(kind)});else if(lvl>S.book[kind]){S.book[kind]=lvl;msg+=' · '+t('newFact')}
 toast(msg,2400);if(first)SND.play('level');saveSoon()}
let triT=0;
function tripodTick(dt){triT+=dt;if(triT<20)return;triT=0;if(S.clips.length>=memMax())return;
 for(const p of S.world.placed){if(p.k!=='tripod')continue;const [x,y]=scr(p.i,p.j);const wx=x-FRAME.w/2+(x>MAP.W/2?-30:30),wy=y-FRAME.h/2-10;
  const near=ents.filter(a=>!a.gone&&dist(a.i,a.j,p.i,p.j)<4);const b=scoreIn(wx,wy,FRAME.w,FRAME.h,near);if(!b||b.v<2.5)continue;
  const th=mk(160,96),c=mk(FRAME.w,FRAME.h);drawWorld(c.getContext('2d'),wx,wy,FRAME.w,FRAME.h,{});const x2=th.getContext('2d');x2.imageSmoothingEnabled=false;x2.drawImage(c,0,0,FRAME.w,FRAME.h,0,0,160,96);
  addClip(b,th.toDataURL('image/jpeg',.86),1);if(onScreen(p))SND.play('shutter');break}}
function flash(){const f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}

