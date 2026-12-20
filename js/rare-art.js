/* Рисунки выдры и лисы в лесу, пузырьки, мячик, башмачок, лапка и носик */
'use strict';
/* ---------- otter ---------- */
const OC={B:'#7d5638',D:'#5a3b25',F:'#664529',L:'#a67c56',C:'#e6d2ab',K:'#17100b',N:'#33201a',O:'#2c1a10',W:'#bfe4f6'};
function otHead(b,x,y,o){const c=OC;o=o||{};b.e(x-2.6,y-2.8,1.3,1.3,c.D);b.e(x,y,4.4,3.7,c.B);b.e(x+2.4,y+1.2,2.9,2.1,c.C);b.e(x+.4,y+2.6,2.6,1.3,c.C);
 b.r(x+4,y-.6,2,2,c.N);if(o.shut){b.r(x+.2,y-1,2,1,c.K)}else{b.p(x+1.2,y-1.4,c.K);b.p(x+1.2,y-.4,c.K)}
 b.p(x+3,y+2,c.L);if(o.open){b.r(x+3,y+2.4,2,1,'#8c2f2a')}}
function otTail(b,p){p.forEach(([x,y,r],i)=>b.e(x,y,r+.6,r,i<2?OC.D:OC.B))}
function otterS(pose,ph){return spr('ot'+pose+ph,()=>{const c=OC;let b;
 const leg=(x,y,s,far)=>{b.r(x+s,y,3,3,far?c.F:c.D);b.r(x+s,y+3,4,1,far?c.F:c.L)};
 if(pose==='walk'||pose==='eat'||pose==='shake'){b=new PB(42,19);const sw=pose==='walk'?(ph%2?1:-1):0,low=pose==='eat'?(ph%2?3:2):0,w=pose==='shake'?(ph%2?1:-1):0;
  leg(13,14,-sw,1);leg(26,14,sw,1);otTail(b,[[3,15.5-w,1.4],[6.4,14.4-w,1.9],[9.8,12.8,2.4],[12.4,11.5,2.9]]);
  b.e(19,10+(ph%2&&pose==='walk'?-.4:0),9,4.6,c.B);b.e(27.4,8.8+low*.4,4.6,3.9,c.B);b.map((x,y,k)=>k===c.B&&y>=12.4&&x>11?c.L:k);b.e(18,7.4,6,1.1,c.F);
  leg(15,14,sw);leg(28,14,-sw);otHead(b,32.5+w,6.6+low*1.7,{open:pose==='eat'&&ph%2,shut:pose==='shake'});
  if(pose==='shake')for(const [x,y] of [[10,4],[16,1],[22,2],[28,0],[38,1],[6,9],[40,11]])b.p(x+w*2,y+(ph%2),c.W)}
 else if(pose==='sit'||pose==='sniff'){b=new PB(24,27);const u=ph%2&&pose==='sniff'?1:0;otTail(b,[[2.6,24,1.3],[5,24.2,1.7],[7.6,23.6,2.2]]);b.e(11,18.5,5.4,6.6,c.B);b.e(12,12,3.9,5,c.B);b.e(13.4,16.5,2.8,6.4,c.C);
  b.r(8,24,4,2,c.D);b.r(13,24,5,2,c.D);b.l(14,14,17,16,c.D,1);b.r(16,16,2,2,c.L);otHead(b,12.6,6.6-u)}
 else if(pose==='swim'){b=new PB(38,12);const u=ph%2;b.e(4,9.6,3,1.2,c.D);b.e(17,9,9,3.4-u*.4,c.B);b.e(17,7.4,6,1.2,c.L);otHead(b,28,6.4-u*.5);b.map((x,y,k)=>y>=11?0:k)}
 else if(pose==='peek'){b=new PB(16,11);otHead(b,7,6.4);b.map((x,y,k)=>y>=10?0:k)}
 else if(pose==='float'){b=new PB(38,15);const u=ph%2;b.e(17,9.6,10.5,3.4,c.B);b.e(17,8.4,8.6,2.2,c.C);otHead(b,29,7.4);b.e(5,9.4,3.6,1.5,c.D);b.l(20,8,22,4-u,c.D,1);b.l(24,8,24,4+u,c.D,1);b.r(22,3-u,2,2,c.L);b.r(24,3+u,2,2,c.L);b.l(10,8,9,5+u,c.D,1);b.l(13,8,12,5-u,c.D,1);b.map((x,y,k)=>y>=12?0:k)}
 else if(pose==='roll'){b=new PB(40,18);const u=ph%2;b.e(18,13,11,3.8,c.B);b.e(18,11.6,9,2.4,c.C);otHead(b,31,11.4,{shut:1,open:1});b.e(5,14,4,1.7,c.D);[[11,0],[14,1],[21,1],[24,0]].forEach(([x,q])=>{const s=q?u:1-u;b.l(x,11,x-1+s*2,6+s,c.D,1);b.r(x-1+s*2,5+s,2,2,c.L)})}
 else if(pose==='sun'){b=new PB(42,13);otTail(b,[[3,10.6,1.2],[6.4,10.4,1.6],[9.8,9.8,2]]);b.e(19,8.6,9.6,3.6,c.B);b.e(27,8.8,4.4,3,c.B);b.map((x,y,k)=>k===c.B&&y>=10.4&&x>9?c.L:k);b.r(26,11,7,1,c.D);otHead(b,32.4,8,{shut:1})}
 else if(pose==='slide'){b=new PB(38,32);for(let k=0;k<=30;k++){const f=k/30;b.e(4+f*24,5+f*17,k<9?1.4+k*.22:3.9,k<9?1.4+k*.22:3.7,c.B)}b.map((x,y,k)=>k===c.B&&(y-5)*24>(x-4)*17+60?c.L:k);b.l(24,24,31,27,c.D,1);b.r(31,27,3,2,c.L);b.l(11,12,8,15,c.D,1);otHead(b,29,19.6,{open:1})}
 b.out(c.O);return b.cv()})}

