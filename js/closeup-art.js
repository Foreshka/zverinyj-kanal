/* Крупный план: подробные рисунки кота и птички, фон, рука, бинт */
'use strict';
const CUW=240,CUH=144; // размер рисунка в точках; экран его увеличивает
const CUC={fur:['#4f4131','#6a5943','#82705a','#988468','#b09b7a','#c6b38f'],pale:['#a8936e','#c6b188','#dccba5','#ebdfc2','#f8f0de'],dark:['#33281d','#453726','#57462f'],ink:'#2a1f16'};

/* ---------- helpers ---------- */
// ellipse with fur: light from above, strands of noise, ragged edge. o: fl = raggedness, k = contrast, when = limit by place
function furE(b,cx,cy,rx,ry,R,o){o=o||{};const fl=o.fl==null?.07:o.fl,k=o.k||1;
 for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;
  if(dx*dx+dy*dy>1-hash(x*3+1,y*5+2)*fl*2)continue;if(o.when&&!o.when(x,y))continue;
  const v=.56-(dy*.4+dx*.14)*k+(hash(x>>2,y*3+(x>>3))-.5)*.3;b.p(x,y,R[clamp(Math.floor(v*R.length),0,R.length-1)])}}
// dark tapering stripe, only over what is already drawn
function furStripe(b,pts,w){for(let s=0;s<pts.length-1;s++){const [x0,y0]=pts[s],[x1,y1]=pts[s+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0));
  for(let q=0;q<=n;q++){const f=(s+q/n)/(pts.length-1),r=Math.max(.6,w*(1-f*.75)),cx=x0+(x1-x0)*q/n,cy=y0+(y1-y0)*q/n;
   for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(Math.hypot(x+.5-cx,y+.5-cy)<=r&&b.g(x,y))b.p(x,y,CUC.dark[(hash(x>>1,y)*3)|0])}}}
function triP(b,A,B,C,col){const s=(p,q,x,y)=>(q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]);
 const x0=Math.min(A[0],B[0],C[0]),x1=Math.max(A[0],B[0],C[0]),y0=Math.min(A[1],B[1],C[1]),y1=Math.max(A[1],B[1],C[1]);
 for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){const a=s(A,B,x+.5,y+.5),c=s(B,C,x+.5,y+.5),d=s(C,A,x+.5,y+.5);if((a>=0&&c>=0&&d>=0)||(a<=0&&c<=0&&d<=0))b.p(x,y,typeof col==='function'?col(x,y):col)}}
const furCol=(R,a,z)=>(x,y)=>R[clamp(Math.floor((a+(hash(x>>1,y*3)-.5)*z)*R.length),0,R.length-1)];

/* ---------- background ---------- */
function cuBg(kind){return spr('cubg'+kind,()=>{const c=mk(CUW,CUH),g=c.getContext('2d');
 for(let y=0;y<CUH;y++)for(let x=0;x<CUW;x+=1){const n=hash(x>>1,y>>1);let col;
  if(y<78+Math.sin(x*.09)*5+Math.sin(x*.031+2)*6){const m=hash((x/9)|0,(y/7)|0)*.6+n*.4;col=m>.72?'#4f8f45':m>.4?'#3f7a3c':'#326534'}
  else col=n>.8?'#8fca68':n>.35?'#7cbb58':'#6cab4c';g.fillStyle=col;g.fillRect(x,y,1,1)}
 for(const [tx,w] of [[14,9],[204,12]]){g.fillStyle='#4a3122';g.fillRect(tx,0,w,84);g.fillStyle='#63442e';g.fillRect(tx+2,0,3,84);g.fillStyle='#38241a';g.fillRect(tx+w-2,0,2,84)}
 for(let k=0;k<46;k++){const x=(hash(k,3)*CUW)|0,y=88+((hash(k,9)*54)|0);if(k%3){g.fillStyle='#4f9a3f';g.fillRect(x,y-4,1,5);g.fillRect(x+2,y-3,1,4);g.fillStyle='#a6db7c';g.fillRect(x+1,y-5,1,5)}
  else{const f=['#fff3c4','#f7b3d0','#ffd36b'][k%9/3|0];g.fillStyle=f;g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);g.fillStyle='#e8952f';g.fillRect(x,y,1,1)}}
 return c})}

