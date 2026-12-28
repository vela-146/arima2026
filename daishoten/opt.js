'use strict';
// 買い方の計算。3着までの並び2,730通りの確率と、全部の組のオッズから、的中率・払戻・抜けている組を出す。お金は100円単位
(function(g){
const KIND=['単勝','複勝','枠連','馬連','ワイド','馬単','3連複','3連単'],SEP=['','','-','-','-','→','-','→'];
const srt=a=>a.slice().sort((x,y)=>x-y),key=(k,no)=>k+':'+no.join('-');
function build(d){
  const N=d.win.length,O=[],P=[];let s=0,i=0;
  for(let a=1;a<=N;a++)for(let b=1;b<=N;b++)if(b!==a)for(let c=1;c<=N;c++)if(c!==a&&c!==b){O.push([a,b,c]);P.push(d.P[i++]);s+=P[P.length-1];}
  for(let q=0;q<P.length;q++)P[q]/=s;
  const fr=d.frm,T=[],id=new Map(),by=KIND.map(()=>[]),W=new Map();d.wide.forEach(([a,b],q)=>W.set(a+'-'+b,d.ww[q]));const ww=(a,b)=>W.get(a<b?a+'-'+b:b+'-'+a)||0;
  const add=(k,no,lo,hi)=>{if(!(lo>=1))return;const q=T.length;T.push({q,k,no,lo,hi:hi||lo,p:0,e:0,rk:0});id.set(key(k,no),q);by[k].push(q);};
  d.win.forEach((v,q)=>add(0,[q+1],v));d.plc.forEach((v,q)=>v&&add(1,[q+1],v[0],v[1]));for(const [a,b,v] of d.waku)add(2,[a,b],v);for(const [a,b,v] of d.umaren)add(3,[a,b],v);for(const [a,b,l,h] of d.wide)add(4,[a,b],l,h);for(const [a,b,v] of d.umatan)add(5,[a,b],v);for(const [a,b,c,v] of d.trio)add(6,[a,b,c],v);d.tri.forEach((v,q)=>v&&add(7,O[q],v));
  // その並びで当たる券と、1口あたりの戻り（複勝とワイドは一緒に来た馬で変わる）
  const cl=(t,v)=>Math.max(t.lo,Math.min(t.hi,Math.floor(v*10)/10)),pw=d.pw;
  const hits=(o,f)=>{const [a,b,c]=o,u=(k,no,v)=>{const q=id.get(key(k,no));if(q!==undefined)f(q,v?cl(T[q],v()):T[q].lo);};u(0,[a]);const z=1-pw[a-1]-pw[b-1]-pw[c-1];for(const x of o)u(1,[x],()=>.8*(pw[x-1]+z/3)/pw[x-1]);
    u(2,srt([fr[a-1],fr[b-1]]));u(3,srt([a,b]));const y=1-ww(a,b)-ww(a,c)-ww(b,c);for(const [m,n] of [[a,b],[a,c],[b,c]])u(4,srt([m,n]),()=>.75*(ww(m,n)+y/3)/ww(m,n));u(5,[a,b]);u(6,srt(o));u(7,o);};
  // 並びごとの当たり券を、先に全部ならべておく（何度も計算し直すのを速くする）
  const at=new Int32Array(O.length+1),ti=[],tv=[];O.forEach((o,q)=>{hits(o,(t,v)=>{T[t].p+=P[q];T[t].e+=P[q]*v;ti.push(t);tv.push(v);});at[q+1]=ti.length;});const TI=Int32Array.from(ti),TV=Float64Array.from(tv);
  for(const L of by){L.sort((x,y)=>T[x].lo-T[y].lo||T[y].p-T[x].p);L.forEach((q,r)=>T[q].rk=r+1);}
  const pop=by[0].map(q=>T[q].no[0]);   // 人気の順番の馬番
  return {N,O,P,T,id,by,fr,hits,at,TI,TV,pop,d,get:(k,no)=>{const q=id.get(key(k,k===5||k===7?no:srt(no)));return q===undefined?-1:q;}};
}
// 決めた口数の合計になるように、どれが来ても戻りが同じになるように分ける
function split(M,ids,U){
  const {T}=M,n=ids.length;if(!n||n>U)return null;const w=ids.map(q=>1/T[q].lo),z=w.reduce((a,b)=>a+b,0),L=ids.map((q,i)=>Math.max(1,Math.floor(U*w[i]/z)));let s=L.reduce((a,b)=>a+b,0);
  while(s>U){let b=-1,v=-1;for(let i=0;i<n;i++){const y=(L[i]-1)*T[ids[i]].lo;if(L[i]>1&&y>v){v=y;b=i;}}if(b<0)return null;L[b]--;s--;}
  while(s<U){let b=0,v=1e18;for(let i=0;i<n;i++){const y=L[i]*T[ids[i]].lo;if(y<v){v=y;b=i;}}L[b]++;s++;}
  return ids.map((q,i)=>[q,L[i]]);
}
// 買い目 L=[[券,口数]…] の成績
function stat(M,L,U){
  const {O,P,T,at,TI,TV}=M,u=new Float64Array(T.length);for(const [q,n] of L)u[q]=n;let p=0,bk=0,ev=0,mn=1e18,mx=0;const F=M.pop[0],sc=[[0,0],[0,0],[0,0]],win=new Float64Array(M.N+1),wp=new Float64Array(M.N+1);
  O.forEach((o,q)=>{let r=0;for(let i=at[q];i<at[q+1];i++){const n=u[TI[i]];if(n)r+=n*TV[i];}const z=o[0]===F?0:o[1]===F||o[2]===F?1:2;sc[z][0]+=P[q];wp[o[0]]+=P[q];if(r>0){p+=P[q];ev+=P[q]*r;if(r>=U-1e-9)bk+=P[q];if(r<mn)mn=r;if(r>mx)mx=r;sc[z][1]+=P[q];win[o[0]]+=P[q];}});
  return {L:L.map(([q,n])=>({...T[q],u:n})),n:L.length,U,p,back:bk,ev:ev/U,min:p?mn/U:0,max:mx/U,sc:sc.map(([a,b])=>[a,a?b/a:0]),win:[...win].map((v,i)=>wp[i]?v/wp[i]:0)};
}
const comb=(a,m)=>{const r=[],go=(i,c)=>{if(c.length===m){r.push(c);return;}for(let j=i;j<a.length;j++)go(j+1,[...c,a[j]]);};go(0,[]);return r;},J=a=>a.join('・');
const box=(M,k,a)=>(k===5?a.flatMap(x=>a.filter(y=>y!==x).map(y=>[x,y])):k===7?comb(a,3).flatMap(([x,y,z])=>[[x,y,z],[x,z,y],[y,x,z],[y,z,x],[z,x,y],[z,y,x]]):comb(a,k===6?3:2)).map(c=>M.get(k,c)).filter(q=>q>=0);
const frm=(M,k,A,B,C)=>{const s=new Set();for(const a of A)for(const b of B)if(a!==b){if(!C)s.add(M.get(k,[a,b]));else for(const c of C)if(c!==a&&c!==b)s.add(M.get(k,[a,b,c]));}s.delete(-1);return [...s];};
// ---- 買い方の一覧 ----  part=[券…]
// 軸を決めていないとき：1番人気がはっきりしたレースで試した型。いちばん上は、3連複を人気の上から15点
function rules(M){
  const R=M.pop,f=R[0],o=R.slice(1,6),o3=R.slice(1,4),o6=R.slice(1,7),r=(k,a,b)=>M.by[k].slice(a-1,b),rg=(a,b)=>`${a}〜${b}番人気`,L=[];
  const mix=(id,a,b)=>L.push({id,name:'3連複＋馬単',form:`3連複 ${rg(a,b)}／馬単 ${rg(8,17)}`,part:[...r(6,a,b),...r(5,8,17)],past:id});
  const one=(id,k,name,form,ids)=>L.push({id,k,name:KIND[k]+(name?' '+name:''),form,part:ids,past:id});
  // 3連複を人気の上から。どれが当たっても1割は増える所まで（いちばん多くて15点）
  let k=0,z=0;while(k<15&&k<M.by[6].length&&(z+=1/M.T[M.by[6][k]].lo)<=.9)k++;one('t15',6,'',rg(1,k),r(6,1,k));mix('A',3,15);mix('B',1,15);
  one('t1',6,'1頭軸流し',`${f} − ${J(o)}`,frm(M,6,[f],o,o));one('t2',6,'2頭軸流し',`${f} − ${o[0]} − ${J(R.slice(2,7))}`,frm(M,6,[f],[o[0]],R.slice(2,7)));one('tf',6,'フォーメーション',`${f} − ${J(o3)} − ${J(o6)}`,frm(M,6,[f],o3,o6));one('tb',6,'BOX',J(R.slice(0,5)),box(M,6,R.slice(0,5)));
  one('u5',3,'流し',`${f} − ${J(o)}`,frm(M,3,[f],o));one('ub',3,'BOX',J(R.slice(0,5)),box(M,3,R.slice(0,5)));one('w5',4,'流し',`${f} − ${J(o)}`,frm(M,4,[f],o));
  one('e1',5,'1着流し',`${f} → ${J(o)}`,frm(M,5,[f],o));one('e2',5,'2着流し',`${J(o)} → ${f}`,frm(M,5,o,[f]));one('s36',7,'フォーメーション',`${f} → ${J(o3)} → ${J(o6)}`,frm(M,7,[f],o3,o6));one('s31',7,'',rg(31,60),r(7,31,60));one('win',0,'',''+f,[M.get(0,[f])]);
  return L;
}
// 軸の馬を決めたとき。相手を選んでいなければ、軸と一緒に来る確率の高い順に5頭
function axis(M,A,Pt,use){
  const {T}=M,n=A.length,L=[],ax=new Set(A),rest=M.pop.filter(x=>!ax.has(x)),one=(id,k,name,form,ids)=>{if(ids.length)L.push({id:'x'+id,k,name:KIND[k]+(name?' '+name:''),form,part:ids});};
  const pr=x=>{if(n===1){const q=M.get(4,[A[0],x]);return q<0?0:T[q].p;}let s=0;for(const [a,b] of comb(A,2)){const q=M.get(6,[a,b,x]);if(q>=0)s+=T[q].p;}return s;};
  const B=Pt.length?rest.filter(x=>Pt.includes(x)):rest.slice().sort((x,y)=>pr(y)-pr(x)).slice(0,5),b=J(srt(B)),a=J(A);
  if(n===1){const [x]=A;one('win',0,'',a,[M.get(0,[x])]);one('plc',1,'',a,[M.get(1,[x])].filter(q=>q>=0));one('w',4,'流し',`${a} − ${b}`,frm(M,4,A,B));one('u',3,'流し',`${a} − ${b}`,frm(M,3,A,B));one('e1',5,'1着流し',`${a} → ${b}`,frm(M,5,A,B));one('e2',5,'2着流し',`${b} → ${a}`,frm(M,5,B,A));one('em',5,'マルチ',`${a} ⇄ ${b}`,[...frm(M,5,A,B),...frm(M,5,B,A)]);
    if(B.length>1){one('t',6,'1頭軸流し',`${a} − ${b}`,frm(M,6,A,B,B));one('s1',7,'1着流し',`${a} → ${b}`,frm(M,7,A,B,B));one('s2',7,'2着流し',`${b} → ${a} → ${b}`,frm(M,7,B,A,B));}}
  else if(n===2){const [x,y]=A;one('w1',4,'1点',`${x} − ${y}`,frm(M,4,[x],[y]));one('u1',3,'1点',`${x} − ${y}`,frm(M,3,[x],[y]));one('eb',5,'表裏',`${x} ⇄ ${y}`,box(M,5,A));one('t',6,'2頭軸流し',`${x} − ${y} − ${b}`,frm(M,6,[x],[y],B));one('uf',3,'流し',`${a} − ${b}`,frm(M,3,A,[...A,...B]));one('wf',4,'流し',`${a} − ${b}`,frm(M,4,A,[...A,...B]));one('s',7,'1・2着固定',`${a} → ${a} → ${b}`,frm(M,7,A,A,B));one('sm',7,'2頭軸マルチ',`${a}・（${b}）`,[...new Set([...frm(M,7,A,A,B),...frm(M,7,A,B,A),...frm(M,7,B,A,A)])]);one('tf',6,'1頭軸×2',`${a} − ${a}・${b}`,frm(M,6,A,[...A,...B],[...A,...B]));}
  else{one('wb',4,'BOX',a,box(M,4,A));one('ub',3,'BOX',a,box(M,3,A));one('eb',5,'BOX',a,box(M,5,A));one('tb',6,'BOX',a,box(M,6,A));one('t',6,'軸2頭から流し',`${a} − ${a} − ${b}`,frm(M,6,A,A,[...A,...B]));one('sb',7,'BOX',a,box(M,7,A));}
  return {L,B:srt(B)};
}
// 買い方 o を予算 U で組む。どれが当たっても戻りが同じになるように分ける。ed={add:[券],del:[券]} は、自分で足した・外した組
function make(M,o,U,ed){
  const dl=new Set(ed&&ed.del||[]),L=o.part.filter(q=>!dl.has(q));for(const q of ed&&ed.add||[])if(q>=0&&!L.includes(q))L.push(q);
  const n=L.length;if(!n)return {r:null,need:0};if(n>U)return {r:null,need:n};return {r:stat(M,split(M,L,U),U),need:n};
}
g.OPT={build,split,stat,rules,axis,make,KIND,SEP,srt};
})(typeof window==='undefined'?globalThis:window);
if(typeof module!=='undefined')module.exports=globalThis.OPT;
