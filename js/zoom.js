/* Приближение и отдаление карты леса: колёсико, клавиши + − 0, два пальца */
'use strict';
/* 1 — обычный вид. near — во сколько раз можно приблизить, far — отдалить; phone — насколько обычный вид на телефоне крупнее, чем был раньше */
const ZOOM={desk:{near:2,far:1/1.6},phone:{near:1.5,far:1/1.5},phone0:1.5},ZK='zverokanal-zoom';
let zoom=1,zoomK=1;try{zoom=+localStorage.getItem(ZK)||1}catch(e){}
const isPhone=r=>Math.min(r.width,r.height)<500;
// size of one map pixel on the screen; r = stage, s = the size without zoom
function zoomScale(r,s){const p=isPhone(r),L=ZOOM[p?'phone':'desk'],base=s*(p?ZOOM.phone0:1);zoom=clamp(zoom,L.far,L.near);const q=Math.max(base*zoom,r.width/MAP.W,r.height/MAP.H);zoomK=q/base;return q}
// keeps the place under the mouse or the fingers where it is
function zoomTo(z,cx,cy){if(scene!=='forest'||!S||!isFinite(z))return;let r=cv.getBoundingClientRect();if(cx==null){cx=r.left+r.width/2;cy=r.top+r.height/2}
 const wx=camX+(cx-r.left)/r.width*VW,wy=camY+(cy-r.top)/r.height*VH;zoom=z;fit();r=cv.getBoundingClientRect();camX=wx-(cx-r.left)/r.width*VW;camY=wy-(cy-r.top)/r.height*VH;clampCam();lastPan=nowS;$('tip').hidden=true;if(camPt)camPt={x:clamp(camPt.x,0,VW),y:clamp(camPt.y,0,VH)};
 try{localStorage.setItem(ZK,zoom.toFixed(3))}catch(e){}}
stage.addEventListener('wheel',e=>{if(scene!=='forest'||e.target!==cv)return;e.preventDefault();zoomTo(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0016),e.clientX,e.clientY)},{passive:false});
window.addEventListener('keydown',e=>{if(scene!=='forest'||modalKind||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;
 if(e.key==='+'||e.key==='=')zoomTo(zoom*1.2);else if(e.key==='-'||e.key==='−')zoomTo(zoom/1.2);else if(e.key==='0')zoomTo(1);else return;e.preventDefault()});

/* ---------- two fingers ---------- */
const fingers=new Map();let pinch=null;
// called first by the pointer handlers of the map; true = the gesture is ours
function pinchEvent(e){if(e.pointerType!=='touch'||scene!=='forest'){fingers.clear();pinch=null;return false}
 if(e.type==='pointerdown')fingers.set(e.pointerId,[e.clientX,e.clientY]);else if(e.type==='pointermove'){if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])}
 else{fingers.delete(e.pointerId);if(pinch&&!fingers.size){pinch=null;return true}return!!pinch}
 if(fingers.size<2)return!!pinch;const [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
 if(!pinch||pinch.n!==fingers.size){pinch={d,z:zoom,cx,cy,n:fingers.size};down=null;panV=[0,0];if(drag)cancelDrag();return true}
 const r=cv.getBoundingClientRect();camX-=(cx-pinch.cx)/r.width*VW;camY-=(cy-pinch.cy)/r.height*VH;pinch.cx=cx;pinch.cy=cy;zoomTo(pinch.z*d/pinch.d,cx,cy);return true}
