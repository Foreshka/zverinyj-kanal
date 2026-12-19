/* Рисунки животных, предметов, героя и иконок */
'use strict';
function shade(hex,d){const n=parseInt(hex.slice(1),16);let r=(n>>16)+d,gg=(n>>8&255)+d,b=(n&255)+d;r=clamp(r,0,255);gg=clamp(gg,0,255);b=clamp(b,0,255);return'#'+((1<<24)|(r<<16)|(gg<<8)|b).toString(16).slice(1)}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}

/* ---------- pixel buffer & sprites ---------- */
class PB{constructor(w,h){this.w=w;this.h=h;this.a=new Array(w*h).fill(0)}
 p(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.a[y*this.w+x]=c}
 g(x,y){x=Math.floor(x);y=Math.floor(y);return x<0||y<0||x>=this.w||y>=this.h?0:this.a[y*this.w+x]}
 r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)}
 e(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.p(x,y,typeof c==='function'?c(x,y):c)}}
 l(x0,y0,x1,y1,c,w){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);this.p(x,y,c);if(w)this.p(x+1,y,c)}}
 map(f){for(let i=0;i<this.a.length;i++)if(this.a[i])this.a[i]=f(i%this.w,(i/this.w)|0,this.a[i])}
 out(c){const b=this.a.slice(),w=this.w,h=this.h;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(b[i])continue;if((x>0&&b[i-1])||(x<w-1&&b[i+1])||(y>0&&b[i-w])||(y<h-1&&b[i+w]))this.a[i]=c}}
 cv(){const c=mk(this.w,this.h),x=c.getContext('2d');for(let i=0;i<this.a.length;i++)if(this.a[i]){x.fillStyle=this.a[i];x.fillRect(i%this.w,(i/this.w)|0,1,1)}return c}}
const SC=new Map();
function spr(k,f){let c=SC.get(k);if(!c){c=f();SC.set(k,c)}return c}

/* cat */
const CC={B:'#9a8668',D:'#5d4c3a',F:'#7d6b52',L:'#c9b58f',C:'#eadcbc',O:'#3a2e24',K:'#1f1914',E:'#a9cf3c',N:'#d68e84',P:'#e2a59a',T:'#e8697a'};
// mouth: 0 shut, 'open' biting, 'chew' jaw down, 'nose' licking the nose, 'out' tongue out
function catHead(b,hx,hy,closed,mouth){const c=CC;b.head=[hx,hy];
 b.p(hx-3,hy-7,c.B);b.r(hx-4,hy-6,3,2,c.B);b.p(hx-3,hy-5,c.P);
 b.p(hx+2,hy-7,c.B);b.r(hx+1,hy-6,3,2,c.B);b.p(hx+2,hy-5,c.P);
 b.e(hx+.5,hy,5.2,4.3,c.B);
 b.e(hx+4,hy+1.8,2.5,1.9,c.C);
 b.p(hx+6,hy+.4,c.N);b.p(hx+5,hy+3,c.D);
 b.p(hx-1,hy-3,c.D);b.p(hx+1,hy-3,c.D);b.p(hx,hy-2,c.D);b.p(hx-2,hy+1,c.D);b.p(hx-3,hy,c.D);
 if(closed){b.p(hx+1,hy-1,c.D);b.p(hx+2,hy-1,c.D)}else{b.p(hx+1,hy-1,c.E);b.p(hx+2,hy-1,c.K);b.p(hx+1,hy-2,c.D)}
 if(mouth==='open'){b.r(hx+3,hy+3,3,1,c.K);b.r(hx+3,hy+4,3,1,c.C)}
 else if(mouth==='chew'){b.p(hx+5,hy+3,c.C);b.r(hx+3,hy+4,3,1,c.D)}
 else if(mouth==='nose'){b.r(hx+5,hy+1,2,2,c.T);b.p(hx+6,hy,c.T)}
 else if(mouth==='out'){b.r(hx+5,hy+3,2,2,c.T)}}
function catTail(b,pts){const cols=[CC.B,CC.D,CC.B,CC.D,CC.B,CC.K];pts.forEach((p,i)=>b.e(p[0],p[1],2.5,2.4,cols[Math.min(i,5)]))}
function catLegs(b,ph,far){const c=CC,legs=[[10,0],[13,1],[24,1],[27,0]];
 legs.forEach(([x,f],i)=>{if((f===1)!==far)return;const sw=ph===null?0:((i===0||i===3)?(ph%2?1:-1):(ph%2?-1:1));const col=far?c.F:c.B;
  b.l(x,15,x+sw,21,col,1);b.r(x+sw,22,2,1,far?c.F:c.L)})}
/* frames of the two long animations, 6 per second.
   eat: d head down, b bite, c and C chewing, l licking lips
   groom: p and P licking the paw, e paw on the ear, m on the eye, k on the cheek, s sitting, h and H licking the chest */
