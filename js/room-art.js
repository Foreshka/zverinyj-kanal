/* Рисунок комнаты: стены, мебель и её места (LAY) */
'use strict';
// Isometric hero room mockup renderer
const LAY={map:.25,shelf:4.4,pet:[10.6,8.6],ward:8.72}; // places along the door wall (j) and the pet bed
function renderRoom(TH,opts={}){
  const hh=TH/2, vs=Math.sqrt(1-(TH/32)**2)/0.866;
  const NI=12,NJ=10,WH=Math.round(78*vs);
  const W=480,H=270;const OX=Math.round(W/2+(NI-NJ)*-8)+0, OY=Math.round((H-(NI+NJ)*hh-WH)/2+WH)+6;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
  const img=ctx.createImageData(W,H),D=img.data;
  const S=(i,j,z=0)=>[OX+(i-j)*16,OY+(i+j)*hh-z*vs];
  const put=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const o=(y*W+x)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255};
  const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
  const h2=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  // background
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)put(x,y,hx(((x>>2)+(y>>2))%2?'#2a1d16':'#2d2018'));
  // walls + floor per pixel
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    // floor
    const a=(x-OX)/16,b=(y-OY)/hh;const i=(a+b)/2,j=(b-a)/2;
    if(i>=0&&j>=0&&i<=NI&&j<=NJ){const plank=Math.floor(j*2);const seam=((i+plank*1.7)%3.2)<.07;
      let c=hx(plank%2?'#e3b77e':'#d9ab70');if(h2(x>>1,y)>.85)c=c.map(v=>v-12);if((j*2)%1<.07||seam)c=hx('#b0804c');
      // light patch from window
      put(x,y,c);continue}
    // left-back wall (j=0 plane): x=OX+i*16
    {const i2=(x-OX)/16;const z=(OY+i2*hh-y)/vs;if(i2>=0&&i2<=NI&&z>=0&&z<=WH/vs){let c=hx(Math.floor(i2*4)%2?'#e9d3a8':'#e2c99a');if(z<6)c=hx(z<1.2?'#5a3a22':'#8a5a32');if(z>WH/vs-3)c=hx('#a87a4c');put(x,y,c);continue}}
    {const j2=(OX-x)/16;const z=(OY+j2*hh-y)/vs;if(j2>=0&&j2<=NJ&&z>=0&&z<=WH/vs){let c=hx(Math.floor(j2*4)%2?'#d6be90':'#cfb586');if(z<6)c=hx(z<1.2?'#4a3020':'#7a4e2a');if(z>WH/vs-3)c=hx('#96693e');put(x,y,c);continue}}
  }
  ctx.putImageData(img,0,0);
  // ---------- helpers ----------
  const poly=(pts,col)=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
    ctx.fillStyle=col;for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){const px=x+.5,py=y+.5;let ins=false;
      for(let k=0,l=pts.length-1;k<pts.length;l=k++){const [xi,yi]=pts[k],[xj,yj]=pts[l];if(((yi>py)!=(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi))ins=!ins}
      if(ins)ctx.fillRect(x,y,1,1)}};
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const P=(x,y,c)=>R(x,y,1,1,c);
  // box: i0,j0,wi,wj,z0,h, [top,left,right]
  function box(i0,j0,wi,wj,z0,h,c){const t=z0+h;
    poly([S(i0,j0+wj,z0),S(i0+wi,j0+wj,z0),S(i0+wi,j0+wj,t),S(i0,j0+wj,t)],c[1]);
    poly([S(i0+wi,j0,z0),S(i0+wi,j0+wj,z0),S(i0+wi,j0+wj,t),S(i0+wi,j0,t)],c[2]);
    poly([S(i0,j0,t),S(i0+wi,j0,t),S(i0+wi,j0+wj,t),S(i0,j0+wj,t)],c[0]);
    const ol=c[3]||'#2a1a10';const ln=(a,b)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),1);for(let k=0;k<=n;k++)R(Math.round(a[0]+(b[0]-a[0])*k/n-.5),Math.round(a[1]+(b[1]-a[1])*k/n-.5),1,1,ol)};
    const A=S(i0,j0,t),B=S(i0+wi,j0,t),C=S(i0+wi,j0+wj,t),Dd=S(i0,j0+wj,t),E=S(i0,j0+wj,z0),F=S(i0+wi,j0+wj,z0),G=S(i0+wi,j0,z0);
    if(h>2){ln(A,B);ln(B,G);ln(G,F);ln(F,E);ln(E,Dd);ln(Dd,A);ln(C,F)}}
  const wallL=(i0,i1,z0,z1,col)=>poly([S(i0,0,z0),S(i1,0,z0),S(i1,0,z1),S(i0,0,z1)],col); // on j=0 wall
  const wallR=(j0,j1,z0,z1,col)=>poly([S(0,j0,z0),S(0,j1,z0),S(0,j1,z1),S(0,j0,z1)],col); // on i=0 wall
  const floorQ=(i0,j0,wi,wj,col)=>poly([S(i0,j0),S(i0+wi,j0),S(i0+wi,j0+wj),S(i0,j0+wj)],col);

  // ---------- wall decorations ----------
  // window (left wall)
  wallL(6,9.4,30,66,'#6b3f22');wallL(6.2,9.2,32,64,'#9fd4f0');wallL(6.2,9.2,32,40,'#7fbf6a');wallL(6.2,9.2,40,46,'#5aa646');
  wallL(7.6,7.8,32,64,'#6b3f22');wallL(6.2,9.2,47.5,49,'#6b3f22');
  for(let k=0;k<6;k++){const [x,y]=S(6.6+k*.45,0,56+((k*7)%5));P(x,y,'#ffffff')}
  wallL(5.5,6.2,24,70,'#d9574c');wallL(9.2,9.9,24,70,'#d9574c');wallL(5.5,9.9,68,71,'#6b3f22');
  // wall map (right wall) - biome switcher
  const mj=LAY.map-3,wallM=(a,b,z0,z1,c)=>wallR(a+mj,b+mj,z0,z1,c);wallM(3.0,6.0,28,62,'#6b3f22');wallM(3.15,5.85,29.5,60.5,'#f1dfb0');
  wallM(3.4,4.5,34,48,'#5aa646');wallM(4.6,5.5,40,54,'#4391cf');wallM(3.5,4.4,50,57,'#3f8233');wallM(4.7,5.6,32,38,'#e3cf8f');
  {const [x,y]=S(0,3.9+mj,42);R(x-1,y,3,3,'#e2574c');const [x2,y2]=S(0,5.0+mj,46);R(x2-1,y2,3,3,'#ffd36b');const [x3,y3]=S(0,5.2+mj,35);R(x3-1,y3,3,3,'#7a7a7a')}
  // photos of animals (left wall, above desk)
  [[1.3,2.3,50,62,'#9fcf86'],[2.6,3.4,52,62,'#f3c999'],[3.7,4.5,50,61,'#bcd9f0']].forEach(([a,b,z0,z1,c])=>{wallL(a,b,z0,z1,'#ffffff');wallL(a+.12,b-.12,z0+2,z1-2,c)});
  {const [x,y]=S(1.8,0,56);R(x-2,y-1,4,3,'#c9662a');const [x2,y2]=S(3.0,0,57);R(x2-2,y2-1,4,2,'#5a4330');const [x3,y3]=S(4.1,0,55);R(x3-2,y3,4,2,'#7a5638')}
  // door (right wall) -> shop
  wallR(6.6,8.6,0,58,'#4a2a15');wallR(6.75,8.45,0,55,'#a0643a');wallR(6.95,8.25,30,51,'#8a5230');wallR(6.95,8.25,6,26,'#8a5230');
  {const [x,y]=S(0,8.1,28);R(x-1,y,3,3,'#ffd36b');P(x,y,'#fff6c8')}
  {const [x,y]=S(0,7.6,64);R(x-13,y-6,26,9,'#fbefd2');R(x-13,y+2,26,1,'#6b3f22');const g=[x-3,y-4];R(g[0],g[1],7,5,'#ffd36b');R(g[0]+1,g[1]+1,5,3,'#f0b030');P(g[0]+3,g[1]+2,'#ffd36b')}

  // ---------- floor items ----------
  // rug
  floorQ(3.6,3.6,4.6,3.6,'#a8423a');floorQ(3.9,3.9,4.0,3.0,'#d9574c');floorQ(4.6,4.6,2.6,1.6,'#f0b060');floorQ(5.2,5.1,1.4,0.6,'#d9574c');
  const items=[];
  const add=(d,f)=>items.push({d,f});
  // desk + computer (against left wall)
  add(1.6,()=>{box(1.0,0.15,3.2,1.5,0,20,['#f4eee2','#cfc4b0','#b3a690']);
    box(2.0,0.3,1.4,0.25,20,15,['#3a3a44','#2a2a33','#1e1e26']);
    poly([S(2.05,0.56,22),S(3.35,0.56,22),S(3.35,0.56,34),S(2.05,0.56,34)],'#3d7fc4');
    poly([S(2.3,0.56,25),S(2.9,0.56,25),S(2.9,0.56,31),S(2.3,0.56,31)],'#7fc4f0');
    {const [x,y]=S(2.65,0.56,28.5);R(x-1,y-2,1,4,'#ffffff');R(x,y-1,1,2,'#ffffff');R(x+1,y,1,1,'#ffffff')}
    box(2.5,0.9,.9,.4,20,1,['#d8d8d8','#a0a0a0','#909090']);
    box(3.6,0.5,.4,.3,20,7,['#e8e0d0','#c8c0b0','#b0a898']); // mug-ish speaker
  });
  // chair
  add(4.3,()=>{box(2.3,2.1,1.0,1.0,0,10,['#e2574c','#a8302a','#c0403a']);box(2.3,2.92,1.0,.18,10,14,['#e2574c','#a8302a','#c0403a'])});
  // bookshelf against right wall
  add(5.2,()=>{const sj=LAY.shelf;box(0.1,sj,0.8,1.9,0,50,['#5a3418','#3e2210','#6b3f22']);
    for(let s=0;s<4;s++){const z=6+s*11;for(let k=0;k<7;k++){const j=sj+.12+k*.24;const cols=['#e2574c','#5fa548','#4391cf','#ffd36b','#b48af0','#f29bc4','#6b3f22'];
      poly([S(0.9,j,z),S(0.9,j+.18,z),S(0.9,j+.18,z+8-(k%3)),S(0.9,j,z+8-(k%3))],cols[(k+s*2)%7])}
      poly([S(0.9,sj,z-1),S(0.9,sj+1.9,z-1),S(0.9,sj+1.9,z),S(0.9,sj,z)],'#2a1608')}});
  // bed (against left wall, under window)
  add(9.6,()=>{box(7.0,0.15,4.6,2.4,0,8,['#8a5230','#6b3f22','#5a3418']);box(7.0,0.15,0.3,2.4,0,20,['#a0643a','#7a4a28','#6b3f22']);
    box(7.3,0.2,4.2,2.3,8,4,['#f4efe4','#d8d0c0','#c8c0b0']);box(7.45,0.4,1.1,1.9,12,3,['#ffffff','#e0dcd4','#d0ccc4']);
    box(8.7,0.2,2.8,2.32,12,2,['#4391cf','#2f6ea6','#3479b3']);
    for(let k=0;k<4;k++){const [x,y]=S(9.1+k*.6,1.3,14);R(x,y,3,1,'#9fd4f0')}});
  // pet bed (round cushion)
  add(19,()=>{const [x,y]=S(...LAY.pet).map(Math.round);const ry=v=>Math.max(2,Math.round(v*TH/32));
    const E=(cx,cy,rx,r2,c)=>{ctx.fillStyle=c;for(let dy=-r2;dy<=r2;dy++){const w=Math.floor(rx*Math.sqrt(1-(dy/r2)**2)+.3);ctx.fillRect(cx-w,cy+dy,2*w+1,1)}};
    E(x,y,18,ry(18)+1,'#5a3418');E(x,y-3,18,ry(18),'#c0603a');E(x,y-5,15,ry(15),'#e8a060');E(x,y-5,11,ry(11),'#fbe0b0');
    // sleeping kitten placeholder
    if(!opts.game){E(x+1,y-8,6,3,'#7a7a80');E(x-5,y-9,3,3,'#8a8a90');P(x-7,y-12,'#7a7a80');P(x-4,y-12,'#7a7a80');P(x-6,y-9,'#2a2a2a');P(x-4,y-9,'#2a2a2a');R(x+6,y-7,4,1,'#6a6a70')}});
  // plant in corner by door
  add(14.6,()=>{box(11.1,3.3,0.7,0.7,0,9,['#5a3418','#c0603a','#a0512e']);const [x,y]=S(11.45,3.65,9);
    for(let k=0;k<14;k++){const a=-Math.PI/2+(k-6.5)*.22,l=8+(k%4)*3;for(let t=0;t<l;t++)P(x+Math.cos(a)*t,y+Math.sin(a)*t*.9,t>l-3?'#7cc25e':k%2?'#3f8a3a':'#56a447')}});
  // wardrobe in the corner by the door
  add(10.2,()=>{const j=LAY.ward;box(0.1,j,0.9,1.25,0,50,['#b8814e','#6f4526','#95633a']);const f=(a,b,z0,z1,c)=>poly([S(1.0,j+a,z0),S(1.0,j+b,z0),S(1.0,j+b,z1),S(1.0,j+a,z1)],c);
    f(.08,.58,4,46,'#a9733f');f(.67,1.17,4,46,'#a9733f');f(.16,.5,27,43,'#7f5230');f(.75,1.09,27,43,'#7f5230');f(.16,.5,7,23,'#7f5230');f(.75,1.09,7,23,'#7f5230');
    for(const a of [.53,.72]){const [x,y]=S(1.0,j+a,25);R(x-1,y-1,2,3,'#ffd36b')}});
  // floor lamp
  add(5.3,()=>{const [x,y]=S(4.8,0.6);R(x-3,y-1,7,2,'#3a2a20');R(x,y-40,1,40,'#3a2a20');for(let r=0;r<8;r++)R(x-3-Math.floor(r/2),y-48+r,7+Math.floor(r/2)*2,1,r%2?'#ffd36b':'#f0c050');ctx.globalAlpha=.18;for(let r=0;r<16;r++)R(x-8-r,y-40+r*2,16+r*2,2,'#fff2a0');ctx.globalAlpha=1});
  // hero (more detailed placeholder): blogger with camera
  if(!opts.game)add(7.2,()=>{const [x0,y]=S(3.6,3.6);const x=x0;const O='#2a1a10';
    ctx.globalAlpha=.3;ctx.fillStyle='#000';ctx.fillRect(x-8,y-1,17,3);ctx.globalAlpha=1;
    // shoes
    R(x-6,y-3,6,3,O);R(x+1,y-3,6,3,O);R(x-5,y-3,4,1,'#e2574c');R(x+2,y-3,4,1,'#e2574c');R(x-5,y-1,5,1,'#f4f1e8');R(x+2,y-1,5,1,'#f4f1e8');
    // legs (jeans)
    R(x-5,y-15,11,12,O);R(x-4,y-15,4,12,'#3d5a8a');R(x+1,y-15,4,12,'#2f4870');R(x-3,y-14,1,9,'#5a78a8');R(x,y-10,1,7,'#24385a');R(x-4,y-5,4,1,'#2f4870');R(x+1,y-5,4,1,'#24385a');
    // belt
    R(x-5,y-16,11,2,'#4a2a15');R(x,y-16,2,2,'#ffd36b');
    // torso hoodie
    R(x-7,y-31,15,16,O);R(x-6,y-30,13,14,'#5fa548');R(x-6,y-30,3,14,'#78c25a');R(x+4,y-30,3,14,'#4a8a38');R(x-2,y-22,5,3,'#4a8a38');R(x-6,y-17,13,1,'#3f7a30');
    // collar / hood
    R(x-4,y-31,9,2,'#4a8a38');R(x-1,y-30,3,3,'#f0c8a0');R(x-2,y-28,1,4,'#f4f1e8');R(x+2,y-28,1,4,'#f4f1e8');
    // arms
    R(x-10,y-29,4,13,O);R(x-9,y-28,2,11,'#5fa548');R(x-9,y-18,2,3,'#f0c8a0');
    R(x+7,y-29,4,13,O);R(x+8,y-28,2,11,'#4a8a38');R(x+8,y-18,2,3,'#e0b890');
    // camera on strap
    for(let k=0;k<7;k++){P(x-5+k,y-30+k,'#2a2a30');}
    R(x+1,y-25,7,5,O);R(x+2,y-24,5,3,'#3a3a44');R(x+3,y-24,2,2,'#9fd4f0');P(x+3,y-24,'#ffffff');R(x+6,y-26,1,1,'#e2574c');
    // head
    R(x-6,y-44,13,13,O);R(x-5,y-43,11,11,'#f0c8a0');R(x+4,y-42,2,9,'#e0b890');
    // ears
    R(x-7,y-39,2,3,'#e0b890');R(x+6,y-39,2,3,'#d8a880');
    // hair
    R(x-6,y-47,13,6,O);R(x-5,y-46,11,5,'#7a4a22');R(x-4,y-46,4,1,'#9a6a3a');R(x-6,y-42,2,4,'#7a4a22');R(x+5,y-42,2,3,'#6b3f1c');R(x-3,y-42,3,1,'#7a4a22');R(x+1,y-42,2,1,'#6b3f1c');P(x-1,y-48,'#7a4a22');P(x,y-49,'#7a4a22');
    // eyes
    R(x-3,y-39,2,2,'#ffffff');R(x+2,y-39,2,2,'#ffffff');P(x-2,y-39,'#2a1a10');P(x+3,y-39,'#2a1a10');P(x-2,y-38,'#3a5a8a');P(x+3,y-38,'#3a5a8a');
    R(x-3,y-41,2,1,'#5a3418');R(x+2,y-41,2,1,'#5a3418');
    // nose, blush, smile
    P(x,y-37,'#d8a880');R(x-4,y-36,2,1,'#f0a090');R(x+3,y-36,2,1,'#f0a090');R(x-1,y-35,3,1,'#a8483a');P(x-2,y-36,'#a8483a');P(x+2,y-36,'#a8483a');
  });
  items.sort((a,b)=>a.d-b.d).forEach(o=>o.f());
  return {canvas:cv,S,OX,OY,hh,vs};
}

