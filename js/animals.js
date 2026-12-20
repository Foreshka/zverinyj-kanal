/* Поведение животных и дикого кота */
'use strict';
/* ---------- entities ---------- */
function mkA(kind,i,j,st,o){return Object.assign({kind,i,j,z:0,st,t:rand(1,3),ph:0,pt:0,dir:1,ti:i,tj:j},o||{})}
// animals live all over the map: the map is cut into zones and each animal gets its own zone
function spreadSpots(n){const Z=[];for(let a=0;a<5;a++)for(let b=0;b<5;b++)Z.push([6.2+a*7.9,6.2+b*7.9]);
 for(let k=Z.length-1;k>0;k--){const r=Math.random()*(k+1)|0;[Z[k],Z[r]]=[Z[r],Z[k]]}
 const out=[];for(const [zi,zj] of Z){if(out.length>=n)break;for(let q=0;q<25;q++){const i=zi+rand(-3,3),j=zj+rand(-3,3);if(walkable(i,j)&&walkable(i+.6,j)&&walkable(i,j+.6)){out.push([i,j]);break}}}
 while(out.length<n)out.push(randNear(N/2,N/2,8));return out}
function buildForest(){ents=[];fx=[];cat=null;
 const sp=spreadSpots(19);let k=0;const next=()=>sp[k++];
 for(let n=0;n<3;n++){const h=next();ents.push(mkA('hog',h[0],h[1],'walk',{home:h}))}
 for(let n=0;n<3;n++){const h=next();const tr=nearestTree(h[0],h[1]);ents.push(mkA('sq',h[0],h[1],'run',{home:h,tree:tr}))}
 for(const kd of ['tit','robin','tit','robin','tit','robin']){const h=next();ents.push(mkA(kd,h[0],h[1],'peck',{home:h}))}
 for(let n=0;n<7;n++){const h=next();ents.push(mkA('bfly',h[0],h[1],'flutter',{v:n%3,home:h,z:10}))}
 if(S.hurt)ents.push(mkHurt());startRare()}
function mkHurt(){const h=S.hurt;return mkA(h.kind,h.i,h.j,'hurt',{hurtBird:1,nest:h.nest})}
function nearestTree(i,j,f){let b=null,bd=1e9;for(const t of MAP.trees){if(f&&!f(t))continue;const e=Math.min(t.i,t.j,N-t.i,N-t.j);if(e<3.5)continue;const d=dist(i,j,t.i,t.j);if(d<bd){bd=d;b=t}}return b}
function moveTo(a,ti,tj,sp,dt){const di=ti-a.i,dj=tj-a.j,d=Math.hypot(di,dj);if(d<.05){a.i=ti;a.j=tj;return true}const k=Math.min(d,sp*dt)/d;a.i+=di*k;a.j+=dj*k;const sx=di-dj;if(Math.abs(sx)>.02)a.dir=sx>0?1:-1;return false}
function foodNear(a,r){let b=null,bd=r;for(const p of S.world.placed){const f=IT[p.k].food;if(!f||!f.includes(a.kind))continue;const d=dist(a.i,a.j,p.i,p.j);if(d<bd){bd=d;b=p}}return b}
function eatFood(a,p){S.world.placed=S.world.placed.filter(q=>q!==p);addFx('heart',a);saveSoon()}
const catOut=()=>cat&&cat.out;
// the cat that trusts you scares the others only when it is close; a wild one scares the whole forest
const catScare=(a,r)=>catOut()&&dist(a.i,a.j,cat.i,cat.j)<(cat.free?3.2:r||99);
function snd(k,a){if(!a||onScreen(a))SND.play(k)}
function onScreen(a){const [x,y]=scr(a.i,a.j);return x>camX-10&&x<camX+VW+10&&y>camY-10&&y<camY+VH+30}

function upHog(a,dt){a.t-=dt;
 if(catScare(a,7)){a.st='ball';a.t=2;return}
 if(a.st==='ball'){if(a.t<0){a.st='walk';a.t=0}return}
 if(a.st==='goeat'){if(!S.world.placed.includes(a.food)){a.st='walk';return}if(moveTo(a,a.food.i,a.food.j,.7,dt)){a.st='eat';a.t=5;snd('sniff',a)}return}
 if(a.st==='eat'){if(a.t<0){if(a.food)eatFood(a,a.food);a.food=null;a.st='walk';a.t=0}return}
 if(a.st==='walk'){if(a.t>0&&!a.moving){return}
  if(!a.moving){const f=foodNear(a,7);if(f){a.food=f;a.st='goeat';return}[a.ti,a.tj]=randNear(a.home[0],a.home[1],4.5);a.moving=1}
  if(moveTo(a,a.ti,a.tj,.6,dt)){a.moving=0;a.st=Math.random()<.5?'sniff':'dig';a.t=rand(2,4)}return}
 if(a.t<0){a.st='walk';a.t=rand(.5,2)}}