const CATSEQ={eat:'dbdbdbdbcCcCcCdbdbdbcCcCllclld',groom:'pPpPpPeemkeemkpPpPeemkshHhHhHs'};
function catEat(b,f,ph){const c=CC,up=f==='c'||f==='C'||f==='l',sw=(ph>>2)%2;
 catLegs(b,null,true);
 catTail(b,sw?[[8,12],[5.8,13],[4,14],[2.9,15.2],[2.8,16.8],[3.2,18]]:[[8,12],[6,13.5],[4.4,15],[3.3,16.7],[2.8,18.4],[2.6,19.6]]);
 const ch=up?13.4:14.6;b.e(12,13.5,4.6,4.9,c.B);b.e(18,13.5,8.2,4.3,c.B);b.e(24.5,ch,4,4.4,c.B);
 b.map((x,y,col)=>col===c.B&&y>=16.5&&x>9?c.L:col);
 [14,17,20].forEach(s=>{b.p(s,9,c.D);b.p(s,10,c.D);b.p(s+1,11,c.D)});b.p(11,9,c.D);b.p(11,10,c.D);b.p(10,11,c.D);
 catLegs(b,null,false);
 catHead(b,30,{d:14,b:16,c:11,C:11,l:10}[f],up,{b:'open',C:'chew',l:'nose'}[f])}
function catGroom(b,f){const c=CC,chest=f==='h'||f==='H',lick=f==='p'||f==='P',wipe='emk'.includes(f);
 catTail(b,[[9,24.5],[6,24.6],[3.6,23.6],[2.4,21.6],[2.2,19.6],[2.8,17.8]]);
 b.e(11,19,6.2,5.8,c.B);b.e(16.5,15,4,6.5,c.B);
 b.map((x,y,col)=>col===c.B&&x>=16&&y>=13?c.L:col);
 b.p(8,15,c.D);b.p(8,16,c.D);b.p(9,17,c.D);b.p(11,14,c.D);b.p(11,15,c.D);b.p(12,16,c.D);b.p(6,19,c.D);b.p(7,20,c.D);
 b.r(14,19,2,6,c.F);b.r(14,25,2,1,c.L);
 if(!lick&&!wipe){b.r(17,18,2,7,c.B);b.r(17,25,2,1,c.L)}
 const hx=chest?18:19,hy={p:8,P:9,e:10,m:9,k:8,s:7,h:12,H:13}[f];
 catHead(b,hx,hy,f!=='s',f==='P'||f==='H'?'out':0);
 const arm=(x,y)=>{b.l(18,18,x-1,y+2,c.D,1);b.l(19,18,x,y+2,c.B,1);b.r(x-1,y,3,2,c.L);b.p(x+2,y,c.L)};
 if(lick)arm(hx+6,hy+5);else if(f==='e')arm(hx+2,hy-5);else if(f==='m')arm(hx+3,hy-1);else if(f==='k')arm(hx+4,hy+3)}
function catS(pose,ph){return spr('cat'+pose+ph,()=>{const c=CC;let b;
 if(pose==='eat'){b=new PB(40,24);catEat(b,CATSEQ.eat[ph],ph)}
 else if(pose==='groom'){b=new PB(30,27);catGroom(b,CATSEQ.groom[ph])}
 else if(pose==='walk'||pose==='sniff'||pose==='play'){b=new PB(40,24);
  const lw=pose==='walk'||pose==='play'?ph:null;
  catLegs(b,lw,true);
  catTail(b,pose==='play'?[[8,12],[6,10],[4.5,8],[3.5,6],[3,4.2],[3,3]]:[[8,12],[6,13.5],[4.4,15],[3.3,16.7],[2.8,18.4],[2.6,19.6]]);
  b.e(12,13.5,4.6,4.9,c.B);b.e(18,13,8.6,4.3,c.B);b.e(24.5,13,3.9,4.6,c.B);
  b.map((x,y,col)=>col===c.B&&y>=16&&x>9?c.L:col);
  [14,17,20].forEach(s=>{b.p(s,9,c.D);b.p(s,10,c.D);b.p(s+1,11,c.D)});b.p(11,9,c.D);b.p(11,10,c.D);b.p(10,11,c.D);
  catLegs(b,lw,false);
  if(pose==='play'&&ph%2){b.l(25,14,29,10,c.B,1);b.r(29,9,2,1,c.L)}
  const hy=pose==='sniff'?10:7+(pose==='play'&&ph%2?-1:0);
  catHead(b,29,hy,false)}
 else if(pose==='sit'){b=new PB(30,27);
  catTail(b,[[9,24.5],[6,24.6],[3.6,23.6],[2.4,21.6],[2.2,19.6],[2.8,17.8]]);
  b.e(11,19,6.2,5.8,c.B);b.e(16.5,15,4,6.5,c.B);
  b.map((x,y,col)=>col===c.B&&x>=16&&y>=13?c.L:col);
  b.p(8,15,c.D);b.p(8,16,c.D);b.p(9,17,c.D);b.p(11,14,c.D);b.p(11,15,c.D);b.p(12,16,c.D);b.p(6,19,c.D);b.p(7,20,c.D);
  b.r(14,19,2,6,c.F);b.r(14,25,2,1,c.L);
  b.r(17,18,2,7,c.B);b.r(17,25,2,1,c.L);
  catHead(b,19,7,false)}
 else{b=new PB(40,22);
  catTail(b,[[8,18],[10.5,19.6],[13.5,20.2],[17,20.3],[20.5,20.2],[23.5,20]]);
  b.e(11,16,5,4.5,c.B);b.e(18,16.5,9.5,4,c.B);
  [13,16,19,22].forEach(s=>{b.p(s,13,c.D);b.p(s,14,c.D)});
  b.r(28,19,6,2,c.B);b.r(33,19,2,2,c.L);
  catHead(b,29,15,true)}
 b.out(c.O);const cv=b.cv();cv.head=b.head;return cv})}

