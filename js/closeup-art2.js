/* Крупный план выдры и лисы: тело, хвост, мордочка, полотенце, платочек, лапка */
'use strict';
const CUO={fur:['#3b2718','#523622','#69472d','#80593a','#976f4b','#b38d65'],pale:['#b89f7b','#d3bd98','#e7d7b6','#f3e9d2','#fbf6e9'],dark:['#2a1a10','#3a2517','#4b3120'],ink:'#23160d'};
const CUF={fur:['#8e3b12','#b44f19','#d26524','#e37b33','#f09750','#f8b578'],pale:['#d6c6b4','#eaddcd','#f7efe4','#fdf9f3','#ffffff'],dark:['#24140d','#38210f','#4c2d1b'],ink:'#2b160c'};
// smooth line through the points, f from 0 to 1
function cuCurve(P,f){const s=Math.min(P.length-2,Math.floor(f*(P.length-1))),q=f*(P.length-1)-s,g=i=>P[clamp(i,0,P.length-1)];
 return[0,1].map(d=>{const a=g(s-1)[d],e=g(s)[d],c=g(s+1)[d],z=g(s+2)[d];return .5*(2*e+(c-a)*q+(2*a-5*e+4*c-z)*q*q+(3*e-a-3*c+z)*q*q*q)})}
const backLine=(b,x0,x1,col)=>{for(let x=x0;x<x1;x++)for(let y=0;y<CUH;y++)if(b.g(x,y)){for(let q=1;q<3;q++)if(hash(x>>1,q)>.25)b.p(x,y+q,col);break}};

/* ---------- otter ---------- */
function cuOtBody(){return spr('cuotb',()=>{const b=new PB(CUW,CUH),F=CUO.fur,P=CUO.pale;
 furE(b,130,101,66,25,F,{fl:.03});furE(b,84,100,25,28,F,{fl:.03});furE(b,168,105,28,22,F,{fl:.03,k:1.1});
 furE(b,128,119,50,9,P,{fl:.04,when:(x,y)=>b.g(x,y)});backLine(b,96,196,CUO.dark[2]);
 for(let k=0;k<26;k++){const x=100+hash(k,2)*90,y=84+hash(k,4)*22;b.l(x,y,x+6,y+1,F[4])}
 for(let a=2.2;a<4.2;a+=.02){const x=170+Math.cos(a)*27,y=105+Math.sin(a)*21;if(b.g(x,y))b.p(x,y,F[1])}
 furE(b,82,108,17,21,P,{fl:.05,k:.6});
 for(const [x,y] of [[68,126],[98,128],[158,128]]){furE(b,x+2,y-7,10,9,F,{fl:.03});furE(b,x,y,13,6,CUO.dark.concat(F.slice(0,2)),{fl:.02});for(const q of [-8,-3,2,7])b.r(x+q,y+1,2,4,F[4])}
 b.out(CUO.ink);return b.cv()})}
function cuOtTail(sw,up){return spr('cuott'+sw+up,()=>{const b=new PB(60,CUH),F=CUO.fur,P=up?[[4,108],[16,108],[28,100],[37,88],[43,72+sw],[46,58+sw*2]]:[[4,112],[18,116],[32,118],[44,115+sw],[54,108+sw*2]];
 for(let k=0;k<=60;k++){const f=k/60,[x,y]=cuCurve(P,f),r=11-8*f;furE(b,x,y,r,r*.92,f>.8?F.slice(0,5):F,{fl:.04})}b.out(CUO.ink);return b.cv()})}
