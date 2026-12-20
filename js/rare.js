/* Общее для редких животных: поиск дороги, планы действий, чья это еда, свободная прогулка кота */
'use strict';
/* pond — насколько близко к воде можно идти по суше (1 — край воды), foxR — с какого расстояния лиса чует вещь у своего дерева (в клетках) */
const RARE={pond:1.2,catPond:1.75,foxR:4.5};

/* ---------- way around the pond, the hill and the edge of the map ---------- */
const pathGrid={};
const wayOpen=(i,j,k)=>walkable(i,j)&&pondD(i,j)>k&&streamD(i,j)>1&&segD(i,j,LOG.a,LOG.b)>.9;
function gridOf(k){return pathGrid[k]||(pathGrid[k]=Uint8Array.from({length:N*N},(_,q)=>wayOpen(q%N+.5,(q/N|0)+.5,k)?1:0))}
function seeLine(a,b,k){const n=Math.ceil(dist(a[0],a[1],b[0],b[1])/.3);for(let q=1;q<n;q++)if(!wayOpen(a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n,k))return false;return true}
function findPath(i0,j0,i1,j1,k){k=k||RARE.pond;const A=[i0,j0],B=[i1,j1];if(seeLine(A,B,k))return[B];
 const G=gridOf(k),near=(i,j)=>{let b=-1,bd=1e9;for(let q=0;q<G.length;q++)if(G[q]){const d=dist(q%N+.5,(q/N|0)+.5,i,j);if(d<bd){bd=d;b=q}}return b};
 const s=near(i0,j0),e=near(i1,j1),C=new Float32Array(N*N).fill(1e9),from=new Int16Array(N*N).fill(-1),ei=e%N,ej=e/N|0;let open=[s];C[s]=0;
 while(open.length){let bi=0,bv=1e9;for(let q=0;q<open.length;q++){const c=open[q],v=C[c]+Math.hypot(c%N-ei,(c/N|0)-ej);if(v<bv){bv=v;bi=q}}
  const c=open[bi];open[bi]=open[open.length-1];open.pop();if(c===e)break;const ci=c%N,cj=c/N|0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const i=ci+di,j=cj+dj;if(i<0||j<0||i>=N||j>=N)continue;const q=j*N+i;if(!G[q]||(di&&dj&&(!G[cj*N+i]||!G[j*N+ci])))continue;const v=C[c]+(di&&dj?1.414:1);if(v<C[q]-1e-4){if(C[q]===1e9)open.push(q);C[q]=v;from[q]=c}}}
 if(from[e]<0)return[B];const way=[B];for(let q=e;q>=0&&q!==s;q=from[q])way.unshift([q%N+.5,(q/N|0)+.5]);
 const out=[];let cur=A,w=0;while(w<way.length){let f=w;for(let q=way.length-1;q>w;q--)if(seeLine(cur,way[q],k)){f=q;break}out.push(way[f]);cur=way[f];w=f+1}return out}

/* ---------- plans: a list of steps, done one after another ----------
   step: {st: what it does, t: seconds | go: [i,j] with sp: speed, path: go round obstacles, z: [from,to] height, lift: drawn above things,
          hide: not seen, w: may be interrupted, face: 1 right −1 left, on/tick/fin: what happens at the start / all the time / at the end} */
function setPlan(a,steps){a.plan=steps;a.q=null;a.carry=null}
function runPlan(a,dt){if(!a.q){const q=a.plan&&a.plan.shift();if(!q)return false;a.q=q;a.pt=a.ph=0;a.t=q.t||0;a.from=[a.i,a.j];if(q.on)q.on(a);if(a.q!==q)return true;
  if(q.go){a.goal=typeof q.go==='function'?q.go(a):q.go;a.way=q.path?findPath(a.i,a.j,a.goal[0],a.goal[1],q.pond):[a.goal]}if(q.face)a.dir=q.face}
 const q=a.q;a.hide=!!q.hide;a.lift=q.lift||0;a.st=q.st==='auto'?(wet(a)?'swim':'walk'):q.st;let done;
 if(q.go){const p=a.way[0];if(!p||moveTo(a,p[0],p[1],q.sp||1,dt))a.way.shift();done=!a.way.length;
  if(q.z){const all=dist(a.from[0],a.from[1],a.goal[0],a.goal[1])||1;a.z=q.z[0]+(q.z[1]-q.z[0])*clamp(1-dist(a.i,a.j,a.goal[0],a.goal[1])/all,0,1)}else if(!q.lift)a.z=0}
 else{a.t-=dt;done=a.t<=0}
 if(q.tick)q.tick(a,dt);
 if(done&&a.q===q){a.q=null;if(q.fin)q.fin(a)}return true}
const atEase=a=>a.q?a.q.w:!a.plan||!a.plan.length||a.plan[0].w; // nothing important to finish
const wet=a=>pondD(a.i,a.j)<1||streamD(a.i,a.j)<1;
const laid=p=>S.world.placed.includes(p);
const unlay=p=>{S.world.placed=S.world.placed.filter(q=>q!==p);saveSoon()};
// place to stand so that the muzzle is right over the thing; face: where to look
function beside(a,p){const at=s=>[p.i-.5*s-.1,p.j+.5*s-.1];let f=a.i-a.j<=p.i-p.j?1:-1;if(!walkable(...at(f))&&walkable(...at(-f)))f*=-1;return{at:at(f),f}}
// an animal standing here is not hidden by trees
const inView=(i,j)=>{const [x,y]=scr(i,j);for(const u of [-15,0,15])for(const v of [-4,-16])if(covered(x+u,y+v))return false;return true};
// open place that trees do not hide
function openSpot(i,j,r,k){for(let n=0;n<30;n++){const [a,b]=randNear(i,j,r);if(!wayOpen(a,b,k||RARE.pond))continue;if(inView(a,b))return[a,b]}return randNear(i,j,r)}

