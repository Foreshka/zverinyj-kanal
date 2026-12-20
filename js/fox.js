/* Лиса: нюхающий носик, лапка-воришка, башмачок, подарки
   S.fox.stage: 0 крадёт еду (feeds до 2), 1 не боится, 2 воришка дорогих вещей (steals до 2), 3 ждёт башмачок, 4 дружит и гуляет */
'use strict';
/* hold — сколько секунд держится носик по ступеням, gap — пауза, theft — как часто лапка сама утаскивает находку у дерева, gift — как часто приносит подарок, shake — сколько секунд дерево трясётся перед носиком */
const FOX={hold:[[10,15],[13,18],[14,20],[16,22]],gap:[[5,10],[4,8],[3,6],[2,5]],theft:[35,70],gift:[110,190],cheap:5,shake:1.1};
let fox=null;

/* ---------- a tree where the muzzle can be seen ---------- */
function noseAt(tr){const c=foxNoseS(0),d=c.px||(c.px=c.getContext('2d').getImageData(0,0,c.width,c.height).data),[x,y]=scr(tr.i,tr.j),out=[];
 for(const side of [-1,1]){const x0=Math.round(x+side*7-c.width/2),y0=Math.round(y-6-c.height);let all=0,vis=0;
  for(let v=0;v<c.height;v++)for(let u=0;u<c.width;u++)if(d[(v*c.width+(side>0?u:c.width-1-u))*4+3]){all++;if(!covered(x0+u,y0+v))vis++}if(vis>all*.5&&vis<all*.93)out.push(side)}
 return out.length?{i:tr.i,j:tr.j,s:tr.s,pic:tr.pic,side:pick(out)}:null}
function foxTree(a){const shoe=S.world.placed.find(p=>p.k==='shoe'),sp=S.cat.near?null:S.cat.spot;
 const ok=MAP.trees.filter(o=>{const e=Math.min(o.i,o.j,N-o.i,N-o.j);return e>4.2&&!inPlateau(o.i,o.j)&&pondD(o.i,o.j)>2.2&&o.f!=='snag'&&dist(o.i,o.j,...MAP.camp)>6&&(!sp||dist(o.i,o.j,sp.ci,sp.cj)>9)&&!S.world.trash.some(q=>dist(q.i,q.j,o.i,o.j)<5)&&!(a.tr&&dist(a.tr.i,a.tr.j,o.i,o.j)<3)&&!(cat&&cat.free&&dist(cat.i,cat.j,o.i,o.j)<6)});
 const near=shoe&&S.fox.stage>=3?ok.filter(o=>dist(o.i,o.j,shoe.i,shoe.j)<RARE.foxR):[];
 for(const list of [near,ok])for(let n=0;n<60&&list.length;n++){const q=noseAt(pick(list));if(q)return q}return null}
function spawnFox(){const free=S.fox.stage>=4;let p=[N*.7,N*.7];if(free)p=openSpot(pick([12,33]),pick([27,30]),4);fox=mkA('fox',p[0],p[1],free?'sit':'gone',{hide:free?0:1,plan:[],tr:null,theftT:nowS+rand(...FOX.theft),giftT:nowS+rand(35,60)});ents.push(fox)}

/* ---------- what the fox wants ---------- */
const foxThing=p=>p.k!=='tripod'&&!p.sn;
function foxWant(a){const x=S.fox;if(x.stage>=4)return S.world.placed.find(p=>IT[p.k].foxFood&&ownerOf(p)==='fox');if(!a.tr)return null;
 const near=S.world.placed.filter(p=>dist(p.i,p.j,a.tr.i,a.tr.j)<=RARE.foxR);
 return(x.stage===3&&!x.own&&near.find(p=>p.k==='shoe'))||(x.stage===2&&near.find(p=>foxThing(p)&&p.top&&IT[p.k].p>=FOX.cheap))||near.find(p=>IT[p.k].foxFood&&ownerOf(p)==='fox')||(x.stage===2&&near.find(foxThing))||null}
