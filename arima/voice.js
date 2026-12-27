'use strict';
// 音：場内の音（歓声と足音）と、録ったままの短い声。声はレースの動きに合わせてその場で並べて鳴らす
const SOUND=(()=>{
let C=null,G=null,A=null,DK=null,DG=null,src=null,c0=0,t0=0,play=false,amb=null,AT=-11,mu=false,vo=true,B=null,H=null,O=0,GV=null;const D=new Map(),W=new Map();
function ctx(){if(C)return C;const X=window.AudioContext||window.webkitAudioContext;if(!X)return null;C=new X({latencyHint:'playback'});
 const lim=C.createDynamicsCompressor();lim.threshold.value=-3;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.12;lim.knee.value=3;lim.connect(C.destination);G=C.createGain();G.connect(lim);
 // 声が出ているあいだ、場内の音の、声と重なる高さだけを少し下げる
 DG=C.createGain();DK=C.createBiquadFilter();DK.type='peaking';DK.frequency.value=2300;DK.Q.value=.7;DK.gain.value=0;DK.connect(DG);DG.connect(G);
 GV=C.createGain();GV.connect(G);const n=Math.floor(C.sampleRate*1.1),ir=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const a=ir.getChannelData(c);let p=0;for(let i=0;i<n;i++){const t=i/C.sampleRate;p+=.28*((Math.random()*2-1)-p);a[i]=p*Math.exp(-t*5.5)*Math.min(1,t*25);}}const cv=C.createConvolver();cv.buffer=ir;const w=C.createGain();w.gain.value=.10;const hp=C.createBiquadFilter();hp.type='highpass';hp.frequency.value=300;GV.connect(hp);hp.connect(cv);cv.connect(w);w.connect(G);return C;}
// 最初に押した瞬間に呼ぶ（スマホでは、押したときにしか音を出し始められない）
let un=null;function unlock(){const c=ctx();if(navigator.audioSession)try{navigator.audioSession.type='playback';}catch(e){}if(!un){un=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');un.play().catch(()=>{});}if(c){if(c.state!=='running')c.resume().catch(()=>{});const s=c.createBufferSource();s.buffer=c.createBuffer(1,64,c.sampleRate);s.connect(c.destination);s.start();}}
const dec=b=>new Promise(r=>{try{const q=C.decodeAudioData(b,r,()=>r(null));if(q&&q.catch)q.catch(()=>{});}catch(e){r(null);}});
async function loadAmb(u,at){AT=at;if(!ctx())return false;const r=await fetch(u);if(!r.ok)throw new Error('音 '+r.status);amb=await dec(await r.arrayBuffer());return !!amb;}
// voice.bin：[目次の長さ][目次][mp3をつなげたもの]
async function loadVoice(u){const r=await fetch(u);if(!r.ok)throw new Error('声 '+r.status);B=await r.arrayBuffer();const n=new DataView(B).getUint32(0,true);H=JSON.parse(new TextDecoder().decode(new Uint8Array(B,4,n)));O=4+n;const d={};for(const k in H.c)d[k]=H.c[k][2];return d;}
const key=(id,a)=>H&&a>=0&&H.c[id+'_'+(a+1)]?id+'_'+(a+1):id;
function get(k){if(D.has(k))return Promise.resolve(D.get(k));if(W.has(k))return W.get(k);const c=H&&H.c[k];if(!c||!ctx())return Promise.resolve(null);const p=dec(B.slice(O+c[0],O+c[0]+c[1])).then(x=>{if(x)D.set(k,x);W.delete(k);return x;});W.set(k,p);return p;}
let L=[],on=[],RN=null,rk=0;
function rain(k){rk=k;if(!C)return;if(!RN){const n=Math.floor(C.sampleRate*5.3),b=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const a=b.getChannelData(c);let p=0,q=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p+=.06*(w-p);q+=.5*(w-q);a[i]=p*1.1+(w-q)*.16;}
  for(let j=0;j<5200;j++){let i=Math.floor(Math.random()*(n-500)),g=.05+.22*Math.random()**4,f=.35+.5*Math.random();for(let m=0;m<140;m++)a[i+m]+=g*Math.exp(-m/22)*Math.sin(m*f);}
  const e=Math.floor(C.sampleRate*.25);for(let i=0;i<e;i++){const u=i/e;a[i]=a[i]*u+a[n-e+i]*(1-u);}}
  const s=C.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=5.3-.25;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=7200;const g=C.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(DK);s.start();RN=g;}
 RN.gain.cancelScheduledValues(0);RN.gain.setTargetAtTime(rk&&play?.17:0,C.currentTime,.25);}
async function lines(list){L=[];for(const u of list)for(const q of u.p)L.push({t:q[0],d:q[3],k:key(q[1],q[2]),s:null});L.sort((a,b)=>a.t-b.t);const ks=new Set(L.map(q=>q.k));for(const k of [...D.keys()])if(!ks.has(k)&&D.size>260)D.delete(k);let n=0;const me=L;for(const q of L){if(L!==me)return;await get(q.k);if(++n%4===0)await new Promise(r=>setTimeout(r,4));}}
function hush(){for(const q of on)try{q.s.stop();}catch(e){}on=[];for(const q of L)q.s=null;if(C){DK.gain.cancelScheduledValues(0);DG.gain.cancelScheduledValues(0);DK.gain.setTargetAtTime(0,C.currentTime,.05);DG.gain.setTargetAtTime(1,C.currentTime,.05);}}
function start(t){if(!C||C.state==='closed')return false;stop();t0=t;c0=C.currentTime+.06;if(amb){src=C.createBufferSource();src.buffer=amb;src.connect(DK);const o=t-AT;if(o<amb.duration)src.start(c0,Math.max(0,o));}play=true;if(rk||RN)rain(rk);return true;}
function stop(){play=false;if(RN)RN.gain.setTargetAtTime(0,C.currentTime,.08);if(src){try{src.stop();}catch(e){}src.disconnect();src=null;}hush();}
// いまの時刻（音の時計）。鳴っていないときは null
function time(){if(!play||!C||C.state!=='running')return null;return t0+(C.currentTime-c0)-Math.min(.25,C.outputLatency||C.baseLatency||0);}
// 0.4秒先までに始まる声を、正しい時刻に鳴らす
function tick(){const now=play&&C&&C.state==='running'?t0+(C.currentTime-c0):null;if(now===null||!H||!vo)return;for(const q of L){if(q.t>now+.4)break;if(q.s||q.t<now-.1)continue;const b=D.get(q.k);if(!b)continue;const s=C.createBufferSource();s.buffer=b;s.connect(GV);const w=q.t-now-(H.lead||0),at=C.currentTime+Math.max(0,w);s.start(at,Math.max(0,-w));q.s=s;on.push(q);s.onended=()=>{const j=on.indexOf(q);if(j>=0)on.splice(j,1);};
  const e=at+q.d;DK.gain.cancelScheduledValues(at);DG.gain.cancelScheduledValues(at);DK.gain.setTargetAtTime(-4.5,at,.08);DG.gain.setTargetAtTime(.80,at,.1);DK.gain.setTargetAtTime(0,e+.1,.35);DG.gain.setTargetAtTime(1,e+.1,.4);}}
return {rain,unlock,loadAmb,loadVoice,lines,start,stop,time,tick,get ok(){return !!(C&&amb);},get voice(){return !!H;},setVoice:v=>{vo=v;if(!v)hush();},mute:m=>{mu=m;if(G)G.gain.value=m?0:1;},get state(){return C?C.state:'なし';},_:()=>({C,L,D})};
})();
