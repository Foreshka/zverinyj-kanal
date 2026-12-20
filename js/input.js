/* Мышь и палец в лесу: прокрутка, перетаскивание, нажатия */
'use strict';
/* ---------- pointer: biome ---------- */
let down=null,drag=null,dragSrc=null,hoverItem=null,panV=[0,0];
function lp(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*VW,y:(e.clientY-r.top)/r.height*VH}}
function hitItem(wx,wy){let best=null,bd=11;for(const [arr,ty] of [[S.world.placed,'placed'],[S.world.picks,'pick'],[S.world.trash,'trash']])for(const o of arr){const [x,y]=scr(o.i,o.j);const c=itemS(o.k);const d=Math.hypot(wx-x,(wy-(y-c.height/2))*1.2);if(d<Math.max(bd,c.height/2+3)&&d<(best?best.d:99)){best={o,ty,d}}}return best}
function hitAnimal(wx,wy){let best=null,bd=1e9;for(const a of ents){if(a.gone||a.hide)continue;const [x,y,z]=entPos(a);const c=animalSprite(a);const pad=a.kind==='bfly'||a.kind==='tit'||a.kind==='robin'||a.st==='nose'||a.st==='peek'?6:3;
 if(wx>x-c.width/2-pad&&wx<x+c.width/2+pad&&wy>y-z-c.height-pad&&wy<y-z+pad){const d=Math.hypot(wx-x,wy-(y-z-c.height/2));if(d<bd){bd=d;best=a}}}return best}
function overEl(id,e,m){const el=$(id);if(!el||el.hidden||el.offsetParent===null||el.classList.contains('away'))return false;const r=el.getBoundingClientRect();m=m||8;return e.clientX>=r.left-m&&e.clientX<=r.right+m&&e.clientY>=r.top-m&&e.clientY<=r.bottom+m}
function startDrag(src,e){drag=1;dragSrc=src;const gh=$('ghost');gh.src=iconURL(src.k);gh.hidden=false;moveGhost(e);$('tip').hidden=true;document.body.classList.add('dragging');if(src.ty==='trash')$('trash').classList.add('big');if(src.ty==='inv')$('inv').classList.add('away')} // окно исчезает, остаётся только взятая вещь
function cancelDrag(){if(dragSrc&&dragSrc.ty==='inv')closeInv();drag=null;dragSrc=null;$('ghost').hidden=true;document.body.classList.remove('dragging');$('trash').classList.remove('hot','big');$('tInv').classList.remove('hot')}
function moveGhost(e){const gh=$('ghost');gh.style.transform=`translate(${e.clientX-28}px,${e.clientY-62}px)`;
 $('trash').classList.toggle('hot',overEl('trash',e,14));$('tInv').classList.toggle('hot',overEl('tInv',e)||overEl('inv',e,0))}
function endDrag(e){const src=dragSrc;drag=null;dragSrc=null;$('ghost').hidden=true;document.body.classList.remove('dragging');$('trash').classList.remove('hot','big');$('tInv').classList.remove('hot');
 const w=S.world,ty=src.ty,o=src.o;if(ty==='inv')closeInv();const back=()=>{if(ty==='inv')flyToInv(src.k,{x:e.clientX,y:e.clientY-30})};
 if(overEl('trash',e,14)){if(ty==='trash'){w.trash=w.trash.filter(q=>q!==o);SND.play('trash');if(!w.trash.length&&!S.cat.near&&!cat){newCatSpot();catLeft()}toast(w.trash.length?t('trashed',{n:w.trash.length}):t('allClean'),w.trash.length?1500:3800);if(!w.trash.length)setTimeout(()=>SND.play('rustle'),1200);hud();saveSoon()}else{toast(t('notTrash'),1600);back()}return}
 if(overEl('tInv',e)||overEl('inv',e,0)){if(ty==='trash'){toast(t('isTrash'),2000);return}if(ty==='inv')return;
  const arr=ty==='pick'?'picks':'placed';if(o.k==='coin'){takeCoin(o,{x:e.clientX,y:e.clientY});return}w[arr]=w[arr].filter(q=>q!==o);S.inv[o.k]=(S.inv[o.k]||0)+1;SND.play('pop');toast(t('toInv',{i:itemName(o.k)}),1400);refreshInv();saveSoon();return}
 const p=lp(e);if(p.x<0||p.y<0||p.x>VW||p.y>VH){back();return}const [i,j]=tileOf(camX+p.x,camY+p.y+2);
 const k=ty==='inv'?src.k:o.k;if(!walkable(i,j)&&!(k==='ball'&&pondD(i,j)<.92)){toast(t('cantPlace'),1600);back();return} // мячик можно пустить и на воду
 if(ty==='inv'){if(!(S.inv[src.k]>0))return;if(!IT[src.k].place){toast(t('useExam'),2200);back();return}
  // top — самая дорогая вещь из инвентаря: такие любит лиса
  const top=IT[src.k].p>=Math.max(...invKeys().filter(q=>IT[q].place&&q!=='tripod'&&q!=='shoe').map(q=>IT[q].p));S.inv[src.k]--;const it={k:src.k,i,j,id:uid(),top:top?1:0};w.placed.push(it);SND.play('place');refreshInv();afterPlace(it);saveSoon();return}
 o.i=i;o.j=j;o.sn=0;SND.play('place');if(ty==='placed')afterPlace(o);saveSoon()}
