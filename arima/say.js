'use strict';
// 実況：台本は持たない。レースの動きだけを見て、その時に言うことを決める。人の反応の遅れ（0.35〜0.5秒）ぶん前までの動きしか見ない
const SAY=(()=>{
const R0=81.3,R1=102.5,DT=.1,T0=-4,CUT=[-4,5.2,13.6,24.8,31,37.2,46.8,53.6,58.4,66.4,71.5,76.2,83.4,101.8,109.4,115.4,126.4,131.6,150.6,154.6,166.4],clip=(v,a,b)=>v<a?a:v>b?b:v;
let F=null,DUR=null;   // F: 言い方の一覧（文と、かなの数）  DUR: 録った声の長さ
const rng=s=>{let a=s>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};};
const argmin=a=>{let b=0;a.forEach((v,i)=>{if(v<a[b])b=i;});return b;},order=(a,s=1)=>[...a.keys()].sort((i,j)=>s*(a[i]-a[j])||i-j);
// 言い方の候補 [重み, 言い方]
const W={
 lead:[[6,'c_lead1'],[5,'c_lead2']],lead_m:[[5,'m_lead2'],[4,'m_lead1']],lead_h:[[6,'h_lead1'],[4,'h_pass2']],lead_w:[[5,'h_pass2'],[3,'h_lead1']],
 hold:[[4,'h_hold1'],[3,'h_hold2']],hold_n:[[4,'h_hold1'],[3,'h_hold2'],[4,'h_hold3']],
 come:[[5,'h_out1'],[4,'h_out2']],comew:[[1,'h_wide']],comei:[[1,'h_inn']],comem:[[1,'h_mid']],also:[[5,'h_also1'],[4,'h_also2']],again:[[5,'h_come1'],[4,'h_come2'],[4,'h_come3']],
 near:[[4,'h_near'],[2,'x_nr1'],[1,'x_nr2'],[2,'x_z3'],[1,'x_z6']],level:[[4,'h_level'],[3,'x_lv1'],[3,'x_lv2']],pass:[[4,'x_ps1'],[4,'h_pass1']],clear:[[1,'h_clear']],away:[[4,'h_away'],[3,'h_strong']],reach:[[1,'h_reach']],
 up:[[4,'m_up1'],[4,'m_up2'],[4,'m_up3']],upalso:[[4,'m_upa1'],[1.6,'m_upa2']],
 Lout:[[5,'c_out1'],[5,'c_out2']],Linn:[[5,'c_inn1'],[4,'c_inn2']],Lfar:[[4,'c_far1'],[4,'c_far2']],Lnxt:[[4,'c_nx2'],[4,'c_nx1'],[3,'c_nx3']],Llast:[[4,'c_last1'],[4,'c_last2']]};
function make(g,o={}){
 const r=rng((g.seed||1)*31+11),NT=1706,st=Math.round(DT/g.dt),s=[],y=[],gap=[],rank=[],Lm=[],X=[],SG=[];let mx=-1e9;
 for(let k=0;k<NT;k++){const a=[],b=[],q=Math.min(g.n-1,k*st);for(let i=0;i<16;i++){a.push(g.S[i*g.n+q]);b.push(g.Y[i*g.n+q]);}s.push(a);y.push(b);const L=Math.max(...a);mx=Math.max(mx,L);Lm.push(mx);gap.push(a.map(v=>(L-v)/2.4));const R=new Array(16);order(a,-1).forEach((h,j)=>R[h]=j+1);rank.push(R);X.push(o.view?o.view(T0+k*DT,a,b):null);}
 const at=t=>clip(Math.round((t-T0)/DT),0,NT-1),tm=k=>T0+k*DT,cross=p=>{const j=Lm.findIndex(v=>v>=p);return j<0?999:tm(j);};
 // 直線：斜め前から見ているあいだは本当の差。真横に近づくほど、画面の見え方を少しだけ混ぜる（本当の差とのずれは0.3馬身まで）
 for(let k=0;k<NT;k++){SG.push(gap[k].slice());const t=tm(k);if(!X[k]||t<131.6||t>=153.6)continue;const od=order(s[k],-1),x=X[k].map(v=>v[0]),z=od.slice(0,5).reduce((a,i)=>a+X[k][i][1],0)/5,m3=od.slice(0,3).reduce((a,i)=>a+x[i],0)/3,m6=od.slice(-6).reduce((a,i)=>a+x[i],0)/6,sg=Math.sign(m3-m6)||1,top=od.slice(0,6),v=top.map(i=>x[i]*sg/z),m=Math.max(...v),ds=Math.max(1,2507-Lm[k]),w=3600/(3600+ds*ds);top.forEach((i,j)=>SG[k][i]=gap[k][i]+clip(w*(m-v[j]-gap[k][i]),-.3,.3));}
 for(let c=0;c+1<CUT.length;c++)if(CUT[c]>=131){const a=at(CUT[c]),b=at(CUT[c+1]),O=SG.slice(a,b);for(let k=a;k<b;k++)SG[k]=SG[k].map((_,i)=>{let v=0,w=0;for(let j=-6;j<=6;j++){const q=clip(k-a+j,0,O.length-1),e=Math.exp(-j*j/18);v+=O[q][i]*e;w+=e;}return v/w;});}
 const POP=o.pop||[1,.85,.25,.25,.3,.2,.4,.75,.25,.7,.85,.25,.75,.45,.35,.45],cut0=t=>CUT.filter(c=>c<=t+1e-6).pop();
 const close=(i,k,w=1.2)=>{const a=Math.max(0,k-Math.floor(w/DT));return (gap[a][i]-gap[k][i])/Math.max(DT,(k-a)*DT);},sclose=(i,k,w=1.6)=>{const a=Math.max(at(cut0(tm(k)))+2,k-Math.floor(w/DT));return k-a<5?0:(SG[a][i]-SG[k][i])/((k-a)*DT);};
 const vis=(k,i,a=-.02,b=1.02)=>!X[k]||(X[k][i][0]>a&&X[k][i][0]<b);
 const out=[],last={},form={},hist=[],ago=(k,T)=>T-(last[k]??-99),runner=argmin(gap[at(88)]);
 const txt=(id,a)=>(F.H[id]?F.H[id][0].replace('{A}',F.N[a]):F.G[id][0]),dur=(id,a,rate)=>{const d=DUR&&DUR[F.H[id]?id+'_'+(a+1):id];if(d)return d;return (F.H[id]?F.H[id][1]+F.M[a]:F.G[id][1])/rate;};
 const FULL=DUR&&Object.keys(DUR).length>200,SUN={x_o2:1,x_q4:1},WXc=o.wx===1,WXr=o.wx===2,GO=o.go||0,ok=id=>!!F.G[id]&&(!FULL||id in DUR)&&!(o.wx&&SUN[id]);
 const pick=(k,a)=>{const L=W[k].map(([w,f])=>[w*((form[f]??-99)>hist.length-7?.12:1),f]);let z=r()*L.reduce((q,l)=>q+l[0],0),f=L[0][1];for(const [w,g_] of L){f=g_;z-=w;if(z<=0)break;}form[f]=hist.length;hist.push(k);return [f,a];};
 function say(T,ph,md,why){const rate=md==='h'?9.2:md==='m'?9.1:md==='g'?8.2:8.9,P=[];let t=T;ph=ph.filter(Boolean);
  if(ph.length&&/^さあ/.test(txt(...ph[0]))){if(ago('saa',T)<6&&ph.length>1&&ph[0][0]!=='x_ent1')ph=ph.slice(1);last.saa=T;}
  ph.forEach((p,j)=>{const d=dur(p[0],p[1],rate);P.push([+t.toFixed(2),p[0],p[1]??-1,+d.toFixed(2)]);t+=d+(j<ph.length-1?(p[2]??(md==='c'?.12:.07)):0);});out.push({t:+T.toFixed(2),e:+t.toFixed(2),md,why,p:P,tx:ph.map(p=>txt(p[0],p[1])).join('、')});return t;}
 // ---- その馬の背景を語る言葉（a=1周目 b=向こう正面 u=直線 v=勝ったとき） ----
 // told: もう話したもの。後ろにいるときしか言えない言い方は、順位を見て決める
 const WN=g.order[0],told=new Set(),REAR={5:12,14:9},D1=(id,a)=>dur(id,a??-1,8.6);
 // その馬の話のうち、まだしていないもの（dは、いつ話してもよいもう1つの背景）
 const tid=(ph,i,k)=>{const L=[];if(!told.has(ph+i)&&!(ph==='b'&&REAR[i]&&rank[k][i]<REAR[i]))L.push(ph+i);if(!told.has('d'+i)&&ok('x_d'+i)&&!(i===7&&rank[k][i]>3))L.push('d'+i);return L.length?L[Math.floor(r()*L.length)]:null;};
 const nt=i=>['a','b','d'].filter(p=>told.has(p+i)).length,tale=i=>{const n=nt(i);if(n>1)return 0;const w=POP[i]>=.7?.6:POP[i]>=.4?.42:.24;return i===WN?(n?.6:.95):w*(n?.45:1);};
 // 話しているあいだに、はずせない場面（スタンド前、ゴール板、1000m）が来てしまうなら話さない
 const free=(T,d,said)=>{for(const [key,t0,tol] of [['x_stand',30.9,.5],['x_goal1',cross(788),1.6],['lap',cross(1000),.7],['roll',R0,.4]]){if(said.has(key))continue;if(T<t0?T+d>t0+tol:T<t0+4)return false;}return true;};
 // ---- 1〜3着争い：直線 ----
 function straight(T,T1){const said=new Set();let LEAD=null,npass=0,lg=.42,uc=0,ut=-99;const S2=r()<.5,U=(i,p)=>!said.has('u'+i)&&uc<2&&T-ut>4.2&&r()<(i===WN?.85:p);
  while(T<T1){const k=at(T-lg),g0=SG[k],o_=order(g0),C=[];let a=o_[0];{const z=order(gap[at(T+.35)])[0];if(z!==a&&(2500-Lm[k]<170||gap[at(T+.35)][a]>.3)){a=z;o_.splice(o_.indexOf(z),1);o_.unshift(z);}}if(LEAD===null)LEAD=a;
   const act=[],nr=[];for(let i=0;i<16;i++)if(i!==a){if(gap[k][i]<5&&close(i,k,2)>.03)act.push(i);if(g0[i]<1.2&&(sclose(i,k)>.015||close(i,k,2)>.03))nr.push(i);}
   const c=nr.length?nr.reduce((p,i)=>g0[i]<g0[p]?i:p):null,duel=c!==null&&a===LEAD&&g0[c]<.74&&sclose(c,k)>.03,rest=2500-Lm[k];
   if(a!==LEAD&&g0[LEAD]>.03)C.push([12,'pass',a]);
   if(duel){if(g0[c]<.27&&!said.has('level'+c))C.push([10,'level',c]);else if((!said.has('come'+c)||ago('h'+c,T)>3.2)&&g0[c]>.45)C.push([8.2,'come',c]);else if(ago('near',T)>1.9&&g0[c]<.6)C.push([8,'near',c]);else C.push(ago('hold',T)>2.5?[6.5+.5*r(),'hold',a]:[6.5+.5*r(),'name',c]);}
   if(Lm[at(T-.05)]>=2300&&!said.has('m200')&&rest>174)C.push([rest>185?9:6,'m200',a]);
   if(npass&&rest<52)C.push([9.5,rest>22?'lead':'name',a]);
   if(!duel&&rest<=103&&rest>90&&!said.has('z7'))C.push([6.4,'z7',a]);
   if(duel&&said.has('level'+c)&&rest<140&&rest>45&&!said.has('x_s3')&&ok('x_s3'))C.push([8.3,'x_s3',a]);
   if(duel&&rest<85&&rest>35&&!said.has('x_s4')&&ok('x_s4'))C.push([7.8,'x_s4',a]);
   if(rest<66&&rest>40&&!said.has('x_s5')&&ok('x_s5')&&!npass)C.push([6.9,'x_s5',a]);
   if(!duel&&S2&&rest<235&&rest>140&&!said.has('x_s2')&&ok('x_s2')&&ago('lead',T)>1)C.push([5.6,'x_s2',a]);
   if(!duel&&!S2&&rest<262&&rest>222&&!said.has('x_s6')&&ok('x_s6'))C.push([5.6,'x_s6',a]);
   if(duel&&rest<130&&rest>62&&!said.has('z2')&&said.has('come'+c))C.push([8.1,'z2',a]);
   if(!duel&&a===WN&&uc<2&&!said.has('u'+a)&&rest<150&&rest>50&&T-ut>3&&(npass||rest<100))C.push([9.2,'u',a]);
   const ch=act.filter(i=>npass&&gap[k][i]<2.4&&i!==LEAD);if(ch.length&&!said.has('chase')&&a===LEAD&&rest>20)C.push([11,'chase',ch.reduce((p,i)=>gap[k][i]<gap[k][p]?i:p)]);
   for(const i of act){if(close(i,k,2)<-.02&&g0[i]>.35)continue;const cl=Math.max(close(i,k,2),sclose(i,k)*.9),first=!said.has('come'+i);let u=(2+16*Math.max(0,cl-.03))*(.45+.55*POP[i])*(g0[i]<1.2?1.5:g0[i]<2.4?1.15:.9)*(first?1.5:.8)*Math.min(1,ago('h'+i,T)/3.6);if(duel&&i!==c)u*=.22;if(u>.8)C.push([u,'come',i]);}
   const g2=order(gap[k]);if(npass&&a===LEAD&&!said.has('clear')&&gap[k][g2[1]]>.62&&rest>16)C.push([said.has('chase')?9.8:8.8,'clear',a]);
   if(a===LEAD&&(said.has('clear')||(!npass&&rest<150))){const d2=gap[k][g2[1]],d3=gap[k][g2[2]];if(d2>1.9&&!said.has('away')&&rest>40)C.push([9.7,'away',a]);if(d2>1.9&&!said.has('sec')&&rest<92&&rest>28&&d3-d2<1.3)C.push([10.2,'sec',g2[1]]);}
   const q=ago('lead',T);C.push([q>50?5.5:1.05*Math.min(q,4),(q<50&&r()<.6&&!npass)?'hold':'lead',a]);
   const [u,kd,i]=C.map(z=>[z[0]+r()*.35,z]).reduce((p,z)=>z[0]>p[0]?z:p)[1];let ph=[];
   if(kd==='pass'){ph=[pick('pass',i)];LEAD=i;npass++;said.add('level'+i);said.add('come'+i);if(ph[0][0]==='x_ps1')ph.push(r()<.5?['h_nm',i]:pick('lead_w',i));last.lead=T;}
   else if(kd==='level'){ph=[pick('level',i)];said.add('level'+i);said.add('come'+i);}
   else if(kd==='near'){ph=[pick('near',i)];last.near=T;said.add('come'+i);}
   else if(kd==='clear'){ph=[pick('clear',i)];said.add('clear');last.lead=T;}
   else if(kd==='away'){ph=[pick('away',i)];said.add('away');last.lead=T;}
   else if(kd==='sec'){ph=[['x_2nd'],['h_nm',i],['h_nm',g2[2]]];said.add('sec');last['h'+g2[2]]=T;}
   else if(kd==='chase'){said.add('chase');const j=ch.reduce((p,j)=>close(j,k,2)*POP[j]>close(p,k,2)*POP[p]?j:p);ph=[pick('reach',j)];last['h'+j]=T;}
   else if(kd==='name')ph=[['h_nm',i]];
   else if(kd==='z7'){ph=[['x_z7']];said.add('z7');}
   else if(kd.startsWith('x_s')){ph=[[kd]];said.add(kd);}
   else if(kd==='z2'){ph=[['x_z2']];said.add('z2');}
   else if(kd==='u'){ph=[['x_u'+i]];last.lead=T;}
   else if(kd==='m200'){ph=[['x_200']];said.add('m200');}
   else if(kd==='come'&&said.has('come'+i)&&!duel&&rest>75&&U(i,.3)){ph=[['x_u'+i]];}
   else if(kd==='come'){const f=!said.has('come'+i),side=y[k][i]-y[k][a],n=order(y[k].map((v,j)=>gap[k][j]<3.5?v:99)).indexOf(i),pos=side>6?'comew':side>1?'come':side<-1?(n>0?'comem':'comei'):'also';ph=[pick(f?pos:'again',i)];said.add('come'+i);
     const more=act.filter(j=>j!==i&&ago('h'+j,T)>3&&POP[j]>.4&&Math.abs(gap[k][j]-gap[k][i])<1.6&&(close(j,k,2)>.02||gap[k][j]<.3));if(more.length&&!duel&&r()<.75&&!(rest>200&&rest<238)){const j=more.reduce((p,j)=>close(j,k,2)*POP[j]>close(p,k,2)*POP[p]?j:p);ph.push(pick('also',j));last['h'+j]=T;said.add('come'+j);}}
   else if((kd==='lead'||kd==='hold')&&!duel&&rest<200&&rest>50&&(npass||i===runner)&&U(i,.3)){ph=[['x_u'+i]];last.lead=T;if(kd==='hold')last.hold=T;}
   else if(kd==='lead'){ph=[pick(npass?'lead_w':'lead_h',i)];last.lead=T;}
   else{ph=[duel&&r()<.3?['x_z4']:pick(i===runner?'hold_n':'hold',i)];last.lead=last.hold=T;}
   if(/^x_u\d/.test(ph[0][0])){said.add('u'+i);uc++;ut=T;}
   if(npass&&['lead','name','clear'].includes(kd)&&out.length&&['come','chase'].includes(out[out.length-1].why)&&r()<.8)ph.unshift(['x_but']);
   last['h'+i]=T;T=say(T,ph,'h',kd)+((duel||u>=8)?.08+.12*r():.16+.26*r());lg=duel?.36:.42;}
  return T;}
 // ---- 3コーナーから直線の入口まで ----
 function corner(T,T1){const said=new Set(),K3=r()<.45,un={};let pc=0;let LEAD=argmin(gap[at(T-.4)]);
  while(T<T1){const k=at(T-.45),b=at(T-2.95),a=argmin(gap[k]),C=[],rest=2500-Lm[at(T-.05)];
   if(a!==LEAD)C.push([10,'pass',a]);
   for(const [key,m,w] of [['x_800',800,5.5],['x_600',600,4.5],['x_400',400,5]])if(rest>m-26&&rest<=m&&!said.has(key))C.push([w,key,a]);
   if(rest>415&&rest<=470&&!said.has('x_c4'))C.push([6.5,'x_c4',a]);
   if(T<107&&!said.has('k'))C.push([6.3,'k',a]);
   // 馬の名前を言わない言葉：歓声、馬群、かけ引き
   if(pc<4&&ago('p',T)>4&&said.has('k')){const g10=q=>{const z=[...gap[q]].sort((x,y)=>x-y);return z[11];},k4=at(T-4.5),mv=[...Array(16).keys()].filter(i=>y[k][i]>5&&(gap[b][i]-gap[k][i])/2.5>.05).length;
     for(const [id,c,w] of [['x_tk7',GO===2&&T>110&&T<125&&Math.min(...y[k])>2.2,6.6],['x_tk10',GO===2&&T>124&&T<131&&said.has('x_tk7'),4.6],['x_p1',T>118&&T<131,4.5],['x_p2',g10(k)<g10(k4)-.7,4.3],['x_p3',mv>=2,4.2],['x_p4',T>111&&T<127,3.5],['x_p5',T<114,3.9],['x_p6',Object.keys(un).length>1&&T<126,3.4],['x_p7',T>119&&T<130,3.3]])if(c&&ok(id)&&!said.has(id))C.push([w+r()*.6,'p',a,id]);}
   if(K3&&!said.has('k3')&&said.has('x_600')&&rest>478&&rest<570)C.push([4.9,'k3',a]);
   for(let i=0;i<16;i++){if(i===a)continue;const g1=gap[k][i],cl=(gap[b][i]-g1)/2.5,up=rank[b][i]-rank[k][i],v=vis(k,i,-.05,1.05),n=ago('h'+i,T),f=Math.min(1,n/5);const u=(1+22*Math.max(0,cl-.045)+1.5*Math.max(0,up))*(.4+.6*POP[i])*(g1<3?1.3:g1<6.2?1:.55)*(v?1:.25)*f*[1,.42,.1,.02][Math.min(3,un[i]||0)];
     if(cl>.055&&u>.75)C.push([u+(said.has('up'+i)?0:1.2),'up',i]);if(cl<-.10&&rank[b][i]<=5&&!said.has('down'+i))C.push([2.2+6*(-cl-.1),'down',i]);
     const pu=g.push?g.push[i]:0;if(POP[i]>=.4&&pu-30<rest&&rest<=pu&&!said.has('push'+i)&&v)C.push([g1<3?5.6:4.2,'push',i]);
     if(POP[i]>=.7&&rank[k][i]<=6&&rest<560&&rest>pu+30&&!said.has('easy')&&v&&cl>.02)C.push([5.4,'easy',i]);}
   const q=ago('lead',T);C.push([q<50?Math.min(4.2,.5*q):4.5,'lead',a]);
   const [u,kd,i,xi]=C.map(z=>[z[0]+r()*.5,z]).reduce((p,z)=>z[0]>p[0]?z:p)[1];if(u<1.5){T+=.25;continue;}let ph=[];
   if(kd==='pass'){ph=[['h_pass1',i]];LEAD=i;last.lead=T;}
   else if(kd.startsWith('x_'))ph=[[kd]];
   else if(kd==='p'){ph=[[xi]];said.add(xi);pc++;last.p=T;}
   else if(kd==='k')ph=[[r()<.5?'x_k1':'x_k2']];
   else if(kd==='k3')ph=[['x_k3']];
   else if(kd==='up'){const first=!said.has('up'+i),pv=out.length&&out[out.length-1].why==='up';let f=rank[k][i]===2&&!said.has('second'+i)?(said.add('second'+i),['m_sec',i]):pick(first&&!pv?'up':'upalso',i);ph=[f];said.add('up'+i);un[i]=(un[i]||0)+1;
     const more=[...Array(16).keys()].filter(j=>j!==i&&j!==a&&(gap[b][j]-gap[k][j])/2.5>.055&&POP[j]>.4&&(un[j]||0)<2&&ago('h'+j,T)>4&&vis(k,j,-.05,1.05)&&gap[k][j]<6);if(more.length&&r()<.45){const j=more.reduce((p,j)=>gap[k][j]<gap[k][p]?j:p);ph.push(pick('upalso',j));last['h'+j]=T;said.add('up'+j);un[j]=(un[j]||0)+1;}}
   else if(kd==='push'){ph=[['x_h'+i]];said.add('push'+i);}
   else if(kd==='easy')ph=[ok('x_j'+i)&&r()<.65?['x_j'+i]:['m_easy',i]];
   else if(kd==='down'){ph=[['m_down',i]];said.add('down'+i);}
   else{ph=[pick('lead_m',i)];last.lead=T;}
   said.add(kd);last['h'+i]=T;T=say(T,ph,'m',kd==='up'?'up':kd)+(T>117?.16+.3*r():.2+.36*r());}
  return T;}
 // ---- ゴールのあと ----
 function after(T){const o_=g.order,w=o_[0],mg=g.gap[1]*16.2/2.4,tm2=g.gap[1];T=Math.max(T,153.25);
  const tight=tm2<.06;if(tight)T=say(T,[['x_dead']],'h','goal')+.3;else T=say(T,[['g_first',w]],'h','goal')+.3;
  // しめの一言まで、映像の終わり（166.4秒）に入りきるものだけ言う
  const fits=(t0,ph)=>t0+ph.reduce((q,p)=>q+dur(p[0],p[1]??-1,8.2)+.07,0)<165.95;
  T=say(Math.max(T+.35,tight?156.9:155.55),[['g_win',w]],'g','win')+.4+.2*r();
  // その馬だけの決め言葉（レースの途中で語った背景の、答えになる）
  if(fits(T,[['x_v'+w]]))T=say(T,[['x_v'+w]],'g','story')+.5+.2*r();
  const n=Math.round(mg),A=[['g_2',o_[1]],['g_3',o_[2]]],E=[mg<.2?'x_f2':POP[w]>=.8?'x_f3':POP[w]<=.3?'x_f1':'x_e2','x_e1','x_e3'].filter(ok).map(q=>[[q]]),Z=r()<.4?[...E,A,[A[0]]]:mg>=2.6?[[['x_w'+clip(n,3,5)]],A,[A[0]]]:[A,[A[0]],[['x_e3']]];
  for(const ph of Z)if(fits(T,ph)){T=say(T,ph,'g','win')+.45;break;}
  for(const ph of (w===0?[[['x_cd']]]:[]).concat(E))if(fits(T,ph)&&!out[out.length-1].p.some(q=>q[1]===ph[0][0])){say(T,ph,'g','end');break;}}
 // ---- 向こう正面：先頭から最後方まで、16頭ぜんぶを順に呼ぶ。カメラが先頭から後ろへ動くのに合わせ、3コーナーまでに言い切る ----
 // D=もう呼んだ馬, end=言い切る時刻
 function roll(T,D,end){let row=[],t=T,nm=0,pf='';
  while(D.length<16){const k=at(t-.2),i=order(gap[k]).find(q=>!D.includes(q)),n=16-D.length,p=D[D.length-1],tgt=(end-t)/n-.12,dg=p===undefined?0:gap[k][i]-gap[k][p],dy=p===undefined?0:y[k][i]-y[k][p];
   const L=n===16?['c_lead2','c_lead1']:n===15?['c_sec']:n===14?['c_thr','c_nx2']:n===1?['c_last1','c_last2']:dg>1.15?['c_far1','c_far2','c_nx1']:dg<.85&&dy>1?['c_out2','c_out1']:dg<.85&&dy<-1?['c_inn1','c_inn2']:['c_nx2','c_nx3','c_nx1'];
   if(n<14&&n>1&&nm<1&&dg<1)L.push('c_nm');let f=L[0],b=1e9;for(const q of L){const c=Math.abs(dur(q,i,8.9)-tgt)+(q===pf?.3:0)+(q==='c_nm'?.12:0)+.16*r();if(c<b){b=c;f=q;}}
   const d=dur(f,i,8.9);nm=f==='c_nm'?nm+1:0;pf=f;row.push([f,i,.09]);D.push(i);last['h'+i]=t;if(n===16)last.lead=t;t+=d+.09;
   if(row.length===(n===16||n>13?2:3)||n===1||n===2&&row.length===2){T=say(T,row,'c','line')+.15;t=T;row=[];}}
  return T;}
 // ---- 隊列が決まってから3コーナーまで ----
 function mid(T,T1){const said=new Set(),NT_={l1:0,home:0,back:0,l2:0};let fc=0,qc=0,qt=-99;let LEAD=argmin(gap[at(T-.4)]);const ln={on:true,done:order(gap[at(T-.4)]).slice(0,2),n:1};
  const link=(p,i,k)=>{if(p===undefined)return rank[k][i]===1?pick('lead',i):pick('Lnxt',i);const dg=gap[k][i]-gap[k][p],dy=y[k][i]-y[k][p];if(rank[k][i]===16)return pick('Llast',i);if(rank[k][i]===2)return ['c_sec',i];if(rank[k][i]===3&&r()<.75)return ['c_thr',i];return pick(dg>1.15?'Lfar':dg<.85&&dy>1?'Lout':dg<.85&&dy<-1?'Linn':'Lnxt',i);};
  while(T<T1){if(T>=R0-.3&&T<90&&!said.has('roll')){said.add('roll');T=roll(Math.max(T,R0-.2),[],R1);continue;}
   if(T<21&&!said.has('roll1')){said.add('roll1');ln.on=false;T=roll(T,ln.done,30.3);continue;}
   const k=at(T-.45),o_=order(gap[k]),a=o_[0],C=[],rest=2500-Lm[at(T-.05)],cs=cut0(T);
   if(a!==LEAD&&gap[k][LEAD]>.12)C.push([10,'pass',a]);
   if(gap[k][o_[1]]<.2&&close(o_[1],k,2.5)>.03&&!said.has('side')&&T>20)C.push([7,'side',o_[1]]);
   for(const [key,m0,m1,w] of [['x_stand',2080,1810,6.5],['x_goal1',1712,1640,6],['x_c1',1560,1500,4.2],['x_back',1300,1215,6]])if(rest>m1&&rest<=m0&&!said.has(key)&&(key!=='x_stand'||T>30.9)&&(key!=='x_back'||T>74.2))C.push([w,key,a]);
   if(rest<=1500&&rest>1440&&!said.has('lap'))C.push([8.5,'lap',a]);
   if(said.has('lap')&&!said.has('pace')&&rest>1330)C.push([5,'pace',a]);
   if(said.has('pace')&&!said.has('len')&&rest>1200)C.push([3.9,'len',o_[15]]);
   if(ln.on){let z=o_.filter(i=>!ln.done.includes(i));if((ln.n===2||cs===13.6)&&ln.done.length)z=z.filter(i=>gap[k][i]>=gap[k][ln.done[ln.done.length-1]]-.05);
    if(!z.length||(T>30.2&&ln.n===1))ln.on=false;else if(ln.n===1&&cs!==13.6)C.push([vis(k,z[0])||T>14?5.2:1,'line',z[0]]);else{const v=z.filter(j=>vis(at(T+.3),j,.1,.95));if(v.length)C.push([5.4,'line',v[0]]);}}
   for(let i=0;i<16;i++){const n=ago('f'+i,T);if(POP[i]>=.7&&i!==a&&n>17&&fc<3&&!ln.on&&vis(k,i)&&gap[k][i]<9.5)C.push([2.9*POP[i]+Math.min(1.2,(Math.min(n,60)-17)*.05),'fav',i]);}
   // 映っている馬の背景を語る
   const zn=T<30?'l1':T<53?'home':T<83?'back':'l2',pf=T<62?'a':'b';if(!ln.on||zn==='l1')if(NT_[zn]<{l1:2,home:2,back:3,l2:1}[zn]&&ago('tale',T)>5.5&&(zn!=='l1'||(T<19&&said.has('gap1')))){for(let i=0;i<16;i++){if(zn==='l1'&&i!==a)continue;const w=tale(i),id=w&&tid(pf,i,k);if(!id)continue;const d=D1('x_'+id)+.25;if(free(T,d,said)&&vis(k,i,.04,.94)&&vis(at(T+d*.85),i,.04,.94))C.push([2.7+2.9*w*(.7+.6*r()),'tale',i,id]);}}
   // 間をとって、歓声やひづめの音を聞かせる言葉
   if(said.has('x_stand')&&!said.has('st')&&T>38&&T<46&&free(T,2.4,said))C.push([3.9,'st',a]);
   if(said.has('x_goal1')&&!said.has('q1')&&rest<1650&&rest>1535&&free(T,2.7,said))C.push([4.6,'q1',a]);
   if(said.has('pace')&&!said.has('q2')&&T>65.5&&T<72)C.push([4.5,'q2',a]);
   if(T>73&&T<84&&!said.has('q3')&&said.has('q2'))C.push([4.3,'q3',a]);
   if(T>77&&T<T1-2.5&&qc<2&&T-qt>12&&!ln.on)C.push([3.7,'wait',a]);
   if(rest<1795&&rest>1735&&!said.has('x_hill'))C.push([4.6,'x_hill',a]);if(rest<1215&&rest>1150&&!said.has('x_slope'))C.push([3.7,'x_slope',a]);
   if(T>47&&!ln.on&&!said.has('rear')&&rest<1480)C.push([3.3,'rear',o_[15]]);
   const q=ago('lead',T);C.push([q<50?Math.min(4,.34*q):5.6,'lead',a]);
   if(T>72&&T<90&&!said.has('roll')){for(let j=C.length;j--;)if(T+({tale:0,wait:3.1,q3:3.1,len:3.2,fav:2.6,rear:2.4}[C[j][1]]??2.1)>R0+.4)C.splice(j,1);if(!C.length){T+=.2;continue;}}
   let [u,kd,i,xi]=C.map(z=>[z[0]+r()*.3,z]).reduce((p,z)=>z[0]>p[0]?z:p)[1];if(u<2.3){T+=.3;continue;}let ph=[],pz=[.24,.36];
   if(kd==='pass'){ph=[['c_now',i]];LEAD=i;last.lead=T;}
   else if(kd==='tale'){ph=[['x_'+xi]];told.add(xi);NT_[zn]++;last.tale=last['f'+i]=T;pz=[.4,.4];}
   else if(kd==='x_stand'){const L=['x_stand','x_st2','x_st2','x_y8'].filter(ok);ph=[[L[Math.floor(r()*L.length)]]];pz=[1.2,.7];}
   else if(kd==='st'){const L=(WXr?['x_tk6','x_tk6','x_tk11','x_y7']:['x_st1','x_st3','x_o2','x_y7']).filter(q=>ok(q)&&free(T,D1(q),said));ph=[[L[Math.floor(r()*L.length)]||'x_st1']];pz=[.7,.5];}
   else if(kd==='q1'){ph=[['x_q1']];pz=[.8,.4];}
   else if(kd==='q2'){ph=[['x_q2']];pz=[1.1,.6];}
   else if(kd==='q3'){const L=['x_q4',...(WXr?['x_tk5','x_tk5','x_tk4']:WXc?['x_tk2','x_y3']:['x_y3']),...(said.has('x_back')?[]:['x_q3','x_q3'])].filter(ok);ph=[[L[Math.floor(r()*L.length)]]];if(ph[0][0]==='x_q3')said.add('x_back');pz=[.9,.5];}
   else if(kd==='wait'){const wl=gap[k][o_[15]],L=[...(WXr?['x_tk4','x_tk5']:WXc?['x_tk2']:[]),...(GO===2?['x_tk8','x_tk9','x_tk9']:GO===1?['x_tk8']:[]),'x_q5','x_q6','x_q7','x_y1','x_y2','x_y4',...(wl>17?['x_y5']:wl<12.5?['x_y6']:[])].filter(q=>ok(q)&&!said.has(q)&&!(q==='x_q6'&&T>99));ph=[[L[Math.floor(r()*L.length)]]];said.add(ph[0][0]);qc++;qt=T;pz=[.6,.4];}
   else if(kd==='side')ph=[['c_side',i]];
   else if(kd==='lap'){const v=Math.round((g.lap||60.6)*10),s0=clip(Math.floor(v/10),58,62);ph=[['x_lap',-1,.18],['x_t'+s0+(v%10)]];pz=[.5,.3];}
   else if(kd==='pace'){const v=g.lap||60.6;ph=[[v<=60.05?'x_pf':v<61.45?'x_pn':'x_ps']];}
   else if(kd==='len'){const n=gap[k][o_[15]];ph=[['x_len'+(n<14?12:n<16?14:n<18?16:18)]];}
   else if(kd.startsWith('x_'))ph=[[kd]];
   else if(kd==='rear')ph=[['c_last2',i]];
   else if(kd==='lead'){const g2=gap[k][o_[1]];if(!said.has('gap1')){ph=[['c_lead2',i],[g2<.35?'x_g0':'x_g'+clip(Math.round(g2),1,3)]];said.add('gap1');}else if(i===7&&T>60&&!said.has('yt')){ph=[['x_yt']];said.add('yt');}else if(T>76&&!said.has('gap2')){ph=[['c_same',i]];said.add('gap2');}else ph=[pick('lead',i)];last.lead=T;}
   else if(kd==='line'&&NT_[ln.n===1?'l1':'l2']<(ln.n===1?3:2)&&ago('tale',T)>3.2&&rank[k][i]>1&&r()<tale(i)*(i===WN||POP[i]>=.7?1.15:.55)&&(xi=tid(pf,i,k))&&free(T,D1('x_'+xi)+.2,said)&&(ln.n===1&&cs!==13.6||vis(at(T+D1('x_'+xi)*.8),i,.02,.98))){ph=[['x_'+xi]];told.add(xi);NT_[ln.n===1?'l1':'l2']++;ln.done.push(i);last.tale=last['h'+i]=T;pz=[.25,.25];}
   else if(kd==='line'){const D=ln.done;ph=[link(D[D.length-1],i,k)];D.push(i);last['h'+i]=T;if(rank[k][i]===1)last.lead=T;
     for(let m=0;m<(ln.n===2?2:1);m++){const z=o_.filter(q=>!D.includes(q)&&gap[k][q]>=gap[k][D[D.length-1]]-.05),nx=z[0];if(nx===undefined||!((ln.n===1&&cs!==13.6)||vis(at(T+1.1*(m+1)),nx,.02,.97))||r()>(m?.4:.8))break;ph.push(link(D[D.length-1],nx,k));D.push(nx);last['h'+nx]=T;i=nx;}pz=ln.n===1?[.16,.26]:[.12,.2];}
   else if(kd==='fav'){fc++;const nb=rank[k][i],inn=y[k][i]<2.3,c=last['n'+i]||0;last['n'+i]=c+1;if(c===0||nb<=3)ph=[['c_wa',i,.05],[nb<=8?(inn?'x_i':'x_n')+nb:nb===15?'x_r1':nb>12?'x_r2':inn?'x_ci':'x_co']];else ph=[[nb>8&&r()<.6?'c_save':'c_still',i]];last['f'+i]=T;}
   said.add(kd);last['h'+i]=T;T=say(T,ph,kd==='x_stand'||kd==='pass'?'m':'c',kd)+pz[0]+pz[1]*r();}
  return T;}
 // ---- ゲートが開いてから、先頭が決まるまで（枠入りとスタートの映像は、どのレースも同じ） ----
 function start(){let T=say(-10.75,[['x_open']],'c','pre');{const w=WXr?'x_tk3':WXc&&r()<.75?'x_tk1':'';T=say(-6.7,[[w&&ok(w)?w:'x_last16']],'c','pre');}if(r()<.5&&Math.max(T+.25,-4.6)+D1('x_o3')<-1.05)T=say(Math.max(T+.25,-4.6),[['x_o3']],'c','pre');else T=say(-2.95,[['x_ready']],'c','pre');T=say(-.85,[['x_gate']],'m','gate')+.2;const said=new Set();
  while(T<11){const k=at(T-.45),o_=order(gap[k]),a=o_[0],C=[];const z_=o_[15];if(!said.has('late')&&T<4.8&&gap[k][z_]-gap[k][o_[14]]>.55)C.push([8,'late',z_]);if(!said.has('who')&&T<4.6&&(T>.45||said.has('late')))C.push([6,'who',a]);if(said.has('who')&&!said.has('abr')&&T<7&&T>5.3)C.push([5,'abr',a]);if(T>6.2&&!said.has('go')&&gap[k][o_[1]]>.2)C.push([7,'go',a]);if(said.has('go')&&!said.has('go2')&&T>8.2)C.push([5,'go2',o_[1]]);if(!C.length){T+=.2;continue;}
   const [,kd,i]=C.reduce((p,z)=>z[0]>p[0]?z:p);said.add(kd);let ph;
   if(kd==='late')ph=[['s_late',i]];else if(kd==='who')ph=[[T<1.6&&r()<.62?'x_run':r()<.5?'x_who1':'x_who2']];else if(kd==='abr'){const c=o_.slice(0,6).filter(j=>j!==a&&gap[k][j]<1.2).sort((p,q)=>y[k][p]-y[k][q]);if(c.length<2)continue;ph=[['s_inn',c[0]],['s_out',c[c.length-1]]];last['h'+c[0]]=last['h'+c[c.length-1]]=T;}
   else if(kd==='go'){ph=[['s_go',i]];last.lead=T;}else ph=[['c_sec',i]];last['h'+i]=T;T=say(T,ph,T<8?'m':'c',kd)+.16+.34*r();}
  return T;}
 let T;const from=o.from??-11;if(from<0){T=start();T=mid(T,103.6);}else{T=Math.max(from+.6,-4);if(T<103)T=mid(T,103.6);}
 T=corner(Math.max(T,from+.5),133.7);T=Math.max(T,134.6);{const L0=argmin(gap[at(T)]),calm=[1,2,3,4,4.6].every(q=>argmin(gap[at(T+q)])===L0),z=r(),id=calm&&z<.3?'x_z1':calm&&z<.55&&ok('x_s1')?'x_s1':(GO===2||WXr&&GO>0)&&ok('x_tk12')&&r()<.6?'x_tk12':r()<.5?'x_ent1':'x_ent2';T=say(T,[[id]],'h','enter');}T=straight(T+.15,152.9);after(T);return out;}
return {make,init(f,d){F=f;DUR=d||null;},get F(){return F;}};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SAY;
