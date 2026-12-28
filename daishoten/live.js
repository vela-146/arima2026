'use strict';
// 先に描いてある背景（コース・スタンド・カメラの動き）に、その場で描いた16頭を重ねて再生する。どんな着順のレースでも映像になる
const LIVE=(()=>{
const FPS=60,   // 時刻の目盛り。背景が30こまの場面では2つに1つだけ新しい絵が来る
 clamp=(v,a,b)=>v<a?a:v>b?b:v;

// ---- 背景の動画を、1こまずつ取り出せるようにほどく ----
function demux(b){
  const d=new DataView(b),u8=new Uint8Array(b),kind=o=>String.fromCharCode(u8[o],u8[o+1],u8[o+2],u8[o+3]);
  const boxes=(o,e)=>{const r={};while(o+8<=e){let n=d.getUint32(o),h=8;const k=kind(o+4);if(n===1){n=Number(d.getBigUint64(o+8));h=16;}if(!n)n=e-o;if(!(k in r))r[k]=[o+h,o+n];o+=n;}return r;};
  const top=boxes(0,b.byteLength),moov=boxes(...top.moov),trak=boxes(...moov.trak),mdia=boxes(...trak.mdia),stbl=boxes(...boxes(...mdia.minf).stbl);
  const mh=mdia.mdhd[0],scale=d.getUint32(mh+(u8[mh]===1?20:12)),sd=stbl.stsd[0]+8,en=boxes(sd+86,sd+d.getUint32(sd)),av=en.avcC,desc=u8.slice(av[0],av[1]),hex=v=>v.toString(16).padStart(2,'0');
  const n=d.getUint32(stbl.stsz[0]+8),one=d.getUint32(stbl.stsz[0]+4),S=[],size=i=>one||d.getUint32(stbl.stsz[0]+12+i*4);
  // 置き場所
  const c64=!stbl.stco,co=(stbl.stco||stbl.co64)[0]+4,nc=d.getUint32(co),off=i=>c64?Number(d.getBigUint64(co+4+i*8)):d.getUint32(co+4+i*4),sc=stbl.stsc[0]+4,ns=d.getUint32(sc);
  let i=0;for(let c=0,j=0;c<nc&&i<n;c++){while(j+1<ns&&d.getUint32(sc+4+(j+1)*12)<=c+1)j++;let o=off(c);for(let k=d.getUint32(sc+4+j*12+4);k>0&&i<n;k--){const z=size(i++);S.push({o,n:z,key:!stbl.stss,t:0});o+=z;}}
  if(stbl.stss){const p=stbl.stss[0]+4;for(let k=d.getUint32(p);k>0;k--)S[d.getUint32(p+k*4)-1].key=true;}
  // 表示の順番
  let t=0,q=0;{const p=stbl.stts[0]+4;for(let k=0,m=d.getUint32(p);k<m;k++)for(let c=d.getUint32(p+4+k*8);c>0&&q<n;c--){S[q++].t=t;t+=d.getUint32(p+8+k*8);}}
  if(stbl.ctts){const p=stbl.ctts[0]+4;q=0;for(let k=0,m=d.getUint32(p);k<m;k++)for(let c=d.getUint32(p+4+k*8);c>0&&q<n;c--)S[q++].t+=d.getInt32(p+8+k*8);}
  const m0=Math.min(...S.map(s=>s.t));S.forEach(s=>s.t=Math.round((s.t-m0)*FPS/scale));
  const T_=S.map(q=>q.t).sort((a,b)=>a-b),gap=T_.length>2?Math.max(1,T_[1]-T_[0]):2;
  return {b,s:S,n,T:T_,gap,fps:60/gap,desc,codec:'avc1.'+hex(desc[1])+hex(desc[2])+hex(desc[3]),w:d.getUint16(sd+32),h:d.getUint16(sd+34)};}

// 1こまずつほどく係（ふつうはこちら）
class Dec{
  constructor(buf){this.m=demux(buf);this.fps=this.m.fps;this.gap=this.m.gap;this.q=[];this.d=null;this.at=-1;}
  open(k){this.close();const s=this.m.s;let i=0;for(let j=0;j<s.length;j++)if(s[j].key&&s[j].t<=k)i=j;this.i=i;this.want=k;this.fl=false;this.miss=0;const me=this.d=new VideoDecoder({output:f=>{const n=Math.round(f.timestamp*FPS/1e6);if(this.d!==me){f.close();return;}
    // 遅れて出てきたこまは、1枚だけ手元に残して捨てる（遅い端末でも時計に追いつく）
    if(n<this.want){if(this.late)this.late[1].close();this.late=[n,f];this.feed();return;}this.q.push([n,f]);},error:e=>{this.err=e;}});me.configure({codec:this.m.codec,description:this.m.desc,codedWidth:this.m.w,codedHeight:this.m.h,optimizeForLatency:true});this.feed();}
  feed(){const d=this.d,s=this.m.s;if(!d||d.state!=='configured')return;while(this.i<s.length&&this.q.length+d.decodeQueueSize<8){const c=s[this.i++];d.decode(new EncodedVideoChunk({type:c.key?'key':'delta',timestamp:Math.round(c.t*1e6/FPS),duration:33333,data:new Uint8Array(this.m.b,c.o,c.n)}));}if(this.i>=s.length&&!this.fl){this.fl=true;d.flush().catch(()=>{});}}
  // k番目までで、いちばん新しいこま
  take(k){let r=null;while(this.q.length&&this.q[0][0]<=k){if(r)r[1].close();r=this.q.shift();}if(r)this.miss=0;else if(this.late&&!this.q.length&&++this.miss>12){r=this.late;this.late=null;this.miss=0;}this.want=Math.max(this.want,k);if(r&&this.late){this.late[1].close();this.late=null;}this.feed();return r&&{k:r[0],src:r[1],done:()=>r[1].close()};}
  // kより前で、いちばん近いこまの時刻
  before(k){const T=this.m.T;let a=0,b=T.length-1;while(a<b){const c=(a+b+1)>>1;if(T[c]<=k)a=c;else b=c-1;}return Math.max(0,T[a]);}
  // 次に来るこま（取り出さずに見るだけ）
  peek(){return this.q[0]||null;}
  ready(){return this.q.length>0;}
  close(){for(const [,f] of this.q)f.close();this.q=[];if(this.late)this.late[1].close();this.late=null;this.miss=0;const d=this.d;this.d=null;if(d&&d.state!=='closed')try{d.close();}catch(e){}}
}
// ほどく機能がない端末では、ふつうの動画の部品から写しとる
class Vid{
  constructor(buf,host){this.v=document.createElement('video');Object.assign(this.v,{muted:true,playsInline:true,preload:'auto'});this.v.setAttribute('playsinline','');this.v.style.cssText='position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0';host.append(this.v);this.u=URL.createObjectURL(new Blob([buf],{type:'video/mp4'}));this.v.src=this.u;this.k=-1;this.last=-1;const v=this.v;if(v.requestVideoFrameCallback){const f=(_,m)=>{this.k=Math.round(m.mediaTime*FPS);if(this.u)v.requestVideoFrameCallback(f);};v.requestVideoFrameCallback(f);}else this.poll=true;}
  open(k){this.v.currentTime=(k+.5)/FPS;this.last=-1;this.v.play().catch(()=>{});}
  hold(){this.v.pause();}
  take(k){const v=this.v;if(v.paused&&!v.ended)v.play().catch(()=>{});const d=v.currentTime-(k+.5)/FPS;if(Math.abs(d)>.4&&!v.seeking)v.currentTime=(k+.5)/FPS;else v.playbackRate=Math.abs(d)>.04?(d>0?.93:1.07):1;const n=this.poll?Math.floor(v.currentTime*FPS):this.k;if(n<0||n===this.last||v.readyState<2)return null;this.last=n;return {k:n,src:v,done(){}};}
  ready(){return this.v.readyState>=2;}
  close(){this.v.pause();this.v.remove();if(this.u)URL.revokeObjectURL(this.u);this.u=null;}
}

// ---- 再生 ----
// 雨の日の「描き終わった映像」（枠入り）に、暗さと雨の線を重ねる。色と線の作りは rt.js の雨と同じ
const fr=v=>v-Math.floor(v),h2=(x,y)=>{let a=fr(x*.1031),b=fr(y*.1031),c=a;const d=a*(b+33.33)+b*(c+33.33)+c*(a+33.33);a+=d;b+=d;c+=d;return fr((a+b)*c);};
function wet(g,W,H,t){g.save();g.globalAlpha=.2;g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='multiply';g.fillStyle='rgb(203,212,221)';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';g.fillStyle='rgb(5,6,7)';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.lineCap='round';
 for(let s=0;s<4;s++){const z=1+s*.62,kx=30*z,ky=1.55*z,sl=(3.1+.5*s)*z,o=s*7.31;g.lineWidth=Math.max(1,H*.0021/Math.sqrt(z));g.strokeStyle=`rgba(204,213,222,${((.30-.045*s)*.72).toFixed(3)})`;g.beginPath();
  for(let c=Math.floor(o),e=Math.ceil(W/H*kx+sl+o);c<=e;c++){const r=h2(c,s*17+3),q=t*(5.2+1.6*r)+r*43;for(let d=Math.floor(q);d<=q+ky;d++){const k=h2(c+s*7,d*1.7+s*31);if(k<.3)continue;const y0=(d-q)/ky,y1=y0+(.16+.22*k)*.72/ky,x=c+.5+(h2(d,c)-.5)*.7-o;g.moveTo((x-y0*sl)/kx*H,H-y0*H);g.lineTo((x-y1*sl)/kx*H,H-y1*H);}}
  g.stroke();}
 g.restore();}
// o: {cv 馬を描く所, cf 描き終わった映像を写す所, host, base, cuts:[[名前,はじめ,おわり,描き終わった映像か]…], snd 音, tick(t), state(名前,…)}
function make(o){
  const CU=o.cuts.map(([n,a,b,f])=>({n,a:Math.round(a*FPS),b:Math.round(b*FPS),f:!!f})),T0=CU[0].a/FPS,T1=CU[CU.length-1].b/FPS,files=new Map(),st={fps:0,lv:5,codec:'',src:30,h:1080},S=o.snd;
  let R=null,race=null,on=false,clock=T0,base=0,bp=0,raf=0,cur=null,nxt=null,lastF=-1,busy=null,wait=false,tok=0,hp=null;const g2=o.cf&&o.cf.getContext('2d');
  const LV=[[.5,2],[.5,1],[.667,1],[.8,1],[1,1],[1,0]];    // 絵の細かさ（1=1080p）と、馬の形を何段軽くするか。ふつうは1080pのまま
  const say=(k,...a)=>o.state&&o.state(k,...a),useDec=()=>typeof VideoDecoder==='function'&&!make.noDec;
  // 天候 0晴 1曇 2雨（曇りと雨は同じ背景）
  let wx=0;const file=n=>{const dir=wx?'w/':'p/';if(!files.has(n)){const p=fetch(o.base+dir+n+'.mp4').then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return r.arrayBuffer();});p.catch(()=>files.delete(n));files.set(n,p);}return files.get(n);};
  const at=f=>{const i=CU.findIndex(c=>f<c.b);return i<0?CU.length-1:i;};
  async function plate(i){const c=CU[i],b=await file(c.n);let D=null;if(useDec()){try{D=new Dec(b);const s=await VideoDecoder.isConfigSupported({codec:D.m.codec,description:D.m.desc,codedWidth:D.m.w,codedHeight:D.m.h});if(!s.supported)D=null;}catch(e){D=null;}}if(!D)D=new Vid(b,o.host);st.codec=D instanceof Dec?'d':'v';return {i,c,D};}
  const drop=p=>{if(p)p.D.close();};
  // 馬のデータ（いちばん重い）は、描き終わった映像を流しているあいだに読み込む。GPUを使えない端末は、はじめから軽い絵にする
  const horses=step=>{if(hp)return hp;const c=o.cv,me=hp=(async()=>{const r=RT.make(c,{});c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(o.cv===c)lost();});await r.load(o.base,step);if(o.cv!==c)return horses(step);r.sky(wx);{const g=r.gl,q=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(q?q.UNMASKED_RENDERER_WEBGL:g.RENDERER));if(/basic render|swiftshader|llvmpipe|softpipe|software/i.test(n)){st.soft=true;st.lv=0;r.Q.sh=0;}}R=r;return r;})().catch(e=>{if(o.cv!==c)return horses(step);if(hp===me)hp=null;throw e;});return me;};
  // 描く部品が切れたとき（別のアプリから戻ったときなど）は、描く場所ごと作り直して、いまの時刻から続ける
  let ln=0;function lost(){const c=o.cv,n=c.cloneNode(false),had=cur||on;c.replaceWith(n);o.cv=n;hp=R=null;busy=null;chk=0;lastF=-1;hist=[];tok++;drop(cur);drop(nxt);cur=nxt=null;wait=true;S&&S.stop();if(++ln>5){err('描き直しが続いた');return;}
    const re=()=>{if(document.hidden){document.addEventListener('visibilitychange',re,{once:true});return;}if(had&&!cur)go(clock).catch(err);};setTimeout(re,250);}
  // 時計は音に合わせる。音が出せないときは時計だけで進める
  function now(){if(!on||wait)return clock;const p=performance.now();let t=base+(p-bp)/1000;const a=S&&S.time();if(a!==null&&a!==undefined){const d=a-t;if(Math.abs(d)>.12){base=a;bp=p;t=a;}else base+=d*.03;}return t;}
  const setClock=t=>{clock=t;base=t;bp=performance.now();};
  async function prep(i){if(nxt&&nxt.i===i)return nxt;const k=tok,p=await plate(i);if(k!==tok){drop(p);return null;}drop(nxt);nxt=p;p.D.open(0);if(p.D.hold)p.D.hold();return p;}
  const ahead=i=>{if(i+1<CU.length){prep(i+1).catch(()=>{});for(let k=i+2;k<Math.min(CU.length,i+4);k++)file(CU[k].n).catch(()=>{});}for(const n of [...files.keys()]){const j=CU.findIndex(c=>c.n===n);if(j<i-1&&j>1)files.delete(n);}};
  // t の場面を開く
  async function go(t){t=clamp(t,T0,T1-.05);const k=++tok;wait=true;S&&S.stop();setClock(t);const F=Math.floor(t*FPS+1e-3),i=at(F);let p=cur&&cur.i===i?cur:null;if(!CU[i].f&&!R){say('horses');await horses();if(k!==tok)return;}if(!p){say('load');p=await plate(i);if(k!==tok){drop(p);return;}drop(cur);drop(nxt);nxt=null;cur=p;}const F1=p.D.before?p.c.a+p.D.before(F-p.c.a):F;p.D.open(F1-p.c.a);lastF=-1;p.ka=p.nb=-1;const t0=performance.now();while(!p.D.ready()&&performance.now()-t0<8000){if(p.D.feed)p.D.feed();if(p.D.err)throw p.D.err;await new Promise(r=>setTimeout(r,15));}if(k!==tok)return;
    paint(F1);say('ready');ahead(i);wait=false;setClock(t);if(on&&S)S.start(t);}
  let chk=0;const show=f=>{if(o.cf)o.cf.style.visibility=f?'visible':'hidden';};
  // 背景の動画が30こまの場面でも、間の時刻は背景をカメラの向きの差だけずらして作り、1秒60こまで描く（カメラが走る場面は背景の動画そのものを60こまにしてある）
  const mid=p=>!p.c.f&&p.D.fps<60&&(!st.soft||p.D.fps<30)&&!RT.RIDE[p.c.n],lim=p=>Math.max(6,(p.D.gap||2)*2);
  function paint(F){const p=cur,k0=clamp(F-p.c.a,0,p.c.b-p.c.a-1);let r=p.D.take(k0),f,op={};
    if(r){f=r.k;if(p.nb===r.k)op.sw=true;else op.pf=(r.k+p.c.a)/2;p.nb=-1;p.ka=r.k;}
    else if(!mid(p)||!(p.ka>=0)||F===lastF)return false;else r={src:null,done(){}};
    if(mid(p)&&k0>p.ka&&k0-p.ka<=lim(p)){f=k0;const q=p.D.peek&&p.D.peek();if(q&&q[0]>k0&&q[0]-k0<=lim(p)){op.nx={src:p.nb===q[0]?null:q[1],f:(q[0]+p.c.a)/2};p.nb=q[0];}}else if(f===undefined)return false;f+=p.c.a;
    if(p.c.f){try{g2.drawImage(r.src,0,0,o.cf.width,o.cf.height);if(wx===2)wet(g2,o.cf.width,o.cf.height,f/FPS+20);}catch(e){r.done();return swap(p,F,e);}r.done();show(true);lastF=f;return true;}
    const [k,lod]=LV[st.lv],w=Math.round(1920*k/2)*2,h=Math.round(1080*k/2)*2;if(R.Q.w!==w){R.Q.w=w;R.Q.h=h;R.targets();}R.Q.lod=lod;R.Q.hair=1;try{if(chk<2)while(R.gl.getError());R.draw(race,R.cam(p.c.n),f/2,r.src,op);if(chk<2&&p.D instanceof Dec){chk++;const e=R.gl.getError();if(e)throw new Error('gl '+e);}}catch(e){r.done();return swap(p,F,e);}r.done();show(false);lastF=f;st.h=h;st.src=mid(p)?(st.soft?30:60):p.D.fps||30;return true;}
  // ほどいたこまを絵に写せない端末では、ふつうの動画の部品に切りかえる
  function swap(p,F,e){if(p.D instanceof Dec&&!make.noDec){make.noDec=true;tok++;drop(cur);drop(nxt);cur=nxt=null;wait=true;setTimeout(()=>go(F/FPS).catch(err),0);return false;}throw e;}
  let hist=[],dn=0,up=0,tr=null,lock=0;
  function tick(){if(!on)return;raf=requestAnimationFrame(tick);if(wait)return;const t=now();clock=t;S&&S.tick();if(t>=T1-.04){clock=T1;stop();say('end');o.tick&&o.tick(clock,true);return;}
    const F=Math.floor(t*FPS+1e-3),i=at(F);if(i!==cur.i){if(nxt&&nxt.i===i&&nxt.D.ready()&&(CU[i].f||R)){drop(cur);cur=nxt;nxt=null;if(cur.D instanceof Vid)cur.D.open(0);lastF=-1;hist=[];dn=0;setTimeout(()=>{if(cur&&cur.i===i)ahead(i);},300);}else{go(t).catch(err);return;}}
    // 描き終わっていないこまが2つたまったら、次は待つ
    if(busy&&busy.length){const g=R.gl,n=performance.now();while(busy.length&&(g.getSyncParameter(busy[0].s,g.SYNC_STATUS)===g.SIGNALED||n-busy[0].t>250)){g.deleteSync(busy.shift().s);}if(busy.length>1){o.tick&&o.tick(t,false);return;}}
    if(F!==lastF&&paint(F)&&!cur.c.f){const g=R.gl,n=performance.now();(busy=busy||[]).push({s:g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0),t:n});g.flush();hist.push(n);while(hist.length>1&&n-hist[0]>1200)hist.shift();adapt(n);}
    o.tick&&o.tick(t,false);}
  // ふつうは1080pのまま。追いつかない端末だけ軽くし、軽くしても速くならなければ元に戻す
  function adapt(n){if(hist.length<8||n-hist[0]<900)return;st.fps=(hist.length-1)*1000/(n-hist[0]);const want=st.src,slow=st.fps<want*.82;if(tr){if(n-tr.t<1700)return;if(st.fps<tr.f*1.12){st.lv=tr.lv;lock=n+20000;}tr=null;hist=[];return;}
    if(slow){if(!dn)dn=n;if(n-dn>1300&&st.lv>0&&n>lock&&!(st.top===0)){tr={t:n,f:st.fps,lv:st.lv};st.lv--;hist=[];dn=0;}up=0;}else{dn=0;if(st.fps>want*.97&&st.lv<LV.length-1&&!(st.top!==undefined&&st.lv>=st.top)){if(!up)up=n;if(n-up>6000){st.lv++;up=0;hist=[];}}else up=0;}}
  const err=e=>{on=false;S&&S.stop();cancelAnimationFrame(raf);say('err',String(e&&e.message||e).slice(0,200));};
  async function play(){if(on)return;on=true;cancelAnimationFrame(raf);hist=[];dn=up=0;tr=null;busy=null;try{await go(clock>=T1-.1?T0:clock);if(!on)return;raf=requestAnimationFrame(tick);say('play');}catch(e){err(e);}}
  function stop(){on=false;cancelAnimationFrame(raf);S&&S.stop();if(cur&&cur.D.hold)cur.D.hold();say('stop');}
  const setRace=g=>{race=new RT.Race(g.S,g.Y,g.n,g.t0,g.dt,{push:g.push,whip:g.whip,out:g.out});};
  // 1頭ずつ見る所が同じ道具で描いたあと、止めていた場面を描き直す
  const repaint=()=>{if(!on&&cur&&!cur.c.f&&R&&race&&lastF>=0){R.draw(race,R.cam(cur.c.n),lastF/2,null);show(false);return true;}};
  // 描いているあいだは、止めていた場面を写しておく（同じ場所に1頭の絵が出ないように）
  const keep=()=>{if(g2&&repaint())try{g2.drawImage(o.cv,0,0,o.cf.width,o.cf.height);show(true);}catch(e){}};
  // 天候を変える：背景の動画を読み直して、いまの時刻から続ける
  async function sky(k){k=+k||0;if(k===wx)return;const same=(k>0)===(wx>0);wx=k;if(R)R.sky(k);if(same){if(cur&&!cur.c.f&&R)await go(clock).catch(err);return;}tok++;files.clear();drop(nxt);nxt=null;const was=cur;cur=null;drop(was);if(was||on)await go(clock).catch(err);}
  return {sky,get wx(){return wx;},get cur(){return cur;},repaint,keep,horses,file,setRace,play,stop,go:t=>go(t).catch(err),isOn:()=>on,time:()=>clock,T0,T1,st,CU,get R(){return R;}};
}
return {make,demux,Dec,Vid};
})();
