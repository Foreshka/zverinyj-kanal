/* Общие переменные и баланс: редкость животных, цены, награды */
'use strict';
/* ================= game ================= */
const KEY='zverokanal-save-v3',MK='zverokanal-mute';
const $=id=>document.getElementById(id);
const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cv=$('cv'),ctx=cv.getContext('2d'),stage=$('stage');
let VW=480,VH=270,scale=3,scene='load',S=null,MAP=null,ROOM=null,mode=null,camX=0,camY=0,nowS=0;
let ents=[],menuEnts=[],fx=[],cat=null,lastPan=0,shotPending=null,modalKind=null;

/* ---------- data ---------- */
const AN={
 cat:{rare:1,rar:3,snd:'meow'},otter:{rare:1,rar:3,snd:'squeak'},fox:{rare:1,rar:3,snd:'yip'},hog:{rar:1.2,snd:'sniff'},sq:{rar:1.2,snd:'squeak'},tit:{rar:1,snd:'chirp'},robin:{rar:1,snd:'tweet'},bfly:{rar:.7}
};
const ORDER=['cat','otter','fox','hog','sq','tit','robin','bfly'];
// ценность кадра с обычным животным
const BV={walk:2,run:3,eat:5,sit:3,sniff:2,dig:3,ball:4,climb:4,branch:3,nibble:5,peck:2,hop:2,fly:3,perch:2,flutter:2,nectar:4,hurt:3,thanks:6,happy:6};
// звёзды редких животных: кот, выдра, лиса. Чего тут нет — 3 звезды. 10 — только горка выдры и игра выдры с лисой вдвоём
const RSTAR={eat:4,grab:4,house:4,feat:4,steal:5,bring:5,rest:5,nap:5,groom:5,happy:5,shake:5,sun:5,play:6,oplay1:6,oplay:6,roll:6,fplay:6,gift:6,slide:10,duo:10};
const rareStar=st=>RSTAR[st]||3,shotV=(kind,st)=>AN[kind].rar*(AN[kind].rare?rareStar(st)*.86:BV[st]||2);
// p = цена в монетах. Для сравнения: первый ролик с обычными животными даёт 4–6 монет
const IT={
 // catFood — приманивает кота, otter — выдру у воды, foxFood — лису у её дерева
 catfood:{p:3,place:1,catFood:1},drumstick:{p:4,place:1,catFood:1,foxFood:1},fish:{p:5,place:1,catFood:1,otter:1,foxFood:1},shrimp:{p:6,place:1,catFood:1,otter:1,foxFood:1},
 ball:{p:8,place:1},shoe:{p:9,place:1},
 yarn:{p:8,place:1,comfy:1},cushion:{p:10,place:1,comfy:1},house:{p:14,place:1,comfy:1},
 tripod:{p:120,place:1},nuts:{p:2,place:1,foxFood:1,food:['sq','tit','robin']},berries:{p:2,place:1,foxFood:1,food:['hog','tit','robin']},
 apple:{p:0,place:1,foxFood:1,food:['hog']},cone:{p:0,place:1,food:['sq']},
 bandage:{p:2},antiseptic:{p:3},
 memcard:{p:20} // не вещь в инвентаре: сразу прибавляет память камеры (MEM)
};
const VET=8,START_MONEY=10; // ветеринар и монеты в начале новой игры
// разделы магазина. need — когда товар появляется
const SHOP=[['food',['catfood','drumstick','fish','shrimp','nuts','berries']],['home',['memcard','tripod','cushion','yarn','house','ball','shoe']],['med',['bandage','antiseptic']],['wear',null]];
const SHOPNEED={ball:()=>S.rare2,shoe:()=>S.fox.steals>=2};
const ACH=[100,1000,10000];
// звёзды кадра от 0 до 10. Обычные животные: 1, а если заняты делом из BUSY — 2. Редкие: от 3 до RSTAR, чем ближе животное к середине кадра, тем больше
const BUSY=new Set(['eat','eatp','nibble','dig','ball','climb','nectar','happy','thanks']);
const clipStars=(kind,st,v)=>AN[kind].rare?clamp(Math.round(v/2.9),3,rareStar(st)):BUSY.has(st)?2:1;
const FRAME={w:120,h:72};
// память камеры: base — сколько кадров помещается сразу, card — сколько добавляет карта памяти, max — сколько карт можно купить
const MEM={base:12,card:12,max:2},memMax=()=>MEM.base+MEM.card*S.mem;
// зрителям надоедает одно и то же: доля просмотров, если похожий ролик выходит 1-й, 2-й, 3-й, 4-й раз подряд
const BORED=[1,.8,.6,.4];

