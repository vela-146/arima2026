'use strict';
// 1レースを作る：①計算と同じ式で道中と脚色を決める ②着順は「計算とオッズを合わせた確率」のくじで決める ③15頭がぶつからない走りに直す
const GEN=(()=>{
const N=15,DIST=2000,WIN=124.4,C0=-6,DT=1/30,clip=(v,a,b)=>v<a?a:v>b?b:v;let D=null,PT=null,TRI=null;
// ---- 数の道具 ----
function rng(s){let a=s>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
function gauss(a,s){const r=Math.ceil(s*4),k=[];let z=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);z+=v;}const n=a.length,o=new Float64Array(n);for(let i=0;i<n;i++){let v=0;for(let j=-r;j<=r;j++){const q=i+j;v+=k[j+r]*a[q<0?0:q>=n?n-1:q];}o[i]=v/z;}return o;}
function pchip(x,y){const n=x.length,h=[],d=[],m=new Array(n);for(let i=0;i<n-1;i++){h.push(x[i+1]-x[i]);d.push((y[i+1]-y[i])/h[i]);}for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i]);}}
 const e=(h0,h1,d0,d1)=>{let v=((2*h0+h1)*d0-h0*d1)/(h0+h1);if(Math.sign(v)!==Math.sign(d0))v=0;else if(Math.sign(d0)!==Math.sign(d1)&&Math.abs(v)>3*Math.abs(d0))v=3*d0;return v;};m[0]=e(h[0],h[1],d[0],d[1]);m[n-1]=e(h[n-2],h[n-3],d[n-2],d[n-3]);let c=0;
 return v=>{if(v<x[c]||v>x[Math.min(n-1,c+1)]){c=0;while(c<n-2&&v>x[c+1])c++;}const i=c,t=(v-x[i])/h[i],t2=t*t,t3=t2*t;return y[i]*(2*t3-3*t2+1)+h[i]*m[i]*(t3-2*t2+t)+y[i+1]*(-2*t3+3*t2)+h[i]*m[i+1]*(t3-t2);};}
function spline(x,y){const n=x.length,a=new Array(n).fill(0),b=new Array(n).fill(1),c=new Array(n).fill(0),r=new Array(n).fill(0),M=new Array(n).fill(0);for(let i=1;i<n-1;i++){a[i]=x[i]-x[i-1];b[i]=2*(x[i+1]-x[i-1]);c[i]=x[i+1]-x[i];r[i]=6*((y[i+1]-y[i])/c[i]-(y[i]-y[i-1])/a[i]);}for(let i=1;i<n;i++){const w=a[i]/b[i-1];b[i]-=w*c[i-1];r[i]-=w*r[i-1];}M[n-1]=r[n-1]/b[n-1];for(let i=n-2;i>=0;i--)M[i]=(r[i]-c[i]*M[i+1])/b[i];
 return v=>{let i=0;while(i<n-2&&v>x[i+1])i++;const h=x[i+1]-x[i],A=(x[i+1]-v)/h,B=(v-x[i])/h;return A*y[i]+B*y[i+1]+((A*A*A-A)*M[i]+(B*B*B-B)*M[i+1])*h*h/6;};}