/* hedgehog */
const HC={S:'#5b4432',T:'#a5865f',X:'#36281c',F:'#dcbd92',G:'#b9966b',O:'#2c2018',K:'#17110c'};
const spk=(x,y)=>((x*7+y*13)%5===0?HC.T:(x*3+y*5)%7===0?HC.X:HC.S);
function hogS(pose,ph){return spr('hog'+pose+ph,()=>{const c=HC,b=new PB(24,15);
 if(pose==='ball'){b.e(11,9,6.5,5.6,spk);for(let x=5;x<=17;x+=2){for(let y=0;y<15;y++)if(b.g(x,y)){b.p(x,y-1,c.T);break}}b.out(c.O);return b.cv()}
 const dy=pose==='hurt'?1:0,hd=pose==='eat'||pose==='dig'?1:0;
 if(pose!=='hurt'){const l=ph%2;b.r(7,12,1,2-l,c.X);b.r(13,12,1,1+l,c.X);b.r(9,12,1,1+l,c.X);b.r(15,12,1,2-l,c.X)}
 else{b.r(5,13,3,1,c.X);b.r(13,13,3,1,c.X)}
 b.e(10,8.5+dy,8.2,4.7-dy*.5,spk);
 for(let x=3;x<=17;x+=2){for(let y=0;y<15;y++)if(b.g(x,y)){b.p(x,y-1,c.S);b.p(x-1,y-1,0);break}}
 b.map((x,y,col)=>y>=11+dy&&col!==c.X?c.G:col);
 b.e(16.5,9.6+dy+hd,3.5,2.6,c.F);b.r(19,9+dy+hd,2,2,c.F);b.p(21,9+dy+hd,c.K);
 b.p(15,6.5+dy+hd,c.G);
 if(pose==='hurt'){b.p(16,8+dy,c.X);b.p(17,8+dy,c.X);b.r(13,12,2,1,'#c8323a')}
 else b.p(17,8+dy+hd,c.K);
 if(pose==='thanks'||pose==='bandaged'){b.r(13,11,2,2,'#f7f3ea')}
 b.out(c.O);return b.cv()})}

/* squirrel */
const QC={R:'#c4612a',D:'#8c3f19',L:'#e8a062',W:'#f6e6cc',O:'#3d2112',K:'#120c08',N:'#7a4a24'};
function sqS(pose,ph){return spr('sq'+pose+ph,()=>{const c=QC;let b;
 if(pose==='run'||pose==='climb'){b=new PB(24,15);
  [[7.5,9],[5,6.5],[4,4],[5.2,2.4]].forEach(p=>b.e(p[0],p[1],2.7,2.6,c.R));
  b.map((x,y,col)=>col===c.R&&x<5?c.L:col);
  const l=ph%2;b.r(8+l,11,2,3,c.D);b.r(15-l,11,2,3,c.D);
  b.e(12,9.5,5,2.9,c.R);b.r(10,12,5,1,c.W);
  b.e(17.5,8,2.8,2.6,c.R);b.p(17,5,c.D);b.p(17,4,c.D);b.p(18,5,c.R);b.p(19,7,c.K);b.p(20.6,8.4,c.D);b.p(19,9,c.W)}
 else{b=new PB(16,21);
  [[5,17.5],[3.6,14.5],[3,11.5],[3.4,8.5],[4.8,6],[6.6,4.4]].forEach(p=>b.e(p[0],p[1],3,3,c.R));
  b.map((x,y,col)=>col===c.R&&(x<=2||y<=3)?c.L:col);
  b.e(9.5,14,3.6,5,c.R);b.e(8.2,17,2.8,2.2,c.D);b.e(10.8,14.5,1.6,3.4,c.W);
  b.e(11,8,3,2.8,c.R);b.p(10,4.5,c.D);b.p(10,3.5,c.D);b.p(11,4.5,c.R);b.p(12,7,c.K);b.p(13.6,8.4,c.D);b.p(12,9,c.W);
  b.r(9,19,4,1,c.D);
  if(pose==='nibble'){const u=ph%2;b.r(12,10-u,2,3,c.N);b.p(12,10-u,'#a06a34');b.p(12,12-u,c.D)}else b.p(12,12,c.D)}
 b.out(c.O);return b.cv()})}