/* ---------- fox ---------- */
const FC={B:'#dd6f2b',D:'#b4521d',F:'#a0481a',L:'#f0964c',W:'#fbf1e2',K:'#20130e',G:'#402519',O:'#43200f'};
function foxHead(b,x,y,o){const c=FC;o=o||{};for(const [dx,far] of [[-3.4,1],[1,0]]){b.r(x+dx,y-5,3,3,far?c.D:c.B);b.r(x+dx+(far?0:.6),y-7,2,2,c.G);b.p(x+dx+1,y-8,c.G);if(!far)b.p(x+dx+1,y-4,'#e9b79c')}
 b.e(x,y,4.6,3.9,c.B);b.e(x+1.8,y+1.9,3.4,1.9,c.W);b.e(x+4.4,y+1.2,2.5,1.4,c.B);b.r(x+3,y+2,4,1,c.W);b.r(x+6,y+.2,2,2,c.K);
 if(o.shut)b.r(x+.4,y-.6,2,1,c.K);else{b.p(x+1.4,y-1.2,c.K);b.p(x+1.4,y-.2,c.K);b.p(x+.4,y-1.2,'#f7d07a')}if(o.open)b.r(x+3,y+3,3,1,'#8c2f2a')}
// p = points of the tail from the body to the tip
function foxTail(b,p){p.forEach(([x,y,r],i)=>b.e(x,y,r+.5,r,i>=p.length-2?FC.W:i%2?FC.L:FC.B))}
function foxScarf(b,x,y){b.r(x-3,y,7,2,'#3a7ac0');b.r(x-2,y+2,4,2,'#3a7ac0');b.p(x-1,y+4,'#3a7ac0');b.p(x-1,y+1,'#ffffff');b.p(x+2,y,'#ffffff')}
function foxS(pose,ph,scarf){return spr('fx'+pose+ph+(scarf?'s':''),()=>{const c=FC;let b;
 const leg=(x,y,s,far,h)=>{b.l(x,y,x+s,y+h-3,far?c.F:c.D,1);b.r(x+s,y+h-3,2,3,c.G);b.r(x+s,y+h-1,3,1,c.G)};
 if(pose==='walk'||pose==='run'||pose==='sniff'||pose==='eat'){b=new PB(48,28);const go=pose==='walk'||pose==='run',sw=go?(ph%2?1:-1)*(pose==='run'?3:1.4):0,up=pose==='run'&&ph%2?-1:0,lowH=pose==='sniff'?6+(ph%2):pose==='eat'?8+(ph%2):0;
  leg(17,16+up,-sw,1,10);leg(30,16+up,sw,1,10);
  foxTail(b,pose==='run'?[[14,12+up,2.6],[11,12+up,3.2],[8,12.4+up,3.4],[5,13+up,2.9],[2.6,13.4+up,1.8]]:[[14,13,2.6],[11.4,14.6,3.2],[8.6,16.4,3.4],[5.8,18,2.9],[3.4,19.2,1.8]]);
  b.e(18,13+up,5,4.5,c.B);b.e(24,12.8+up,8,4.1,c.B);b.e(30.5,12.4+up+lowH*.15,4.2,4.5,c.B);b.map((x,y,k)=>k===c.B&&y>=15.4+up&&x>15?c.L:k);b.e(33,14.4+up,2.2,3,c.W);b.e(23,9.8+up,7,1,c.D);
  leg(19,16+up,sw,0,10);leg(32,16+up,-sw,0,10);const hx=36+(lowH?1:0),hy=8.6+up+lowH*1.5;if(scarf)foxScarf(b,33,hy+3);foxHead(b,hx,hy,{open:pose==='eat'&&ph%2})}
 else if(pose==='sit'||pose==='gift'){b=new PB(32,31);foxTail(b,[[9,26,3],[5.6,26.4,3.3],[3.4,23.6,3.1],[3.4,20.2,2.6],[4.8,17.6,1.7]]);b.e(13,22,6.2,6.2,c.B);b.e(17,16.6,4.3,7.2,c.B);b.e(19.4,17.4,2.5,5.4,c.W);b.l(16,20,16,27,c.D,1);b.r(16,27,3,2,c.G);b.l(20,20,20,27,c.B,1);b.r(20,27,3,2,c.G);if(scarf)foxScarf(b,18,12);foxHead(b,19,7.8)}
 else if(pose==='rest'){b=new PB(34,17);b.e(16,10,10,5.4,c.B);b.e(15,7.6,7,2.2,c.L);foxTail(b,[[6,13,2.6],[10,14,2.8],[14.4,14.4,2.8],[19,14.4,2.4],[22.6,14,1.7]]);if(scarf)foxScarf(b,22,10);foxHead(b,25,9.6,{shut:1})}
 else if(pose==='play'){b=new PB(48,30);const j=ph%2;if(!j){foxTail(b,[[12,9,2.6],[10,6.6,3],[8,4.6,3],[5.6,3.6,2.4],[3.6,3.6,1.6]]);leg(15,13,-1,1,12);b.e(17,12.4,5.4,4.8,c.B);b.e(24,15.4,7,3.8,c.B);b.e(30,18,4.4,3.8,c.B);b.map((x,y,k)=>k===c.B&&y>=17.6&&x>14?c.L:k);leg(18,14,0,0,12);b.l(30,20,36,24,c.D,1);b.r(36,23,4,2,c.G);b.l(33,20,39,22,c.B,1);if(scarf)foxScarf(b,33,17);foxHead(b,36,14.6,{open:1})}
  else{foxTail(b,[[13,15,2.6],[10.4,17,3],[8,19.6,3],[6,22,2.4],[4.6,24,1.6]]);leg(16,18,-2,1,9);b.e(18,15.6,5.2,4.6,c.B);b.e(25,12.4,7,4,c.B);b.e(30.4,9.6,4.2,4.4,c.B);b.map((x,y,k)=>k===c.B&&y>=16&&x>14?c.L:k);leg(20,18,2,0,9);b.l(31,12,38,12,c.D,1);b.r(38,12,3,2,c.G);b.l(32,10,39,8,c.B,1);b.r(39,7,3,2,c.G);if(scarf)foxScarf(b,32,8);foxHead(b,35,5.8+2.4,{open:1})}}
 else{b=new PB(40,17);const u=ph%2;foxTail(b,[[9,12,2.8],[6.4,12.6,3],[4,12.6,2.2],[2.4,12.6,1.4]]);b.e(19,12,9.6,3.8,c.B);b.e(19,10.4,7.6,2.2,c.W);[[12,0],[15,1],[22,1],[25,0]].forEach(([x,q])=>{const s=q?u:1-u;b.l(x,10,x-1+s*2,5+s,c.D,1);b.r(x-1+s*2,3+s,2,3,c.G)});foxHead(b,31,10.4,{shut:1,open:1})}
 b.out(c.O);return b.cv()})}