function afterPlace(it){const I=IT[it.k],own=ownerOf(it),sp=S.cat.spot;
 if(own==='otter'){toast(t(otDirty()&&S.otter.stage<4?'otDirty':'catWait'),3000);return}
 if(own==='fox'||S.rare2&&S.fox.stage<4&&fox&&fox.tr&&dist(fox.tr.i,fox.tr.j,it.i,it.j)<=RARE.foxR&&(it.k==='shoe'||S.fox.stage===2&&it.k!=='tripod')){toast(t('catWait'),2600);return}
 if(it.k==='ball'){if(!nearWater(it))toast(t('ballDry'),3200);return}
 if(I.catFood){if(S.cat.near||!sp)return;if(dist(it.i,it.j,sp.ci,sp.cj)>CATR)toast(t('catFar'),3400);else toast(t(S.world.trash.length?'catDirty':'catWait'),3000)}
 else if(it.k==='tripod')toast(t('tripodSet'),3200);else if(I.comfy&&S.cat.feeds<2)toast(t('comfyLow'),3000)}
function tap(p){const wx=camX+p.x,wy=camY+p.y;
 if(mode==='cam'){shotPending=frameRect(p.x,p.y);return}
 const a=hitAnimal(wx,wy);
 if(mode==='exam'){if(a){examM(a);return}toast(t('examNone'),1500);return}
 const h=hitItem(wx,wy);
 if(h){if(h.ty==='pick'){if(h.o.k==='coin'){takeCoin(h.o,e2s(wx,wy));return}S.world.picks=S.world.picks.filter(q=>q!==h.o);S.inv[h.o.k]=(S.inv[h.o.k]||0)+1;SND.play('pop');flyToInv(h.o.k,e2s(wx,wy));toast(t('toInv',{i:itemName(h.o.k)}),1400);refreshInv();saveSoon()}
  else if(h.ty==='trash')flashTip(t('tipTrash'),p.x,p.y);else flashTip(t('tipPlaced',{i:itemName(h.o.k)}),p.x,p.y);return}
 if(a){if(a.kind!=='bfly'&&AN[a.kind].snd)SND.play(AN[a.kind].snd);flashTip(S.known[a.kind]||a.hurtBird?statusOf(a):t('unknownA'),p.x,p.y-10);return}
 if(cluesOn()){const sp=S.cat.spot;const [i,j]=tileOf(wx,wy);if(dist(i,j,sp.ci,sp.cj)<3.2){S.seen.tracks=1;flashTip(t('tipPaws'),p.x,p.y);return}}}