function upSq(a,dt){a.t-=dt;const tr=a.tree;
 if(catScare(a)&&a.st!=='climb'&&a.st!=='branch'&&a.st!=='scared'){a.st='flee';a.tree=nearestTree(a.i,a.j)}
 if(a.st==='flee'){if(moveTo(a,a.tree.i+.4,a.tree.j+.4,2.4,dt)){a.st='climb';a.scared=1;snd('climb',a)}return}
 if(a.st==='climb'){a.z=Math.min(22*(a.tree.s||1),a.z+dt*24);if(a.z>=22*(a.tree.s||1)-.1){a.st='branch';a.t=rand(3,7)}return}
 if(a.st==='branch'){if(catScare(a)){a.t=2;return}if(a.t<0){a.st='down'}return}
 if(a.st==='down'){a.z=Math.max(0,a.z-dt*26);if(a.z<=0){a.st='sit';a.t=rand(1,2.5)}return}
 if(a.st==='goeat'){if(!S.world.placed.includes(a.food)){a.st='sit';return}if(moveTo(a,a.food.i,a.food.j,1.6,dt)){a.st='nibble';a.t=6;snd('squeak',a)}return}
 if(a.st==='nibble'){if(a.t<0){if(a.food)eatFood(a,a.food);a.food=null;a.st='sit';a.t=1}return}
 if(a.st==='run'){if(moveTo(a,a.ti,a.tj,1.8,dt)){if(a.toTree){a.tree=a.toTree;a.toTree=null;a.st='climb';snd('climb',a)}else{a.st='sit';a.t=rand(1.5,3.5)}}return}
 if(a.t<0){const f=foodNear(a,8);if(f){a.food=f;a.st='goeat';return}
  if(Math.random()<.55){const nt=MAP.trees.filter(t=>dist(t.i,t.j,a.home[0],a.home[1])<5&&walkable(t.i+.4,t.j+.4)&&t.f!=='snag');if(nt.length){const t2=pick(nt);a.toTree=t2;a.ti=t2.i+.4;a.tj=t2.j+.4;a.st='run';return}}
  [a.ti,a.tj]=randNear(a.home[0],a.home[1],3);a.st='run'}}
function upBird(a,dt){a.t-=dt;
 if(a.hurtBird){if(a.st==='thanks'){a.z+=dt*30;a.i+=dt*1.2;if(a.z>80)a.gone=1}else a.st='hurt';return}
 if(catScare(a)&&a.st!=='fly'&&a.st!=='perch'){flyToTree(a);return}
 if(a.st==='fly'){a.fp=Math.min(1,a.fp+dt/a.fd);const p=a.fp,e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;a.i=a.fi+(a.ti-a.fi)*e;a.j=a.fj+(a.tj-a.fj)*e;a.z=a.fz+(a.tz-a.fz)*e+Math.sin(p*Math.PI)*14;
  if(p>=1){if(a.tz>0){a.st='perch';a.t=rand(4,9)}else{a.st='peck';a.t=rand(1,2)}}return}
 if(a.st==='perch'){if(catScare(a)){a.t=3;return}if(a.t<0)flyToGround(a);return}
 if(a.st==='hop'){a.hp+=dt*4;moveTo(a,a.ti,a.tj,1.2,dt);a.z=Math.abs(Math.sin(a.hp*Math.PI))*2;if(a.hp>=1){a.z=0;a.st='peck';a.t=rand(.6,1.8);if(a.food&&dist(a.i,a.j,a.food.i,a.food.j)<.3){a.st='eatp';a.t=5}}return}
 if(a.st==='eatp'){a.st2='peck';if(a.t<0){if(a.food&&S.world.placed.includes(a.food))eatFood(a,a.food);a.food=null;a.st='peck';a.t=1}return}
 if(a.t<0){if(Math.random()<.12){flyToTree(a);return}
  const f=foodNear(a,7);if(f&&!a.food){a.food=f}
  if(a.food&&S.world.placed.includes(a.food)){const d=dist(a.i,a.j,a.food.i,a.food.j);if(d<.3){a.st='eatp';a.t=5;return}const s=Math.min(.6,d);a.ti=a.i+(a.food.i-a.i)/d*s;a.tj=a.j+(a.food.j-a.j)/d*s}
  else{a.food=null;const [i,j]=randNear(a.i,a.j,.7);a.ti=dist(i,j,a.home[0],a.home[1])<4?i:a.home[0];a.tj=dist(i,j,a.home[0],a.home[1])<4?j:a.home[1]}
  a.st='hop';a.hp=0}}