// muzzle that sniffs the air from behind a tree: 0…3 lift a little
function foxNoseS(ph){return spr('fxnose'+ph,()=>{const c=FC,b=new PB(17,12),u=ph%3===1?1:0,w=ph%4===3?1:0;b.e(3.6,6.4,4.2,4.4,c.B);b.r(1,1,3,3,c.B);b.r(2,0,2,2,c.G);b.e(7.6,7.6-u,3.8,2.6,c.B);b.e(7.4,9-u,3.8,1.6,c.W);b.r(10+w,6-u,3,3,c.K);b.p(11+w,6-u,'#6d5a52');b.p(5,5,c.K);b.p(5,6,c.K);b.p(4,5,'#f7d07a');if(ph%2){b.p(15,5-u,'#f4ead2');b.p(16,7-u,'#f4ead2')}b.out(c.O);return b.cv()})}
function foxPawS(){return spr('fxpaw',()=>{const c=FC,b=new PB(9,7);b.e(4,3.4,3.2,2.4,c.G);b.p(6,5,c.K);b.p(4,6,c.K);b.p(2,5,c.K);b.p(7,4,c.K);b.out(c.O);return b.cv()})}

/* ---------- beach ball (f turns it), bubbles ---------- */
function ballS(f){f=((f%6)+6)%6;return spr('ball'+f,()=>{const b=new PB(13,13),col=['#e2574c','#ffffff','#ffd24a','#ffffff','#3f8fdc','#ffffff'];
 b.e(6.5,6.5,5,5,(x,y)=>{const a=Math.atan2(y-5,x-5.5)+f*1.047+Math.hypot(x-5.5,y-5)*.06;return col[((Math.floor(a/1.047)%6)+6)%6]});b.e(5.6,4.8,1.2,1.2,'#fff6dc');b.map((x,y,k)=>(x+y>16&&k==='#ffffff')?'#d5dde2':k);b.out('#3a2614');return b.cv()})}