/* ---------- the wildcat: lies sideways, looks at you ---------- */
function cuCatBody(){return spr('cucatb',()=>{const b=new PB(CUW,CUH),F=CUC.fur,P=CUC.pale;
 furE(b,128,92,62,31,F);furE(b,86,100,25,27,F);
 furE(b,126,114,46,12,P,{when:(x,y)=>b.g(x,y)});
 const top=x=>{for(let y=0;y<CUH;y++)if(b.g(x,y))return y;return 0};
 for(const [x,l] of [[108,20],[121,25],[134,28],[147,27],[160,22]]){const y=top(x);furStripe(b,[[x,y+1],[x+4,y+l*.5],[x+2,y+l]],3.4)}
 for(let x=98;x<176;x++){const y=top(x);for(let q=1;q<3;q++)if(hash(x>>1,q)>.2)b.p(x,y+q,CUC.dark[1])}
 furE(b,168,100,30,29,F,{k:1.15});
 for(const s of [[[158,74],[166,82],[178,86]],[[150,86],[162,94],[180,98]],[[150,99],[162,106],[178,109]]])furStripe(b,s,3);
 for(let a=2.1;a<4.4;a+=.02){const x=168+Math.cos(a)*30,y=100+Math.sin(a)*29;if(b.g(x,y))b.p(x,y,F[1])}
 furE(b,152,126,20,8,F);furE(b,140,128,9,6,P,{fl:.02});[136,141].forEach(x=>b.r(x,129,1,4,F[1]));
 furE(b,84,108,15,20,P,{fl:.12,k:.6});
 for(const [x,y] of [[70,125],[96,127]]){furE(b,x+2,y-9,10,12,F);furE(b,x,y,13,8,P,{fl:.02});[x-5,x,x+5].forEach(q=>b.r(q,y+2,1,5,F[1]))}
 furStripe(b,[[63,113],[70,115],[78,113]],1.8);furStripe(b,[[90,115],[97,117],[105,115]],1.8);
 b.out(CUC.ink);return b.cv()})}
// swing −3…3; up = raised happily
function cuCatTail(sw,up){return spr('cucatt'+sw+up,()=>{const b=new PB(60,CUH),F=CUC.fur,P=up?[[6,112],[20,106],[29,90],[31,70],[28,50],[26+sw,32],[20+sw*2,18]]:[[6,114],[22,114],[33,104],[37,88],[36,72],[31+sw,60],[23+sw*2,52]];
 const at=f=>{const s=Math.min(P.length-2,Math.floor(f*(P.length-1))),q=f*(P.length-1)-s,g=i=>P[clamp(i,0,P.length-1)];
  return[0,1].map(d=>{const a=g(s-1)[d],e=g(s)[d],c=g(s+1)[d],z=g(s+2)[d];return .5*(2*e+(c-a)*q+(2*a-5*e+4*c-z)*q*q+(3*e-a-3*c+z)*q*q*q)})};
 for(let k=0;k<=60;k++){const f=k/60,[x,y]=at(f),r=7+3*Math.sin(Math.min(1,f*1.15)*2.6);
  const R=f>.86?CUC.dark:(f>.3&&((f*8.4)|0)%2)?CUC.dark.concat(F[1]):F;furE(b,x,y,r,r,R,{fl:.14})}
 b.out(CUC.ink);return b.cv()})}