/* birds */
const BIRD={tit:{back:'#7f9d3f',belly:'#f2d23e',head:'#1e1e24',cheek:'#f6f6f0',wing:'#5f7896',tail:'#4f6680'},robin:{back:'#8a6b4c',belly:'#e8793a',head:'#8a6b4c',cheek:'#e8793a',wing:'#6e553c',tail:'#6e553c'}};
function birdS(sp,pose,ph){return spr('b'+sp+pose+ph,()=>{const P=BIRD[sp],b=new PB(13,11);const fly=pose==='fly',hy=pose==='peck'?2:0;
 b.r(0,5,3,1,P.tail);b.p(1,6,P.tail);
 b.e(5.5,6.5,3.5,2.6,P.belly);b.e(5,5.2,3.4,1.7,P.back);
 b.e(8.5,4+hy,2.1,2,P.head);b.p(8,5+hy,P.cheek);b.p(9,5+hy,P.cheek);b.p(9,3.6+hy,'#111');b.p(11,4.5+hy,'#3a3a3a');
 if(sp==='tit'){b.p(7,7,'#1e1e24');b.p(7,8,'#1e1e24')}
 if(fly){if(ph%2){b.r(3,1,4,3,P.wing);b.p(3,1,'#e8eef0')}else{b.r(3,7,4,3,P.wing);b.p(3,9,'#e8eef0')}}
 else{b.r(4,5,3,2,P.wing);b.p(4,5,'#eef2f0');b.p(5,9,'#5a5a5a');b.p(7,9,'#5a5a5a')}
 b.out('#2a2622');return b.cv()})}
const BF=[{a:'#e8742a',b:'#c9561f',s:'#2b2420'},{a:'#f4f2ea',b:'#dcdad0',s:'#7a7a7a'},{a:'#7aa6e8',b:'#5b86c8',s:'#2d3f66'}];
function bflyS(i,open){return spr('bf'+i+open,()=>{const c=BF[i],b=new PB(8,7);
 if(open){b.r(0,0,3,3,c.a);b.r(5,0,3,3,c.a);b.r(1,3,2,2,c.b);b.r(5,3,2,2,c.b);b.p(1,1,c.s);b.p(6,1,c.s);b.p(0,0,c.s);b.p(7,0,c.s)}
 else{b.r(2,0,2,3,c.a);b.r(4,0,1,3,c.b);b.p(2,3,c.b)}
 b.r(3,1,2,4,'#3a2a20');b.p(3,0,'#3a2a20');b.p(4,0,'#3a2a20');return b.cv()})}
function mouseS(ph){return spr('m'+ph,()=>{const b=new PB(14,8);b.l(0,6,4,5,'#b48e7c');b.e(7,4.6,3.5,2.3,'#8b7259');b.e(10.2,4.2,1.9,1.7,'#8b7259');b.e(9.2,2,1.1,1.1,'#c99c8c');
 b.p(11,3.6,'#120c08');b.p(12.4,4.4,'#e0a0a0');b.r(5,6,4,1,'#b39a80');const l=ph%2;b.p(5+l,7,'#5a4636');b.p(9-l,7,'#5a4636');b.out('#3b2d22');return b.cv()})}