function drawBubbles(g,x,y,seed){for(let k=0;k<7;k++){const p=(nowS*.55+k*.37+seed)%1,dx=Math.round(Math.sin(k*2.4+seed*7)*(5+k)),r=p<.25?1:p<.85?2:3;if(p>.94)continue;
  const X=Math.round(x+dx+Math.sin(nowS*3+k)*1),Y=Math.round(y+(k%3)*2-p*4);g.globalAlpha=p>.85?.6:.95;g.fillStyle='#e9f8ff';if(p>.85){g.fillRect(X-2,Y-2,1,1);g.fillRect(X+3,Y-2,1,1);g.fillRect(X-2,Y+2,1,1);g.fillRect(X+3,Y+2,1,1);continue}
  g.fillRect(X-r+1,Y-r,r*2-1,1);g.fillRect(X-r+1,Y+r,r*2-1,1);g.fillRect(X-r,Y-r+1,1,r*2-1);g.fillRect(X+r,Y-r+1,1,r*2-1);g.fillStyle='rgba(190,230,250,.55)';g.fillRect(X-r+1,Y-r+1,r*2-1,r*2-1);g.fillStyle='#ffffff';g.fillRect(X-r+1,Y-r+1,1,1)}g.globalAlpha=1}
// rings on the water round a swimming animal
function drawRipple(g,x,y,w){const k=(nowS*.8)%1;g.fillStyle='#bfe2f6';for(const [f,a] of [[.5+k*.5,.7*(1-k)],[.5,.55]]){const r=w*f;g.globalAlpha=a;for(let q=0;q<18;q++){const t=q/18*6.283;if(q%6<4)g.fillRect(Math.round(x+Math.cos(t)*r),Math.round(y+Math.sin(t)*r*.36),2,1)}}g.globalAlpha=1}
// arm between the tree and the paw
function drawPawArm(g,x0,y0,x1,y1){const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)));for(const [c,w] of [[FC.O,3],[FC.B,2]]){g.fillStyle=c;for(let k=0;k<=n;k++){const f=k/n,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f-Math.sin(f*3.14)*5;g.fillRect(Math.round(x-w+1),Math.round(y-w+1),w*2-1,w*2-1)}}}
