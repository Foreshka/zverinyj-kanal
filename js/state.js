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
 inv:{catfood:2,drumstick:2},
 clips:[],videos:[],edits:0,ach:{},book:{},known:{},obs:{},sp:2,spT:n,pending:[],
 world:{trash:MAP.litter.map(o=>({...o,id:uid()})),picks:[],placed:[]},
 cat:{stage:0,feeds:0,played:0,near:0,bow:0,spot:null},hurt:null,scene:'home',seen:{},
 map2:1,rare2:0,otter:{stage:0,feeds:0,own:0,fed:0},fox:{stage:0,feeds:0,steals:0,own:0,scarf:0},look:defLook(girl),wear:{},hints:{},hlog:[],mem:0,star6:1}}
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
// near = [i,j]: shift a little from this place; without it the cat may choose any part of the forest.
// While there is litter the cat stays at the edge of the map, far from the camp
function chooseCatSpot(near){const C=MAP.camp,dirty=S&&S.world.trash.length>0,things=S&&S.cat&&S.cat.feeds&&!dirty?S.world.placed.filter(p=>IT[p.k].comfy):[];let cand=[];
 for(const h of MAP.hides){const e=Math.min(h.i,h.j,N-h.i,N-h.j);if(dirty?e<3.8||e>8.5:e<5.5)continue;const d=dist(h.i,h.j,C[0],C[1]);if(d<(dirty?12:7)||pondD(h.i,h.j)<1.9)continue;
  const w=(terrain(h.i,h.j)==='dark'?2:1)*(e<9?1.5:1)*(d>12?1.4:1)*(h.den?5:1);cand.push({i:h.i,j:h.j,w})}
 const cave=MAP.caveTile;if(cave)cand.push({i:cave[0],j:cave[1],w:4,cave:1});
 for(const f of [things.length&&(c=>things.some(p=>dist(c.i,c.j,p.i,p.j)<6)),near&&(c=>{const d=dist(c.i,c.j,near[0],near[1]);return d>3&&d<7.5}),near&&(c=>dist(c.i,c.j,near[0],near[1])<11)])if(f){const q=cand.filter(f);if(q.length){cand=q;break}}
 let tot=cand.reduce((s,c)=>s+c.w,0),r=Math.random()*tot,ch=cand[0];for(const c of cand){r-=c.w;if(r<=0){ch=c;break}}
 // clue centre: step from the hiding place towards the middle of the map until the ground is open
 let ci=ch.i,cj=ch.j;const di=N/2-ci,dj=N/2-cj,l=Math.hypot(di,dj)||1;
 const open=(a,b)=>walkable(a,b)&&!MAP.trees.some(t=>dist(t.i,t.j,a,b)<1.6);let ok=0;
 for(let s=1.2;s<14;s+=.25){const a=ch.i+di/l*s,b=ch.j+dj/l*s;if(open(a,b)){ci=a;cj=b;ok=1;break}}
 if(!ok)for(let s=1.2;s<14;s+=.25){const a=ch.i+di/l*s,b=ch.j+dj/l*s;if(walkable(a,b)){ci=a;cj=b;break}}
 return{hi:ch.i,hj:ch.j,ci,cj,cave:!!ch.cave}}
// prefer a place with enough open ground for a good chain of prints
function newCatSpot(near){const was=S.cat.spot;for(let n=0;n<5;n++){S.cat.spot=chooseCatSpot(near);if(was&&S.cat.spot.hi===was.hi)continue;if(makeTrail(S.cat.spot).length>=8)break}saveSoon()}
function genDay(first){const w=S.world;
 const pines=MAP.trees.filter(t=>(t.f==='pine'||t.f==='spruce')&&walkable(t.i+.7,t.j+.7)&&Math.min(t.i,t.j,N-t.i,N-t.j)>5);
 const apples=MAP.trees.filter(t=>t.f==='apple'&&walkable(t.i+.7,t.j+.7)&&Math.min(t.i,t.j,N-t.i,N-t.j)>4);
 const cnt=k=>w.picks.filter(p=>p.k===k).length;
 for(let n=0;n<12&&cnt('cone')<5&&pines.length;n++){const tr=pick(pines);const [i,j]=randNear(tr.i+.8,tr.j+.8,.6);w.picks.push({k:'cone',i,j,id:uid()})}
 for(let n=0;n<12&&cnt('apple')<4&&apples.length;n++){const tr=pick(apples);const [i,j]=randNear(tr.i+.8,tr.j+.8,.6);w.picks.push({k:'apple',i,j,id:uid()})}
 if(!first&&S.day%3===0&&w.trash.length<4){const C=MAP.camp;for(let k=0;k<2;k++){const [i,j]=randNear(C[0],C[1],2.4);w.trash.push({k:pick(['bottle','can','pbag','paper']),i,j,id:uid()})}
  if(S.rare2&&Math.random()<.5){const [i,j]=shoreSpot(1.35);w.trash.push({k:pick(['bottle','can','paper']),i,j,id:uid()})}}
 if(!S.hurt&&(first||Math.random()<.45)){const [i,j]=spreadSpots(1)[0];S.hurt={i,j,kind:Math.random()<.5?'tit':'robin',sev:first?'light':(Math.random()<.6?'light':'heavy'),nest:0,ban:0,ant:0}}
 newCatSpot();
 // placed food spoils overnight (keeps the map tidy); comfort items and tripods stay
 if(!first)w.placed=w.placed.filter(p=>!IT[p.k].catFood&&!IT[p.k].food||Math.random()<.5);for(const p of w.placed)p.z=0;
 saveSoon()}