/* items */
function itemS(k){return spr('i'+k,()=>{let b;const O='#3a2614';
 switch(k){
 case'catfood':b=new PB(15,8);b.e(7.5,5,6.6,2.6,'#c0503c');b.r(2,5,11,1,'#a33f2e');b.e(7.5,3.3,5.2,1.5,'#8a5a33');[[4,3],[6,2],[8,3],[10,2],[7,4],[11,3]].forEach(p=>b.p(p[0],p[1],'#5e3519'));b.p(5,6,'#e07a64');break;
 case'water':b=new PB(15,8);b.e(7.5,5,6.6,2.6,'#3f78c0');b.r(2,5,11,1,'#2f5f9e');b.e(7.5,3.3,5.2,1.5,'#8fd0f0');b.r(5,3,3,1,'#e6f8ff');b.p(5,6,'#6fa0e0');break;
 case'apple':b=new PB(9,10);b.e(4.5,6,3.6,3.5,'#d63a2f');b.p(3,4,'#ff8c7e');b.p(2,5,'#ff8c7e');b.p(6,8,'#a82820');b.p(4,1,'#5a3a22');b.p(4,2,'#5a3a22');b.p(5,1,'#4f9a45');b.p(6,1,'#4f9a45');b.p(6,0,'#4f9a45');break;
 case'berries':b=new PB(10,8);[[3,5,'#c9283a'],[6,5,'#c9283a'],[4.5,3,'#2f3a8a'],[7.5,3,'#c9283a'],[2,2.5,'#2f3a8a']].forEach(p=>b.e(p[0],p[1],1.5,1.5,p[2]));b.p(3,4,'#ff8a9a');b.p(6,4,'#ff8a9a');b.r(5,0,3,1,'#4f9a45');b.p(5,1,'#4f9a45');break;
 case'nuts':b=new PB(11,8);b.e(3.5,5,2.6,2.6,'#9a6432');b.e(7.5,5,2.6,2.6,'#8a5a2c');b.r(2,2,3,1,'#c7a46a');b.r(6,2,3,1,'#c7a46a');b.p(3,4,'#c08850');b.p(7,4,'#b07a44');break;
 case'cone':b=new PB(8,11);b.e(4,6,3,4.4,'#8a5a30');for(let y=3;y<10;y+=2)for(let x=2;x<7;x+=2)b.p(x+(y%4?1:0),y,'#5e3a1c');b.p(4,1,'#6b4426');break;
 case'yarn':b=new PB(12,10);b.e(5.5,5.5,4,4,'#e46fa2');for(let a=0;a<3;a++)b.l(3+a,2+a,8-a*0,7-a,'#b44c7c');b.p(4,3,'#f7a8c8');b.l(9,8,11,9,'#e46fa2');break;
 case'bandage':b=new PB(13,8);b.e(6.5,4.5,5.6,3,'#f2eee4');b.r(2,4,9,1,'#d8d2c4');b.r(5,2,3,5,'#e2574c');b.r(4,3,5,3,'#e2574c');break;
 case'house':b=new PB(22,20);b.r(3,8,16,11,'#b07a45');for(let y=9;y<19;y+=3)b.r(3,y,16,1,'#8f5e32');for(let i=0;i<9;i++)b.r(1+i,8-i,20-i*2,1,'#c0503c');b.r(1,8,20,1,'#962f22');b.e(11,13,2.6,2.8,'#3a2614');b.r(8,18,6,1,'#7a4a24');break;
 case'bottle':b=new PB(16,7);b.r(1,1,9,5,'#5fae6a');b.r(10,2,3,3,'#5fae6a');b.r(13,2,2,3,'#3f6f8a');b.r(2,2,7,1,'#a8e0b0');b.r(3,4,4,1,'#e6e0c8');break;
 case'can':b=new PB(12,8);b.r(2,1,8,6,'#d0403a');b.r(1,1,1,6,'#c8c8c8');b.r(10,1,1,6,'#9a9a9a');b.r(3,3,6,1,'#f2f2f2');b.r(3,2,6,1,'#e86a62');break;
 case'chips':b=new PB(12,10);b.r(2,1,8,8,'#f0c030');b.r(1,2,1,6,'#d8a420');b.r(10,2,1,6,'#d8a420');b.e(6,5,2.2,2,'#d6402a');b.r(3,1,6,1,'#fff0a0');b.p(4,8,'#c89018');break;
 case'paper':b=new PB(10,8);b.e(5,4.5,4,3,'#f0efe8');b.l(2,3,6,6,'#c8c6bc');b.l(5,2,8,5,'#c8c6bc');b.p(3,5,'#dad8ce');break;
 case'pbag':b=new PB(14,11);b.e(7,7,5.5,3.6,'#e8eef0');b.r(3,3,2,1,'#e8eef0');b.r(9,3,2,1,'#e8eef0');b.p(2,4,'#e8eef0');b.p(11,4,'#e8eef0');b.l(4,6,9,9,'#c4ccd0');b.p(6,8,'#5a8ad0');b.p(7,8,'#5a8ad0');break;
 }
 b.out(O);return b.cv()})}

/* extra world sprites: new items, hero, small fx */
const itemS0=itemS;
itemS=function(k){return spr('j'+k,()=>{let b;const O='#3a2614';
 switch(k){
 case'drumstick':b=new PB(14,9);b.e(5,4.5,4.4,3.4,'#c97a3a');b.e(4.2,3.6,2.6,1.6,'#e8a060');b.r(8,4,4,2,'#f2e6cc');b.e(12.2,3.6,1.4,1.4,'#f2e6cc');b.e(12.2,6,1.4,1.4,'#f2e6cc');b.p(3,6,'#a85a28');break;
 case'fish':b=new PB(15,8);b.e(7,4,5,2.6,'#8fb4cc');b.e(6.5,3.2,3.6,1.2,'#c4dcea');b.r(11,2,2,5,'#6f94ac');b.r(13,1,2,7,'#6f94ac');b.p(4,3,'#1e2a33');b.r(5,6,4,1,'#5f8099');b.p(8,2,'#e4f2fa');break;
 case'cushion':b=new PB(20,10);b.e(10,6,9,3.6,'#7a4a8a');b.e(10,5,8,3,'#b07ac0');b.e(10,4.6,5,1.6,'#d8a8e4');b.p(2,6,'#7a4a8a');b.p(17,6,'#7a4a8a');break;
 case'tripod':b=new PB(14,22);b.l(7,9,2,21,'#3a3a44');b.l(7,9,12,21,'#3a3a44');b.l(7,9,7,21,'#55555f');b.r(2,1,10,7,'#2a2a33');b.r(3,2,8,5,'#44444f');b.e(8,4.5,2.2,2.2,'#9fd4f0');b.p(7,3,'#fff');b.r(3,0,3,1,'#2a2a33');b.p(10,2,'#e2574c');break;
 case'antiseptic':b=new PB(9,13);b.r(1,4,7,9,'#f4f1e8');b.r(1,4,1,9,'#ffffff');b.r(7,4,1,9,'#cfcabc');b.r(3,1,3,3,'#3a7ac0');b.r(2,7,5,3,'#e2574c');b.r(4,6,1,5,'#ffffff');b.r(3,8,3,1,'#ffffff');break;
 default:return itemS0(k)}
 b.out(O);return b.cv()})};

