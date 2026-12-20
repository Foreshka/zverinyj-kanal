/* Отрисовка леса на экране, указатель на следы и мусор */
'use strict';
/* ---------- drawing the biome ---------- */
function animalSprite(a){const s=a.st;
 switch(a.kind){
 case'otter':{const p=a.ph%2;if(s==='oplay'||s==='oplay1')return otterS((a.ph>>3)%3===2?'swim':'float',p);if(s==='duo')return otterS((a.ph>>3)%2?'roll':'sniff',p);const k={ograb:'eat',feat:'eat',run:'walk',happy:'sit',under:'peek',bub:'peek'}[s]||s;return otterS(k,p)}
 case'fox':{const p=a.ph%2,f=S&&S.fox&&S.fox.scarf;if(s==='nose')return foxNoseS(a.ph%4);if(s==='paw')return foxPawS();const k={ograb:'eat',feat:'eat',steal:'run',bring:'walk',nap:'rest',fplay:'play',duo:'play',happy:'sit',gone:'sit'}[s]||s;return foxS(k,p,f)}
 case'cat':if(s==='groom')return catS('groom',a.ph%CATSEQ.groom.length);if(s==='eat'||s==='grab')return catS('eat',a.ph%CATSEQ.eat.length);
  return catS((s==='rest'||s==='nap')?'lie':s==='play'?'play':(s==='sit'||s==='house')?'sit':'walk',a.ph%4);
 case'hog':return hogS(s==='ball'?'ball':(s==='eat')?'eat':s==='dig'?'dig':'walk',a.ph%2);
 case'sq':return sqS(s==='run'||s==='flee'||s==='goeat'?'run':s==='nibble'?'nibble':'sit',a.ph%2);
 case'tit':case'robin':return birdS(a.kind,(s==='fly'||s==='thanks')?'fly':(s==='peck'||s==='eatp')?'peck':'stand',a.ph%2);
 case'bfly':return bflyS(a.v||0,a.ph%2===0);}}
function entPos(a){if(a.st==='slide'){const [x,y]=scr(a.i,a.j);return[x,y,a.z-13]}
 if(a.st==='nose'){const [x,y]=scr(a.i,a.j);return[x+a.dir*7,y+1,a.z]}
 if(a.hurtBird&&a.nest&&MAP.nests[0]){const n=MAP.nests[0];return[n.x,n.y-1,0]}
 if(a.kind==='sq'&&(a.st==='climb'||a.st==='branch'||a.st==='down')){const [x,y]=scr(a.tree.i,a.tree.j);return[x+3,y,a.z]}
 const [x,y]=scr(a.i,a.j);return[x,y,a.z]}