// eyes: 'open' | 'half' | 'happy'; ears: 0 up, 1 relaxed to the sides
function cuCatHead(eyes,ears){return spr('cucath'+eyes+ears,()=>{const b=new PB(112,92),F=CUC.fur,P=CUC.pale,K=CUC.ink,X=56,m=(x,s)=>X+(x*s);
 for(const s of [-1,1]){const tip=ears?[m(39,s),16]:[m(29,s),4];
  triP(b,[m(6,s),26],tip,[m(32,s),44],furCol(F,.55,.4));triP(b,[m(13,s),27],[tip[0]-4*s,tip[1]+7],[m(28,s),40],(x,y)=>hash(x,y>>1)>.6?'#eab5a8':'#d99c90');
  for(let q=0;q<7;q++)b.l(m(12+q*1.5,s),30,m(15+q*2,s),17+q+(ears?4:0),q%2?P[3]:P[1])}
 furE(b,X,50,33,26,F,{fl:.05});furE(b,X-24,59,14,13,F,{fl:.14});furE(b,X+24,59,14,13,F,{fl:.14});
 for(const s of [-1,1]){furE(b,m(22,s),66,12,8,P,{fl:.16,k:.7});furE(b,m(13,s),39,7,4,P,{fl:.1,k:.5});
  furStripe(b,[[m(4,s),26],[m(6,s),33],[m(10,s),37]],2);furStripe(b,[[m(13,s),28],[m(16,s),33],[m(20,s),37]],2);
  furStripe(b,[[m(23,s),49],[m(30,s),50],[m(37,s),55]],1.7);furStripe(b,[[m(22,s),57],[m(28,s),61],[m(33,s),67]],1.7)}
 furStripe(b,[[X,24],[X,31],[X,38]],1.8);
 triP(b,[X-5,40],[X+5,40],[X,60],furCol(F,.75,.3));
 for(const s of [-1,1]){const ex=m(14,s),ey=48;
  if(eyes==='happy'){for(let q=-7;q<=7;q++){const y=ey+1-Math.round(Math.sqrt(49-q*q)*.55);b.r(ex+q,y+1,1,2,K)}}
  else{b.e(ex,ey,8.2,7,K);b.e(ex,ey,6.8,5.8,'#86ad2c');b.e(ex,ey+1,5.8,4.6,'#b4d848');b.e(ex,ey+2.4,4,2.4,'#d8ee7c');b.e(ex,ey,2.3,5.2,'#15100b');b.r(ex-3,ey-4,2,2,'#ffffff');b.p(ex+2,ey+2,'#ffffff');
   if(eyes==='half'){for(let y=ey-8;y<ey+1;y++)for(let x=ex-9;x<=ex+9;x++)if(((x+.5-ex)/8.2)**2+((y+.5-ey)/7)**2<=1)b.p(x,y,F[3]);b.r(ex-8,ey+1,16,1,K)}}}
 furE(b,X-7,64,10,8,P,{fl:.04,k:.8});furE(b,X+7,64,10,8,P,{fl:.04,k:.8});furE(b,X,71,8,5,P,{fl:.04});
 triP(b,[X-5,56],[X+5,56],[X,62],'#d98a80');b.r(X-3,56,6,1,'#f0b3a8');b.p(X-3,58,K);b.p(X+2,58,K);
 b.r(X,62,1,4,K);const u=eyes==='happy'?1:0;for(const s of [-1,1])for(let q=1;q<=7;q++)b.p(m(q,s),66+(q<4?1:q<6?0:-1)-(u&&q>5?1:0),K);
 if(u){b.r(X-2,67,5,2,'#e8697a');b.p(X-1,69,'#e8697a');b.p(X,69,'#e8697a')}
 for(const s of [-1,1])for(const [x,y] of [[8,62],[11,65],[7,66]])b.p(m(x,s),y,F[1]);
 b.out(K);
 for(const s of [-1,1])for(const [y,e] of [[61,55],[64,64],[67,73]])b.l(m(15,s),y,m(47,s),e,'#fdf8ec');
 return b.cv()})}
function cuBow(){return spr('cubow',()=>{const b=new PB(34,22),R='#e2574c',D='#b23a32',L='#ff8f84';triP(b,[17,11],[2,2],[3,20],R);triP(b,[17,11],[31,2],[30,20],R);triP(b,[15,11],[5,5],[5,11],L);triP(b,[19,11],[28,5],[28,11],L);b.l(6,17,14,12,D,1);b.l(27,17,19,12,D,1);b.e(17,11,4.2,4.4,D);b.e(16.4,10.2,2.6,2.6,R);b.out('#5a1a14');return b.cv()})}