function cuOtHead(eyes,ears){return spr('cuoth'+eyes+ears,()=>{const b=new PB(112,92),F=CUO.fur,P=CUO.pale,K=CUO.ink,X=56,m=(x,s)=>X+(x*s);
 for(const s of[-1,1]){furE(b,m(30,s),ears?32:28,8,7.4,F,{fl:.03});furE(b,m(30.5,s),ears?33:29,4.4,4,CUO.dark,{fl:.02})}
 furE(b,X,48,36,24,F,{fl:.03});furE(b,X,57,34,19,F,{fl:.03});
 furE(b,X,70,27,10,P,{fl:.05,k:.7});for(const s of[-1,1])furE(b,m(15,s),62,15,10.5,P,{fl:.05,k:.8});
 for(const s of[-1,1]){const ex=m(17,s),ey=45;furE(b,ex,ey,7.4,6.4,F.slice(2),{fl:.02});
  if(eyes==='happy'){for(let q=-6;q<=6;q++){const y=ey+1-Math.round(Math.sqrt(36-q*q)*.6);b.r(ex+q,y+1,1,2,K)}}
  else{b.e(ex,ey,5.4,5.4,K);b.e(ex,ey+.6,4.2,4,'#3a2415');b.e(ex,ey+1.6,2.8,1.8,'#6b4426');b.r(ex-3,ey-3,3,3,'#ffffff');b.p(ex+2,ey+2,'#ffffff');
   if(eyes==='half'){for(let y=ey-6;y<ey;y++)for(let x=ex-6;x<=ex+6;x++)if(Math.hypot(x+.5-ex,y+.5-ey)<=5.6)b.p(x,y,F[3]);b.r(ex-5,ey,11,1,K)}}
  b.l(ex-4,ey-9,ex+3,ey-9,F[5])}
 b.e(X,55.5,8.6,5.4,K);b.e(X,54,7,3.4,'#3c2a22');b.e(X-2,53,2.6,1.2,'#7d665a');b.p(X-4,57,'#0c0705');b.p(X+4,57,'#0c0705');
 b.r(X,60,1,5,K);const u=eyes==='happy'?1:0;for(const s of[-1,1])for(let q=1;q<=9;q++)b.p(m(q,s),66+(q<4?1:q<7?0:-1)-(u&&q>6?1:0),K);
 if(u){b.e(X,69,5,3.2,'#8c2f2a');b.e(X,70.4,3.4,1.8,'#ee7d82')}
 for(const s of[-1,1])for(const [x,y] of [[11,59],[16,61],[12,64],[18,66],[21,62]])b.p(m(x,s),y,F[0]);
 b.out(K);for(const s of[-1,1])for(const [y,e] of [[58,50],[61,58],[64,66],[67,74]])b.l(m(20,s),y,m(49,s),e,'#fffaf0');
 return b.cv()})}
function cuTowel(){return spr('cutowel',()=>{const b=new PB(46,40);for(let y=0;y<24;y++)b.r(3+Math.round(Math.sin(y*.5)*1.4),y+2,36,1,y%8<2?'#e2574c':y%2?'#f6f1e6':'#ffffff');b.r(4,25,36,2,'#d9d2c2');for(let x=5;x<40;x+=3)b.r(x,27,1,3,'#f0e9da');b.e(22,22,9,6,'#f3c9a0');[16,20,24].forEach(x=>b.r(x,17,1,6,'#d8a478'));b.r(15,28,15,9,'#5fa548');b.r(15,28,15,2,'#78c25a');b.out('#4a2a15');return b.cv()})}
// the otter gives its paw: k = 0…1 how far the paw is raised
function cuHold(g,k){const b=spr('cuhold',()=>{const q=new PB(70,52),F=CUO.fur;for(let a=0;a<=20;a++)furE(q,10+a*1.5,10+a*.7,7,7,F,{fl:.03});furE(q,42,26,10,7,CUO.dark.concat(F.slice(0,2)),{fl:.02});for(const x of [36,40,45,49])q.r(x,24,2,5,F[4]);
  q.e(46,36,14,7,'#f3c9a0');q.r(52,30,12,6,'#f3c9a0');for(const x of [38,43,48])q.r(x,32,1,5,'#d8a478');q.r(54,38,14,12,'#5fa548');q.r(54,38,14,2,'#78c25a');q.out('#23160d');return q.cv()});
 g.drawImage(b,86,Math.round(100-k*16))}

/* ---------- fox ---------- */
function cuFoxBody(){return spr('cufoxb',()=>{const b=new PB(CUW,CUH),F=CUF.fur,P=CUF.pale,D=CUF.dark;
 furE(b,128,97,60,25,F);furE(b,86,100,23,27,F);furE(b,168,102,28,26,F,{k:1.15});
 furE(b,126,117,46,10,P,{when:(x,y)=>b.g(x,y)});backLine(b,96,194,F[1]);
 for(let a=2.1;a<4.4;a+=.02){const x=168+Math.cos(a)*28,y=102+Math.sin(a)*26;if(b.g(x,y))b.p(x,y,F[1])}
 furE(b,150,127,20,7,F);furE(b,138,129,10,5.4,D,{fl:.02});
 furE(b,84,108,16,23,P,{fl:.16,k:.5});
 for(const [x,y] of [[70,124],[97,126]]){furE(b,x+2,y-10,8,13,F);furE(b,x+1,y-3,8.4,9,D,{fl:.1});furE(b,x,y+2,11.5,6,D,{fl:.02});for(const q of [-5,0,5])b.r(x+q,y+2,1,4,'#6b4630')}
 b.out(CUF.ink);return b.cv()})}
function cuFoxTail(sw,up){return spr('cufoxt'+sw+up,()=>{const b=new PB(60,CUH),F=CUF.fur,P=up?[[6,112],[22,106],[33,90],[37,68],[33,46],[27+sw,30]]:[[6,114],[22,116],[34,108],[40,92],[39,74],[35+sw,58]];
 for(let k=0;k<=70;k++){const f=k/70,[x,y]=cuCurve(P,f),r=6+11*Math.sin(Math.min(1,f*1.05+.08)*2.7);const tip=f>.76+((k%3)-1)*.02;furE(b,x,y,r*.95,r,tip?CUF.pale:F,{fl:.2})}b.out(CUF.ink);return b.cv()})}
