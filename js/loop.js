/* Подписи над животными, фон меню, размер экрана, игровой цикл */
'use strict';
/* ---------- labels over animals ---------- */
const labelPool=[];
function updLabels(){const box=$('labels');if(scene!=='forest'||!S){if(labelPool.length){box.innerHTML='';labelPool.length=0}return}
 const r=cv.getBoundingClientRect(),sr=stage.getBoundingClientRect();let n=0;
 for(const a of ents){if(a.gone||a.hide||a.kind==='bfly'||a.st==='nose'||a.st==='paw')continue;if(!(S.known[a.kind]||a.hurtBird))continue;if((a.kind==='tit'||a.kind==='robin')&&!a.hurtBird&&a!==hoverAnimal)continue;
  const [x,y,z]=entPos(a);const c=animalSprite(a);const lx=x-camX,ly=y-z-c.height-camY-3;if(lx<0||lx>VW||ly<8||ly>VH)continue;
  let el=labelPool[n];if(!el){el=document.createElement('div');el.className='lab';box.appendChild(el);labelPool.push(el)}n++;
  const txt=statusOf(a);if(el.textContent!==txt)el.textContent=txt;el.style.display='';el.classList.toggle('hurt',!!a.hurtBird);
  el.style.transform=`translate(${(r.left-sr.left+lx/VW*r.width).toFixed(1)}px,${(r.top-sr.top+ly/VH*r.height).toFixed(1)}px) translate(-50%,-100%)`}
 for(let k=n;k<labelPool.length;k++)labelPool[k].style.display='none'}
let hoverAnimal=null;

/* ---------- menu screen ---------- */
function buildMenuEnts(){menuEnts=[];for(let k=0;k<3;k++)menuEnts.push({kind:k%2?'robin':'tit',st:'fly',x:rand(-200,VW),y:rand(20,90),sp:rand(30,50),ph:0});
 for(let k=0;k<5;k++)menuEnts.push({kind:'bfly',v:k%3,x:rand(0,VW),y:rand(VH*.5,VH*.9),sp:rand(8,16),ph:0,a:rand(0,6)})}
function drawMenu(dt){const g=ctx;const [x,y]=scr(19,18);g.imageSmoothingEnabled=false;g.fillStyle='#1d3a1b';g.fillRect(0,0,VW,VH);
 const sx=clamp(Math.round(x-VW/2),0,Math.max(0,MAP.W-VW)),sy=clamp(Math.round(y-VH/2),0,Math.max(0,MAP.H-VH));g.drawImage(MAP.canvas,sx,sy,VW,VH,0,0,VW,VH);
 for(const s of MAP.sprites){if(s.x>sx+VW||s.y>sy+VH||s.x+s.c.width<sx||s.y+s.c.height<sy)continue;g.drawImage(s.c,s.x-sx,s.y-sy)}
 for(const a of menuEnts){a.ph+=dt*(a.kind==='bfly'?8:9);if(a.kind==='bfly'){a.a+=dt;a.x+=Math.cos(a.a*.7)*a.sp*dt;a.y+=Math.sin(a.a*1.3)*a.sp*dt*.6;if(a.x<-10)a.x=VW+5;if(a.x>VW+10)a.x=-5;g.drawImage(bflyS(a.v,(a.ph|0)%2===0),Math.round(a.x),Math.round(a.y))}
  else{a.x+=a.sp*dt;a.y+=Math.sin(nowS*2+a.sp)*.2;if(a.x>VW+20){a.x=rand(-300,-20);a.y=rand(20,90)}g.drawImage(birdS(a.kind,'fly',(a.ph|0)%2),Math.round(a.x),Math.round(a.y))}}}

/* ---------- fit & loop ---------- */
function fit(){const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
 let s=r.height/270;if(r.width/s<380)s=r.width/380;if(scene==='home')s=Math.min(r.width/372,r.height/250);if(scene==='forest'&&MAP)s=zoomScale(r,s);
 VW=Math.round(r.width/s);VH=Math.round(r.height/s);if(MAP){VW=Math.min(VW,scene==='home'?VW:MAP.W);VH=Math.min(VH,scene==='home'?VH:MAP.H)}
 cv.width=VW;cv.height=VH;scale=s;cv.style.width=Math.round(VW*s)+'px';cv.style.height=Math.round(VH*s)+'px';ctx.imageSmoothingEnabled=false;if(MAP&&scene==='forest')clampCam();if(scene==='menu'&&!menuEnts.length)buildMenuEnts()}