function upFox(a,dt){const x=S.fox;
 if(atEase(a)&&nowS>(a.chk||0)){a.chk=nowS+.4;const p=foxWant(a);
  if(p){if(a.see!==p){a.see=p;a.seeT=nowS+(a.hide?rand(1.5,3):rand(1.5,2.5))}else if(nowS>=a.seeT){a.see=null;foxGo(a,p)}}
  else{a.see=null;if(a.st==='nose'&&(handsFull('foxFood')||x.stage===2&&drag))a.t=Math.max(a.t,3);if(x.stage<4&&nowS>a.theftT)foxTheft(a);if(x.stage>=4)turnAside(a,cat,RARE.pond)}}
 if(!runPlan(a,dt))foxThink(a)}
function foxThink(a){const x=S.fox,g=x.stage;if(g>=4){foxFree(a);return}
 const go=()=>{const q=foxTree(a);if(q)a.tr=q};
 const seen=[{st:'nose',t:rand(...FOX.hold[g]),w:1,on:b=>{if(!b.tr){setPlan(b,[]);return}b.i=b.tr.i;b.j=b.tr.j;b.dir=b.tr.side;b.z=7}}];
 const shoe=g===3&&x.own&&S.world.placed.find(p=>p.k==='shoe');
 if(a.tr&&shoe&&Math.random()<.55&&dist(a.tr.i,a.tr.j,shoe.i,shoe.j)<=RARE.foxR){foxPlay(a,shoe);return}
 if(a.tr&&g>=2&&Math.random()<.3+g*.06){const p=openSpot(a.tr.i+.8,a.tr.j+.8,1.8);setPlan(a,[out(a),{st:'walk',go:p,sp:1.2,w:1},{st:'sniff',t:2.5,w:1},{st:'sit',t:rand(4,8),w:1},home(a),{st:'gone',hide:1,t:2,w:1}]);return}
 setPlan(a,[{st:'gone',hide:1,t:rand(...FOX.gap[g]),w:1,fin:go},{st:'gone',hide:1,t:FOX.shake,w:1,on:foxShake},...seen])}
// the tree trembles a little, then the nose comes out
let shakeP=null,shakeT=0;
function foxShake(a){if(!a.tr)return;a.i=a.tr.i;a.j=a.tr.j;shakeP=a.tr.pic;shakeT=nowS;snd('rustle',a)}
function drawShake(g,s){const q=(nowS-shakeT)/FOX.shake;if(q>1||q<0){shakeP=null;g.drawImage(s.c,s.x,s.y);return}const w=s.c.width,h=s.c.height,f=Math.sin(nowS*32)*3*Math.sin(Math.PI*q);
 for(let y=0;y<h;y+=3)g.drawImage(s.c,0,y,w,Math.min(3,h-y),s.x+Math.round(f*(1-y/h)),s.y+y,w,Math.min(3,h-y))}
const out=a=>({st:'walk',t:.01,on:b=>{b.i=a.tr.i+.15;b.j=a.tr.j+.15;b.z=0}});
const home=a=>({st:'walk',go:()=>[a.tr.i-.05,a.tr.j-.05],sp:1.7,path:1});
const gone=()=>({st:'gone',hide:1,t:rand(3,6),w:1});

/* ---------- comes to the thing ---------- */
function foxGo(a,p){const x=S.fox,food=IT[p.k].foxFood;
 if(x.stage<1){const tr=nearestTree(p.i,p.j);if(tr&&dist(tr.i,tr.j,p.i,p.j)<1.8)foxPaw(a,tr,p,foxFed);else foxDash(a,p);return}
 if(x.stage===3&&p.k==='shoe'){foxPlay(a,p);return}
 const b=beside(x.stage>=4?a:a.tr,p),lost=()=>{if(!laid(p))setPlan(a,x.stage<4?[home(a),gone()]:[])},start=x.stage<4?[out(a)]:[],end=x.stage<4?[home(a),gone()]:[];
 const come={st:'walk',go:b.at,sp:1.2,path:1,fin:lost,on:()=>snd('rustle',a)},sniff={st:'sniff',t:2.2,face:b.f,on:()=>snd('sniff',a)};
 if(x.stage===2&&p.top&&IT[p.k].p>=FOX.cheap){setPlan(a,[...start,come,sniff,{st:'ograb',t:.6,face:b.f,fin:()=>{if(!laid(p))return;unlay(p);a.carry=p.k;snd('yip',a)}},{st:'steal',go:()=>openSpot(a.tr.i,a.tr.j,2.5),sp:2.2,path:1},{...home(a),st:'steal',sp:3,fin:()=>{a.carry=null;foxStole(a)}},gone()]);return}
 if(food){setPlan(a,[...start,come,sniff,{st:'feat',t:7,face:b.f,fin:()=>{if(!laid(p))return;unlay(p);addFx('heart',a);foxFed(a)}},{st:'sit',t:rand(3,5)},...end]);return}
 setPlan(a,[...start,come,{...sniff,t:3.2,fin:()=>{p.sn=1;toast(t('fxCheap'),4200)}},...end])}
