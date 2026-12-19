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
 cat:{rare:1,rar:3,snd:'meow'},hog:{rar:1.2,snd:'sniff'},sq:{rar:1.2,snd:'squeak'},tit:{rar:1,snd:'chirp'},robin:{rar:1,snd:'tweet'},bfly:{rar:.7}
};
const ORDER=['cat','hog','sq','tit','robin','bfly'];
const BV={walk:2,run:3,grab:6,eat:5,groom:7,rest:6,play:9,house:6,sit:3,sniff:2,dig:3,ball:4,climb:4,branch:3,nibble:5,peck:2,hop:2,fly:3,perch:2,flutter:2,nectar:4,hurt:3,thanks:6,happy:6};
// p = цена в монетах. Для сравнения: первый ролик с обычными животными даёт 4–6 монет
const IT={
 catfood:{p:3,place:1,catFood:1},drumstick:{p:4,place:1,catFood:1},fish:{p:5,place:1,catFood:1},
 yarn:{p:8,place:1,comfy:1},cushion:{p:10,place:1,comfy:1},house:{p:14,place:1,comfy:1},
 tripod:{p:120,place:1},nuts:{p:2,place:1,food:['sq','tit','robin']},berries:{p:2,place:1,food:['hog','tit','robin']},
 apple:{p:0,place:1,food:['hog']},cone:{p:0,place:1,food:['sq']},
 bandage:{p:2},antiseptic:{p:3}
};
const VET=8,START_MONEY=10; // ветеринар и монеты в начале новой игры
const SHOP=['catfood','drumstick','fish','yarn','cushion','house','tripod','nuts','berries','bandage','antiseptic'];
const ACH=[100,1000,10000];
// звёзды кадра от 0 до 10. Обычные животные: 1, а если заняты делом из BUSY — 2. Редкие: от 3 до 10, чем ценнее кадр, тем больше
const BUSY=new Set(['eat','eatp','nibble','dig','ball','climb','nectar','happy','thanks']);
const clipStars=(kind,st,v)=>AN[kind].rare?clamp(Math.round(v/3.1),3,10):BUSY.has(st)?2:1;
const FRAME={w:120,h:72};

