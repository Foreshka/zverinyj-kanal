/* Звуки */
'use strict';
/* tiny chiptune sound effects, generated with WebAudio (no files) */
const SND={ac:null,on:true,noise:null,
 init(){if(this.ac)return;try{this.ac=new (window.AudioContext||window.webkitAudioContext)();const n=this.ac.sampleRate,b=this.ac.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.noise=b}catch(e){this.ac=null}},
 resume(){this.init();if(this.ac&&this.ac.state==='suspended')this.ac.resume()},
 tone(type,f0,f1,dur,vol,at){const a=this.ac;if(!a||!this.on)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)},
 hiss(dur,vol,ft,f,q,at){const a=this.ac;if(!a||!this.on)return;const t=a.currentTime+(at||0),s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=this.noise;fl.type=ft;fl.frequency.value=f;fl.Q.value=q||1;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(fl).connect(g).connect(a.destination);s.start(t,Math.random()*.5);s.stop(t+dur+.02)},
 play(k){if(!this.ac||!this.on)return;const T=this;
  switch(k){
  case'shutter':T.hiss(.05,.35,'highpass',3000);T.tone('square',1400,700,.04,.08);T.hiss(.06,.25,'bandpass',1800,2,.07);T.tone('square',900,500,.03,.06,.07);break;
  case'chirp':{const b=2200+Math.random()*800;for(let i=0;i<2+Math.random()*2|0;i++)T.tone('square',b,b*1.5,.06,.012,i*.09)}break;
  case'tweet':T.tone('triangle',2600,3600,.05,.013);T.tone('triangle',3400,2400,.07,.013,.07);break;
  case'meow':{const a=T.ac,t=a.currentTime,o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(420,t);o.frequency.linearRampToValueAtTime(720,t+.18);o.frequency.linearRampToValueAtTime(380,t+.55);
   f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(2200,t+.2);f.frequency.linearRampToValueAtTime(700,t+.55);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.05);g.gain.linearRampToValueAtTime(.07,t+.35);g.gain.exponentialRampToValueAtTime(.001,t+.6);
   o.connect(f).connect(g).connect(a.destination);o.start(t);o.stop(t+.62)}break;
  case'purr':for(let i=0;i<10;i++)T.hiss(.07,.12,'lowpass',260,1,i*.09);break;
  case'squeak':for(let i=0;i<5;i++)T.tone('triangle',1700+Math.random()*400,1300,.04,.045,i*.07);break;
  case'climb':for(let i=0;i<6;i++)T.hiss(.035,.1,'bandpass',1900+(i%2)*500,2,i*.11);break;
  case'sniff':for(let i=0;i<3;i++)T.hiss(.06,.18,'bandpass',1400,3,i*.12);break;
  case'splash':T.hiss(.22,.22,'lowpass',1300);T.hiss(.14,.14,'bandpass',2400,1.5,.06);T.tone('sine',420,180,.12,.05,.03);break;
  case'yip':T.tone('triangle',900,1500,.07,.05);T.tone('triangle',1400,800,.1,.05,.09);break;
  case'coin':T.tone('square',988,0,.06,.05);T.tone('square',1319,0,.12,.05,.06);break;
  case'pop':T.tone('triangle',500,950,.07,.12);break;
  case'place':T.hiss(.06,.2,'lowpass',500);T.tone('triangle',220,140,.08,.12);break;
  case'trash':T.hiss(.12,.3,'lowpass',700);T.tone('square',160,90,.1,.06);break;
  case'heal':[523,659,784,1047].forEach((f,i)=>T.tone('square',f,0,.12,.045,i*.08));break;
  case'heart':T.tone('triangle',880,1320,.12,.07);break;
  case'rustle':for(let i=0;i<4;i++)T.hiss(.08,.1,'highpass',2500,1,i*.07);break;
  case'level':[392,523,659,784,1047].forEach((f,i)=>T.tone('square',f,0,.14,.05,i*.1));break;
  case'applause':{[523,659,784,1047,784,1047].forEach((f,i)=>T.tone('square',f,0,.18,.05,i*.12));
   for(let i=0;i<110;i++){const at=Math.random()*2.6;T.hiss(.03+Math.random()*.03,.05+Math.random()*.08*(1-at/3),'bandpass',1200+Math.random()*2400,1.5,at)}}break;
  case'vFx':T.tone('sine',220,900,.18,.09);T.tone('triangle',900,300,.16,.09,.22);T.hiss(.1,.16,'bandpass',900,2,.42);T.tone('square',1319,0,.16,.04,.56);break;
  case'vVoice':[[190,230],[250,200],[210,270],[240,170]].forEach(([a,b],i)=>{T.tone('sawtooth',a,b,.13,.05,i*.17);T.tone('triangle',a*3,b*3.4,.13,.04,i*.17)});break;
  case'vJingle':[784,988,1175,1568,1175,1568].forEach((f,i)=>T.tone('triangle',f,0,.2,.07,i*.12));break;
  case'vMelody':[[523,0],[659,.2],[784,.4],[659,.6],[880,.8],[784,1],[659,1.3],[587,1.5],[523,1.7]].forEach(([f,at])=>{T.tone('triangle',f,0,.3,.07,at);T.tone('sine',f/2,0,.3,.05,at)});break;
  case'click':T.tone('square',660,0,.03,.04);break;
  }}};