function foxDash(a,p){const b=beside(a.tr,p);setPlan(a,[out(a),{st:'run',go:b.at,sp:3.4,path:1,on:()=>{snd('rustle',a);toast(t('catCome'),2400)},fin:()=>{if(!laid(p))setPlan(a,[home(a),gone()])}},
  {st:'ograb',t:.5,face:b.f,fin:()=>{if(!laid(p))return;unlay(p);a.carry=p.k}},{...home(a),st:'steal',sp:3.6,fin:()=>{a.carry=null;foxFed(a)}},gone()])}
// quick paw from behind the tree; end = what happens after
function foxPaw(a,tr,p,end){const d=dist(tr.i,tr.j,p.i,p.j),arr=S.world.placed.includes(p)?'placed':'picks';
 setPlan(a,[{st:'paw',go:[p.i,p.j],sp:Math.max(1,d/.3),on:b=>{b.i=tr.i;b.j=tr.j;b.z=0;b.arm=tr;snd('rustle',b)},fin:()=>{if(S.world[arr].includes(p)){S.world[arr]=S.world[arr].filter(q=>q!==p);a.carry=p.k;a.got=1;saveSoon()}}},
  {st:'paw',go:[tr.i,tr.j],sp:Math.max(1,d/.4),fin:()=>{a.carry=null;if(a.got&&end)end(a);a.got=0}},gone()])}
// steals finds that lie by a tree or a bush, but only when the player can see it
function foxTheft(a){a.theftT=nowS+rand(...FOX.theft);const w=S.world,sp=S.cat.spot;
 const c=[...w.picks,...w.placed.filter(p=>IT[p.k].foxFood&&!nearWater(p)&&!(sp&&!S.cat.near&&dist(p.i,p.j,sp.ci,sp.cj)<5))].filter(p=>p.k!=='coin'&&!(drag&&dragSrc.o===p)&&onScreen(p)&&!w.trash.some(q=>dist(q.i,q.j,p.i,p.j)<3));
 for(const p of c){const o=[...MAP.trees,...MAP.hides].find(q=>dist(q.i,q.j,p.i,p.j)<1.5);if(o){foxPaw(a,o,p,S.fox.stage<1&&w.placed.includes(p)?foxFed:null);return}}a.theftT=nowS+12}
function foxFed(a){const x=S.fox;
 if(x.stage===0){x.feeds++;markSeen('fox');toast(t(x.feeds<2?'fxGrab1':'fxGrab2'),4200);if(x.feeds>=2)x.stage=1}
 else if(x.stage===1){x.stage=2;x.feeds++;toast(t('fxFed'),4600)}
 else if(x.stage===3&&x.own){x.stage=4;a.giftT=nowS+rand(25,40);toast(t('fxFriend'),5200);SND.play('heal');setPlan(a,[{st:'sit',t:3}])}
 saveSoon()}