// a coin the fox has brought goes straight to the money
function takeCoin(o,from){S.world.picks=S.world.picks.filter(q=>q!==o);S.money++;SND.play('coin');floatUp('#cMoney','+1');hud();saveSoon()}
function e2s(wx,wy){const r=cv.getBoundingClientRect();return{x:r.left+(wx-camX)/VW*r.width,y:r.top+(wy-camY)/VH*r.height}}
function flyToInv(k,from){const gh=document.createElement('img');gh.src=iconURL(k);gh.className='fly';const to=$('tInv').getBoundingClientRect();gh.style.transform=`translate(${from.x-20}px,${from.y-20}px)`;document.body.appendChild(gh);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{gh.style.transform=`translate(${to.left+to.width/2-20}px,${to.top}px) scale(.6)`;gh.style.opacity='.3'}));setTimeout(()=>gh.remove(),600)}
let tipTO;function flashTip(text,lx,ly){showTip(text,lx,ly);clearTimeout(tipTO);tipTO=setTimeout(()=>$('tip').hidden=true,1800)}
function showTip(text,lx,ly){const r=cv.getBoundingClientRect(),sr=stage.getBoundingClientRect(),e=$('tip');e.textContent=text;e.hidden=false;e.style.left=(r.left-sr.left+lx/VW*r.width)+'px';e.style.top=(r.top-sr.top+ly/VH*r.height)+'px'}
function clampCam(){const mw=MAP.W,mh=MAP.H;camX=mw<=VW?(mw-VW)/2:clamp(camX,0,mw-VW);camY=mh<=VH?(mh-VH)/2:clamp(camY,0,mh-VH)}

cv.addEventListener('pointerdown',e=>{SND.resume();if(pinchEvent(e))return;if(!S&&scene!=='menu')return;cv.setPointerCapture(e.pointerId);const p=lp(e);down={x:e.clientX,y:e.clientY,p,moved:false,last:[e.clientX,e.clientY]};panV=[0,0];
 if(scene==='forest'&&mode!=='cam'){const h=hitItem(camX+p.x,camY+p.y);down.item=h}
 if(scene==='home'){lastInput=nowS}});
cv.addEventListener('pointermove',e=>{if(pinchEvent(e))return;const p=lp(e);
 if(scene==='home'){lastInput=nowS;roomHover(p);return}
 if(scene!=='forest')return;
 if(mode==='cam')camPt=p;
 if(drag){moveGhost(e);return}
 if(!down){const h=hitItem(camX+p.x,camY+p.y);hoverItem=h?h.o:null;if(h&&e.pointerType==='mouse')showTip(itemName(h.o.k),p.x,p.y-14);else if(!h)$('tip').hidden=true;cv.style.cursor=h||hitAnimal(camX+p.x,camY+p.y)?'pointer':(mode==='cam'?'crosshair':'grab');return}
 const dx=e.clientX-down.x,dy=e.clientY-down.y;
 if(!down.moved&&Math.hypot(dx,dy)>7){down.moved=true;if(down.item&&down.item.ty){startDrag({ty:down.item.ty,o:down.item.o,k:down.item.o.k},e);return}}
 if(down.moved){const r=cv.getBoundingClientRect(),k=VW/r.width;const mx=(e.clientX-down.last[0])*k,my=(e.clientY-down.last[1])*k;camX-=mx;camY-=my;panV=[mx,my];clampCam();lastPan=nowS;$('tip').hidden=true}
 down.last=[e.clientX,e.clientY]});
cv.addEventListener('pointerup',e=>{if(pinchEvent(e))return;const d=down;down=null;if(scene==='home'){if(d&&!d.moved)roomTap(lp(e));return}
 if(scene!=='forest')return;if(drag){if(dragSrc.ty!=='inv')endDrag(e);return} // вещь из инвентаря отпускает обработчик ниже
if(d&&!d.moved)tap(lp(e))});
cv.addEventListener('pointercancel',e=>{pinchEvent(e);down=null;if(drag)cancelDrag()});
cv.addEventListener('pointerleave',()=>{if(!down){hoverItem=null;$('tip').hidden=true;if(scene==='home'){hoverObj=null}}});
let camPt=null;
// drag from inventory grid
$('inv').addEventListener('pointerdown',e=>{const s=e.target.closest('.slot');if(!s||scene!=='forest')return;e.preventDefault();const k=s.dataset.k;const st={x:e.clientX,y:e.clientY};
 const mv=ev=>{if(!drag&&Math.hypot(ev.clientX-st.x,ev.clientY-st.y)>6)startDrag({ty:'inv',k},ev);if(drag)moveGhost(ev)};
 const up=ev=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',no);if(drag)endDrag(ev);else toast(t('dragHint',{i:itemName(k)}),1800)};
 const no=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',no);cancelDrag()};
 window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',no)});
// drag litter/pickups when the drag started on canvas but pointer is captured: also listen on window for drop outside canvas
window.addEventListener('pointerup',e=>{if(drag&&dragSrc&&dragSrc.ty!=='inv'&&e.target!==cv){endDrag(e);down=null}});
window.addEventListener('pointermove',e=>{if(drag&&e.target!==cv)moveGhost(e)});