const interp=(v,X,Y)=>{if(v<=X[0])return Y[0];const n=X.length;if(v>=X[n-1])return Y[n-1];let i=0;while(v>X[i+1])i++;return Y[i]+(Y[i+1]-Y[i])*(v-X[i])/(X[i+1]-X[i]);},order=(a,s=1)=>[...a.keys()].sort((i,j)=>s*(a[i]-a[j])||i-j),ranks=a=>{const r=new Array(a.length);order(a).forEach((h,i)=>r[h]=i);return r;};
function init(d,P){D=d;D.lt=Float64Array.from(d.lt);if(P){PT=P;TRI=[];for(let a=0;a<N;a++)for(let b=0;b<N;b++)if(b!==a)for(let c=0;c<N;c++)if(c!==a&&c!==b)TRI.push([a,b,c]);const s=new Float64Array(P.length);let q=0;for(let i=0;i<P.length;i++)s[i]=q+=P[i];D.cum=s;}}
const drawTri=u=>{const s=D.cum,t=u*s[s.length-1];let a=0,b=s.length-1;while(a<b){const m=a+b>>1;s[m]<t?a=m+1:b=m;}return TRI[a];};
// ---- 計算の式（25億回まわしたものと同じ） ----
function sim(R,go=0,tri){let sv=null;const U=()=>(R()+1e-12),nr=()=>{if(sv!==null){const v=sv;sv=null;return v;}const a=Math.sqrt(-2*Math.log(U())),b=6.283185307179586*R();sv=a*Math.sin(b);return a*Math.cos(b);},gu=()=>-Math.log(-Math.log(U()*.999999));
 const k=Math.floor(R()*D.us.length),u0=D.us[k],kap=D.kp[k],z=D.pm+.9*nr(),st=D.st,Gw=[0,.03,.06,.08],Gf=[.0,.05,.10,.12],Tg=[1,.97,.94,.92],DB=.0,la=[],d1=[],perf=[],luck=[],d4=[];
 for(let i=0;i<N;i++){la[i]=R()<D.late[i]?1:0;d1[i]=st[i][0]+st[i][1]*1.4*nr()+la[i]*.3+((i+1)-(N+1)/2)/N*.10;}for(const i of D.out||[])d1[i]=90+i;const q1=ranks(d1);let m=0;
 for(let i=0;i<N;i++){const r1=q1[i]/(N-1);let u=1.5*Tg[go]*u0[i]+kap*(.20*D.nak[i]+Gw[go]*D.wet[i]+Gf[go]*(.5-st[i][0]));u-=.40*(r1-.5)*z;u-=.5*(la[i]-D.late[i]);u+=DB*(.5-i/(N-1));perf[i]=u;}
 for(let i=0;i<N;i++){luck[i]=.94*gu();if(R()<.15)luck[i]-=2*(.5+R());luck[i]+=.3;m+=perf[i];}m/=N;const L1=q1.indexOf(0);
 const dd=()=>{for(let i=0;i<N;i++)d4[i]=.6*q1[i]/(N-1)+.4*st[i][2]+e4[i]-(i===L1?.12:.09)*(perf[i]-m+luck[i]-.54);const f0=d4[L1];for(let i=0;i<N;i++)if(i!==L1&&d4[i]<f0+.05&&k4[i]>.15)d4[i]=f0+.05/(1+(f0+.05-d4[i])/.05);for(const i of D.out||[])d4[i]=90+i;},e4=st.map(s=>s[3]*1.7*nr()),k4=st.map(()=>R());dd();let q4=ranks(d4);
 const f=perf.map((v,i)=>{const no=i+1,r=q4[i]/(N-1);if(no<=8&&r>.15&&r<.85)v-=.7*((R()<.09?1:0)-.09);else if(no>11.2&&r>.2)v-=.35*((R()<.15?1:0)-.15);return v+luck[i];});for(const i of D.out||[])f[i]=-40-i;
 // 1〜3着はくじの結果に合わせる。ほかの馬の順番はそのまま
 if(tri){const o=order(f,-1),v=o.map(i=>f[i]),n=[...tri,...o.filter(i=>!tri.includes(i))];n.forEach((h,i)=>{const d=v[i]-f[h];f[h]=v[i];luck[h]+=d;});dd();q4=ranks(d4);}
 return {q1,q4,perf:f,late:la,z};}
