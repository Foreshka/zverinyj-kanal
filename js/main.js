/* Запуск игры (подключается последним) */
'use strict';
/* ---------- boot ---------- */
try{SND.on=localStorage.getItem(MK)!=='0'}catch(e){}
applyLang();showScene('load');
setTimeout(()=>{MAP=render(12,{game:true});
 // cave mouth of the corner boulder, in tile coordinates
 {const [mx,my]=MAP.toScreen(0.55,34.7);const [ci,cj]=tileOf(mx+14,my+2);MAP.caveTile=[ci,cj]}
 ROOM=renderRoom(12,{game:true});buildRoomHits();$('loading').hidden=true;showScene('menu');buildMenuEnts();requestAnimationFrame(frame)},30);
window.__dbg={S:()=>S,ents:()=>ents,cat:()=>cat,MAP:()=>MAP,cam:(x,y)=>{camX=x;camY=y;clampCam()},camAt:(i,j)=>{const [x,y]=scr(i,j);camX=x-VW/2;camY=y-VH/2;clampCam()},goHome,goForest,scr,sleep,spawnCat,gain,tap:p=>tap(p),e2s:(i,j)=>{const [x,y]=scr(i,j);return e2s(x,y)},takeShotAt:(i,j)=>{const [x,y]=scr(i,j);shotPending=frameRect(x-camX,y-camY-8)},view:()=>({VW,VH,camX,camY}),roomPt:k=>{const r=RHIT.find(q=>q[0]===k)[1];const c=cv.getBoundingClientRect();const [ox,oy]=roomOff();return{x:c.left+(r.x+r.w/2+ox)/VW*c.width,y:c.top+(r.y+r.h/2+oy)/VH*c.height}},setMode};

