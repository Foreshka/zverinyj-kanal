/* Состояние игры: новая игра, автосохранение, новый день */
'use strict';
/* ---------- geometry ---------- */
const scr=(i,j)=>[MAP.OX+(i-j)*16,MAP.OY+(i+j)*MAP.hh];
const tileOf=(x,y)=>{const a=(x-MAP.OX)/16,b=(y-MAP.OY)/MAP.hh;return[(a+b)/2,(b-a)/2]};
const WALK=new Set(['grass','meadow','dark','path','sand']);
function walkable(i,j){return i>2.6&&j>2.6&&i<N-2.6&&j<N-2.6&&WALK.has(terrain(i,j))&&!inPlateau(i,j)&&!inMound(i,j)}
function randNear(i,j,r){for(let k=0;k<40;k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r,x=i+Math.cos(a)*d,y=j+Math.sin(a)*d;if(walkable(x,y))return[x,y]}return[i,j]}
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);

/* ---------- state ---------- */
function newState(name,chan,girl){const n=Date.now();return{v:3,star10:1,name,chan,girl:girl?1:0,money:START_MONEY,subs:0,views:0,mf:0,sf:0,day:1,
 inv:{catfood:1,drumstick:1},
 clips:[],videos:[],edits:0,ach:{},book:{},known:{},obs:{},sp:2,spT:n,pending:[],
 world:{trash:MAP.litter.map(o=>({...o,id:uid()})),picks:[],placed:[]},
 cat:{stage:0,feeds:0,played:0,near:0,bow:0,spot:null},hurt:null,scene:'home',seen:{}}}
let UID=1;const uid=()=>'o'+(Date.now()%1e7)+'_'+(UID++);
let saveT=0,dirty=false;
function save(){if(!S)return;dirty=false;S.camX=Math.round(camX);S.camY=Math.round(camY);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(S.clips.length>2){S.clips.shift();save()}}}
const saveSoon=()=>{dirty=true};
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.v===3?s:null}catch(e){return null}}

/* ---------- names ---------- */
const nm=k=>t('a_'+k);
const beh=st=>t('b_'+st);
function statusOf(a){if(a.hurtBird)return t(a.nest?'s_hurtNest':'s_hurt');return nm(a.kind)+' · '+beh(a.st)}
const itemName=k=>t('i_'+k);

/* ---------- day generation ---------- */
function chooseCatSpot(){const C=MAP.camp,cand=[];
 for(const h of MAP.hides){const e=Math.min(h.i,h.j,N-h.i,N-h.j);if(e<6)continue;const d=dist(h.i,h.j,C[0],C[1]);if(d<7)continue;
  const w=(terrain(h.i,h.j)==='dark'?2:1)*(e<9?1.5:1)*(d>12?1.4:1);cand.push({i:h.i,j:h.j,w})}
 const cave=MAP.caveTile;if(cave)cand.push({i:cave[0],j:cave[1],w:4,cave:1});
 let tot=cand.reduce((s,c)=>s+c.w,0),r=Math.random()*tot,ch=cand[0];for(const c of cand){r-=c.w;if(r<=0){ch=c;break}}
 // clue centre: step from the hiding place towards the middle of the map until the ground is open
 let ci=ch.i,cj=ch.j;const di=18-ci,dj=18-cj,l=Math.hypot(di,dj)||1;
 const open=(a,b)=>walkable(a,b)&&!MAP.trees.some(t=>dist(t.i,t.j,a,b)<1.6);let ok=0;
 for(let s=1.2;s<14;s+=.25){const a=ch.i+di/l*s,b=ch.j+dj/l*s;if(open(a,b)){ci=a;cj=b;ok=1;break}}
 if(!ok)for(let s=1.2;s<14;s+=.25){const a=ch.i+di/l*s,b=ch.j+dj/l*s;if(walkable(a,b)){ci=a;cj=b;break}}
 return{hi:ch.i,hj:ch.j,ci,cj,cave:!!ch.cave}}
function genDay(first){const w=S.world;
 const pines=MAP.trees.filter(t=>(t.f==='pine'||t.f==='spruce')&&walkable(t.i+.7,t.j+.7)&&Math.min(t.i,t.j,N-t.i,N-t.j)>5);
 const apples=MAP.trees.filter(t=>t.f==='apple'&&walkable(t.i+.7,t.j+.7)&&Math.min(t.i,t.j,N-t.i,N-t.j)>4);
 const cnt=k=>w.picks.filter(p=>p.k===k).length;
 for(let n=0;n<8&&cnt('cone')<3&&pines.length;n++){const tr=pick(pines);const [i,j]=randNear(tr.i+.8,tr.j+.8,.6);w.picks.push({k:'cone',i,j,id:uid()})}
 for(let n=0;n<8&&cnt('apple')<3&&apples.length;n++){const tr=pick(apples);const [i,j]=randNear(tr.i+.8,tr.j+.8,.6);w.picks.push({k:'apple',i,j,id:uid()})}
 if(!first&&S.day%3===0&&w.trash.length<4){const C=MAP.camp;for(let k=0;k<2;k++){const [i,j]=randNear(C[0],C[1],2.4);w.trash.push({k:pick(['bottle','can','pbag','paper']),i,j,id:uid()})}}
 if(!S.hurt&&(first||Math.random()<.45)){const [i,j]=spreadSpots(1)[0];S.hurt={i,j,kind:Math.random()<.5?'tit':'robin',sev:first?'light':(Math.random()<.6?'light':'heavy'),nest:0,ban:0,ant:0}}
 // prefer a place with enough open ground for a good chain of prints
 for(let n=0;n<8;n++){S.cat.spot=chooseCatSpot();if(makeTrail(S.cat.spot).length>=8)break}
 // placed food spoils overnight (keeps the map tidy); comfort items and tripods stay
 if(!first)w.placed=w.placed.filter(p=>!IT[p.k].catFood&&!IT[p.k].food||Math.random()<.5);
 saveSoon()}