// ---- 走りの組み立て（元の映像を作ったときと同じ決め方） ----
function plan(J,o={}){const K=D.K,G=D.G,kk=K.slice(0,-1),{q1,q4,perf,late}=J,mx=Math.max(...perf),od=order(perf,-1),sec=perf.map(p=>{const s=(mx-p)*.36;return s>3.2?3.2+(s-3.2)*.35:s;}),rs=rng((o.seed||1)*17+9),ga=()=>Math.sqrt(-2*Math.log(rs()+1e-12))*Math.cos(6.283185*rs()),st=o.st||clip(1.05-.05*(J.z||0)+.035*ga(),.97,1.16),ex=o.ex??2.4*clip(.15-.45*(J.z||0)+.75*ga(),0,2.1),B=[],L=[];
 for(let i=0;i<N;i++){const f=sec[i]*16.2,b=kk.map((c,k)=>{const e=G[k][q1[i]]*(1+(st-1)*interp(c,[160,520,1240,1690],[0,1,1,0])),r=G[k][q4[i]],w=interp(c,[1290,1420,1550,1690],[0,.18,.62,1]);let v=e*(1-w)+r*w;if(q1[i])v+=ex*interp(c,[200,440,1130,1580],[0,1,1,0]);if(c===1800)v=.80*r+.20*f;if(c===1900)v=.42*r+.58*f;return v;});b[0]=0;b[1]=.3+.105*q1[i]+(late[i]?2.6:0);if(late[i]){b[2]+=2.5;b[3]+=1.2;}B.push(b);}
 const slot=[1.8,3.1,1.4,3.2,1.5,4.2,1.4,2.9,4.1,1.5,3.0,4.4,1.5,3.3,1.6,3.6],lane=[],o1=order(q1);for(let a=0;a<N;a+=2){const g=o1.slice(a,a+2).sort((x,y)=>x-y),sl=slot.slice(a,a+2).sort((x,y)=>x-y);g.forEach((h,k)=>lane[h]=sl[k]);}
 const k9=K.indexOf(1690),gain=q4.map((q,i)=>G[k9][q]-sec[i]*16.2+.10*i),rk=ranks(gain),x5=rk.map(r=>3+r*.8);
 // 勝ち馬はカメラが待っている進路へ（同じ進路の馬と入れ替える）
 {const w=od[0],t=5.8;let b=0;x5.forEach((x,i)=>{if(Math.abs(x-t)<Math.abs(x5[b]-t))b=i;});const s=x5[w];x5[w]=x5[b];x5[b]=s;x5[w]=t;}
 const AV=[.9,.8,.6,.5][o.go??0],avc=c=>c<900?.3*interp(c,[430,540,780,880],[0,1,1,0]):interp(c,[1250,1450,1690,2000],[0,.7,1,1]),shy=(v,k,i)=>{const c=Math.min(K[k],DIST);let a=AV*avc(c);if(i===od[0])a*=interp(c,[1690,1900],[1,0]);return v+a*Math.exp(-Math.max(0,v-1.2)/6);};
 for(let i=0;i<N;i++){const d=D.L0[i],m=lane[i],e=x5[i],mv=q1[i]-q4[i],up=.62*Math.max(0,mv)-.05*Math.max(0,-mv),c4=Math.min(12,Math.max(1.5,Math.min(m,3.2)+up));L.push([d,d*.92,d*.58+m*.35,m+.6+.10*d,m+.45,m+.15,m,m,m,m+.45,m+.4+.45*up,m+.4+.8*up,.35*m+.65*c4+.4,c4+.6,.35*c4+.65*e+.3,e+.05,e,e].map((v,k)=>shy(v,k,i)));}
 const GAP=od.map((h,k)=>Math.max(sec[h],.02*k+0));for(let k=1;k<N;k++)GAP[k]=Math.max(GAP[k],GAP[k-1]+.02);return {B,L,od,GAP,st,ex};}