function entDepth(a){if(a.st==='nose')return a.i+a.j-.02;if(a.st==='paw'&&a.arm)return a.arm.i+a.arm.j-.02;if(a.lift)return a.i+a.j+a.lift;if(a.hurtBird&&a.nest)return MAP.nests[0].i+MAP.nests[0].j+.05;if(a.kind==='sq'&&a.tree&&a.z>0)return a.tree.i+a.tree.j+.02;if(a.st==='fly'||a.st==='perch'||a.st==='thanks')return a.i+a.j+(a.z>20?4:0);return a.i+a.j}
function drawWorld(g,cx,cy,w,h,opt){opt=opt||{};cx=Math.round(cx);cy=Math.round(cy);
 g.imageSmoothingEnabled=false;g.fillStyle='#1d3a1b';g.fillRect(0,0,w,h);g.drawImage(MAP.canvas,cx,cy,w,h,0,0,w,h);
 g.save();g.translate(-cx,-cy);
 const list=[];
 for(const s of MAP.sprites){if(s.x>cx+w||s.y>cy+h||s.x+s.c.width<cx||s.y+s.c.height<cy)continue;list.push({d:s.d,s})}
 const items=[...S.world.trash.map(o=>[o,'trash']),...S.world.picks.map(o=>[o,'pick']),...S.world.placed.map(o=>[o,'placed'])];
 for(const [o,ty] of items){const [x,y]=scr(o.i,o.j);if(x<cx-30||x>cx+w+30||y<cy-30||y>cy+h+30)continue;list.push({d:o.i+o.j-.01+(o.z?.5:0),o,ty,x,y})}
 for(const a of opt.ents||ents){if(a.gone||a.hide&&a.st!=='bub')continue;const [x,y,z]=entPos(a);if(x<cx-50||x>cx+w+50||y-z<cy-50||y-z>cy+h+50)continue;list.push({d:entDepth(a),a,x,y,z})}
 // paw prints lie on the ground: under animals and things
 if(opt.clues&&trk){drawPrints(g);if(trk.tail)list.push({d:trk.tail.d,tail:trk.tail})}
 list.sort((p,q)=>p.d-q.d);
 for(const e of list){
  if(e.s){if(e.s===shakeP)drawShake(g,e.s);else g.drawImage(e.s.c,e.s.x,e.s.y);continue}
  if(e.tail){drawTail(g,e.tail);continue}
  if(e.o){const ball=e.o.k==='ball',swim=ball&&pondD(e.o.i,e.o.j)<1,c=ball?ballS(e.o.z?e.o.f|0:swim?Math.floor(nowS*.7):0):itemS(e.o.k);const x=Math.round(e.x-c.width/2),y=Math.round(e.y-c.height+2-(e.o.z||0)+(swim&&!e.o.z?Math.sin(nowS*2.2)*1.4+1:0));
   if(swim){if(!e.o.z)drawRipple(g,e.x,e.y-1,9)}else g.fillStyle='rgba(16,38,12,.3)',g.fillRect(Math.round(e.x-c.width/2+1),Math.round(e.y),c.width-2,2);
   if(e.o===hoverItem||(dragSrc&&dragSrc.o===e.o)){g.globalAlpha=dragSrc&&dragSrc.o===e.o?.35:1;}
   g.drawImage(c,x,y);g.globalAlpha=1;
   if(e.o===hoverItem){g.strokeStyle='rgba(255,246,200,.9)';g.strokeRect(x-1.5,y-1.5,c.width+3,c.height+3)}
   continue}
  if(e.a.hide){if(opt.clues)drawBubbles(g,e.x,e.y,e.a.seed||0);continue}
  const a=e.a,c=animalSprite(a),water=a.kind==='otter'&&a.st!=='slide'&&e.z<4&&wet(a);if(a.st==='paw'&&a.arm){const [tx,ty]=scr(a.arm.i,a.arm.j);drawPawArm(g,tx,ty-5,e.x,e.y-3)}if(water)drawRipple(g,e.x,e.y-2,c.width*.55);const flip=a.dir<0;const x=Math.round(e.x),y=Math.round(e.y-e.z);
  if(a.kind!=='bfly'&&!water&&a.st!=='paw'&&e.z<4&&!(a.hurtBird&&a.nest)){g.fillStyle='rgba(16,38,12,.32)';const rx=Math.max(2,Math.round(c.width*.32));g.fillRect(x-rx,Math.round(e.y)-1,rx*2,2);g.fillRect(x-rx+2,Math.round(e.y)+1,rx*2-4,1)}
  if(a.kind==='cat')g.globalAlpha=a.alpha;
  if(a.kind==='cat'&&a.st==='house'){const hs=itemS('house');}
  if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(c,-Math.floor(c.width/2),y-c.height+1);g.restore()}else g.drawImage(c,x-Math.floor(c.width/2),y-c.height+1);
  g.globalAlpha=1;
  if(a.kind==='cat'&&S.cat.bow){const bw=bowS();const w2=Math.floor(c.width/2),bx=c.head[0]-3;g.drawImage(bw,flip?x+w2-bx-bw.width:x-w2+bx,y-c.height+1+c.head[1]-8)}
  if(a.carry){const q=itemS(a.carry),f=flip?-1:1,[ox,oy]=a.kind==='fox'?a.st==='paw'?[0,-2]:a.st==='gift'?[9,-18]:[20,-13]:[16,-6];g.drawImage(q,Math.round(x+ox*f-q.width/2),Math.round(y+oy-q.height/2+2))}
  if(a.hurtBird&&a.st==='hurt'){g.fillStyle='#e2574c';g.fillRect(x-1,y-6,2,2);if((nowS*2|0)%2){g.fillStyle='#fff';g.fillRect(x-1,y-15,2,4);g.fillRect(x-1,y-10,2,1)}}
 }
 // litter hidden behind trees or the tent still shows through
 g.globalAlpha=.5;for(const o of S.world.trash){const [x,y]=scr(o.i,o.j);if(x<cx-20||x>cx+w+20||y<cy-20||y>cy+h+20)continue;const c=itemS(o.k);g.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height+2))}g.globalAlpha=1;
 // hearts & sparkles
 for(const f of fx){const a=f.a;let x,y;if(a&&!a.gone){const p=entPos(a);x=p[0];y=p[1]-p[2]}else{[x,y]=scr(f.i,f.j);y-=f.z}
  const k=f.t/1.6;g.globalAlpha=1-k;g.drawImage(heartS(),Math.round(x-3+Math.sin(f.t*6)*2),Math.round(y-22-k*16));g.globalAlpha=1}
 g.restore()}