/* ---------- who takes the thing the player has put ---------- */
const nearWater=p=>pondD(p.i,p.j)<1.7;
function ownerOf(p){const I=IT[p.k];if(S.rare2){if(I.otter&&nearWater(p))return'otter';
  if(fox&&I.foxFood){if(S.fox.stage<4){if(fox.tr&&dist(fox.tr.i,fox.tr.j,p.i,p.j)<=RARE.foxR&&(S.cat.near||!S.cat.spot||dist(S.cat.spot.ci,S.cat.spot.cj,p.i,p.j)>dist(fox.tr.i,fox.tr.j,p.i,p.j)))return'fox'}
   else if(dist(fox.i,fox.j,p.i,p.j)<8&&!(cat&&dist(cat.i,cat.j,p.i,p.j)<dist(fox.i,fox.j,p.i,p.j)))return'fox'}}
 return'cat'}
const handsFull=f=>drag&&dragSrc&&IT[dragSrc.k]&&IT[dragSrc.k][f]; // the player is carrying the bait right now
// somebody rare is in plain sight
const rareOut=()=>(cat&&!cat.gone&&onScreen(cat))||[otter,fox].some(a=>a&&!a.hide&&!['peek','nose','paw'].includes(a.st)&&onScreen(a));

/* ---------- the wildcat that trusts you walks free ---------- */
function freeCat(){const sp=S.cat.spot||{ci:N/2,cj:N/2};const [i,j]=openSpot(sp.ci,sp.cj,3,RARE.catPond);cat=mkA('cat',i,j,'sit',{out:1,free:1,alpha:0,plan:[]});ents.push(cat)}
function catThings(){return S.world.placed.filter(p=>IT[p.k].comfy)}
function catThink(a){const f=S.world.placed.filter(p=>IT[p.k].catFood&&ownerOf(p)==='cat').sort((p,q)=>dist(p.i,p.j,a.i,a.j)-dist(q.i,q.j,a.i,a.j))[0],w={pond:RARE.catPond,path:1};
 if(f){const b=beside(a,f);setPlan(a,[{st:'walk',go:b.at,sp:1.5,...w,fin:()=>{if(!laid(f))setPlan(a,[])}},{st:'eat',t:7,face:b.f,fin:()=>{if(laid(f)){unlay(f);addFx('heart',a)}}},{st:'groom',t:5,w:1},{st:'sit',t:rand(3,5),w:1}]);return}
 const th=catThings();
 if(th.length&&Math.random()<.42){const it=pick(th),k=it.k;setPlan(a,[{st:'walk',go:[it.i-.2,it.j-.2],sp:1,...w,w:1,fin:()=>{if(!laid(it))setPlan(a,[])}},{st:k==='cushion'?'rest':k==='yarn'?'play':'house',t:k==='house'?7:9},{st:'sit',t:3,w:1}]);return}
 const [i,j]=wander(a,9,RARE.catPond,fox&&!fox.hide?fox:null);setPlan(a,[{st:'walk',go:[i,j],sp:.8,...w,w:1},pick([{st:'sit',t:rand(4,8),w:1},{st:'groom',t:5,w:1},{st:'nap',t:rand(7,11),w:1},{st:'sit',t:rand(3,5),w:1}])])}
// somewhere within r cells, away from the other one
function wander(a,r,k,other){let best=null;for(let n=0;n<14;n++){const p=openSpot(a.i,a.j,r,k);if(dist(p[0],p[1],a.i,a.j)<2)continue;if(!other||dist(p[0],p[1],other.i,other.j)>7)return p;if(!best||dist(p[0],p[1],other.i,other.j)>dist(best[0],best[1],other.i,other.j))best=p}return best||[a.i,a.j]}
// cat and fox calmly turn aside when they meet
function turnAside(a,b,k){if(!b||b.hide||!a.q||!a.q.w||!a.q.go||nowS<(a.turnT||0)||dist(a.i,a.j,b.i,b.j)>4.5)return;a.turnT=nowS+5;setPlan(a,[{st:'walk',go:wander(a,9,k,b),sp:.9,path:1,pond:k,w:1}])}
function upFreeCat(a,dt){a.alpha=Math.min(1,a.alpha+dt*2);turnAside(a,fox,RARE.catPond);
 if(a.q&&a.q.w&&nowS>(a.chk||0)){a.chk=nowS+1;if(a.food!==1&&S.world.placed.some(p=>IT[p.k].catFood&&ownerOf(p)==='cat'))setPlan(a,[])}
 if(!runPlan(a,dt))catThink(a)}

/* ---------- called every frame in the forest ---------- */
function startRare(){otter=fox=null;if(S.cat.near)freeCat();if(S.rare2){spawnOtter();spawnFox()}}
function upRare(dt){const busy=a=>cu&&cu.a===a;if(otter&&!busy(otter))upOtter(otter,dt);if(fox&&!busy(fox))upFox(fox,dt)}
// otter and fox come only when the cat trusts completely
function meetRare(){if(S.rare2)return;S.rare2=1;S.newRare=1;saveSoon()}
// a list of what has already been done; the next step stays a secret
function pathHtml(list){const n=list.filter(x=>x[0]).length;return`<ul class="trust">${list.map(([ok,k])=>ok?`<li class="ok">✔ ${t(k)}</li>`:'').join('')}${n<list.length?'<li>○ ???</li>':''}</ul>`}