const RE=[.03,.06,.05,.05,.00,-.03,.10,.02,.05,.08,.10,-.02,.04,.02,.08];
function build(J,o={}){const {B,L,od,GAP}=plan(J,o),K=D.K.slice();K[0]=C0;const LT=D.lt,ng=LT.length,nT=Math.round((WIN+13+4)/DT),T0=-4,S=[],v=new Float64Array(ng);for(let i=0;i<ng;i++){const a=Math.max(0,i-1),b=Math.min(ng-1,i+1);v[i]=(b-a)/(LT[b]-LT[a]);}
 const m24=DIST-100-C0;                                               // 距離の目盛りは1mきざみ（-6m〜2000m）
 for(let i=0;i<N;i++){const fin=GAP[od.indexOf(i)],tb=pchip(K.slice(0,-1),B[i]),q=new Float64Array(ng);for(let j=0;j<=m24;j++)q[j]=tb(j+C0)/clip(v[j],9,19)+(RE[i]+(J.late[i]?.34:0))*Math.exp(-j/60);
  const xs=[],ws=[];for(let j=m24+1-300;j<=m24;j+=20){xs.push(j+C0);ws.push(q[j]);}xs.push(DIST);ws.push(fin);const cs=spline(xs.slice(-9),ws.slice(-9));for(let j=m24+1;j<ng;j++)q[j]=cs(j+C0);const raw=new Float64Array(ng);for(let j=0;j<ng;j++)raw[j]=LT[j]+q[j];const tt=gauss(raw,5);for(let j=ng-14;j<ng;j++)tt[j]=raw[j];for(let j=0;j<6;j++)tt[j]=raw[j];for(let j=1;j<ng;j++)tt[j]=Math.max(tt[j-1]+1e-7,tt[j]);tt[ng-1]=Math.max(tt[ng-2]+1e-4,WIN+fin);
  const s=new Float64Array(nT),te=tt[ng-1],ve=20/(tt[ng-1]-tt[ng-21]),v0=20/(LT[ng-1]-LT[ng-21]);let c=0;for(let k=0;k<nT;k++){const t=T0+k*DT;if(t<tt[0]){s[k]=C0;continue;}if(t>te){const u=t-te;s[k]=DIST+(i===od[0]?v0*u+(ve-v0)*.5*(1-Math.exp(-u*2)):ve*u)-.40*u*u;continue;}while(c<ng-2&&tt[c+1]<t)c++;s[k]=C0+c+(t-tt[c])/(tt[c+1]-tt[c]);}
  const s2=gauss(s,16);for(let k=0;k<nT;k++){const t=T0+k*DT,w=clip((t-7)/3,0,1)*clip((WIN-1.2-t)/1.5,0,1);s[k]=s[k]*(1-w)+s2[k]*w;}S.push(s);}
 // 横の進路
 const sp=6,dt=DT*sp,M=Math.ceil(nT/sp),X=[],W=[],tc=k=>T0+k*dt;for(let i=0;i<N;i++){const p=pchip(K,L[i]),a=new Float64Array(M);for(let k=0;k<M;k++)a[k]=p(clip(S[i][k*sp],C0,DIST));W.push(gauss(a,4));X.push(W[i].slice());}
 // 重なりうる組だけを覚えておく
 const sg=[],pos=Array.from({length:N},()=>new Int8Array(M)),ld=order(W.map(w=>w[0]));for(let q=0;q<M;q++){for(let r=0;r<4;r++){let ch=false;for(let a=0;a<N-1;a++){const p=ld[a],s=ld[a+1],l=Math.min(M-1,q+12);if(.5*(W[p][q]+W[p][l])>.5*(W[s][q]+W[s][l])+.05){let mn=99;for(let z=Math.max(0,q-2);z<Math.min(M,q+3);z++)mn=Math.min(mn,Math.abs(S[p][z*sp]-S[s][z*sp]));if(mn>3.4){ld[a]=s;ld[a+1]=p;ch=true;}}}if(!ch)break;}ld.forEach((h,r)=>pos[h][q]=r);}
 const PR=Array.from({length:N},()=>[]);for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(i!==j){let any=false;const w=new Float64Array(M),g=new Int8Array(M);for(let k=0;k<M;k++){let o_=clip((3.35-Math.abs(S[i][k*sp]-S[j][k*sp]))/.95,0,1);o_=o_*o_*(3-2*o_);w[k]=o_;g[k]=Math.sign(pos[i][k]-pos[j][k]);if(o_>0)any=true;}if(any)PR[i].push([j,w,g]);}
 const k2=3.2/dt**4,k1=.15/dt**2,d0=new Float64Array(M),e1=new Float64Array(M),e2=new Float64Array(M);for(let k=0;k<M-2;k++){d0[k]+=k2;d0[k+1]+=4*k2;d0[k+2]+=k2;e1[k]-=2*k2;e1[k+1]-=2*k2;e2[k]+=k2;}for(let k=0;k<M-1;k++){d0[k]+=k1;d0[k+1]+=k1;e1[k]-=k1;}
 const dg=new Float64Array(M),rh=new Float64Array(M),l1=new Float64Array(M),l2=new Float64Array(M),dd=new Float64Array(M),IT=o.it||420;
 const relax=(i0,IT)=>{for(let it=i0;it<IT;it++){const cw=Math.min(1,it/110)*160;let mxd=0;for(let i=0;i<N;i++){const x=X[i],w=W[i];for(let k=0;k<M;k++){const s0=tc(k)<.4?901:1,lo=x[k]<1.15?40:0;dg[k]=s0+lo;rh[k]=s0*w[k]+lo*1.2;}for(const [j,ov,g] of PR[i]){const y=X[j];for(let k=0;k<M;k++){const a=ov[k];if(a>0&&g[k]*(x[k]-y[k])<1.16){dg[k]+=a*cw;rh[k]+=a*cw*(y[k]+g[k]*1.16);}}}
   // 五重対角の連立方程式（LDL分解）
   for(let k=0;k<M;k++){let d=d0[k]+dg[k];const a=k>1?e2[k-2]/dd[k-2]:0,b=k>0?(e1[k-1]-(k>1?a*dd[k-2]*l1[k-1]:0))/dd[k-1]:0;if(k>1)d-=a*a*dd[k-2];if(k>0)d-=b*b*dd[k-1];l2[k]=a;l1[k]=b;dd[k]=d;rh[k]-=(k>0?b*rh[k-1]:0)+(k>1?a*rh[k-2]:0);}
   for(let k=0;k<M;k++)rh[k]/=dd[k];for(let k=M-1;k>=0;k--){if(k<M-1)rh[k]-=l1[k+1]*rh[k+1];if(k<M-2)rh[k]-=l2[k+2]*rh[k+2];}
   for(let k=0;k<M;k++){const n=.45*x[k]+.55*rh[k];mxd=Math.max(mxd,Math.abs(n-x[k]));x[k]=n;}}if(it>150&&mxd<2e-4)break;}};relax(0,IT);
 // 勝ち馬が、となりの馬に押されてカメラの待つ進路（5.8）まで入れなかったとき：内どなりの馬を直線でもっと内へ寄せて、もう1度ならす
 {const w=od[0],at=t=>clip(Math.round((t-T0)/dt),0,M-1),k0=at(WIN-6.4),k1=at(WIN+4.6);for(let r=0;r<3&&X[w][at(WIN+3.6)]-5.8>.7;r++){const A=[];for(let j=0;j<N;j++)if(j!==w){let c=0;for(let k=k0;k<=k1;k++)if(X[j][k]<X[w][k]&&Math.abs(S[j][k*sp]-S[w][k*sp])<3.7+r)c++;if(c>1)A.push(j);}
   A.sort((a,b)=>X[b][at(WIN+.6)]-X[a][at(WIN+.6)]);A.forEach((j,q)=>{const m=Math.max(1.3,5.8-1.22*(q+1));for(let k=0;k<M;k++){let u=clip((tc(k)-WIN+27.4)/18,0,1);u=u*u*(3-2*u);W[j][k]=W[j][k]*(1-u)+Math.min(W[j][k],m)*u;}});for(let k=0;k<M;k++){let u=clip((tc(k)-WIN+23.4)/18,0,1);u=u*u*(3-2*u);W[w][k]=W[w][k]*(1-u)+Math.min(W[w][k],5.8)*u;}relax(110,480);}}
 const SA=new Float32Array(N*nT),YA=new Float32Array(N*nT);for(let i=0;i<N;i++){SA.set(S[i],i*nT);const x=X[i];for(let k=0;k<nT;k++){const f=Math.min(k/sp,M-1.001),a=Math.floor(f),u=f-a,p0=x[Math.max(0,a-1)],p1=x[a],p2=x[a+1],p3=x[Math.min(M-1,a+2)];YA[i*nT+k]=p1+.5*u*(p2-p0+u*(2*p0-5*p1+4*p2-p3+u*(3*(p1-p2)+p3-p0)));}}
 // 追い出しとムチ（着順と脚色に合わせる）
 const r=rng((o.seed||1)*7+3),push=[],whip={};od.forEach((h,k)=>{const fade=J.q4[h]-k;push[h]=Math.round(clip((k<3?400:500)-fade*14+r()*70,340,680));if(k<13){const a=1780+Math.round(r()*60),n=3+Math.floor(r()*3);whip[h+1]=k<8?[[a,n],[a+n*7+40+Math.round(r()*24),3+Math.floor(r()*3)]]:[[a+20,n]];}});
 // このレースの時計：ペース（z<0が速い）から、最初の1000mと勝ち時計を決める（映像の進みとのちがいは1割の半分以内）
 const r2=rng((o.seed||1)*13+5),nr=Math.sqrt(-2*Math.log(r2()+1e-12))*Math.cos(6.283185*r2()),lap=Math.round(clip(61.9+1.25*(J.z||0)+.15*nr,59.4,64.4)*10)/10,fin=Math.round(([125.0,124.4,123.9,123.6][o.go??0]+.45*(lap-61.9)+.35*(r2()+r2()-1)*1.8)*10)/10;let kk=0;while(kk<nT-1){let m=-1e9;for(let i=0;i<N;i++)m=Math.max(m,SA[i*nT+kk]);if(m>=1000)break;kk++;}const t1=T0+kk*DT,t2=WIN+GAP[0];
 const ck=t=>t<=0?0:t<=t1?t*lap/t1:t<=t2?lap+(t-t1)*(fin-lap)/(t2-t1):fin+(t-t2);
 return {S:SA,Y:YA,n:nT,t0:T0,dt:DT,order:od,gap:GAP,push,whip,q1:J.q1,q4:J.q4,z:J.z,lap,fin,t1,t2,ck};}
function race(seed,o={}){const R=rng(seed);let u=R();if(o.win>=0&&D.cum){const c=D.cum,a=o.win*(N-1)*(N-2),p=a?c[a-1]:0;u=(p+(c[a+(N-1)*(N-2)-1]-p)*Math.min(.999999,Math.max(1e-6,u)))/c[c.length-1];}const go=o.go??0,tri=o.tri||(D.cum?drawTri(u):null),J=sim(R,go,tri);return Object.assign(build(J,Object.assign({seed},o)),{seed,J,out:D.out||[]});}
return {init,race,build,sim,rng,drawTri,plan,N,WIN,DIST};
})();
if(typeof module!=='undefined')module.exports=GEN;