/* ---------- edge pointer to paw prints / leftover litter ---------- */
function ptrTarget(){const tr=S.world.trash;if(!tr.length){if(!cluesOn())return null;const sp=S.cat.spot,[x,y]=scr(sp.ci,sp.cj);return{x,y,k:'paw'}}
 let b=null,bd=1e9;const cx=camX+VW/2,cy=camY+VH/2;
 for(const o of tr){const [x,y]=scr(o.i,o.j);if(x>camX&&x<camX+VW&&y>camY&&y<camY+VH)return null;const d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;b={x,y,k:o.k}}}return b}
function drawPointer(){const tg=ptrTarget();if(!tg)return;const lx=tg.x-camX,ly=tg.y-camY;const m=16/zoomK;
 if(lx>m&&lx<VW-m&&ly>m&&ly<VH-m)return;const cx=VW/2,cy=VH/2,dx=lx-cx,dy=ly-cy;const k=Math.min((VW/2-m)/Math.abs(dx||1e-6),(VH/2-m)/Math.abs(dy||1e-6));const px=Math.round(cx+dx*k),py=Math.round(cy+dy*k);
 const g=ctx,a=Math.atan2(dy,dx),pul=1+.12*Math.sin(nowS*5);g.save();g.translate(px,py);g.scale(1/zoomK,1/zoomK);g.fillStyle='rgba(251,239,210,.95)';g.strokeStyle='#6b3f22';g.lineWidth=1.5;
 g.beginPath();g.arc(0,0,10*pul,0,6.283);g.fill();g.stroke();g.rotate(a);g.fillStyle='#6b3f22';g.beginPath();g.moveTo(15*pul,0);g.lineTo(9*pul,-4);g.lineTo(9*pul,4);g.fill();g.rotate(-a);
 const c=tg.k==='paw'?pawS():itemS(tg.k);const sc=c.width>10?.7:1;g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(-c.width*sc/2),Math.round(-c.height*sc/2),Math.round(c.width*sc),Math.round(c.height*sc));g.restore()}
function panToLitter(){const tr=S.world.trash;if(!tr.length||scene!=='forest')return;const cx=camX+VW/2,cy=camY+VH/2;let b=tr[0],bd=1e9;for(const o of tr){const [x,y]=scr(o.i,o.j);const d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;b=o}}const [x,y]=scr(b.i,b.j);camX=x-VW/2;camY=y-VH/2;clampCam();lastPan=nowS}