/* ---------- the hurt bird: kd = tit | robin, wing: 0 folded, 1 hangs down, 2 and 3 flapping ---------- */
const CUB={tit:{back:['#4f6a2c','#67863a','#7f9d3f','#97b552'],belly:['#c79c22','#e0b92e','#f2d23e','#fae682'],cap:['#121217','#1e1e24','#34343e'],cheek:['#cfd2cc','#e8eae4','#f8f8f4','#ffffff'],wing:['#3d5068','#50687f','#5f7896','#86a0ba']},
 robin:{back:['#553f2b','#6e553c','#8a6b4c','#a3845f'],belly:['#cfc3ae','#e2d8c6','#f0e9da','#fbf7ee'],cap:['#553f2b','#6e553c','#8a6b4c','#a3845f'],cheek:['#b9521f','#d8672b','#e8793a','#f59a5c'],wing:['#463322','#5a442f','#6e553c','#8f7353']}};
function cuBirdBody(kd,wing){return spr('cubird'+kd+wing,()=>{const b=new PB(CUW,CUH),C=CUB[kd],K='#231b15';
 for(const [dy,w] of [[0,9],[5,8],[10,7]])triP(b,[86,84+dy],[84,96+dy],[30+dy,104+dy+w/2],furCol(C.wing,.45,.5));
 furE(b,112,86,44,34,C.belly,{fl:.04});furE(b,104,76,40,25,C.back,{fl:.05,when:(x,y)=>y<96-(x-66)*.36});
 if(kd==='robin')furE(b,138,80,20,24,C.cheek,{fl:.1,when:(x,y)=>b.g(x,y)});
 else furStripe(b,[[148,70],[144,90],[132,112]],5);
 const feather=(x,y,l,r,i)=>{triP(b,[x,y-r],[x,y+r],[x-l,y+r+3],furCol(C.wing,.35+.12*(i%3),.4));b.l(x-2,y,x-l+3,y+r+1,C.wing[0])};
 if(wing===2||wing===3){const up=wing===2?-1:.35;for(let q=0;q<7;q++)triP(b,[116-q*3,76],[106-q*3,82],[74-q*5+(wing===3?-6:0),78+up*(60-q*7)],furCol(C.wing,.3+.1*(q%4),.35));furE(b,104,78,20,11,C.wing,{fl:.1})}
 else{const d=wing?13:0;for(let r=2;r>=0;r--)for(let q=0;q<4;q++)feather(116-q*11-r*5,82+r*8+d*(q*.35+.3),28+r*5,5,q+r);furE(b,108,78+d*.4,25,14,C.wing,{fl:.08});
  for(let q=0;q<5;q++)b.l(90+q*8,86+d*.4,94+q*8,89+d*.4,'#eef2f0')}
 b.out(K);return b.cv()})}
// eye: 'open' | 'sad' | 'shut' | 'happy'
function cuBirdHead(kd,eye){return spr('cubirdh'+kd+eye,()=>{const b=new PB(80,64),C=CUB[kd],K='#231b15',open=eye==='happy';
 triP(b,[56,27],[56,36],[74,open?29:33],'#3d3a38');triP(b,[56,27],[57,31],[72,31],'#6d6660');if(open){triP(b,[56,36],[56,41],[70,40],'#3d3a38');triP(b,[57,36],[57,38],[66,38],'#e07a6a')}
 furE(b,38,33,26,25,C.cap,{fl:.05});
 if(kd==='tit'){furE(b,38,41,17,11,C.cheek,{fl:.06});furE(b,46,54,13,7,C.cap,{fl:.06})}else{furE(b,46,41,18,17,C.cheek,{fl:.07});}
 const ex=46,ey=28;if(kd==='tit')b.e(ex,ey,6.4,6.2,'#34343e');
 if(eye==='happy'){for(let q=-5;q<=5;q++)b.r(ex+q,ey+2-Math.round(Math.sqrt(25-q*q)*.7),1,2,kd==='tit'?'#ffffff':K)}
 else if(eye==='shut')b.r(ex-5,ey+1,10,2,kd==='tit'?'#cfd2cc':K);
 else{b.e(ex,ey,5.4,5.4,kd==='tit'?'#8a8a94':C.cheek[3]);b.e(ex,ey,4.6,4.6,'#0f0b08');b.r(ex-2,ey-3,2,2,'#ffffff');b.p(ex+2,ey+2,'#8a8078');
  if(eye==='sad'){triP(b,[ex-7,ey-1],[ex+6,ey-6],[ex-7,ey-7],C.cap[1]);b.e(ex-2,ey+9,1.5,2.2,'#8fd0f0');b.p(ex-2,ey+6,'#c4ecff')}}
 b.out(K);return b.cv()})}