/* hero for the room (front view), drawn straight onto a context */
function drawHero(c,x,y,girl,ph,flip){const R=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(a),Math.round(b),w,h)},P=(a,b,col)=>R(a,b,1,1,col);
 const O='#2a1a10',hood=girl?'#e46fa2':'#5fa548',hoodL=girl?'#f59ac0':'#78c25a',hoodD=girl?'#b84c7c':'#4a8a38',hair=girl?'#c2452d':'#7a4a22',hairD=girl?'#9a3420':'#6b3f1c';
 c.save();if(flip){c.translate(Math.round(x)*2,0);c.scale(-1,1)}
 const s=ph%2?1:0;
 c.globalAlpha=.3;c.fillStyle='#000';c.fillRect(x-8,y-1,17,3);c.globalAlpha=1;
 R(x-6,y-3-s,6,3,O);R(x+1,y-3+s-1,6,3,O);R(x-5,y-3-s,4,1,'#e2574c');R(x+2,y-4+s,4,1,'#e2574c');
 R(x-5,y-15,11,12-s,O);R(x-4,y-15,4,11-s,'#3d5a8a');R(x+1,y-15,4,11,'#2f4870');R(x-3,y-14,1,8,'#5a78a8');
 if(girl){R(x-6,y-17,13,5,O);R(x-5,y-16,11,3,'#3d5a8a')}
 R(x-5,y-16,11,2,'#4a2a15');R(x,y-16,2,2,'#ffd36b');
 R(x-7,y-31,15,16,O);R(x-6,y-30,13,14,hood);R(x-6,y-30,3,14,hoodL);R(x+4,y-30,3,14,hoodD);R(x-2,y-22,5,3,hoodD);
 R(x-4,y-31,9,2,hoodD);R(x-1,y-30,3,3,'#f0c8a0');R(x-2,y-28,1,4,'#f4f1e8');R(x+2,y-28,1,4,'#f4f1e8');
 R(x-10,y-29,4,13,O);R(x-9,y-28,2,11,hood);R(x-9,y-18,2,3,'#f0c8a0');
 R(x+7,y-29,4,13,O);R(x+8,y-28,2,11,hoodD);R(x+8,y-18,2,3,'#e0b890');
 for(let k=0;k<7;k++)P(x-5+k,y-30+k,'#2a2a30');
 R(x+1,y-25,7,5,O);R(x+2,y-24,5,3,'#3a3a44');R(x+3,y-24,2,2,'#9fd4f0');P(x+3,y-24,'#ffffff');R(x+6,y-26,1,1,'#e2574c');
 R(x-6,y-44,13,13,O);R(x-5,y-43,11,11,'#f0c8a0');R(x+4,y-42,2,9,'#e0b890');
 R(x-7,y-39,2,3,'#e0b890');R(x+6,y-39,2,3,'#d8a880');
 R(x-6,y-47,13,6,O);R(x-5,y-46,11,5,hair);R(x-4,y-46,4,1,shade(hair,30));R(x-6,y-42,2,4,hair);R(x+5,y-42,2,3,hairD);R(x-3,y-42,3,1,hair);R(x+1,y-42,2,1,hairD);P(x-1,y-48,hair);P(x,y-49,hair);
 if(girl){R(x-8,y-44,3,16,O);R(x-7,y-43,2,14,hair);R(x+6,y-44,3,16,O);R(x+6,y-43,2,14,hairD);R(x-4,y-49,3,2,'#ffd36b')}
 R(x-3,y-39,2,2,'#ffffff');R(x+2,y-39,2,2,'#ffffff');P(x-2,y-39,O);P(x+3,y-39,O);P(x-2,y-38,'#3a5a8a');P(x+3,y-38,'#3a5a8a');
 R(x-3,y-41,2,1,'#5a3418');R(x+2,y-41,2,1,'#5a3418');
 P(x,y-37,'#d8a880');R(x-4,y-36,2,1,'#f0a090');R(x+3,y-36,2,1,'#f0a090');R(x-1,y-35,3,1,'#a8483a');P(x-2,y-36,'#a8483a');P(x+2,y-36,'#a8483a');
 c.restore()}