function flyToTree(a){const tr=pick(MAP.trees.filter(t=>dist(t.i,t.j,a.home[0],a.home[1])<7&&Math.min(t.i,t.j,N-t.i,N-t.j)>3))||nearestTree(a.i,a.j);
 Object.assign(a,{st:'fly',fp:0,fi:a.i,fj:a.j,fz:a.z,ti:tr.i+.05,tj:tr.j+.05,tz:Math.round(36*(tr.s||1)),fd:rand(1.2,2)})}
function flyToGround(a){const [i,j]=randNear(a.home[0],a.home[1],2.5);Object.assign(a,{st:'fly',fp:0,fi:a.i,fj:a.j,fz:a.z,ti:i,tj:j,tz:0,fd:rand(1.2,2)})}
function upBfly(a,dt){a.t-=dt;if(a.st==='nectar'){if(a.t<0){a.st='flutter';a.t=rand(4,8)}return}
 if(!a.moving){[a.ti,a.tj]=randNear(a.home[0],a.home[1],2.5);a.moving=1}
 if(moveTo(a,a.ti,a.tj,.8,dt))a.moving=0;a.z=10+Math.sin(nowS*3+a.v)*4;
 if(a.t<0&&Math.random()<.5){a.st='nectar';a.t=rand(3,6);a.z=3}else if(a.t<0)a.t=rand(3,6)}

/* ---------- the wildcat ----------
   CATR — с какого расстояния кот чует еду (в клетках), CATMOVE — через сколько секунд он уходит в другое место,
   CATWAIT — сколько он ждёт, прежде чем выйти к еде: первый раз, потом, и когда вокруг мусор */
const CATR=4.5,CATMOVE=[30,40],CATMOVEDIRTY=60,CATWAIT=[6,4],CATWAITDIRTY=[12,15];
let spotT=0,spotMax=35;
// nobody reacts to the tracks — the cat goes to another place
function catMoves(dt){const c=S.cat;if(handsFull('catFood')||c.feeds>0&&catFoodNearSpot()){return}spotT+=dt;if(spotT<spotMax)return;catLeft();newCatSpot(c.stage?[c.spot.hi,c.spot.hj]:null)}
function catLeft(){spotT=0;spotMax=S.world.trash.length?CATMOVEDIRTY:rand(...CATMOVE)}
function cluesOn(){return S.cat.spot&&!S.cat.near&&!catOut()}
function catFoodNearSpot(){const sp=S.cat.spot;if(!sp)return null;return S.world.placed.find(p=>IT[p.k].catFood&&dist(p.i,p.j,sp.ci,sp.cj)<=CATR&&ownerOf(p)==='cat')}
function tripodScare(){const sp=S.cat.spot;return S.cat.feeds<2&&S.world.placed.some(p=>p.k==='tripod'&&dist(p.i,p.j,sp.ci,sp.cj)<4.5)}
let catWait=0,catNeed=0,scareSaid=0;
function checkCat(dt){if(scene!=='forest')return;
 if(cat){spotT=0;if(cat.free){if(!(cu&&cu.a===cat))upFreeCat(cat,dt)}else upCat(cat,dt);return}if(S.cat.near){freeCat();return}
 const f=catFoodNearSpot();if(!f){catWait=0;catMoves(dt);return}
 if(tripodScare()){if(!scareSaid){scareSaid=1;toast(t('catTripod'),3600)}catWait=0;return}
 catWait+=dt;if(!catNeed)catNeed=S.world.trash.length?rand(...CATWAITDIRTY):CATWAIT[S.cat.stage?1:0];if(catWait>catNeed){catWait=0;catNeed=0;spawnCat(f)}}