function cuNest(){return spr('cunest',()=>{const b=new PB(150,34);for(let k=0;k<210;k++){const a=hash(k,1)*6.283,r=Math.sqrt(hash(k,2)),x=75+Math.cos(a)*r*62,y=17+Math.sin(a)*r*10;b.l(x-7,y+hash(k,3)*5-2,x+7,y+hash(k,4)*5-2,['#6b4a2a','#8a6236','#a87c46','#c49a5e'][k%4])}b.out('#3a2614');return b.cv()})}
const CULEG=[[112,128],[131,125]]; // ступни; вторая лапка может быть ранена
function cuLegs(g,bandaged){const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(const [x,y] of CULEG){const t=y-25;R(x-3,t,6,26,'#231b15');R(x-2,t,4,25,'#b9774a');R(x-2,t,1,25,'#d99a68');for(const [a,w] of [[-9,10],[0,12]]){R(x+a-1,y-1+(a?0:2),w+1,5,'#231b15');R(x+a,y+(a?0:2),w-1,3,'#b9774a')}}
 if(bandaged){const [x,y]=CULEG[1];R(x-6,y-16,12,12,'#8d8778');R(x-5,y-15,10,10,'#fbf8f0');[y-12,y-9].forEach(q=>R(x-5,q,10,1,'#d8d2c4'));R(x+5,y-15,5,3,'#fbf8f0');R(x+7,y-12,3,4,'#e6e0d2');R(x-1,y-13,2,6,'#e2574c');R(x-3,y-11,6,2,'#e2574c')}}
const CUWOUND={light:[131,117],heavy:[98,78]};
function cuWound(g,sev,clean){const [x,y]=CUWOUND[sev],R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)};
 if(sev==='light'){R(-3,-3,6,7,clean?'#e79a90':'#8f1f1f');R(-2,-2,4,5,clean?'#f4bdb4':'#d63a34');if(!clean)R(1,4,2,4,'#d63a34')}
 else{for(const q of [-8,0,8])for(let k=0;k<10;k++){R(q+k/2-3,k-5,3,1,'#a33a34');R(q+k/2-2,k-5,1,1,'#f0736a')}for(const [a,b] of [[-14,-7],[8,-8],[12,1],[-6,-9]]){R(a,b,6,2,'#f2efe8');R(a+1,b+2,3,1,'#b8b4aa')}}}

/* ---------- hand and brush that follow the pointer ---------- */
function cuHand(brush){return spr('cuhand'+brush,()=>{const b=new PB(34,36),S='#f3c9a0',D='#d8a478',O='#4a2a15';
 if(brush){b.r(3,5,24,8,'#a8683a');b.r(3,5,24,2,'#c98a55');for(let x=4;x<27;x+=3)b.r(x,0,1,5,'#f6ecd4');b.r(12,12,7,6,'#8a5028')}
 const y=brush?10:0;if(!brush){for(const [x,h] of [[6,5],[12,2],[18,3],[24,7]])b.r(x,h,5,16,S);b.r(6,14,23,12,S);b.r(1,14,6,5,S);b.r(3,17,6,6,S);[11,17,23].forEach(x=>b.r(x,8,1,10,D));b.r(8,24,19,2,D);b.r(8,26,19,8,'#5fa548');b.r(8,26,19,2,'#78c25a')}
 else{b.e(16,19,9,7,S);[10,14,18,22].forEach(x=>b.r(x,14,1,6,D));b.r(8,25,16,9,'#5fa548');b.r(8,25,16,2,'#78c25a')}
 b.out(O);return b.cv()})}