function heartS(){return spr('heart',()=>{const b=new PB(7,6);b.r(1,0,2,1,'#e2574c');b.r(4,0,2,1,'#e2574c');b.r(0,1,7,2,'#e2574c');b.r(1,3,5,1,'#e2574c');b.r(2,4,3,1,'#e2574c');b.p(3,5,'#e2574c');b.p(1,1,'#ffb0a8');b.out('#5a1a14');return b.cv()})}
function pawS(){return spr('paw',()=>{const b=new PB(8,7);b.e(4,4.6,2.4,1.9,'#3a2818');b.e(1.2,2,1,1,'#3a2818');b.e(3.2,.9,1,1,'#3a2818');b.e(5.2,.9,1,1,'#3a2818');b.e(7,2,1,1,'#3a2818');b.out('rgba(255,240,200,.55)');return b.cv()})}
// paw print turned along the walk (a = screen angle, 8 directions)
function pawDirS(a){const q=((Math.round(a/(Math.PI/4))%8)+8)%8;return spr('pawd'+q,()=>{const b=new PB(13,11),A=q*Math.PI/4,c='#3a2818',at=(f,s)=>[6.5+Math.cos(A)*f-Math.sin(A)*s,5.5+(Math.sin(A)*f+Math.cos(A)*s)*.8];
 const [x,y]=at(-1.2,0);b.e(x,y,2.3,1.8,c);for(const [f,s] of [[1.5,-3.3],[3.1,-1.2],[3.1,1.2],[1.5,3.3]]){const [u,v]=at(f,s);b.e(u,v,1,.9,c)}b.out('rgba(255,240,200,.55)');return b.cv()})}
// tail tip sticking out; k = size
function tailS(k=1){return spr('tailpeek'+k,()=>{const w=Math.ceil(9*k)+2,h=Math.ceil(14*k)+1,b=new PB(w,h),cols=[CC.B,CC.D,CC.B,CC.D,CC.B,CC.K];
 [[3.6,13.5],[4,11],[4.7,8.8],[5.4,6.7],[5.6,4.7],[5,3]].forEach((p,i)=>b.e(p[0]*k+1,p[1]*k+1,2.4*k,2.3*k,cols[i]));b.out(CC.O);return b.cv()})}
function bowS(){return spr('bow',()=>{const b=new PB(7,4);b.r(0,0,3,4,'#e2574c');b.r(4,0,3,4,'#e2574c');b.r(3,1,1,2,'#a8302a');b.p(1,1,'#ff9a90');b.p(5,1,'#ff9a90');return b.cv()})}

/* 32x32 inventory icons with auto outline (finer pixels than the world) */
function makeIcon(draw){const c=document.createElement('canvas');c.width=32;c.height=32;const x=c.getContext('2d');
  const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  const E=(cx,cy,rx,ry,col)=>{x.fillStyle=col;for(let dy=-ry;dy<=ry;dy++){const w=Math.floor(rx*Math.sqrt(1-(dy/ry)**2)+.4);x.fillRect(cx-w,cy+dy,2*w+1,1)}};
  const L=(x0,y0,x1,y1,w,col)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let t=0;t<=n;t++)R(Math.round(x0+(x1-x0)*t/n),Math.round(y0+(y1-y0)*t/n),w,w,col)};
  x.imageSmoothingEnabled=false;draw(R,E,L,x);
  const d=x.getImageData(0,0,32,32),s=d.data,o=new Uint8ClampedArray(s);
  for(let y=0;y<32;y++)for(let X=0;X<32;X++){const k=(y*32+X)*4;if(s[k+3])continue;
    let n=false;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=X+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<32&&yy<32&&s[(yy*32+xx)*4+3])n=true}
    if(n){o[k]=42;o[k+1]=26;o[k+2]=16;o[k+3]=255}}
  d.data.set(o);x.putImageData(d,0,0);return c}
