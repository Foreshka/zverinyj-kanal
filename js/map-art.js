/* Рисунок леса: земля, деревья, камни, стоянка и где что стоит */
'use strict';
// Procedural isometric pixel-art biome renderer for mockups.
// render(TH) -> {canvas, toScreen, N, OX, OY}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y){let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const s=t=>t*t*(3-2*t);
  const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);const u=s(xf),v=s(yf);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y){return vnoise(x,y)*.6+vnoise(x*2.1+7,y*2.1+3)*.3+vnoise(x*4.3+1,y*4.3+9)*.1}
function hex(c){return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}

const N=44,N0=36; // размер карты; N0 — старый размер: внутри него всё стоит там же, где раньше
// ---------- terrain ----------
function inPlateau(i,j){ if(i<0||j<0)return false; const n=(fbm(i*.35,j*.35)-.5)*3.2; return (i/11)**2+(j/13)**2 < 1 + n*.12 && i<12.5 && j<14.5 }
const POND=[24.5,10],LOG={a:[18.1,10.1],b:[21.9,10.1],h:17}; // пруд и бревно-горка: верхний конец, нижний конец в воде, высота
function pondD(i,j,old){const n=(fbm(i*.5+20,j*.5)-.5)*.45;return Math.hypot((i-POND[0])/(old?4.6:5.4),(j-POND[1])/(old?3.4:4.1))+n}
function streamD(i,j){ if(i<26)return 9; const c=10.5+1.6*Math.sin(i*.45)+(i-26)*.25; return Math.abs(j-c)/ (0.55+ (fbm(i*.6,5)-.5)*.3) }
const MC=[1.6,33.4],MTN=[1.9,35]; // каменный холм с пещерой и место рисунка скалы
function inMound(i,j){ if(i<0||j<0)return false; const n=(fbm(i*.5+70,j*.5+30)-.5)*2.4; return Math.hypot((i-MC[0])/2.6,(j-MC[1])/2.4) < 1 + n*.15 }
const PATH=[[0,23],[5,22.5],[9,21],[13,18.5],[17,16.5],[19.5,15]];
const PATH2=[[13,18.5],[16,24],[20,28],[25,31],[30,33],[36,34]],PATH3=[[36,34],[40,35.5],[44,36]];
const GLADE=[37.4,22],DENS=[[39.4,29.6],[29.6,39.2],[12.6,39.4]]; // новая поляна и укрытия в новой части леса
function segD(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];let t=((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy);t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)}
function pathD(i,j,old){let d=99;for(const P of old?[PATH,PATH2]:[PATH,PATH2,PATH3])for(let k=0;k<P.length-1;k++)d=Math.min(d,segD(i,j,P[k],P[k+1]));return d+(fbm(i*.8+40,j*.8)-.5)*.5}
function terrain(i,j,old){
  if(inPlateau(i,j))return 'plat';
  if(inMound(i,j))return 'mound';
  const w=Math.min(pondD(i,j,old),streamD(i,j));
  if(w<1)return 'water';
  if(w<1.18)return 'sand';
  if(pathD(i,j,old)<.75)return 'path';
  if(!old&&Math.hypot(i-GLADE[0],j-GLADE[1])<3.2+(fbm(i*.9,j*.9)-.5)*2)return 'meadow';
  const m=fbm(i*.22+50,j*.22+11);
  if(m>.63)return 'meadow';
  if(m<.36)return 'dark';
  return 'grass';
}
const PAL={
  grass:['#4f9a3d','#5aa646','#64b04c','#478f37','#73bd57'],
  meadow:['#6cb24f','#78bd58','#83c561','#62a748','#94cf6c'],
  dark:['#3f8233','#46893a','#4d9140','#38762e','#579a45'],
  mound:['#7d8a70','#8a9680','#6e7a62','#9aa390','#6fa04e'],
  plat:['#64ad4b','#6fb853','#7ac25c','#5aa245','#86ca66'],
  path:['#b98b56','#c39660','#ad7f4c','#cfa36b','#a0733f'],
  sand:['#dcc489','#e5cf95','#d1b87b','#ecd9a3','#c9ad6f'],
  water:['#3b86c4','#4391cf','#3479b3','#5aa6dc','#2f6ea6'],
};