function foxStole(a){const x=S.fox;x.steals++;addFx('heart',a);if(x.steals>=2){x.stage=3;toast(t('fxShoe'),5600);SND.play('level')}else toast(t('fxStole'),4600);saveSoon()}
function foxPlay(a,p){const x=S.fox,b=beside(a.tr&&x.stage<4?a.tr:a,p),c=[p.i,p.j];
 setPlan(a,[...(x.stage<4?[out(a)]:[]),{st:'walk',go:b.at,sp:1.4,path:1,w:x.stage>=4,fin:()=>{if(!laid(p))setPlan(a,x.stage<4?[home(a),gone()]:[])}},{st:'sniff',t:1.4,face:b.f,on:()=>snd('sniff',a)},
  {st:'fplay',t:rand(13,16),on:()=>snd('yip',a),tick:()=>{if(!laid(p)){setPlan(a,x.stage<4?[home(a),gone()]:[]);return}p.z=Math.abs(Math.sin(nowS*2.6))*14;a.dir=Math.sin(nowS*.9)>0?1:-1;p.i=a.i+a.dir*.62;p.j=a.j-a.dir*.62+.02},
   fin:()=>{p.z=0;if(laid(p)&&!walkable(p.i,p.j)){p.i=c[0];p.j=c[1]}addFx('heart',a);if(!x.own){x.own=1;toast(t('fxOwn'),4600)}saveSoon()}},{st:'roll',t:3},{st:'sit',t:rand(2,4)},...(x.stage<4?[home(a),gone()]:[])])}

/* ---------- friend: walks free ---------- */
function foxFree(a){const r=Math.random(),c=cat&&!cat.gone?cat:null,W={path:1,w:1};
 if(nowS>a.giftT){foxGift(a);return}
 const shoe=S.world.placed.find(p=>p.k==='shoe');if(shoe&&r<.16){foxPlay(a,shoe);return}
 if(r<.4){let p=shoreSpot(1.4);for(let n=0;n<12&&!(inView(p[0]+1.45,p[1]-1.45)||inView(p[0]-1.45,p[1]+1.45));n++)p=shoreSpot(1.4);setPlan(a,[{st:'walk',go:p,sp:1.3,...W},{st:'sit',t:2,w:1,fin:()=>duo(a)},{st:'sit',t:rand(4,7),w:1}]);return}
 setPlan(a,[{st:'walk',go:wander(a,10,RARE.pond,c),sp:1.1,...W},pick([{st:'sniff',t:3,w:1},{st:'sit',t:rand(4,8),w:1},{st:'nap',t:rand(7,11),w:1},{st:'roll',t:3,w:1}])])}
// plays with the otter on the shore, if she is a friend too
function duo(a){const o=otter;if(S.otter.stage<4||!o||!o.q||!o.q.w||(cu&&cu.a===o))return;let side=a.i-a.j<14.5?1:-1;const len=12,at=s=>[a.i+s*1.45,a.j-s*1.45],ok=p=>walkable(...p)&&pondD(...p)>1.05&&inView(...p);if(!ok(at(side)))side=-side;const p=at(side);if(!ok(p))return;a.dir=side;
 setPlan(o,[{st:'auto',go:p,sp:2.4},{st:'duo',t:len,face:-side,on:()=>{snd('squeak',o);if(a.q&&a.q.w)setPlan(a,[{st:'duo',t:len,face:side,fin:()=>addFx('heart',a)},{st:'sit',t:3,w:1}]);snd('yip',a)}},{st:'shake',t:1.2,w:1}])}
function foxGift(a){a.giftT=nowS+rand(...FOX.gift);if(S.world.picks.filter(p=>p.gift).length>=2){foxFree(a);return}const [ci,cj]=tileOf(camX+VW/2,camY+VH*.45),p=openSpot(clamp(ci,4,N-4),clamp(cj,4,N-4),3),k=pick(['cone','apple','cone','apple','coin']);
 const c=pondD(...p)>RARE.pond&&walkable(...p)?p:wander(a,8,RARE.pond);
 setPlan(a,[{st:'steal',t:.1,on:()=>a.carry=k},{st:'bring',go:c,sp:1.9,path:1},{st:'gift',t:2.4,fin:()=>{a.carry=null;S.world.picks.push({k,gift:1,i:a.i+.5,j:a.j+.3,id:uid()});toast(t('fxGift'),4200);SND.play('heart');addFx('heart',a);saveSoon()}},{st:'sit',t:4,w:1}])}
