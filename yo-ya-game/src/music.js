import {setBeats,bt,bf} from './lib.js';
export const M={ctx:null,mode:'synth',buf:null,name:'',off:0,t0:0,on:false,muted:false};
const BPM=117.5,BL=60/BPM;let out,sfxG,src,tm,next,noise,bus;
export const init=()=>{if(M.ctx){if(M.ctx.state!='running')M.ctx.resume();return}const C=M.ctx=new (window.AudioContext||window.webkitAudioContext)();const cp=C.createDynamicsCompressor();cp.connect(C.destination);out=C.createGain();out.gain.value=M.muted?0:.75;out.connect(cp);sfxG=C.createGain();sfxG.gain.value=M.muted?0:.55;sfxG.connect(cp);noise=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;C.resume()};
export const mute=v=>{M.muted=v;if(M.ctx){out.gain.value=v?0:.75;sfxG.gain.value=v?0:.55}};
const midi=n=>440*2**((n-69)/12);
const osc=(ty,n,t,d,v,o={})=>{const C=M.ctx,s=C.createOscillator(),g=C.createGain();s.type=ty;s.frequency.setValueAtTime(midi(n),t);if(o.to)s.frequency.exponentialRampToValueAtTime(midi(o.to),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);let e=s;if(o.lp){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);f.frequency.exponentialRampToValueAtTime(o.lp*.35,t+d);f.Q.value=o.q||4;s.connect(f);e=f}e.connect(g);g.connect(o.dst||bus);s.start(t);s.stop(t+d+.03)};
const nz=(t,d,v,f,ty='highpass',dst)=>{const C=M.ctx,s=C.createBufferSource(),g=C.createGain(),q=C.createBiquadFilter();s.buffer=noise;q.type=ty;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q);q.connect(g);g.connect(dst||bus);s.start(t,Math.random()*.5);s.stop(t+d+.02)};
/* original little funk-klezmer tune, 8 bars */
const CH=[[50,[62,65,69]],[50,[62,65,69]],[55,[62,67,70]],[50,[62,65,69]],[57,[61,64,69]],[55,[62,67,70]],[57,[61,64,67]],[50,[62,65,69]]];
const ML=[[74,0,77,0,81,0,77,76],[74,0,0,69,72,73,74,0],[79,0,82,0,79,77,76,0],[77,76,74,0,69,0,0,0],[81,0,0,79,77,76,73,0],[79,77,0,74,70,0,74,0],[73,76,79,0,82,81,79,76],[74,0,74,0,74,0,0,0]];
const BS=[0,-1,0,12,-1,7,10,-1];
let tr=0,dens=1;
const step=(k,t)=>{const b=Math.floor(k/8),bar=b%8,e=k%8,[r,c]=CH[bar],sec=Math.floor(b/8)%3;
 if(e%4==0)osc('sine',45,t,.22,.95,{to:26});if(e%4==2){nz(t,.16,.42,1500);osc('triangle',55,t,.1,.35,{to:43})}nz(t,e%2?.09:.035,e%2?.16:.12,7500);if(dens>1&&e==7)nz(t+BL/4,.05,.2,3000);if(bar==7&&e>4){nz(t,.09,.35,900,'bandpass');nz(t+BL/4,.09,.3,700,'bandpass')}
 if(BS[e]>=0)osc('sawtooth',r-12+BS[e]+tr,t,BL*.45,.42,{lp:700,q:7});
 if(e%2==1)c.forEach(n=>osc('square',n+tr,t,.12,.065,{lp:2200,q:1}));
 if(b>1||dens>1){const m=ML[bar][e];if(m&&sec!=2){osc('triangle',m+tr,t,BL*.55,.24);osc('sawtooth',m+tr,t,BL*.4,.06,{lp:3000})}if(sec==2&&e%2==0)osc('square',c[(e/2)%3]+12+tr,t,BL*.3,.07,{lp:2600})}};
export const stop=()=>{M.on=false;clearInterval(tm);if(src){try{src.stop()}catch(e){}src=null}if(bus){const b=bus;b.gain.setTargetAtTime(0,M.ctx.currentTime,.05);setTimeout(()=>b.disconnect(),400);bus=null}};
/* off: position inside the song (only used with a loaded song). returns nothing; use now() */
export const play=(off,o={})=>{init();stop();const C=M.ctx,L=C.currentTime+.08;bus=C.createGain();bus.gain.value=.62;bus.connect(out);tr=o.tr||0;dens=o.dens||1;M.real=M.mode=='song'&&!!M.buf;setBeats(M.real);
 if(M.real){src=C.createBufferSource();src.buffer=M.buf;bus.gain.value=1;src.connect(bus);src.start(L,off);M.off=off;M.t0=L}else{M.off=0;M.t0=L;next=0;tm=setInterval(()=>{while(M.on&&M.t0+next*BL/2<C.currentTime+.18){const w=M.t0+next*BL/2;if(w>C.currentTime-.02)step(next,Math.max(w,C.currentTime));next++}},40)}M.on=true};
export const now=()=>M.on?M.ctx.currentTime-M.t0+M.off:null;
export const pause=()=>M.ctx&&M.ctx.suspend(),resume=()=>M.ctx&&M.ctx.resume();
export const fx=(n,k=0)=>{if(!M.ctx)return;const t=M.ctx.currentTime,o={dst:sfxG};if(n=='good'){osc('triangle',76+Math.min(12,k),t,.12,.4,o);osc('triangle',83+Math.min(12,k),t+.06,.16,.35,o)}if(n=='bad'){osc('sawtooth',48,t,.28,.35,{...o,to:36,lp:900})}if(n=='zap'){for(let i=0;i<7;i++)nz(t+i*.045,.05,.5,1200+i*700,'bandpass',sfxG);osc('sawtooth',80,t,.35,.22,{...o,to:40})}if(n=='jump')osc('square',55,t,.2,.16,{...o,to:74});if(n=='throw')nz(t,.12,.35,2200,'bandpass',sfxG);if(n=='win')[62,66,69,74,78,81].forEach((m,i)=>osc('triangle',m,t+i*.09,.4,.35,o));if(n=='lose')[62,60,57,50].forEach((m,i)=>osc('sawtooth',m,t+i*.16,.3,.22,{...o,lp:1200}));if(n=='tick')osc('square',84,t,.04,.12,o);if(n=='yo')osc('sawtooth',62,t,.16,.22,{...o,lp:2400});if(n=='ya')osc('sawtooth',69,t,.2,.22,{...o,lp:2800});if(n=='bub')osc('sine',66,t,.13,.4,{...o,to:84})};
/* the player's own recording: stays in this browser only */
const db=()=>new Promise((r,j)=>{const q=indexedDB.open('yoya',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
export const saved=async()=>{try{const d=await db();return await new Promise(r=>{const q=d.transaction('s').objectStore('s').get('song');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}catch(e){return null}};
export const load=async(f,keep=true)=>{init();const a=await f.arrayBuffer();M.buf=await M.ctx.decodeAudioData(a);M.mode='song';M.name=f.name||'';if(keep)try{const d=await db();d.transaction('s','readwrite').objectStore('s').put(f,'song')}catch(e){}return Math.abs(M.buf.duration-237.57)<1.5};
export const forget=async()=>{M.mode='synth';M.buf=null;try{const d=await db();d.transaction('s','readwrite').objectStore('s').delete('song')}catch(e){}};
