// 買い方をさがす。3着までの並び3,360通りの確率と、全券種のオッズから、
// 「当たれば必ず予算のm倍以上もどる」買い目だけで組む。お金は100円単位。
(function(g){
const KIND=['単勝','複勝','枠連','馬連','ワイド','馬単','3連複','3連単'];
const RATE={単勝:.8,複勝:.8,枠連:.775,馬連:.775,ワイド:.775,馬単:.75,'3連複':.75,'3連単':.725};
function build(d){
  const N=d.win.length;
  const O=[],ix=new Int32Array(8192).fill(-1);
  for(let a=0;a<N;a++)for(let b=0;b<N;b++)if(b!==a)for(let c=0;c<N;c++)if(c!==a&&c!==b){ix[a*400+b*20+c]=O.length;O.push([a,b,c]);}
  const n=O.length,P=new Float64Array(n),PT=new Float64Array(n),PM=new Float64Array(n);let s=0,st=0,sm=0;
  for(let i=0;i<n;i++){P[i]=d.P[i];PT[i]=d.PT[i];PM[i]=d.PM[i];s+=P[i];st+=PT[i];sm+=PM[i];}
  for(let i=0;i<n;i++){P[i]/=s;PT[i]/=st;PM[i]/=sm;}
  const T=[],I=(a,b,c)=>ix[a*400+b*20+c];
  // pay: 複勝とワイドは、一緒に来た馬しだいで戻りが変わるので、並びごとの戻りを持つ
  const add=(k,no,lo,hi,hit,f)=>{if(!(lo>0))return;let p=0,pt=0,pm=0,e=0;const pay=f?new Float32Array(hit.length):null;hit.forEach((h,i)=>{p+=P[h];pt+=PT[h];pm+=PM[h];if(f){const v=Math.max(lo,Math.min(hi,Math.floor(f(O[h])*10)/10));pay[i]=v;e+=P[h]*v;}else e+=P[h]*lo;});
    T.push({k,no,lo,hi,mid:p?e/p:lo,pay,hit:Int32Array.from(hit),p,pt,pm,ev:e,evc:e*Math.exp(-.2*Math.abs(Math.log((pt+1e-9)/(pm+1e-9))))});};
  const WW=new Float64Array(400);d.wide.forEach(([a,b],i)=>{WW[(a-1)*20+b-1]=WW[(b-1)*20+a-1]=d.ww[i];});
  const by1=[],in3=[];for(let i=0;i<N;i++){by1.push([]);in3.push([]);}
  O.forEach((o,k)=>{by1[o[0]].push(k);in3[o[0]].push(k);in3[o[1]].push(k);in3[o[2]].push(k);});
  for(let i=0;i<N;i++){add(0,[i+1],d.win[i],d.win[i],by1[i]);if(d.plc[i])add(1,[i+1],d.plc[i][0],d.plc[i][1],in3[i],t=>.8*(d.pw[i]+(1-d.pw[t[0]]-d.pw[t[1]]-d.pw[t[2]])/3)/d.pw[i]);}
  const top2=(a,b)=>{const r=[];for(let c=0;c<N;c++)if(c!==a&&c!==b)r.push(I(a,b,c));return r;};
  const fr=i=>d.frm?d.frm[i]-1:i>>1;
  for(const [a,b,o] of d.waku){const h=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(i!==j){const x=fr(i)+1,y=fr(j)+1;if((x===a&&y===b)||(x===b&&y===a))h.push(...top2(i,j));}add(2,[a,b],o,o,h);}
  for(const [a,b,o] of d.umaren)add(3,[a,b],o,o,[...top2(a-1,b-1),...top2(b-1,a-1)]);
  for(const [a,b,l,h] of d.wide){const r=[];for(let c=0;c<N;c++)if(c!==a-1&&c!==b-1)for(const [x,y,z] of [[a-1,b-1,c],[b-1,a-1,c],[a-1,c,b-1],[b-1,c,a-1],[c,a-1,b-1],[c,b-1,a-1]])r.push(I(x,y,z));const w=WW[(a-1)*20+b-1];add(4,[a,b],l,h,r,t=>.775*(w+(1-WW[t[0]*20+t[1]]-WW[t[0]*20+t[2]]-WW[t[1]*20+t[2]])/3)/w);}
  for(const [a,b,o] of d.umatan)add(5,[a,b],o,o,top2(a-1,b-1));
  for(const [a,b,c,o] of d.trio){const [x,y,z]=[a-1,b-1,c-1];add(6,[a,b,c],o,o,[I(x,y,z),I(x,z,y),I(y,x,z),I(y,z,x),I(z,x,y),I(z,y,x)]);}
  d.tri.forEach((o,k)=>{if(o)add(7,O[k].map(v=>v+1),o,o,[k]);});
  // 同じ枠の2頭の馬連と、その枠のゾロ目の枠連は当たる条件がまったく同じ。たがいの番号を tw に入れておく
  const uq={};T.forEach((t,q)=>{t.tw=-1;if(t.k===3)uq[t.no.join()]=q;});T.forEach((t,q)=>{if(t.k!==2||t.no[0]!==t.no[1])return;const h=[];for(let i=0;i<N;i++)if(fr(i)+1===t.no[0])h.push(i+1);if(h.length!==2)return;const o=uq[h.join()];if(o!==undefined){t.tw=o;T[o].tw=q;}});
  // 結果ごとに、当たる券の番号
  const cnt=new Int32Array(n+1);for(const t of T)for(const h of t.hit)cnt[h+1]++;for(let i=0;i<n;i++)cnt[i+1]+=cnt[i];const lst=new Int32Array(cnt[n]),pos=cnt.slice();T.forEach((t,q)=>{for(const h of t.hit)lst[pos[h]++]=q;});
  return {O,n,P,PT,PM,T,cnt,lst,d,fr:Array.from({length:N},(_,i)=>fr(i)+1)};
}
// 当たる条件が同じ券がもう1つあって、そっちも使えてオッズが高い（同じなら馬連）なら、この券は使わない
const worse=(T,t,use)=>{const o=t.tw>=0?T[t.tw]:null;return !!(o&&use[o.k]&&(o.lo>t.lo||(o.lo===t.lo&&t.k===2)));};
function rng(s){return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const nrm=r=>Math.sqrt(-2*Math.log(r()+1e-12))*Math.cos(6.2832*r());
// 当たる確率をいちばん大きくする。U=100円の数, m=最低の戻り(予算の倍), max=点数の上限, use=使う券種
function* coverGen(M,U,m,max,use,safe=.97,tries=2000,seed=7){
  const {T,P,n,cnt,lst}=M,K=T.length,cost=new Int32Array(K),ok=new Uint8Array(K);
  for(let q=0;q<K;q++){const t=T[q],s=(t.k===1||t.k===4)?safe*.98:safe;cost[q]=Math.max(1,Math.ceil(m*U/(t.lo*s)-1e-9));ok[q]=use[t.k]&&cost[q]<=U&&t.p>0&&!worse(T,t,use)?1:0;}
  const gain0=new Float64Array(K);for(let q=0;q<K;q++)gain0[q]=ok[q]?T[q].p:0;
  const r=rng(seed);let best=null,cur=null;const RS=250; // RS回ごとに、はじめから組み直す（行き止まりにはまらないように）
  const fill=(S,noise)=>{const un=new Uint8Array(n).fill(1),gain=gain0.slice();let left=U,p=0;const cov=q=>{for(const h of T[q].hit)if(un[h]){un[h]=0;p+=P[h];for(let z=cnt[h];z<cnt[h+1];z++)gain[lst[z]]-=P[h];}left-=cost[q];};
    for(const q of S)cov(q);S=S.slice();const nz=noise?Float64Array.from({length:K},()=>Math.exp(noise*nrm(r))):null;
    while(left>0&&S.length<max){let b=-1,bv=0;for(let q=0;q<K;q++)if(ok[q]&&cost[q]<=left&&gain[q]>1e-9){let v=gain[q]/cost[q];if(max-S.length<=2)v=gain[q]/Math.sqrt(cost[q]);if(nz)v*=nz[q];if(v>bv){bv=v;b=q;}}if(b<0)break;S.push(b);cov(b);}
    return {S,p,left};};
  for(let t=0;t<tries;t++){let c;if(t%RS===0)cur=null;if(!cur||t%RS<24)c=fill([],t?0.10+.25*r():0);else{const S=cur.S.slice(),k=1+Math.floor(r()*Math.min(4,S.length));for(let i=0;i<k;i++)S.splice(Math.floor(r()*S.length),1);c=fill(S,.05+.35*r());}
    if(!cur||c.p>cur.p+1e-9||(Math.abs(c.p-cur.p)<1e-9&&c.S.length<cur.S.length))cur=c;if(!best||cur.p>best.p+1e-9||(Math.abs(cur.p-best.p)<1e-9&&cur.S.length<best.S.length))best=cur;if(t%20===19)yield t/tries;}
  return finish(M,best.S.map(q=>[q,cost[q]]),U,best.left);
}
// 余ったお金は、選んだ中で期待値の高い券に足す
function finish(M,L,U,left){
  if(!L.length)return null;L=L.map(x=>x.slice());const {T}=M;
  if(left>0){let b=0;for(let i=1;i<L.length;i++)if(T[L[i][0]].evc>T[L[b][0]].evc)b=i;L[b][1]+=left;}
  return stat(M,L,U);
}
function stat(M,L,U){
  const {T,P,PM,n}=M,lo=new Float64Array(n),mid=new Float64Array(n);for(const [q,u] of L){const t=T[q];t.hit.forEach((h,i)=>{lo[h]+=u*t.lo;mid[h]+=u*(t.pay?t.pay[i]:t.lo);});}
  let p=0,ev=0,em=0,mn=1e9,mx=0;const bk=[];for(let i=0;i<n;i++)if(lo[i]>0){p+=P[i];ev+=P[i]*mid[i];em+=PM[i]*mid[i];if(lo[i]<mn)mn=lo[i];if(mid[i]>mx)mx=mid[i];bk.push([mid[i],P[i]]);}
  bk.sort((a,b)=>a[0]-b[0]);let c=0,med=0;for(const [v,q] of bk){c+=q;if(c>=p/2){med=v;break;}}
  L.sort((a,b)=>b[1]*T[b[0]].p-a[1]*T[a[0]].p);
  return {L:L.map(([q,u])=>({...T[q],u,q})),U,p,ev:ev/U,em:em/U,min:mn/U,max:mx/U,med:med/U,avg:p?ev/p/U:0};
}
// 期待値をいちばん大きくする。当たれば必ず予算のm倍以上、全体の当たる確率はPMIN[m]以上。
// 当たる確率が5%より低い券は、計算の誤差で期待値が高く見えやすいので使わない
const PMIN={1:.5,1.5:.4,2:.3,3:.2,5:.12,10:.06};
function* evGen(M,U,m,max,use,pmin=PMIN[m]||.1,safe=.97,tp=.05){
  const {T,P,n}=M,K=T.length,cost=new Int32Array(K),C=[];for(let q=0;q<K;q++){const t=T[q],s=(t.k===1||t.k===4)?safe*.98:safe;cost[q]=Math.max(1,Math.ceil(m*U/(t.lo*s)-1e-9));if(use[t.k]&&cost[q]<=U&&t.p>=tp&&!worse(T,t,use))C.push(q);}
  C.sort((a,b)=>T[b].evc-T[a].evc);const top=C.slice(0,60),pool=C.slice(0,420);let best=null,step=0;
  for(const a of top){const un=new Uint8Array(n).fill(1);let S=[a],left=U-cost[a],p=0;for(const h of T[a].hit){un[h]=0;p+=P[h];}
    while(p<pmin&&S.length<max){let b=-1,bv=1e18,bg=0;for(const q of pool)if(cost[q]<=left&&!S.includes(q)){let g=0;for(const h of T[q].hit)if(un[h])g+=P[h];if(g<.004)continue;const v=(cost[q]*(T[a].evc-T[q].evc)/U+1e-4)/Math.min(g,pmin-p+.01);if(v<bv){bv=v;b=q;bg=g;}}if(b<0)break;S.push(b);left-=cost[b];for(const h of T[b].hit)if(un[h]){un[h]=0;p+=P[h];}}
    if(p>=pmin||!best){const u=S.map(q=>[q,cost[q]]);u[0][1]+=left;const e=u.reduce((s,[q,x])=>s+x*T[q].evc,0)/U,okp=p>=pmin;if(!best||(okp&&!best.okp)||(okp===best.okp&&e>best.e))best={u,e,okp};}
    if(++step%6===0)yield step/top.length;}
  return best?stat(M,best.u,U):null;
}
// ---- 軸の馬を決めたときの、買い方くらべ ----
// A=軸の馬（0から）, U=100円の数, use=使う券種, max=点数の上限。どの券が当たっても戻りがそろうように金額を分ける
const spread=(M,ids,U)=>{const L=alloc(M,ids,U);return L?stat(M,L,U):null;};
function alloc(M,ids,U){const {T}=M,n=ids.length;if(!n||n>U)return null;const w=ids.map(q=>1/T[q].lo),z=w.reduce((a,b)=>a+b,0);let left=U;const L=ids.map((q,i)=>{const u=Math.max(1,Math.floor(U*w[i]/z));left-=u;return [q,u];});
  while(left<0){let b=-1,v=-1;L.forEach((x,i)=>{const y=(x[1]-1)*T[x[0]].lo;if(x[1]>1&&y>v){v=y;b=i;}});if(b<0)return null;L[b][1]--;left++;}
  while(left>0){let b=0,v=1e18;L.forEach((x,i)=>{const y=x[1]*T[x[0]].lo;if(y<v){v=y;b=i;}});L[b][1]++;left--;}
  return L;}
// 組み方の良さ：戻りの見込みと当たりやすさのつり合い。点数が多いほど、当たっても2倍に届かないほど下げる
const score=(evc,p,min,n)=>Math.log(evc)+.36*Math.log(p)-.012*n-(min<2?2-min:0)-(min<1?1:0);
// 並べた買い方の中の、おすすめ・的中率1位・回収率1位・高配当
function pick(M,U,out){
  const E=o=>o.r.L.reduce((z,t)=>z+t.u*t.evc,0)/U,top=(f,g)=>{let b=-1,bv=-1e9;out.forEach((o,i)=>{if(!o.r||o.r.min<1||!g(o))return;const v=f(o);if(v>bv){bv=v;b=i;}});return b;};
  // おすすめ：2頭以上を当てる券のうち、当たりやすさと戻りの見込みのつり合いがいちばんいいもの（的中率10%以上。なければ全部から）
  const bal=o=>Math.log(E(o))+.22*Math.log(o.r.p);let best=top(bal,o=>o.k>1&&o.r.p>=.1);if(best<0)best=top(bal,o=>o.k>1);if(best<0)best=top(bal,()=>true);
  return {L:out,best,hit:top(o=>o.r.p,()=>true),ev:top(E,()=>true),big:top(o=>o.r.min,o=>o.r.p>=.01)};
}
// 券種を混ぜる組み方：全部の券に軸の馬を入れて、軸が来たら一緒に当たるようにする。どれか1つ当たれば予算は戻る金額にして、余りは土台の券に足す
// 軸1頭：単勝＋3連複（軸から上位へ流す・軸が来なかったとき・穴が来たとき）　軸2頭：その2頭のワイドと馬連＋3連複6点　A=軸の馬番
function mix(M,U,A,use,max){
  const {T}=M,N=M.d.win.length,id=new Map();T.forEach((t,q)=>{if(t.p>0)id.set(t.k+':'+t.no.join(),q);});const up=(...a)=>a.sort((x,y)=>x-y);
  const get=(k,no)=>{if(!use[k])return -1;const q=id.get(k+':'+no.join());return q===undefined?-1:worse(T,T[q],use)?T[q].tw:q;},pp=(k,no)=>{const q=id.get(k+':'+no.join());return q===undefined?0:T[q].p;};
  const rest=Array.from({length:N},(_,i)=>i+1).filter(x=>!A.includes(x)),[a,b]=A,tri=[];let L;
  if(A.length===1){ // 単勝＋3連複：軸から上位へ流す・軸が来なかったとき・穴が来たとき、の順に入れる
    const w=new Float64Array(N+1);M.O.forEach((o,i)=>{for(const x of o)w[x+1]+=M.P[i];});const R=rest.filter(x=>w[x]>0).sort((x,y)=>w[y]-w[x]),B=R.slice(0,5),b=R[0],by=l=>l.sort((x,y)=>pp(6,y)-pp(6,x)),two=(l,f)=>{const r=[];l.forEach((x,i)=>l.forEach((y,j)=>{if(j>i)r.push(f(x,y));}));return r;};
    const m=by(two(B,(x,y)=>up(a,x,y))).slice(0,9),o=by(two(B.slice(1),(x,y)=>up(b,x,y))).slice(0,5),e=by(R.slice(5,11).map(x=>up(a,b,x))),z=R.slice(5).filter(x=>w[x]<.12).slice(0,2),e2=by([B[1],B[2]].flatMap(y=>z.map(x=>up(a,y,x))));if(z[1])e2.push(up(b,B[1],z[1]));
    L=[get(0,[a]),...m.slice(0,5),...o.slice(0,2),...e.slice(0,2),...m.slice(5),...o.slice(2),...e.slice(2),...e2].map((q,i)=>i?get(6,q):q);}
  else{rest.forEach(x=>tri.push(up(a,b,x)));tri.sort((x,y)=>pp(6,y)-pp(6,x));L=[get(4,up(a,b)),get(3,up(a,b)),...tri.slice(0,6).map(x=>get(6,x))];}
  const S=[];let left=U;for(const q of L){if(q<0||S.length>=(max||26))continue;const c=Math.max(1,Math.ceil(U/T[q].lo-1e-9));if(c<=left){S.push([q,c]);left-=c;}}
  if(new Set(S.map(x=>T[x[0]].k)).size<2)return null;
  const Q=left<=.2*U?(S[0][1]+=left,S):alloc(M,S.map(x=>x[0]),U);if(!Q)return null;const r=stat(M,Q.map(x=>x.slice()),U);r.L.sort((x,y)=>x.k-y.k||y.p-x.p);
  return {k:8,f:'軸',form:A.join('・')+'番軸　'+[...new Set(r.L.map(t=>t.k))].sort((x,y)=>x-y).map(k=>KIND[k]).join('・'),r};
}
// ---- 軸を決めていないとき：券種ごとに、いちばんいい組み方を1つずつ ----
// 流し・フォーメーション・BOXをひととおり試す
function* kinds(M,U,use,max){
  const {T,P,O}=M,N=M.d.win.length,lim=Math.min(U,max||30),id=new Map(),out=[];T.forEach((t,q)=>{if(t.p>0)id.set(t.k+':'+t.no.join(),q);});
  const raw=(k,no)=>id.get(k+':'+no.join()),get=(k,no)=>{const q=raw(k,no);return q===undefined?-1:worse(T,T[q],use)?T[q].tw:q;},pp=(k,no)=>{const q=raw(k,no);return q===undefined?0:T[q].p;};
  const up=(...a)=>a.sort((x,y)=>x-y),W=[0,1,2].map(()=>new Float64Array(N+1));O.forEach((o,i)=>{for(let j=0;j<3;j++)for(let z=j;z<3;z++)W[z][o[j]+1]+=P[i];});
  const all=n=>Array.from({length:n},(_,i)=>i+1),by=(l,f)=>l.map(x=>[x,f(x)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const sub=(R,n,m)=>{const r=[],go=(i,c)=>{if(c.length)r.push(c);if(c.length<m)for(let j=i;j<Math.min(n,R.length);j++)go(j+1,[...c,R[j]]);};go(0,[]);return r;};
  const nf=8,same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x)),J=a=>a.slice().sort((x,y)=>x-y).join('・');
  for(let k=0;k<8;k++){if(!use[k])continue;let best=null,step=0;const seen=new Set();
    const F=(ids,f,form)=>{ids=[...new Set(ids)].filter(q=>q>=0);if(!ids.length||ids.length>lim)return;const key=ids.slice().sort((a,b)=>a-b).join();if(seen.has(key))return;seen.add(key);const L=alloc(M,ids,U);if(!L)return;let p=0,e=0,mn=1e9,r=null;
      if(k===1||k===4){r=stat(M,L.map(x=>x.slice()),U);p=r.p;mn=r.min;for(const [q,u] of L)e+=u*T[q].evc;}else for(const [q,u] of L){p+=T[q].p;e+=u*T[q].evc;mn=Math.min(mn,u*T[q].lo/U);}
      const v=score(e/U,p,mn,ids.length);if(!best||v>best.v)best={v,L,f,form,min:mn};};
    if(k<2){const R=by(all(N),x=>W[k?2:0][x]);for(const s of sub(R,7,k?2:3))F(s.map(x=>get(k,[x])),'',J(s));}
    else if(k<5){const n=k===2?nf:N,R=by(all(n),x=>{let z=0;for(let y=1;y<=n;y++)if(k===2||y!==x)z+=pp(k,up(x,y));return z;}),z=k===2?'枠':'';
      for(const A of sub(R,6,3)){const Q=by(all(n).filter(x=>!A.includes(x)),x=>A.reduce((s,a)=>s+pp(k,up(a,x)),0));
        const own=[];A.forEach((a,i)=>A.forEach((b,j)=>{if(j>i||(k===2&&j===i&&pp(2,[a,a])>0))own.push(get(k,up(a,b)));}));
        if(A.length>1)F(own,'BOX',J(A)+z);
        for(let m=1;m<=Math.min(8,Q.length);m++){const B=Q.slice(0,m),ids=[...own,...A.flatMap(a=>B.map(b=>get(k,up(a,b))))];F(ids,'流し',`${J(A)}${z} − ${J(A.length>1||(k===2&&own.length)?[...A,...B]:B)}${z}`);}}
      for(let m=4;m<=6;m++){const A=R.slice(0,m),ids=[];A.forEach((a,i)=>A.forEach((b,j)=>{if(j>i||(k===2&&j===i&&pp(2,[a,a])>0))ids.push(get(k,up(a,b)));}));F(ids,'BOX',J(A)+z);}}
    else if(k===5){const R=by(all(N),x=>W[0][x]);for(const A of sub(R,6,3)){const Q=by(all(N).filter(x=>!A.includes(x)),x=>A.reduce((s,a)=>s+pp(5,[a,x]),0)),own=A.flatMap(a=>A.filter(b=>b!==a).map(b=>get(5,[a,b])));if(A.length>1)F(own,'BOX',J(A));
        for(let m=1;m<=Math.min(8,Q.length);m++){const B=Q.slice(0,m);F([...own,...A.flatMap(a=>B.map(b=>get(5,[a,b])))],A.length>1?'フォーメーション':'流し',`${J(A)} → ${J(A.length>1?[...A,...B]:B)}`);}}}
    else if(k===6){const R=by(all(N),x=>W[2][x]),tr=(A,B,C)=>{const s=[];for(const a of A)for(const b of B)for(const c of C)if(a!==b&&b!==c&&a!==c)s.push(get(6,up(a,b,c)));return s;};
      for(let m=3;m<=6;m++){const A=R.slice(0,m);F(tr(A,A,A),'BOX',J(A));}
      for(const a of R.slice(0,6)){const Q=by(all(N).filter(x=>x!==a),x=>pp(4,up(a,x)));for(let i=2;i<=5;i++)for(let j=i;j<=9;j++){const B=Q.slice(0,i),C=Q.slice(0,j);F(tr([a],B,C),i===j?'流し':'フォーメーション',i===j?`${a} − ${J(B)}`:`${a} − ${J(B)} − ${J(C)}`);}
        for(const b of Q.slice(0,5)){const V=by(all(N).filter(x=>x!==a&&x!==b),x=>pp(6,up(a,b,x)));for(let m=1;m<=10;m++)F(tr([a],[b],V.slice(0,m)),'流し',`${Math.min(a,b)} − ${Math.max(a,b)} − ${J(V.slice(0,m))}`);}yield 0;}
      for(const A of [R.slice(0,2),R.slice(0,3)])for(let i=A.length+1;i<=5;i++)for(let j=i;j<=9;j++){const B=R.slice(0,i),C=R.slice(0,j);F(tr(A,B,C),'フォーメーション',`${J(A)} − ${J(B)} − ${J(C)}`);}}
    else{const R=by(all(N),x=>W[0][x]),X=new Float64Array(400);O.forEach((o,i)=>{X[o[0]*20+o[1]]+=P[i];X[o[0]*20+o[2]]+=P[i];});const tr=(A,B,C)=>{const s=[];for(const a of A)for(const b of B)if(a!==b)for(const c of C)if(a!==c&&b!==c)s.push(get(7,[a,b,c]));return s;};
      for(const A of sub(R,6,2)){const Q2=by(all(N).filter(x=>!A.includes(x)),x=>A.reduce((s,a)=>s+pp(5,[a,x]),0)),Q3=by(all(N).filter(x=>!A.includes(x)),x=>A.reduce((s,a)=>s+X[(a-1)*20+x-1],0)),o=A.length>1?A:[];
        for(let i=A.length>1?0:1;i<=5;i++)for(let j=Math.max(1,i);j<=9;j++){const B=[...o,...Q2.slice(0,i)],C=[...new Set([...o,...Q2.slice(0,i),...Q3.slice(0,j)])],g=tr(A,B,C);if(!g.length)continue;const w=C.filter(x=>B.length>1||x!==B[0]).filter(x=>A.length>2||!same(A,B)||!A.includes(x));F(g,i===j&&A.length===1&&same(B,C)?'流し':'フォーメーション',same(B,C)&&A.length===1?`${J(A)} → ${J(B)}`:`${J(A)} → ${J(B)} → ${J(w)}`);}
        if(++step%4===0)yield 0;}
      for(let m=3;m<=4;m++){const A=R.slice(0,m);F(tr(A,A,A),'BOX',J(A));}}
    if(best)out.push({k,f:best.f,form:best.form,r:stat(M,best.L,U)});yield (k+1)/8;}
  {const w=new Float64Array(N+1);O.forEach((o,i)=>{w[o[0]+1]+=P[i];});let a=1;for(let x=2;x<=N;x++)if(w[x]>w[a])a=x;const r=mix(M,U,[a],use,max);if(r)out.unshift(r);}
  const res=pick(M,U,out);if(out[0]&&out[0].k===8&&out[0].r.min>=.99)res.best=0;return res;
}
function styles(M,U,A,use,max,Pt){ // Pt=自分で選んだ相手（0から）。空なら自動
  const {T}=M,n=A.length,ax=new Set(A.map(a=>a+1)),I=x=>ax.has(x),out=[],lim=max||Math.min(U,30);
  const D=[]; // [券種, 型の名前, 合う券なら相手の番号の列を返す, 相手をえらぶか]
  const one=n===1,all=t=>t.no.every(I)?[]:null,rest=t=>t.no.filter(x=>!I(x));
  D.push([0,one?'':'それぞれ',t=>I(t.no[0])?[]:null,0]);if(one)D.push([1,'',t=>I(t.no[0])?[]:null,0]);
  // 枠連は、軸の馬の枠で考える（同じ枠のもう1頭でも当たる）
  const fs=[...new Set(A.map(a=>M.fr[a]))].sort((a,b)=>a-b),FS=new Set(fs),wr=t=>{const [x,y]=t.no,r=[];if(FS.has(x))r.push(y);if(FS.has(y)&&x!==y)r.push(x);return r.length?r:null;},pair=n===2?fs.length===1?[fs[0],fs[0]]:fs:null;
  if(n===2){D.push([4,'2頭',all,0]);const z=fs.length===1&&use[2]&&use[3];if(!z)D.push([3,'2頭',all,0]);D.push([2,pair.join('-'),t=>t.no[0]===pair[0]&&t.no[1]===pair[1]?[]:null,0]);}
  if(n>2){D.push([4,'BOX',all,0]);D.push([3,'BOX',all,0]);}
  D.push([4,'流し',t=>t.no.some(I)?rest(t):null,1]);D.push([2,'流し',wr,1]);D.push([3,'流し',t=>t.no.some(I)?rest(t):null,1]);
  D.push([5,'1着固定',t=>I(t.no[0])?rest(t):null,1]);
  if(n>2)D.push([6,'BOX',all,0]);
  D.push([6,one?'軸1頭流し':'軸2頭流し',t=>t.no.filter(I).length>=Math.min(2,n)?rest(t):null,1]);
  if(n>2)D.push([7,'BOX',all,0]);
  D.push([7,one?'1着固定':'1・2着固定',one?t=>I(t.no[0])?rest(t):null:t=>I(t.no[0])&&I(t.no[1])?rest(t):null,1]);
  for(let [k,f,ok,sel] of D){if(!use[k])continue;const C=[];T.forEach((t,q)=>{if(t.k!==k||!(t.p>0))return;const r=ok(t);if(r)C.push([worse(T,t,use)?t.tw:q,r]);});if(!C.length)continue;if(!sel&&C.length===1&&n===2&&T[C[0][0]].k!==k){k=T[C[0][0]].k;f=k===3?'2頭':T[C[0][0]].no.join('-');}
    if(!sel){const r=C.length<=lim?spread(M,C.map(c=>c[0]),U):null;if(r)out.push({k,f,r,pt:[]});else out.push({k,f,r:null,need:C.length});continue;}
    const inS=(c,S)=>k===2?c[1].some(x=>S.has(x)):c[1].every(x=>S.has(x)); // 枠連は、どちらかの枠が軸で、もう片方が相手ならよい
    // 相手は、軸と一緒に来る確率の高い順。何頭にするかは、当たりやすさと戻りのつり合いで決める
    if(Pt&&Pt.length){const S=new Set(k===2?Pt.map(x=>M.fr[x]):Pt.map(x=>x+1)),ids=C.filter(c=>inS(c,S)).map(c=>c[0]);if(!ids.length||!C.some(c=>c[1].length&&inS(c,S)))continue;const r=ids.length<=(max||U)?spread(M,ids,U):null;out.push(r?{k,f,r,pt:[...S].sort((a,b)=>a-b)}:{k,f,r:null,need:ids.length});continue;}
    const w={};for(const [q,r] of C)for(const x of r)w[x]=(w[x]||0)+T[q].p;const R=Object.keys(w).map(Number).sort((a,b)=>w[b]-w[a]);let best=null;
    for(let m=k>5&&one?2:1;m<=Math.min(8,R.length);m++){const S=new Set(R.slice(0,m)),ids=C.filter(c=>inS(c,S)).map(c=>c[0]);if(ids.length>lim)break;const r=spread(M,ids,U);if(!r)break;if(r.min<1&&best)break;
      const evc=r.L.reduce((z,t)=>z+t.u*t.evc,0)/U,v=score(evc,r.p,r.min,ids.length)-(m<3&&n<3?.06*(3-m):0);if(!best||v>best.v)best={v,r,pt:R.slice(0,m).sort((a,b)=>a-b)};}
    if(best&&best.r.min>=1)out.push({k,f,r:best.r,pt:best.pt});}
  out.sort((a,b)=>a.k-b.k);if(n<3){const r=mix(M,U,A.map(x=>x+1),use,max);if(r)out.unshift(r);}return Object.assign(pick(M,U,out),{fs});
}
const run=g=>{let r=g.next();while(!r.done)r=g.next();return r.value;};
g.OPT={build,kinds,styles,run,KIND,RATE};
})(typeof window==='undefined'?globalThis:window);
