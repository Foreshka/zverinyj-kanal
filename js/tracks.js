/* Следы дикого кота: цепочка отпечатков по шагам и мелькающий хвостик */
'use strict';
/* r — радиус вокруг места появления (в клетках), step — длина шага в точках (вбок, вверх-вниз), gap — секунд между парами отпечатков, max — сколько видно сразу,
   len — отпечатков в одной цепочке, hold — сколько держатся последние, pause — пауза перед новой цепочкой,
   tailShow и tailWait — сколько хвостик виден и сколько его ждать, tailSize — размеры хвостика,
   dirtyPause и dirtyTail — паузы, пока в лесу лежит мусор */
const TRK={r:2.8,step:[15,11],gap:1.3,max:4,len:10,hold:2.4,pause:[1,2.5],tailShow:[1.3,2],tailWait:[4,8],tailSize:[.75,1,1.35],dirtyPause:[15,20],dirtyTail:[12,20]};
let trk=null,solidPx=null;

/* ---------- open ground: pixels not covered by trees, bushes, stones ---------- */
function covered(x,y){const w=MAP.W,h=MAP.H;
 if(!solidPx){const c=mk(w,h),g=c.getContext('2d');for(const s of MAP.sprites)g.drawImage(s.c,s.x,s.y);const d=g.getImageData(0,0,w,h).data;solidPx=new Uint8Array(w*h);for(let i=0;i<solidPx.length;i++)solidPx[i]=d[i*4+3]?1:0}
 x=Math.round(x);y=Math.round(y);return x<0||y<0||x>=w||y>=h||solidPx[y*w+x]===1}
const pawPos=(c,p)=>[Math.round(p.x-c.width/2),Math.round(p.y-c.height/2)];
// every pixel of the print must lie on open ground
function openGround(p){const [i,j]=tileOf(p.x,p.y);if(!walkable(i,j))return false;
 const c=pawDirS(p.a),[x,y]=pawPos(c,p),d=c.px||(c.px=c.getContext('2d').getImageData(0,0,c.width,c.height).data);
 for(let v=0;v<c.height;v++)for(let u=0;u<c.width;u++)if(d[(v*c.width+u)*4+3]&&covered(x+u,y+v))return false;return true}

/* ---------- one chain of prints, in map pixels ---------- */
function makeTrail(sp,prev){let best=[];
 const ok=p=>{const [i,j]=tileOf(p.x,p.y);return dist(i,j,sp.ci,sp.cj)<=TRK.r&&openGround(p)};
 for(let k=0;k<260&&best.length<TRK.len;k++){const [si,sj]=randNear(sp.ci,sp.cj,TRK.r);let [x,y]=scr(si,sj),a=rand(0,6.283);
  if(prev&&k<120&&Math.hypot(x-prev.x,y-prev.y)<22)continue;
  const tr=[];let hid=0; // hid = steps in a row behind a bush or tree, without a print
  while(tr.length<TRK.len){const sd=tr.length%2?1:-1;let hit=null;
   for(const turn of [rand(-.3,.3),rand(.3,.9),rand(-.9,-.3),1.4,-1.4]){const b=a+turn,nx=x+Math.cos(b)*TRK.step[0],ny=y+Math.sin(b)*TRK.step[1],px=nx-Math.sin(b)*4*sd,py=ny+Math.cos(b)*3*sd;
    if(ok({x:px,y:py,a:b})&&!tr.some(p=>Math.abs(p.x-px)<12&&Math.abs(p.y-py)<10)){hit={x:px,y:py,a:b};x=nx;y=ny;a=b;break}}
   if(hit){hid=0;tr.push(hit);continue}
   x+=Math.cos(a)*TRK.step[0];y+=Math.sin(a)*TRK.step[1];const [i,j]=tileOf(x,y);if(++hid>3||dist(i,j,sp.ci,sp.cj)>TRK.r)break}
  if(tr.length>best.length)best=tr}
 return best.slice(0,best.length-best.length%2)}

/* ---------- tail peeking out from behind a bush, stone or tree ---------- */
function findTail(sp,prev){const size=pick(TRK.tailSize),c=tailS(size),px=c.getContext('2d').getImageData(0,0,c.width,c.height).data,out=[];
 const near=[...MAP.hides,...MAP.trees].filter(o=>dist(o.i,o.j,sp.ci,sp.cj)<TRK.r+1);
 for(const o of near){const [ox,oy]=scr(o.i,o.j);
  for(const side of [-1,1])for(const off of [3,5,7,9]){const x=Math.round(ox+side*off-c.width/2),y=Math.round(oy);let all=0,vis=0;
   for(let v=0;v<c.height;v++)for(let u=0;u<c.width;u++)if(px[(v*c.width+u)*4+3]){all++;if(!covered(x+u,y-c.height+v))vis++}
   if(vis>=all*.45&&vis<=all*.9)out.push({x,y,d:o.i+o.j-.02,size})}}
 const far=prev?out.filter(q=>Math.hypot(q.x-prev.x,q.y-prev.y)>14):out;
 return pick(far.length?far:out)||null}

/* ---------- timing ---------- */
const stepAt=k=>(k>>1)*TRK.gap+(k%2)*.35;
function upTracks(){if(!cluesOn()){trk=null;return}const sp=S.cat.spot,dirty=S.world.trash.length>0;
 if(!trk||trk.sp!==sp)trk={sp,trail:[],end:0,tail:null,tailNext:nowS+rand(1.5,4)};
 if(nowS>=trk.end){const n=(trk.trail=makeTrail(sp,trk.trail[0])).length;trk.t0=nowS;trk.end=nowS+(n?stepAt(n-1)+TRK.hold:0)+rand(...(dirty?TRK.dirtyPause:TRK.pause))}
 if(trk.tail&&nowS>=trk.tail.t1){trk.lastTail=trk.tail;trk.tail=null;trk.tailNext=nowS+rand(...(dirty?TRK.dirtyTail:TRK.tailWait))}
 if(!trk.tail&&nowS>=trk.tailNext){const q=findTail(sp,trk.lastTail);if(q)trk.tail={...q,t0:nowS,t1:nowS+rand(...TRK.tailShow)};else trk.tailNext=nowS+4}}
// prints on the map right now: [{x,y,a,alpha}]; an old print is gone by the moment a new one appears
function visiblePrints(){if(!trk||trk.t0==null)return[];const tr=trk.trail,n=tr.length,age=nowS-trk.t0,out=[];
 tr.forEach((p,k)=>{const on=stepAt(k),off=k+TRK.max<n?stepAt(k+TRK.max):stepAt(n-1)+TRK.hold;if(age>=on&&age<off)out.push({...p,alpha:Math.min(1,(age-on)/.2,(off-age)/.35)})});return out}

/* ---------- drawing (called from drawWorld) ---------- */
function drawPrints(g){for(const p of visiblePrints()){const c=pawDirS(p.a);g.globalAlpha=p.alpha*.95;g.drawImage(c,...pawPos(c,p))}g.globalAlpha=1}
// the tail grows out of the ground line and hides back
function drawTail(g,q){const c=tailS(q.size),f=clamp(Math.min((nowS-q.t0)/.25,(q.t1-nowS)/.25),0,1),h=Math.round(c.height*f);if(h<1)return;
 g.drawImage(c,0,0,c.width,h,q.x+(Math.sin(nowS*5)>.3?1:0),q.y-h,c.width,h)}