function spawnCat(f){const sp=S.cat.spot;cat=mkA('cat',sp.hi+.3,sp.hj+.3,'run',{out:1,food:f,plan:[],alpha:0});
 if(S.cat.stage===0)cat.plan=['toFood','grab','back'];
 else{cat.plan=['toFood','eat','groom'];if(S.cat.feeds+1>=2){for(const k of['cushion','yarn','house']){const it=S.world.placed.find(p=>p.k===k&&dist(p.i,p.j,sp.ci,sp.cj)<5);if(it)cat.plan.push({use:it})}}
  cat.plan.push('sit');if(S.cat.near)cat.plan.push('wander','sit','wander','sit');cat.plan.push('back')}
 ents.push(cat);toast(t(S.cat.stage?'catBack':'catCome'),3200);SND.play('rustle');setTimeout(()=>snd('meow',cat),500);nextCat(cat)}
// stand next to the food so that the muzzle is right over it; a.face = where the cat looks
function besideFood(a){const f=a.food,at=s=>[f.i-.5*s-.1,f.j+.5*s-.1];a.face=a.i-a.j<=f.i-f.j?1:-1;if(!walkable(...at(a.face))&&walkable(...at(-a.face)))a.face*=-1;return at(a.face)}
function nextCat(a){const sp=S.cat.spot,q=a.plan.shift();if(!q){a.gone=1;cat=null;saveSoon();return}
 if(q==='toFood'){a.st=S.cat.stage?'walk':'run';a.tgt=besideFood(a);a.sp=S.cat.stage?.9:2.6;return}
 if(q==='grab'){a.st='grab';a.t=.9;a.pt=a.ph=0;a.dir=a.face;return}
 if(q==='eat'){a.st='eat';a.t=7;a.pt=a.ph=0;a.dir=a.face;return}
 if(q==='groom'){a.st='groom';a.t=5;a.pt=a.ph=0;return}
 if(q==='sit'){a.st='sit';a.t=rand(4,7);return}
 if(q==='wander'){a.st='walk';a.tgt=randNear(sp.ci,sp.cj,2.5);a.sp=.7;return}
 if(q==='back'){a.st='walk';a.tgt=[sp.hi+.3,sp.hj+.3];a.sp=S.cat.stage>=1&&a.grabbed?2.6:1;if(a.grabbed)a.st='run';a.leaving=1;return}
 if(q.use){const it=q.use;if(!S.world.placed.includes(it)){nextCat(a);return}a.st='walk';a.tgt=[it.i-.2,it.j-.2];a.sp=.8;a.using=it;return}}
function upCat(a,dt){if(cu&&cu.a===a)return;a.t-=dt;a.alpha=Math.min(1,a.alpha+dt*3);
 if(a.tgt){if(moveTo(a,a.tgt[0],a.tgt[1],a.sp,dt)){a.tgt=null;
   if(a.leaving){a.gone=1;cat=null;saveSoon();return}
   if(a.using){const k=a.using.k;a.st=k==='cushion'?'rest':k==='yarn'?'play':'house';a.t=k==='yarn'?8:k==='cushion'?9:7;a.useK=k;a.using=null;return}
   if(a.st==='walk'&&!a.plan.length){nextCat(a);return}
   nextCat(a)}return}
 if(a.t>0)return;
 if(a.st==='grab'){S.world.placed=S.world.placed.filter(p=>p!==a.food);a.grabbed=1;S.cat.stage=1;markSeen('cat');toast(t('catGrab'),3600);saveSoon()}
 if(a.st==='eat'){S.world.placed=S.world.placed.filter(p=>p!==a.food);if(S.cat.stage===1){S.cat.feeds++;if(S.cat.feeds===2)toast(t('catCalm'),3600)}addFx('heart',a);saveSoon()}
 if(a.useK==='yarn'&&a.st==='play'&&!S.cat.near){S.cat.played=1;S.cat.near=1;meetRare();if(!otter){spawnOtter();spawnFox()}toast(t('catNear'),4200);SND.play('heal');addFx('heart',a);saveSoon();a.tgt=null;a.useK=null;a.free=1;a.z=0;setPlan(a,[{st:'sit',t:4}]);return}
 a.useK=null;nextCat(a)}
function markSeen(k){if(!S.seen[k]){S.seen[k]=1}}

/* ---------- fx ---------- */
function addFx(type,a,o){fx.push(Object.assign({type,t:0,a,i:a.i,j:a.j,z:a.z||0},o||{}));if(type==='heart')SND.play('heart')}