function cuFoxHead(eyes,ears){return spr('cufoxh'+eyes+ears,()=>{const b=new PB(112,92),F=CUF.fur,P=CUF.pale,D=CUF.dark,K=CUF.ink,X=56,m=(x,s)=>X+(x*s);
 for(const s of[-1,1]){const tip=ears?[m(42,s),12]:[m(30,s),1],A=[m(7,s),29],C=[m(33,s),43],mid=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
  triP(b,A,tip,C,furCol(F,.55,.4));triP(b,mid(A,tip,.56),tip,mid(C,tip,.5),furCol(D,.5,.7));triP(b,mid(A,tip,.18),mid(tip,[m(21,s),38],.22),mid(C,tip,.15),(x,y)=>hash(x,y>>1)>.5?P[2]:P[1])}
 furE(b,X,48,32,23,F,{fl:.05});
 for(const s of[-1,1]){triP(b,[m(18,s),44],[m(44,s),60],[m(10,s),74],furCol(F,.6,.35));triP(b,[m(13,s),56],[m(42,s),62],[m(8,s),78],furCol(P,.75,.4));for(let q=0;q<6;q++)b.l(m(26+q*2,s),60+q,m(34+q*2,s),64+q*1.4,P[3])}
 triP(b,[X-19,50],[X+19,50],[X,82],furCol(F,.62,.3));furE(b,X,70,12,10,P,{fl:.05,k:.6});for(const s of[-1,1])furE(b,m(9,s),66,9,8,P,{fl:.08,k:.6});triP(b,[X-8,40],[X+8,40],[X,70],furCol(F,.75,.3));
 for(const s of[-1,1]){const ex=m(15,s),ey=48;furStripe(b,[[m(8,s),56],[m(11,s),62]],1.6);
  if(eyes==='happy'){for(let q=-7;q<=7;q++){const y=ey+1-Math.round(Math.sqrt(49-q*q)*.5);b.r(ex+q,y+1,1,2,K)}}
  else{b.e(ex,ey,7.6,5.8,K);b.e(ex,ey,6.2,4.6,'#c9801c');b.e(ex,ey+1,5.2,3.4,'#eda935');b.e(ex,ey+1.8,3.4,1.8,'#fbd473');b.e(ex,ey,1.9,4.4,'#150c06');b.r(ex-3,ey-3,2,2,'#ffffff');b.p(ex+2,ey+2,'#ffffff');b.l(m(22,s),45,m(25,s),42,K,1);
   if(eyes==='half'){for(let y=ey-7;y<ey;y++)for(let x=ex-8;x<=ex+8;x++)if(((x+.5-ex)/7.6)**2+((y+.5-ey)/5.8)**2<=1)b.p(x,y,F[3]);b.r(ex-7,ey,14,1,K)}}}
 b.e(X,68,5.6,4.2,K);b.e(X,66.8,4.2,2.4,'#3d2a22');b.r(X-3,65,3,1,'#8a746a');b.r(X,72,1,3,K);const u=eyes==='happy'?1:0;for(const s of[-1,1])for(let q=1;q<=7;q++)b.p(m(q,s),76+(q<4?0:-1)-(u&&q>4?1:0),K);
 if(u){b.r(X-2,77,5,3,'#e8697a');b.r(X-1,80,3,1,'#e8697a')}
 b.out(K);for(const s of[-1,1])for(const [y,e] of [[69,62],[71,70],[73,78]])b.l(m(11,s),y,m(36,s),e,'#4a2d1c');
 return b.cv()})}
function cuScarf(){return spr('cuscarf',()=>{const b=new PB(76,44),R='#3a7ac0',L='#5c9be0',D='#2a5c96';furE(b,38,9,34,7,[D,R,R,L],{fl:.01});triP(b,[12,11],[64,11],[38,40],(x,y)=>(x+y)%9===0?L:R);for(const [x,y] of [[28,17],[40,16],[50,16],[34,25],[44,25],[38,33]])b.e(x,y,1.6,1.6,'#ffffff');b.l(12,11,38,40,D,1);b.l(64,11,38,40,D,1);b.out('#1c2f48');return b.cv()})}

/* parts of the close-up by animal */
const CUPART={cat:{tail:cuCatTail,body:cuCatBody,head:cuCatHead},otter:{tail:cuOtTail,body:cuOtBody,head:cuOtHead},fox:{tail:cuFoxTail,body:cuFoxBody,head:cuFoxHead}};