function render(TH,opts={}){
  const hh=TH/2, vs=Math.sqrt(1-(TH/32)**2)/0.866; // vertical scale vs 2:1
  const E=Math.round(22*vs); // cliff height px
  const E2=Math.round(30*vs);const PLATS=[{f:inPlateau,E,top:'plat'}];
  const OX=N*16+8, OY=56+E;
  const W=N*32+16, H=Math.ceil(N*TH)+OY+24;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  let ctx=cv.getContext('2d');const baseCtx=ctx;const GAME=!!opts.game;let CUR=null;const NESTS=[];
  const img=ctx.createImageData(W,H);const D=img.data;
  const toTile=(x,y)=>{const a=(x-OX)/16,b=(y-OY)/hh;return[(a+b)/2,(b-a)/2]};
  const toScreen=(i,j)=>[Math.round(OX+(i-j)*16),Math.round(OY+(i+j)*hh)];
  const bg=hex('#1d3a1b'),bg2=hex('#24462100'.slice(0,7));
  function groundColor(t,i,j,x,y){
    const p=PAL[t];
    const blk=hash(x>>1,y)*.7+hash(x,y)*.3;
    const n=fbm(i*1.7,j*1.7);
    let k;
    if(t==='water'){
      const d=Math.min(pondD(i,j),streamD(i,j));
      if(d>.86)k=4; else { k = n>.55?1:0; const ripple=hash(Math.floor((x+ (y%7)*3)/6),y); if(y%5===0&&ripple>.86)k=3; if(d<.5&&k===0&&n<.4)k=2 }
      return hex(p[k]);
    }
    k = blk<.12?3 : blk>.9?4 : n>.58?2 : n<.42?0 : 1;
    if((t==='grass'||t==='meadow'||t==='dark'||t==='plat') && hash(x*3+1,y*7)>.965){k=4}
    if(t==='path'&&hash(x*5,y*3)>.97)return hex('#e2c08f');
    return hex(p[k]);
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const o=(y*W+x)*4;let c=null;
    for(const PL of PLATS){ if(c)break;
    const [ti,tj]=toTile(x,y+PL.E);
    if(PL.f(ti,tj)){ c=groundColor(PL.top,ti,tj,x,y); }
    else {
      for(let k=PL.E-1;k>=0;k--){const [fi,fj]=toTile(x,y+k); if(PL.f(fi,fj)){
          const left=!PL.f(fi,fj+.2), lip=PL.E-1-k;
          if(lip<2) c=hex(lip===0?(PL.rocky?'#5f7048':'#3d7a2c'):(PL.rocky?'#4a5838':'#2f5f24'));
          else { const band=((k+Math.floor(hash(Math.floor(x/5),k>>2)*3))>>2)%3;
            const base=PL.rocky?(left?['#8f949a','#7f858b','#9da3a8']:['#666b71','#5a5f65','#72777d']):(left?['#9a7f5e','#8a7052','#a88d6a']:['#73604a','#66543f','#7d6a52']);
            c=hex(base[band]); if(hash(x,y)>.93)c=c.map(v=>v-18);
            if(PL.rocky&&hash(Math.floor(x/3),Math.floor(k/3)+7)>.86)c=c.map(v=>v+20);
            if(k<2)c=c.map(v=>v-25) }
          break }}
    }}
    {
      if(!c){const [i,j]=toTile(x,y);
        if(i>=0&&j>=0&&i<N&&j<N){c=groundColor(terrain(i,j),i,j,x,y);
          // soft shadow at plateau foot
          const [si,sj]=[i-.6,j-.6]; if((inPlateau(si,sj)&&!inPlateau(i,j))||(inMound(si,sj)&&!inMound(i,j))) c=c.map(v=>v*.78|0);
          // dark vignette near map edge
          const e=Math.min(i,j,N-i,N-j); if(e<2.2){const f=.55+.45*(e/2.2);c=c.map(v=>v*f|0)}
        } else { c=bg; for(let k=1;k<=12;k++){const [ei,ej]=toTile(x,y-k); if(ei>=0&&ej>=0&&ei<N&&ej<N){const right=ei>ej; const base=right?[107,74,44]:[138,98,60]; c=k<3?[47,95,36]:base.map(v=>v-(hash(x>>1,(y-k)>>2)>.7?14:0)-((k>>2)%2?8:0)); break}} }}
    }
    D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255;
  }
  ctx.putImageData(img,0,0);

  // ---------- sprites ----------
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  const P=(x,y,c)=>R(x,y,1,1,c);
  const disc=(cx,cy,r,c)=>{ctx.fillStyle=c;for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy)+.35);ctx.fillRect(Math.round(cx-w),Math.round(cy+dy),2*w+1,1)}};
  const ell=(cx,cy,rx,ry,c)=>{ctx.fillStyle=c;for(let dy=-ry;dy<=ry;dy++){const w=Math.floor(rx*Math.sqrt(1-(dy/ry)**2)+.35);ctx.fillRect(Math.round(cx-w),Math.round(cy+dy),2*w+1,1)}};
  const shadow=(x,y,rx)=>{ctx.globalAlpha=.32;ell(x+2,y,rx,Math.max(1,Math.round(rx*TH/32)),'#10260c');ctx.globalAlpha=1};
  const SY=v=>Math.round(v*vs); // scale vertical sprite offsets

  const LEAF={oak:['#1f4a22','#2f6b2e','#3f8a3a','#56a447','#7cc25e'],linden:['#264f1a','#3a7426','#539a36','#73b84a','#9cd46a'],
    elm:['#163a24','#225234','#306a43','#428257','#5f9f70'],maple:['#4a2a10','#8a3418','#bf5422','#e07c34','#f5ac5a'],apple:['#1f4a22','#2f6b2e','#3f8a3a','#56a447','#7cc25e']};
  function line(x0,y0,x1,y1,w,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let t=0;t<=n;t++){const px=x0+(x1-x0)*t/n,py=y0+(y1-y0)*t/n;R(Math.round(px-w/2),Math.round(py-w/2),w,w,c)}}
  function cluster(cx,cy,r,pal,rnd,fruit){const bl=[[0,0,r],[-r*.6,SY(r*.3),r*.65],[r*.6,SY(r*.25),r*.68],[-r*.3,-SY(r*.5),r*.6],[r*.35,-SY(r*.45),r*.55]].map(b=>[cx+b[0],cy+b[1],Math.max(1,Math.round(b[2]))]);
    bl.forEach(b=>disc(b[0],b[1]+1,b[2]+1,pal[0]));bl.forEach(b=>disc(b[0],b[1],b[2],pal[1]));bl.forEach(b=>disc(b[0]-1,b[1]-1,Math.max(1,b[2]-2),pal[2]));bl.forEach(b=>disc(b[0]-2,b[1]-2,Math.max(1,b[2]-4),pal[3]));
    for(let k=0;k<r*1.3;k++){const a=rnd()*6.28,d=rnd()*r;P(cx+Math.cos(a)*d-2,cy+Math.sin(a)*d*.8-2,pal[4])}
    for(let k=0;k<r*.8;k++){const a=rnd()*6.28,d=rnd()*r;P(cx+Math.cos(a)*d+2,cy+Math.sin(a)*d*.8+2,pal[0])}
    if(fruit)for(let k=0;k<r*.6;k++){const px=cx+(rnd()-.5)*r*1.6,py=cy+(rnd()-.2)*r;R(px,py,2,2,'#d8443a');P(px,py,'#ff9a80')}}
  function birdhouse(x,y){R(x-4,y-7,9,9,'#2a1a10');R(x-3,y-6,7,7,'#c8935a');R(x+2,y-6,2,7,'#a0703f');R(x-1,y-4,2,2,'#2a1a10');P(x,y-1,'#6b3f22');
    for(let r=0;r<4;r++)R(x-5+r,y-8-r,11-2*r,1,r%2?'#a0512e':'#c0603a')}
  function nest(nx,ny,bird){ell(nx,ny+2,7,3,'#3a2414');ell(nx,ny+1,6,2,'#6b4a2b');R(nx-6,ny,13,1,'#8a6a40');P(nx-4,ny+2,'#a08050');P(nx+4,ny+1,'#a08050');
    if(bird){R(nx-2,ny-3,5,3,'#7a5638');R(nx-3,ny-4,2,2,'#7a5638');P(nx-3,ny-4,'#1a1a1a');R(nx-5,ny-3,2,1,'#e8a030');R(nx,ny-3,3,2,'#ffffff');P(nx+1,ny-3,'#e2574c');P(nx+1,ny-2,'#e2574c');
      if(opts.hint){for(let a=0;a<64;a++){if(a%4>1)continue;const t=a/64*6.283;P(nx+Math.cos(t)*11,ny-1+Math.sin(t)*8,'#fff2c4')}}}}
  // tall broadleaf tree with visible branches
  function broad(x,y,s,rnd,kind,extra={}){const pal=LEAF[kind]||LEAF.oak;const th=SY((26+rnd()*12)*s);shadow(x,y,Math.round(13*s));
    const tc=kind==='elm'?['#3a2a1e','#5a4330','#2a1c12']:['#4a3020','#7a5233','#3a2416'];
    const tw=Math.max(5,Math.round(5*s))|1,hw=tw>>1;R(x-hw,y-th,tw,th,tc[0]);R(x-hw+1,y-th,Math.max(2,hw),th,tc[1]);R(x+hw,y-th,1,th,tc[2]);R(x-hw-2,y-2,tw+4,2,tc[0]);P(x-4,y-3,tc[1]);P(x+4,y-3,tc[2]);
    const br=[];const n=2+Math.floor(rnd()*2.5);let dir=rnd()<.5?-1:1;
    for(let k=0;k<n;k++){const by=y-Math.round(th*(.42+.45*k/Math.max(1,n-1)));const L=(9+rnd()*7)*s;const ex=x+dir*L,ey=by-SY(L*.75);
      line(x,by,ex,ey,2,tc[0]);line(x+dir,by-1,ex,ey-1,1,tc[1]);
      // twig
      const tx=x+dir*L*.55,ty=by-SY(L*.4);line(tx,ty,tx+dir*3,ty-SY(5),1,tc[0]);
      br.push([ex,ey,Math.round((4.5+rnd()*2.5)*s),x+dir*L*.5,by-SY(L*.37)]);dir=-dir}
    // top fork
    line(x,y-th,x-3,y-th-SY(6),2,tc[0]);line(x,y-th,x+3,y-th-SY(7),2,tc[0]);
    if(extra.house){birdhouse(x,y-Math.round(th*.33))}
    if(extra.owl){const hy=y-Math.round(th*.42);ell(x,hy,3,4,'#1a1410');R(x-2,hy-2,5,4,'#8a6a48');R(x-2,hy-2,2,2,'#f5e0a0');R(x+1,hy-2,2,2,'#f5e0a0');P(x-1,hy-1,'#1a1410');P(x+2,hy-1,'#1a1410');P(x,hy,'#e8a030');R(x-1,hy-3,1,1,'#6a4a30');R(x+2,hy-3,1,1,'#6a4a30')}
    br.forEach(b=>cluster(b[0],b[1],b[2],pal,rnd,kind==='apple'));
    cluster(x,y-th-SY(6*s),Math.round((7+rnd()*2.5)*s),pal,rnd,kind==='apple');
    if(extra.nest){const b=br[0];const nx=Math.round(b[3]),ny=Math.round(b[4])-1;nest(nx,ny,!GAME);if(GAME)NESTS.push({i:CUR.i,j:CUR.j,x:nx,y:ny})}
    else if(extra.emptyNest&&br[1]){const b=br[1];nest(Math.round(b[3]),Math.round(b[4])-1,false)}
  }
  function snag(x,y,s,rnd){shadow(x,y,Math.round(8*s));const th=SY(30*s);R(x-2,y-th,5,th,'#6a5a4a');R(x-1,y-th,2,th,'#8a7a68');R(x+2,y-th,1,th,'#4a3e32');R(x-4,y-2,9,2,'#5a4a3a');
    ell(x,y-Math.round(th*.45),1,2,'#1e1610');
    for(let k=0;k<4;k++){const by=y-Math.round(th*(.5+k*.14)),d=k%2?1:-1,L=(6+rnd()*6)*s;line(x,by,x+d*L,by-SY(L*.8),k<2?2:1,'#6a5a4a');line(x+d*L*.6,by-SY(L*.5),x+d*L*.6+d*3,by-SY(L*.5)-4,1,'#6a5a4a')}
    line(x,y-th,x+2,y-th-SY(6),1,'#6a5a4a')}
  function pine(x,y,s,rnd,spruce){shadow(x,y,Math.round(8*s));const th=SY(7*s);R(x-1,y-th,3,th,'#4a3020');P(x+1,y-th,'#3a2416');
    const tiers=spruce?6:5,step=spruce?7:8;const pal=spruce?['#10301a','#1f5229','#173f22','#36703c']:['#173d1f','#2e6a35','#235630','#4b8f4a'];
    for(let t=0;t<tiers;t++){const ty=y-th-SY((t*step)*s)-1,hgt=SY(12*s),wb=Math.round(((spruce?10:12)-t*(spruce?1.5:2))*s);
      for(let r=0;r<hgt;r++){const w=Math.max(1,Math.round(wb*(r+1)/hgt));const yy=ty-hgt+r+1;
        R(x-w-1,yy,2*w+3,1,pal[0]);R(x-w,yy,w+1,1,pal[1]);R(x+1,yy,w,1,pal[2]);if(r%3===1)P(x-w,yy,pal[3]);}}
    if(!spruce&&rnd()<.4)for(let k=0;k<3;k++)R(x-4+k*3,y-th-SY(10*s)+k*5,2,3,'#8a5a30');}
  function birch(x,y,s,rnd){const th=SY((30+rnd()*8)*s);shadow(x,y,Math.round(9*s));
    R(x-1,y-th,3,th,'#ece6d8');R(x+1,y-th,1,th,'#bdb5a3');for(let k=2;k<th;k+=3+Math.floor(rnd()*2))R(x-1+(k%2),y-k,2,1,'#2b2620');
    const pal=['#3a6d22','#5a9a32','#6aa83a','#8cc552','#b4dc72'];
    const br=[];for(let k=0;k<3;k++){const by=y-Math.round(th*(.5+k*.18)),d=k%2?1:-1,L=(6+rnd()*4)*s;line(x,by,x+d*L,by-SY(L*.7),1,'#d8d0c0');br.push([x+d*L,by-SY(L*.7)])}
    br.forEach(b=>cluster(b[0],b[1]+2,Math.round(4.5*s),pal,rnd));cluster(x,y-th-SY(4*s),Math.round(6*s),pal,rnd);
    // drooping strands
    for(let k=0;k<8;k++){const px=x+(rnd()-.5)*16*s,py=y-th+(rnd()*.3)*th;R(px,py,1,3,'#8cc552')}}
  function bush(x,y,s,rnd,kind){shadow(x,y,Math.round(6*s));const r=Math.round(4*s),cy=y-SY(r);
    const bl=[[-r*.7,1,r*.8],[r*.7,1,r*.8],[0,-SY(r*.4),r]].map(b=>[x+b[0],cy+b[1],Math.max(1,Math.round(b[2]))]);
    bl.forEach(b=>disc(b[0],b[1]+1,b[2]+1,'#1f4a22'));bl.forEach(b=>disc(b[0],b[1],b[2],'#357a33'));bl.forEach(b=>disc(b[0]-1,b[1]-1,Math.max(1,b[2]-2),'#4f9c42'));
    const bc=kind==='berry'?'#d63b4a':kind==='blue'?'#4a5ad0':kind==='flower'?'#f29bc4':null;
    if(bc)for(let k=0;k<6;k++){const px=x+(rnd()-.5)*r*2.2,py=cy+(rnd()-.5)*r*1.4;P(px,py,bc);P(px+1,py,bc);P(px,py-1,'#fff4')}
  }
  function amanita(x,y){shadow(x,y,4);const h=SY(6);R(x-1,y-h,3,h,'#f3ead8');R(x+1,y-h,1,h,'#cfc2a8');R(x-2,y-3,5,1,'#e6dcc6');ell(x,y-h-2,5,3,'#8e1b1b');ell(x,y-h-3,5,2,'#c22a26');ell(x-1,y-h-4,2,1,'#e5463b');P(x-3,y-h-3,'#fff');P(x,y-h-5,'#fff');P(x+3,y-h-3,'#fff');P(x+1,y-h-2,'#fff')}
  function boletus(x,y){shadow(x,y,4);const h=SY(5);R(x-2,y-h,4,h,'#e8d7b0');R(x+1,y-h,1,h,'#c9b48a');ell(x,y-h-2,5,3,'#55301a');ell(x,y-h-3,5,2,'#7a4422');ell(x-1,y-h-4,2,1,'#a2643a')}
  function chanterelles(x,y,rnd){for(let k=0;k<3;k++){const px=x+k*3-3,py=y+(k%2);R(px,py-2,1,2,'#e9a531');R(px-1,py-3,3,1,'#f4b93d')}}
  function stump(x,y){shadow(x,y,6);const h=SY(5);R(x-5,y-h,11,h,'#6b4529');R(x+3,y-h,3,h,'#4f321d');R(x-5,y-h,2,h,'#87593a');R(x-6,y-1,13,1,'#4f321d');
    ell(x,y-h,5,Math.max(1,Math.round(5*TH/32)),'#d8b07a');ell(x,y-h,3,Math.max(1,Math.round(3*TH/32)),'#b98a55');P(x,y-h,'#8a5e35')}
  function log(x,y){shadow(x,y,9);for(let t=-8;t<=6;t++){const cx=x+t,cy=y-3+Math.round(t*hh/16);disc(cx,cy,3,'#5d3c24');R(cx,cy-3,1,2,'#86593a')}
    const ex=x+7,ey=y-3+Math.round(7*hh/16);ell(ex,ey,2,3,'#d1a56f');P(ex,ey,'#9a6c40');P(x-2,y-6,'#5c8f3a');P(x-1,y-6,'#5c8f3a')}
  function polyF(pts,col){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
    ctx.fillStyle=col;for(let yy=Math.floor(y0);yy<=Math.ceil(y1);yy++)for(let xx=Math.floor(x0);xx<=Math.ceil(x1);xx++){const px=xx+.5,py=yy+.5;let ins=false;
      for(let k=0,l=pts.length-1;k<pts.length;l=k++){const [xi,yi]=pts[k],[xj,yj]=pts[l];if(((yi>py)!=(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi))ins=!ins}
      if(ins)ctx.fillRect(xx,yy,1,1)}}
  // faceted stone: silhouette + lit top facet + shaded right side + cracks + moss
  function stone(x,y,w,h,rnd,moss){const n=7;const pts=[];
    for(let k=0;k<n;k++){const a=Math.PI*(k/(n-1));const rx=w*(.75+rnd()*.3),ry=h*(.7+rnd()*.45);pts.push([x+Math.cos(Math.PI-a)*rx,y-Math.sin(a)*ry])}
    pts.push([x+w*.8,y+1],[x-w*.8,y+1]);
    const out=pts.map(p=>[x+(p[0]-x)*1.12+(p[0]>x?1:-1)*.5,y+(p[1]-y)*1.12-.5]);polyF(out,'#2e3236');
    polyF(pts,'#7d838a');
    // right shaded face
    const peak=pts[2+Math.floor(rnd()*3)];polyF([peak,...pts.filter(p=>p[0]>peak[0]&&p[1]<y),[x+w*.8,y+1],[peak[0]+1,y+1]],'#5c6268');
    // top lit facet
    const t=pts.slice(1,5);polyF([...t,[peak[0],peak[1]+h*.35],[t[0][0]+2,t[0][1]+h*.3]],'#a6adb3');
    R(t[1][0],t[1][1]+1,2,1,'#d3d8dc');
    // crack
    let cx=peak[0],cy=peak[1]+2;for(let k=0;k<h*.7;k++){P(cx,cy,'#3d4247');cy++;if(rnd()<.4)cx+=rnd()<.5?-1:1}
    // pebble texture
    for(let k=0;k<w;k++){const px=x+(rnd()-.5)*w*1.4,py=y-rnd()*h*.8;P(px,py,rnd()<.5?'#6d737a':'#8f969c')}
    if(moss){for(let k=0;k<w*.8;k++){const p=t[Math.floor(rnd()*t.length)];R(p[0]+(rnd()-.5)*3,p[1]+rnd()*2,2,1,rnd()<.5?'#5f9a3c':'#7cbd52')}}
  }
  function rock(x,y,s,rnd){s*=1.35;const v=rnd();shadow(x,y,Math.round(8*s));
    if(v<.45){stone(x,y,Math.round(7*s),Math.round(SY(7*s)),rnd,rnd()<.6)}
    else if(v<.75){stone(x-3,y,Math.round(6*s),Math.round(SY(6*s)),rnd,rnd()<.5);stone(x+5,y+1,3,SY(3)+1,rnd,false);stone(x-8,y+2,2,2,rnd,false)}
    else {stone(x,y,Math.round(9*s),Math.round(SY(4*s)),rnd,true)}}
  function fern(x,y,rnd){for(let a=-2;a<=2;a++){for(let t=0;t<6;t++){const px=x+a*t*.8,py=y-SY(t*1.3)+Math.abs(a)*t*.25;P(px,py,t%2?'#3f8f3a':'#5cae4a')}}}
  function tuft(x,y,rnd,dark){const c1=dark?'#2f6b2a':'#3d8a33',c2=dark?'#4b8f3c':'#78c25a';for(let k=-2;k<=2;k++){const h=2+Math.floor(rnd()*4);R(x+k,y-h,1,h,k%2?c1:c2)}}
  function flower(x,y,rnd){const cs=['#f5e663','#f29bc4','#ffffff','#b48af0','#ff8a4c'];const c=cs[Math.floor(rnd()*cs.length)];R(x,y-2,1,2,'#3d8a33');P(x,y-3,'#f3c13a');P(x-1,y-3,c);P(x+1,y-3,c);P(x,y-4,c);P(x,y-2,c)}
  function reeds(x,y,rnd){for(let k=0;k<4;k++){const px=x+k*2-3,h=SY(8+Math.floor(rnd()*6));R(px,y-h,1,h,k%2?'#4d8a36':'#6aa84a');R(px,y-h-3,1,3,'#7a4a26')}}
  function lily(x,y,rnd){ell(x,y,3,Math.max(1,Math.round(3*TH/32)+1),'#3f9a45');P(x+1,y,'#2f7a36');if(rnd()<.4){P(x,y-1,'#f7b6d2');P(x-1,y-1,'#fff')}}
  function can(x,y){shadow(x,y,5);R(x-3,y-9,7,9,'#2a1a10');R(x-2,y-8,5,8,'#d9443a');R(x-2,y-8,5,1,'#e8e8e8');R(x-2,y-1,5,1,'#a8302a');R(x-2,y-7,1,6,'#f07a6c');R(x+2,y-7,1,6,'#a8302a');R(x-1,y-5,3,2,'#ffffff')}
  function bottle(x,y){shadow(x,y,7);R(x-7,y-6,11,6,'#2a1a10');R(x-6,y-5,9,4,'#2f8a5a');R(x-6,y-5,9,1,'#7fd6a6');R(x-4,y-3,4,1,'#f5e663');R(x+4,y-4,3,2,'#2a1a10');R(x+4,y-4,2,2,'#2d7a52');R(x+7,y-4,1,2,'#d8d8d8')}
  function bag(x,y){shadow(x,y,8);const O='#2a1a10';
    // lying plastic carrier bag with two loop handles
    R(x-7,y-7,14,7,O);R(x-6,y-6,12,5,'#e6ecef');R(x-6,y-6,12,1,'#ffffff');R(x+3,y-5,3,4,'#c3cdd2');R(x-6,y-2,12,1,'#c3cdd2');
    R(x-3,y-5,6,2,'#e2574c');P(x-1,y-4,'#ffffff');
    // handles
    R(x-5,y-11,1,4,O);R(x-2,y-11,1,4,O);R(x-5,y-12,4,1,O);R(x+1,y-10,1,3,O);R(x+4,y-10,1,3,O);R(x+1,y-11,4,1,O);
    // wrinkles
    P(x-4,y-4,'#c3cdd2');P(x+1,y-3,'#c3cdd2')}
  function paper(x,y){R(x-4,y-4,9,5,'#2a1a10');R(x-3,y-3,7,3,'#f4f1e8');R(x-2,y-2,5,1,'#b8b4a8');P(x+3,y-3,'#d8d4c8')}
  function hedgehog(x,y){shadow(x,y,8);
    ell(x+2,y-5,8,5,'#2a1e15');ell(x+2,y-5,7,4,'#5a4330');
    for(let k=0;k<26;k++){const a=Math.PI*(1.05+ (k/26)*0.95),d=4+(k%3);const px=x+2+Math.cos(a)*d*1.6,py=y-5+Math.sin(a)*d;P(px,py,'#2a1e15');P(px+1,py+1,'#8a6a4c')}
    ell(x-5,y-3,3,2,'#d8b48a');R(x-8,y-3,3,2,'#d8b48a');P(x-9,y-3,'#1a1a1a');P(x-5,y-4,'#1a1a1a');P(x-4,y-1,'#f0d2a8');
    R(x-2,y,2,1,'#3a2a1e');R(x+5,y,2,1,'#3a2a1e');
    R(x+3,y-10,6,3,'#ffffff');R(x+5,y-10,2,3,'#e2574c');R(x+4,y-9,4,1,'#e2574c');P(x+3,y-10,'#ddd')}
  function squirrel(x,y){shadow(x,y,6);
    // tail
    disc(x+5,y-9,5,'#8a3f18');disc(x+5,y-9,4,'#c9662a');disc(x+4,y-10,2,'#e8903f');R(x+3,y-4,3,3,'#c9662a');
    // body
    ell(x-1,y-5,3,4,'#8a3f18');ell(x-1,y-5,2,3,'#d9772f');R(x-2,y-4,2,3,'#f0d2a8');
    // head
    disc(x-2,y-10,2,'#d9772f');P(x-3,y-13,'#8a3f18');P(x-1,y-13,'#8a3f18');P(x-3,y-11,'#1a1a1a');P(x-4,y-10,'#3a2312');
    R(x-3,y-1,2,1,'#8a3f18');R(x,y-1,2,1,'#8a3f18');P(x-4,y-6,'#c99a5a')}
  function bird(x,y){R(x-2,y-5,5,3,'#7a5638');R(x-1,y-6,2,1,'#7a5638');R(x-3,y-6,2,2,'#7a5638');P(x-3,y-6,'#1a1a1a');R(x-5,y-5,2,1,'#e8a030');R(x+3,y-5,2,1,'#4a3422');R(x-1,y-3,3,1,'#c28850');P(x,y-2,'#e8a030');P(x+1,y-2,'#e8a030')}
  function firepit(x,y){const ry=v=>Math.max(1,Math.round(v*TH/32));
    ell(x,y,13,ry(13),'#4a4440');ell(x,y,11,ry(11),'#2e2a28');ell(x-1,y,6,ry(6),'#5a5450');
    for(let k=0;k<14;k++){const a=k/14*6.283;const sx=x+Math.cos(a)*14,sy=y+Math.sin(a)*ry(14);ell(sx,sy-1,3,2,'#5d6266');P(sx-1,sy-2,'#a3a9ad');P(sx,sy-2,'#a3a9ad')}
    for(let t=-5;t<=5;t++){P(x+t,y-1+Math.round(t*.3),'#1c1410');P(x+t,y+Math.round(-t*.35),'#3a2416')}
    P(x-2,y-1,'#9a9088');P(x+3,y,'#9a9088');P(x,y+1,'#c8c0b8')}
  function tent(x,y){shadow(x,y,16);const h=SY(15);
    // half-collapsed A-frame tent, one pole standing
    for(let r=0;r<h;r++){const f=(r+1)/h;const yy=y-h+r;const wl=Math.round(15*f),wr=Math.round(11*f);
      R(x-wl,yy,wl,1,'#e0904c');R(x,yy,wr,1,'#b0652e');if(r%4===2)R(x-wl+2,yy,3,1,'#f0b070')}
    // sagging flap
    for(let k=0;k<7;k++)R(x+4+k,y-SY(6)+Math.round(k*.6),3,1,'#9a5426');
    R(x-1,y-h-4,1,h+4,'#5a3418');P(x-2,y-h-5,'#5a3418');
    R(x-16,y,32,1,'#8a4a20');P(x-16,y-1,'#c8c8c8');P(x+12,y-1,'#c8c8c8');
    // dark entrance
    for(let r=0;r<SY(7);r++)R(x-2-Math.round(r*.4),y-r-1,3+Math.round(r*.4),1,'#4a2410')}
  function oaknest(x,y,s,rnd){broad(x,y,s,rnd,'oak',{nest:true})}
  function cave(x,y){const h=Math.round(E2*.95),rx=12;
    for(let dy=-h;dy<=0;dy++){const f=1-((dy+h*.15)/(h*.85))**2;const w=Math.max(0,Math.floor((rx+2)*Math.sqrt(Math.max(0,1-((dy+h)/(h))**2*0+ (dy<-h*.5? ((dy+h*.5)/(h*.5))**2:0)))));
      const ww=dy<-h*.5?Math.floor((rx+2)*Math.sqrt(Math.max(0,1-((dy+h*.5)/(h*.5))**2))):rx+2;
      R(x-ww,y+dy-1,2*ww+1,1,'#4a4f55');
      const wi=ww-2; if(wi>0){R(x-wi,y+dy-1,2*wi+1,1,dy>-3?'#2a2420':'#151210');}}
    R(x-rx-3,y-2,2*rx+7,2,'#5a5f65');
    // stalactites + glowing eyes
    P(x-4,y-h+3,'#4a4f55');P(x+3,y-h+4,'#4a4f55');P(x,y-h+3,'#4a4f55');
    R(x-3,y-7,1,1,'#ffd36b');R(x+1,y-7,1,1,'#ffd36b');
    // pebbles at entrance
    R(x-7,y,3,2,'#8f969c');R(x+5,y,2,1,'#8f969c');R(x+1,y+1,2,1,'#6d737a')}
  function boulder(cx,cy,w,h,rnd){const n=16,pts=[];
    for(let k=0;k<=n;k++){const a=Math.PI*k/n;const r=1+(k>0&&k<n?(rnd()-.5)*.1:0);
      pts.push([cx-Math.cos(a)*w*r,cy-Math.pow(Math.sin(a),.75)*h*r*(1+.2*Math.cos(a))])}
    let pk=pts[0];pts.forEach(p=>{if(p[1]<pk[1])pk=p});
    const grow=p=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*2,p[1]+dy/l*2]};
    polyF([...pts.map(grow),[cx+w+2,cy+2],[cx-w-2,cy+2]],'#2e3236');
    polyF([...pts,[cx+w,cy+1],[cx-w,cy+1]],'#7d838a');
    // shaded right side
    const rp=pts.filter(p=>p[0]>pk[0]+w*.15);polyF([[pk[0]+w*.15,pk[1]+h*.12],...rp,[cx+w,cy+1],[pk[0]+w*.3,cy+1]],'#5c6268');
    // lit upper-left facet
    const tp=pts.filter(p=>p[0]<pk[0]+w*.1&&p[1]<cy-h*.45);
    if(tp.length>1)polyF([...tp,[pk[0]+w*.05,pk[1]+h*.32],[tp[0][0]+w*.12,tp[0][1]+h*.18]],'#a6adb3');
    R(pk[0]-w*.2,pk[1]+3,Math.max(2,w*.12),1,'#d3d8dc');
    // lower dark band near ground
    polyF([[cx-w,cy+1],[cx+w,cy+1],[cx+w*.95,cy-h*.08],[cx-w*.95,cy-h*.08]],'#4f555b');
    for(let k=0;k<w*1.5;k++){const px=cx+(rnd()-.5)*w*1.6,py=cy-rnd()*h*.8;P(px,py,rnd()<.5?'#6d737a':'#8f969c')}
  }
  function mountain(x,y,rnd){
    // smaller boulder pushed into the left map corner; the map edge cuts it off
    const Hs=v=>Math.round(v*vs);
    const [xL,yL]=toScreen(0,N),[xB,yB]=toScreen(N,N);
    ctx.save();ctx.beginPath();ctx.moveTo(xL+2,-2000);ctx.lineTo(W,-2000);ctx.lineTo(W,yB+2);ctx.lineTo(xL+2,yL+2);ctx.closePath();ctx.clip();
    boulder(x-10,y-3,22,Hs(30),rnd);
    boulder(x,y,36,Hs(52),rnd);
    for(let k=0;k<5;k++){let cx=x-20+rnd()*40,cy=y-Hs(42)+rnd()*Hs(28);for(let q=0;q<8+rnd()*10;q++){P(cx,cy,'#3d4247');cy++;if(rnd()<.45)cx+=rnd()<.5?-1:1}}
    for(let k=0;k<4;k++){const mx=x-22+rnd()*34,my=y-Hs(46)+rnd()*Hs(14);for(let q=0;q<8;q++)R(mx+(rnd()-.5)*8,my+(rnd()-.5)*3,2,1,rnd()<.5?'#5f9a3c':'#7cbd52')}
    // small cave entrance on the visible right part
    const cx0=x+14,ch=Hs(18),cw=7;
    for(let dy=-ch;dy<=0;dy++){const ww=dy<-ch*.45?Math.floor((cw+2)*Math.sqrt(Math.max(0,1-((dy+ch*.45)/(ch*.55))**2))):cw+2;
      R(cx0-ww,y+dy-1,2*ww+1,1,'#3d4247');const wi=ww-2;if(wi>0)R(cx0-wi,y+dy-1,2*wi+1,1,dy>-3?'#2a2420':'#121010')}
    R(cx0-2,y-6,1,1,'#ffd36b');R(cx0+1,y-6,1,1,'#ffd36b');
    stone(cx0+12,y+3,4,4,rnd,true);stone(cx0-10,y+4,3,3,rnd,false);stone(x+40,y+1,6,5,rnd,true);
    ctx.restore();
  }
  // big tree that fell long ago: roots on the left, broken branches
  function fallen(x,y,rnd){shadow(x,y+3,34);const P0=[x-30,y-6],P1=[x+34,y+6];
    for(let k=0;k<=66;k++){const f=k/66,r=7-f*3.4,px=P0[0]+(P1[0]-P0[0])*f,py=P0[1]+(P1[1]-P0[1])*f;disc(px,py,Math.round(r)+1,'#2c1b10')}
    for(let k=0;k<=66;k++){const f=k/66,r=7-f*3.4,px=P0[0]+(P1[0]-P0[0])*f,py=P0[1]+(P1[1]-P0[1])*f;disc(px,py,Math.round(r),'#5d3c24');R(px,py-r+1,1,2,'#8f6140');if(k%3===0)R(px,py-1,2,1,'#4a2e1b');if(hash(k,3)>.72)R(px-1,py-r,3,2,hash(k,5)>.5?'#5c8f3a':'#7cbd52')}
    for(const [a,l] of [[-2.6,15],[-2.1,13],[2.5,12],[3.1,15],[2.0,8]])line(P0[0],P0[1],P0[0]+Math.cos(a)*l,P0[1]+Math.sin(a)*l*.9,3,'#4a2e1b');
    disc(P0[0],P0[1],6,'#6b4529');disc(P0[0],P0[1],4,'#4a2e1b');
    line(x+2,y-5,x+10,y-22,3,'#5d3c24');line(x+6,y-14,x+15,y-18,2,'#5d3c24');line(x+18,y-2,x+22,y-13,2,'#5d3c24');line(x+10,y-22,x+8,y-28,1,'#5d3c24');
    ell(P1[0],P1[1],3,3,'#d1a56f');P(P1[0],P1[1],'#9a6c40');amanita(x-12,y+9);chanterelles(x+12,y+12,rnd)}
  // the log by the pond: one end lies on stones, the other one is in the water
  function slidelog(){const [ax,ay0]=toScreen(...LOG.a),[bx,by]=toScreen(...LOG.b),ay=ay0-LOG.h;const pr=mulberry32(5);
    ctx.globalAlpha=.28;ell((ax+bx)/2-6,(ay0+by)/2+2,24,5,'#10260c');ctx.globalAlpha=1;
    stone(ax+1,ay0+3,9,13,pr,true);stone(ax+12,ay0+6,5,7,pr,false);
    for(let k=0;k<=70;k++){const f=k/70;disc(ax+(bx-ax)*f,ay+(by-ay)*f,6,'#2c1b10')}
    for(let k=0;k<=70;k++){const f=k/70,px=ax+(bx-ax)*f,py=ay+(by-ay)*f;disc(px,py,5,'#6a4529');R(px,py-5,2,2,'#a87a50');if(k%4===0)R(px-1,py,3,1,'#4f321d');if(k%7===3)R(px,py+3,2,1,'#4a2e1b')}
    ell(ax-1,ay,3,5,'#d1a56f');ell(ax-1,ay,1,3,'#9a6c40');R(ax+14,ay+4,4,2,'#5c8f3a');R(ax+30,ay+14,5,2,'#7cbd52');
    for(let k=0;k<3;k++)R(bx-6+k*5,by+4+(k%2),4,1,'#a8d4f0')}
  function butterfly(x,y){const yy=y-SY(10);P(x-1,yy,'#f5b13a');P(x+1,yy,'#f5b13a');P(x-1,yy-1,'#ffd36b');P(x+1,yy-1,'#ffd36b');P(x,yy,'#3a2312')}
  function sign(x,y){shadow(x,y,4);R(x,y-SY(12),2,SY(12),'#6b3f22');R(x-5,y-SY(13),12,5,'#c8935a');R(x-5,y-SY(13)+4,12,1,'#6b3f22');R(x-3,y-SY(13)+2,8,1,'#6b3f22')}
  function feeder(x,y){shadow(x,y,4);const h=SY(14);R(x,y-h,2,h,'#6b3f22');R(x-4,y-h-8,10,8,'#c8935a');R(x+3,y-h-8,3,8,'#a0703f');disc(x,y-h-4,1,'#3a2312');
    for(let r=0;r<5;r++)R(x-5+r,y-h-9-r,12-2*r,1,r%2?'#a0512e':'#c0603a');}

  // ---------- placement ----------
  const rnd0=mulberry32(opts.seed||7);
  const objs=[];const taken=[];let CAVE=[0,0];
  let rnd=rnd0;
  const free=(i,j,r)=>taken.every(t=>Math.hypot(t[0]-i,t[1]-j)>r+t[2]);
  const add=(i,j,f,r,extra)=>{const o={i,j,f,extra};taken.push([i,j,r,o]);objs.push(o)};
  const front=(i,j,c,d,w)=>{const dd=i+j-c[0]-c[1];return dd>0&&dd<d&&Math.abs(i-j-c[0]+c[1])<w}; // место перед поляной или прудом: высокие деревья там закрыли бы вид
  let old=1,M=N0; // сначала старая часть карты, точно как раньше
  const T=(i,j)=>(i<0||j<0||i>=M||j>=M)?'out':inMound(i,j)?'water':terrain(i,j,old);
  const inOld=(i,j)=>i<N0-1.5&&j<N0-1.5;
  // fixed hero objects
  add(19.6,14.4,'sign',.6);add(15.2,12.8,'feeder',.6);
  add(16.8,17.2,'hedgehog',.5);add(12.3,15.9,'squirrel',.4);
  // abandoned campsite (composition)
  const C=[19.4,19.8];
  add(C[0],C[1],'firepit',1.2);add(C[0]-1.5,C[1]+.1,'log',.4);add(C[0]+.2,C[1]+1.6,'log',.4);
  add(C[0]+2.3,C[1]-1.5,'tent',1.2);
  add(C[0]+1.1,C[1]+.9,'bottle',.2);add(C[0]-.7,C[1]+2.3,'bottle',.2);add(C[0]-2.0,C[1]-1.0,'can',.2);
  add(C[0]+2.4,C[1]+1.1,'can',.2);add(C[0]+.4,C[1]-1.7,'bag',.2);add(C[0]-1.2,C[1]-1.9,'paper',.2);
  // fairy ring of mushrooms (composition)
  for(let k=0;k<9;k++){const a=k/9*6.283;add(28.6+Math.cos(a)*1.0,29.0+Math.sin(a)*1.0,k%3?'amanita':'boletus',.15)}
  taken.push([28.6,29.0,.9]);
  // cave in the rocky mound (front edge)
  {let ci=MC[0],cj=MC[1];while(inMound(ci,cj)){ci+=.05;cj+=.05} add(MC[0]+1.6,MC[1]+1.6,'mountain',.1);CAVE=[ci,cj]; taken.push([ci-.8,cj-.8,1.0]);taken.push([ci+.8,cj+.8,1.8]);
   for(let a=-.6;a<=2.2;a+=.25){let pi=MC[0],pj=MC[1];while(inMound(pi,pj)){pi+=Math.cos(a)*.05;pj+=Math.sin(a)*.05} taken.push([pi+Math.cos(a)*.9,pj+Math.sin(a)*.9,1.1])}
   }
  // old giant oak with owl in a hollow
  add(8.4,17.6,'oak',1.6,{s:1.6,owl:true});
  // berry clearing
  for(let k=0;k<8;k++){const a=k/8*6.283+.3,d=1.1+(k%2)*.5;add(29.2+Math.cos(a)*d,21.0+Math.sin(a)*d,'bushb',.4,{s:1,berry:true})}
  add(29.2,21.0,'feeder',.5); taken.push([29.2,21.0,1.4]);
  // oak with a nest: hurt bird moved to a safe spot
  add(17.4,13.0,'oaknest',1.1,{s:1.15});
  add(21.2,16.2,'bird',.3);add(11.2,20.5,'bird',.3);
  // big trees: border forest + scattered
  const trees1=cnt=>{for(let n=0;n<cnt;n++){const i=rnd()*M,j=rnd()*M;const e=Math.min(i,j,M-i,M-j);if(!old&&inOld(i,j))continue;const t=T(i,j);
    if(t==='water'||t==='sand'||t==='path')continue; if(pathD(i,j,old)<1.3)continue;if(!old&&(Math.hypot(i-GLADE[0],j-GLADE[1])<3.4||front(i,j,GLADE,7.5,3.6)))continue;
    if(i>13&&i<23&&j>12&&j<21&&e>4)continue; // keep clearing open for the main view
    {const dd=(i+j)-(CAVE[0]+CAVE[1]),ds=Math.abs((i-j)-(CAVE[0]-CAVE[1]));if(dd>-1&&dd<7&&ds<2.6)continue;}
    const prob=e<2.5?.9: t==='dark'?.10: t==='meadow'?.015:.04;
    if(rnd()>prob)continue; const r=e<2.5?.75:1.15; if(!free(i,j,r))continue;
    const q=rnd();const kind=t==='plat'?(q<.35?'pine':q<.6?'spruce':q<.85?'birch':'snag'): e<2.5?(q<.4?'spruce':q<.65?'pine':q<.85?'oak':'elm'): t==='dark'?(q<.3?'spruce':q<.5?'pine':q<.7?'elm':q<.9?'oak':'snag'):
      (q<.25?'oak':q<.42?'linden':q<.52?'birch':q<.6?'apple':q<.67?'maple':q<.75?'elm':q<.83?'pine':q<.9?'spruce':'snag');
    add(i,j,kind,r*.8,{s:.85+rnd()*.4,house:rnd()<.14,emptyNest:rnd()<.12});}};trees1(6000);
  // medium
  const med=[['bush',.35],['bushb',.12],['bushf',.08],['rock',.13],['stump',.08],['log',.06],['fern',.18]];
  const med1=cnt=>{for(let n=0;n<cnt;n++){const i=rnd()*M,j=rnd()*M;if(!old&&inOld(i,j))continue;const t=T(i,j);const e=Math.min(i,j,M-i,M-j);if(e<1.2)continue;
    if(t==='water'||t==='path')continue; if(t==='sand'){ if(rnd()<.05&&free(i,j,.5))add(i,j,'reeds',.4); continue;}
    if(rnd()>.05)continue; if(!free(i,j,.55))continue;
    let r=rnd(),k='bush';for(const [nm,p] of med){if(r<p){k=nm;break}r-=p}
    add(i,j,k,.5,{s:.8+rnd()*.5});}};med1(9000);
  // the new, bigger part of the forest. Its own random numbers, so the old part never changes
  old=0;M=N;rnd=mulberry32(4242);
  {const away=o=>{const t=T(o.i,o.j),tree=o.extra&&o.extra.house!==undefined;
     if(o.f!=='lily'&&t==='water'&&!inMound(o.i,o.j))return true;if(t==='sand'&&o.f!=='reeds')return true;
     if(tree&&(o.i>N0-2.5||o.j>N0-2.5)&&rnd()<.62)return true; // the old edge of the forest is not a wall any more
     if(tree&&(front(o.i,o.j,POND,o.f==='pine'||o.f==='spruce'?18.5:13,5.5)||front(o.i,o.j,GLADE,7,3.6)))return true;
     return segD(o.i,o.j,LOG.a,LOG.b)<1.5||(o.i>16.6&&o.i<19.5&&o.j>8.6&&o.j<12.4)};
   for(let k=objs.length-1;k>=0;k--)if(away(objs[k])){const o=objs[k];objs.splice(k,1);const q=taken.findIndex(t=>t[3]===o);if(q>=0)taken.splice(q,1)}}
  add(LOG.a[0]+.4,LOG.a[1],'slidelog',1.4);taken.push([20,10.1,1.6]);
  add(GLADE[0]-.4,GLADE[1]+.2,'fallen',2);
  for(const [a,b] of DENS){add(a,b,'rock',.8,{s:1.5,den:1});add(a-1.1,b+.5,'bush',.5,{s:1.35,den:1});add(a+.6,b-1.1,'bushb',.5,{s:1.2,den:1});add(a-1.2,b-1.1,'spruce',.7,{s:1.1});add(a+1.9,b-1.5,'oak',.8,{s:1.05});}
  trees1(9000);med1(13500);
  // mushrooms near trees
  for(const o of objs.slice()){ if(!['oak','linden','elm','apple','pine','spruce','birch','snag','stump','log'].includes(o.f))continue; if(rnd()<.5)continue;
    const a=rnd()*6.28,d=.7+rnd()*.5,i=o.i+Math.cos(a)*d,j=o.j+Math.sin(a)*d; const t=T(i,j);if(t==='water'||t==='path'||t==='out')continue;
    if(free(i,j,.2))add(i,j,rnd()<.4?'amanita':rnd()<.6?'boletus':'chant',.2);}
  // reeds around pond edge & lilies
  for(let n=0;n<3200;n++){const i=rnd()*N,j=rnd()*N;const t=T(i,j);if(segD(i,j,LOG.a,LOG.b)<1.3)continue;
    if(t==='water'){const d=pondD(i,j);if(d<.85&&d>.2&&rnd()<.035&&free(i,j,.4))add(i,j,'lily',.35)}
    if(t==='sand'&&rnd()<.25&&free(i,j,.45))add(i,j,'reeds',.4)}
  // small ground deco (not blocking)
  const small=[];
  for(let n=0;n<6300;n++){const i=rnd()*N,j=rnd()*N;const t=T(i,j);const e=Math.min(i,j,N-i,N-j);if(e<1)continue;
    if(t==='water'||t==='path'||t==='sand')continue;
    const r=rnd(); if(t==='meadow'&&r<.45)small.push({i,j,f:'flower'}); else if(r<.18)small.push({i,j,f:'tuft',dark:t==='dark'}); else if(t==='grass'&&r<.24)small.push({i,j,f:'flower'});}
  for(let k=0;k<5;k++)objs.push({i:14+rnd()*8,j:13+rnd()*8,f:'butterfly'});

  const all=objs.concat(small).sort((a,b)=>(a.i+a.j)-(b.i+b.j));
  const DYN=new Set(['hedgehog','squirrel','bird','butterfly']);
  const LIT={can:'can',bottle:'bottle',bag:'pbag',paper:'paper'};
  const FLAT=new Set(['flower','tuft','lily','firepit','chant']);
  const TREE=new Set(['oak','linden','elm','maple','apple','snag','spruce','pine','birch','oaknest']);
  const sprites=[],litter=[],trees=[],hides=[];
  const trim=c=>{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<0)return null;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);return{c:o,ox:x0,oy:y0}};
  for(const o of all){
    if(GAME&&DYN.has(o.f))continue;
    if(GAME&&LIT[o.f]){litter.push({k:LIT[o.f],i:o.i,j:o.j});continue}
    let [x,y]=toScreen(o.i,o.j);if(inPlateau(o.i,o.j))y-=E;const s=o.extra?o.extra.s:1;
    let sp=null,ax=0,ay=0,bx=x,by=y;
    if(GAME&&!FLAT.has(o.f)){let w=64,h=64;ax=32;ay=52;
      if(TREE.has(o.f)){w=136;h=136;ax=68;ay=122}if(o.f==='fallen'||o.f==='slidelog'){w=160;h=110;ax=70;ay=60}
      if(o.f==='mountain'){[bx,by]=toScreen(...MTN);w=240;h=130;ax=120;ay=96}
      sp=document.createElement('canvas');sp.width=w;sp.height=h;ctx=sp.getContext('2d');ctx.translate(ax-bx,ay-by)}
    CUR=o;
    switch(o.f){case 'oak':case 'linden':case 'elm':case 'maple':case 'apple':broad(x,y,s,rnd,o.f,o.extra);break;case 'snag':snag(x,y,s,rnd);break;case 'spruce':pine(x,y,s,rnd,true);break;case 'pine':pine(x,y,s,rnd);break;case 'birch':birch(x,y,s,rnd);break;
      case 'bush':bush(x,y,s,rnd);break;case 'bushb':bush(x,y,s,rnd,o.extra&&o.extra.berry?'berry':rnd()<.5?'berry':'blue');break;case 'bushf':bush(x,y,s,rnd,'flower');break;
      case 'rock':rock(x,y,s,rnd);break;case 'stump':stump(x,y);break;case 'log':log(x,y);break;case 'fern':fern(x,y,rnd);break;
      case 'amanita':amanita(x,y);break;case 'boletus':boletus(x,y);break;case 'chant':chanterelles(x,y,rnd);break;
      case 'reeds':reeds(x,y,rnd);break;case 'lily':lily(x,y,rnd);break;case 'can':can(x,y);break;case 'bottle':bottle(x,y);break;case 'bag':bag(x,y);break;
      case 'hedgehog':hedgehog(x,y);break;case 'squirrel':squirrel(x,y);break;case 'bird':bird(x,y);break;case 'butterfly':butterfly(x,y);break;
      case 'sign':sign(x,y);break;case 'cave':cave(x,y);break;case 'mountain':{const [mx,my]=toScreen(...MTN);mountain(mx,my,rnd);}break;case 'fallen':fallen(x,y,rnd);break;case 'slidelog':slidelog();break;case 'firepit':firepit(x,y);break;case 'tent':tent(x,y);break;case 'paper':paper(x,y);break;case 'oaknest':oaknest(x,y,s,rnd);break;case 'feeder':feeder(x,y);break;case 'tuft':tuft(x,y,rnd,o.dark);break;case 'flower':flower(x,y,rnd);break;}
    if(sp){ctx=baseCtx;const t=trim(sp);if(t)sprites.push({c:t.c,x:bx-ax+t.ox,y:by-ay+t.oy,d:o.i+o.j,f:o.f})}
    if(GAME){if(TREE.has(o.f))trees.push({i:o.i,j:o.j,x,y,f:o.f==='oaknest'?'oak':o.f,s,pic:sp&&sprites[sprites.length-1]});
      if(['bush','bushb','bushf','rock'].includes(o.f))hides.push({i:o.i,j:o.j,f:o.f,den:o.extra&&o.extra.den})}
  }
  return {canvas:cv,toScreen,toTile,OX,OY,E,TH,hh,W,H,sprites,litter,trees,hides,nests:NESTS,cave:CAVE,camp:C};
}