const ICONDRAW={
 catfood:(R,E)=>{R(7,6,18,22,'#4f8fd0');R(7,6,18,3,'#d8e4f0');R(7,9,4,19,'#6fa8e0');R(21,9,4,19,'#3a74b0');R(9,4,14,2,'#d8e4f0');
   E(16,16,5,4,'#ffd36b');R(11,10,3,4,'#ffd36b');R(18,10,3,4,'#ffd36b');R(14,15,1,1,'#2a1a10');R(18,15,1,1,'#2a1a10');R(16,17,1,1,'#e2574c');
   E(14,24,4,2,'#ff8a4c');R(18,23,3,3,'#ff8a4c');R(12,23,1,1,'#2a1a10')},
 drumstick:(R,E)=>{E(12,14,9,8,'#b86a2e');E(11,13,8,7,'#d4843e');E(9,10,4,3,'#eaa860');R(7,9,2,1,'#fbd090');R(18,18,6,4,'#f2e6cc');R(19,18,5,1,'#ffffff');E(25,18,3,3,'#f2e6cc');E(25,23,3,3,'#f2e6cc');R(24,17,2,1,'#fff');R(10,18,3,1,'#a05a24')},
 fish:(R,E)=>{E(14,16,10,6,'#7fa6c0');E(13,14,8,3,'#b4d2e4');E(13,19,7,2,'#5f88a4');R(24,12,3,9,'#6890aa');R(27,9,3,15,'#6890aa');R(28,10,1,13,'#8fb4cc');E(8,15,2,2,'#ffffff');R(8,15,1,1,'#1e2a33');R(15,11,6,1,'#e4f2fa');R(12,20,1,1,'#4a7090');R(16,20,1,1,'#4a7090');R(5,17,3,1,'#5f88a4')},
 yarn:(R,E,L)=>{E(15,17,10,10,'#e46fa2');E(13,14,5,4,'#f59ac0');for(let k=0;k<4;k++)L(7+k*3,9+k,16+k*2,26-k,1,'#b44c7c');L(10,24,22,12,1,'#f7b8d2');L(23,24,29,29,1,'#e46fa2');R(28,29,3,1,'#e46fa2')},
 cushion:(R,E)=>{E(16,20,14,7,'#6a3a7a');E(16,18,13,6,'#9a62ac');E(16,17,10,4,'#c08ad0');E(15,16,5,2,'#e0b8ec');R(2,19,2,2,'#6a3a7a');R(28,19,2,2,'#6a3a7a')},
 house:(R,E)=>{R(6,14,20,14,'#b07a45');for(let y=16;y<28;y+=3)R(6,y,20,1,'#8f5e32');for(let i=0;i<11;i++)R(4+i,14-i,24-i*2,1,i%2?'#c0503c':'#d8604a');R(3,14,26,2,'#962f22');E(16,21,3,4,'#3a2614');R(11,27,10,1,'#7a4a24')},
 tripod:(R,E,L)=>{L(16,15,6,30,2,'#3a3a44');L(16,15,26,30,2,'#3a3a44');L(16,15,16,30,2,'#55555f');R(6,4,20,12,'#2a2a33');R(7,5,18,10,'#4a4a56');E(18,10,4,4,'#2a2a33');E(18,10,3,3,'#9fd4f0');R(17,9,1,1,'#fff');R(7,2,6,2,'#2a2a33');R(22,6,2,2,'#e2574c')},
 bandage:(R,E)=>{E(16,17,11,10,'#e8e4dc');E(16,17,9,8,'#ffffff');E(16,17,4,4,'#d8d0c4');E(16,17,2,2,'#b8b0a4');R(24,22,6,5,'#ffffff');R(13,4,6,2,'#e2574c');R(15,2,2,6,'#e2574c')},
 antiseptic:(R,E)=>{R(9,9,14,20,'#f4f1e8');R(9,9,3,20,'#ffffff');R(20,9,3,20,'#d4cfc2');R(12,3,8,6,'#3a7ac0');R(13,3,3,2,'#6aa4e0');R(11,14,10,8,'#e2574c');R(15,15,2,6,'#ffffff');R(13,17,6,2,'#ffffff')},
 nuts:(R,E)=>{[[10,20],[21,19],[15,11]].forEach(([a,b])=>{E(a,b,6,6,'#a8682e');E(a-1,b+1,5,5,'#c98a45');E(a-2,b-2,2,2,'#e0aa66');R(a-6,b-6,13,3,'#7a4a22');R(a-1,b-8,2,3,'#5a3418')})},
 apple:(R,E)=>{E(16,18,10,9,'#d63b3a');E(13,15,5,5,'#f05a4a');R(10,12,2,2,'#ffb0a0');R(15,4,2,7,'#5a3418');E(21,7,4,2,'#5fa548');R(19,6,3,1,'#8ccc6a')},
 cone:(R,E)=>{E(16,18,8,11,'#7a4a22');for(let r=0;r<6;r++)for(let k=-2;k<=2;k++){const a=16+k*3+(r%2?1:-1),b=9+r*3;R(a-1,b,3,2,'#b07a40');R(a-1,b,3,1,'#d09a5a')}R(15,3,2,4,'#5a3418')},
 berries:(R,E)=>{[[10,20,'#c9283a'],[18,22,'#c9283a'],[14,13,'#2f3a8a'],[22,14,'#c9283a'],[7,12,'#2f3a8a']].forEach(([a,b,c])=>{E(a,b,4,4,c);R(a-2,b-2,2,2,'#ffffff88')});R(13,4,8,2,'#4f9a45');R(15,6,2,3,'#4f9a45')},
 bottle:(R,E)=>{R(4,12,18,10,'#2f8a5a');R(4,12,18,2,'#7fd6a6');R(8,16,8,2,'#f5e663');R(22,14,5,6,'#2d7a52');R(27,15,3,4,'#d8d8d8')},
 can:(R,E)=>{R(9,6,14,22,'#d9443a');R(9,6,14,2,'#e8e8e8');R(9,26,14,2,'#a8302a');R(10,9,2,16,'#f07a6c');R(12,14,8,5,'#ffffff')},
 pbag:(R,E)=>{E(16,20,12,8,'#e6ecef');R(8,8,3,8,'#e6ecef');R(21,8,3,8,'#e6ecef');R(12,17,8,4,'#e2574c');R(8,24,16,1,'#c3cdd2')},
 paper:(R,E)=>{E(16,17,10,7,'#f4f1e8');R(9,15,14,1,'#b8b4a8');R(11,19,10,1,'#b8b4a8')},
};
const ICONS={};
function iconURL(k){if(!ICONS[k]){const d=ICONDRAW[k];let c;if(d)c=makeIcon(d);else{const s=itemS(k);c=mk(32,32);const x=c.getContext('2d');x.imageSmoothingEnabled=false;const sc=Math.min(2,Math.floor(30/Math.max(s.width,s.height))||1);x.drawImage(s,16-s.width*sc/2,16-s.height*sc/2,s.width*sc,s.height*sc)}ICONS[k]=c.toDataURL()}return ICONS[k]}