window.addEventListener('resize',()=>requestAnimationFrame(fit));
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;nowS=now/1000;
 if(scene==='menu'||scene==='newg'){if(MAP)drawMenu(dt)}
 else if(scene==='forest'&&S){
  if(!down&&!drag&&(Math.abs(panV[0])>.15||Math.abs(panV[1])>.15)){camX-=panV[0];camY-=panV[1];panV[0]*=.9;panV[1]*=.9;clampCam()}
  for(const a of ents){if(a.gone)continue;a.pt+=dt;
   if(a.kind==='hog')upHog(a,dt);else if(a.kind==='sq')upSq(a,dt);else if(a.kind==='tit'||a.kind==='robin')upBird(a,dt);else if(a.kind==='bfly')upBfly(a,dt);
   const rareA=a.kind==='otter'||a.kind==='fox',fast=a.st==='run'||a.st==='flee'||a.st==='fly'||a.st==='thanks';a.ph=Math.floor(a.pt*(rareA?({steal:9,run:9,shake:11,eat:3.5,feat:3.5,ograb:5,sniff:3,nose:3,roll:5,oplay:6,oplay1:6,fplay:3,duo:4,sit:1,nap:1,sun:1}[a.st]||6):a.kind==='bfly'?(a.st==='nectar'?1.5:9):fast?10:a.kind==='cat'&&(a.st==='eat'||a.st==='grab'||a.st==='groom')?6:a.st==='play'?3:a.st==='walk'||a.st==='hop'||a.st==='goeat'?6:1.5))}
  checkCat(dt);upRare(dt);upTracks();ents=ents.filter(a=>!a.gone);fx=fx.filter(f=>(f.t+=dt)<1.6);tripodTick(dt);
  drawWorld(ctx,camX,camY,VW,VH,{clues:1});
  if(shotPending){takeShot(shotPending);shotPending=null}
  drawPointer();
  if(mode==='cam'&&camPt){const r=frameRect(camPt.x,camPt.y);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.setLineDash([4,3]);ctx.strokeRect(r.x+.5,r.y+.5,r.w-1,r.h-1);ctx.setLineDash([]);ctx.fillStyle='#fff';
   for(const [cx,cy,dx,dy] of [[r.x,r.y,1,1],[r.x+r.w-1,r.y,-1,1],[r.x,r.y+r.h-1,1,-1],[r.x+r.w-1,r.y+r.h-1,-1,-1]]){ctx.fillRect(cx,cy,8*dx,2*dy);ctx.fillRect(cx,cy,2*dx,8*dy)}
   const b=scoreIn(camX+r.x,camY+r.y,r.w,r.h,ents);if(b){ctx.fillStyle='#e2574c';ctx.fillRect(r.x+r.w-12,r.y+5,5,5)}}
  const idle=nowS-lastPan>6&&!modalKind&&!drag;['hL','hR','hU','hD'].forEach(id=>{const el=$(id);let can=idle;if(id==='hL')can&&=camX>2;if(id==='hR')can&&=camX<MAP.W-VW-2;if(id==='hU')can&&=camY>2;if(id==='hD')can&&=camY<MAP.H-VH-2;el.classList.toggle('on',!!can)});
  updLabels();}
 else if(scene==='home'&&S){if(hoverObj)hoverT+=dt;upHero(dt);drawRoom()}
 if(S){tickViews(dt);achTick();hintTick(dt);if(liveVid&&modalKind==='pc'){const el=$('liveV'),v=S.videos.find(q=>q.id===liveVid);if(el&&v)el.textContent=fmt(v.views)}
  saveT+=dt;if(saveT>2){saveT=0;tickSP();if(dirty)save();hud()}}
 cuTick(dt);requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S)save()});
window.addEventListener('pagehide',()=>{if(S)save()});

