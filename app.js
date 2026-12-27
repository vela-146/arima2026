{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),yenf=n=>Math.round(n).toLocaleString('ja-JP');
// ---- 馬 ----
const H=[
['クロワデュノール','C.デムーロ','牡4',58,'今年の大阪杯と天皇賞・春を勝って、GⅠは4勝。国内の右回りは3勝2着2回で、3着以下がない。','この秋は2戦続けて5着。最内枠なので、傷んだ内側をどうよけるかが鍵。'],
['ダノンデサイル','戸崎圭太','牡5',58,'天皇賞・秋を勝ち、ジャパンCも3着。中山は4戦して全部3着以内。','有馬は2年続けて3着。右にもたれる癖があって、右だけのブリンカーを初めてつける。'],
['エコロディノス','田口貫太','牡4',58,'京都大賞典を11番人気で勝った。稍重より悪い馬場は2戦2勝。','中山は初めて。GⅠは大阪杯の15着だけ。'],
['アドマイヤテラ','岩田康誠','牡5',58,'今年の天皇賞・春で3着。稍重より悪い馬場で3勝している。','去年の有馬は4番手から伸びずに11着。凱旋門賞11着から直接ここへ来た。'],
['ファミリータイム','菅原明良','牡5',58,'前走のアルゼンチン共和国杯（芝2500m）を16番人気で勝った。','中山は初めて。前走がGⅠ以外だった馬が3着以内に来たのは、36年で9%。'],
['ヴェルテンベルク','横山典弘','牡6',58,'天皇賞・春は12番人気で、勝ち馬と同じタイムの2着。','いつも後ろから行くので、前の馬が止まらないと届かない。'],
['コスモキュランダ','丹内祐次','牡5',58,'去年の有馬は12番人気で2着。中山は11戦して7回が3着以内。','重だった9月のオールカマーは5秒差の11着。出遅れると苦しい。'],
['メイショウタバル','武豊','牡5',58,'宝塚記念を2年続けて勝った。国内の稍重と重は5戦4勝。','2400m以上は4戦とも4着以下。中山も2戦とも4着以下。'],
['スティンガーグラス','T.マーカンド','牡5',58,'中山の芝2500mは2戦2勝。','13着だった宝塚記念から半年ぶり。騎手も初めて乗る。'],
['マスカレードボール','C.ルメール','牡4',58,'ルメール騎手は2017年から、中山の芝2500mで38戦して29回が3着以内。','国内の右回りは2戦だけで、11着と3着。稍重より悪い馬場は走ったことがない。'],
['レガレイラ','岩田望来','牝5',56,'2024年の勝ち馬。最終追い切りの評価は16頭でいちばん高い。','5勝は全部が良馬場。稍重と重は4戦して、全部4着以下。'],
['ヘデントール','A.プーシャン','牡5',58,'中山は2戦2勝。去年の天皇賞・春を勝っている。','骨折で休んだあとは4戦続けて5着以下。近3走は全部出遅れ。'],
['ロブチェン','松山弘平','牡3',56,'皐月賞とダービーの2冠馬。中山は2戦2勝で、どちらもGⅠ。','菊花賞は出遅れて14着。スタートの一歩目で決まる。'],
['ジュウリョクピエロ','今村聖奈','牝3',54,'オークス馬。斤量54kgは16頭でいちばん軽い。','中山は初めて。前走のエリザベス女王杯は11着。'],
['バステール','川田将雅','牡3',56,'ダービー3着、菊花賞2着。追い切りの動きも上がってきた。','いつも後ろから行く。中山は弥生賞を勝ったあと、皐月賞11着とセントライト記念13着。'],
['ゴリアット','C.スミヨン','せん6',58,'稍重より悪い馬場は12戦7勝。10勝のうち8勝が右回り。','大外の16番は、過去70回で勝ち馬がいない。']];
const SN=['クロワ','ダノン','エコロ','テラ','ファミリー','ヴェルテン','キュランダ','タバル','スティンガー','マスカレード','レガレイラ','ヘデントール','ロブチェン','ピエロ','バステール','ゴリアット'];
const FC=[['#fff','#111'],['#111','#fff'],['#d2161c','#fff'],['#1f56c4','#fff'],['#f2cf1d','#111'],['#138a3a','#fff'],['#ef8420','#111'],['#f3a0c2','#111']];
const cap=(n,big)=>{const [b,c]=FC[(n-1)>>1];return `<span class="cap" style="background:${b};color:${c}">${n}</span>`;},wak=n=>`<span class="cap" style="border-radius:3px;background:${FC[n-1][0]};color:${FC[n-1][1]}">${n}</span>`;
let D,ST,M,HX,FL;
const pct=(x,d=0)=>(100*x).toFixed(d);
const oku=n=>`${+(n/1e8).toFixed(1)}億回`;
const top3=t=>t.map((n,i)=>`<div><small>${i+1}着</small>${cap(n)}${H[n-1][0]}</div>`).join('');
// ---- 上の見出し ----
const MARK='◎○▲△△△',byWin=()=>[...D.p1.keys()].sort((a,b)=>D.p1[b]-D.p1[a]),pw=v=>pct(v,v<.0995?1:0),GO=['良','稍重','重'];
// ---- シミュレーションの結果（16頭） ----
function result16(){const o=byWin(),m=D.p1[o[0]];$('sg1').textContent=`${GO[D.go]}　${oku(D.n)}`;
  $('rk').innerHTML='<table><thead><tr><th></th><th></th><th></th><th class="br"></th><th>勝率</th><th>複勝率</th><th>単勝</th></tr></thead><tbody>'+o.map((i,k)=>`<tr><td class="mk">${MARK[k]||''}</td><td>${cap(i+1)}</td><td class="nm">${H[i][0]}</td><td class="br"><i style="width:${(100*D.p1[i]/m).toFixed(1)}%"></i></td><td class="n">${pw(D.p1[i])}<small>%</small></td><td class="n">${pw(D.p3[i])}<small>%</small></td><td class="n">${D.win[i]==null?'－':D.win[i].toFixed(1)}</td></tr>`).join('')+'</tbody></table>';}
// ---- 隊列と、コースのどこにいるか ----
const SKS=[['#101010','x','#d81818','#101010','v','#eeda1c'],['#f4f4f1','h1','#d81818','#d81818','h1','#f4f4f1'],['#0c9a22','h1','#eeda1c','#eeda1c','h1','#d81818'],['#8cc8ee','saw','#1656cc','#f4f4f1','saw','#1656cc'],['#d01c1c','x','#1f60cc','#f4f4f1','v','#d01c1c'],['#ecd81c','v','#121212','#d01c1c'],['#d01c1c','chk','#179a22','#d01c1c'],['#1656cc','sash','#f09ad8','#f09ad8'],['#121212','h1','#f4f4f1','#d81818','h1','#f4f4f1'],['#ecd81c','v','#121212','#ecd81c','h1','#1f60cc'],['#101010','x','#d81818','#101010','v','#eeda1c'],['#0c9a22','h2','#f4f4f1','#f4f4f1','h1','#d81818'],['#8cc8ee','v','#a81616','#a81616','h1','#f4f4f1'],['#b07cca','dia','#5a24a4','#b07cca','h1','#5a24a4'],['#8cc8ee','dot','#d81818','#8cc8ee','h1','#d81818'],['#15120f','yoke','#1e86c8','#1e86c8','h2','#15120f']];
const silk=n=>{const [b,p,c,s,q,d]=SKS[n-1],B='M14 2h12l5 4-2 7v20H11V13L9 6z',L='M14 2 2 15l6 6 5-7z',R='M26 2l12 13-6 6-5-7z',i='k'+n;let g='',v='';
  if(p==='x')g=`<path d="M10 4 30 32M30 4 10 32" stroke="${c}" stroke-width="5"/>`;if(p==='h1')g=`<path d="M8 17h24" stroke="${c}" stroke-width="6"/>`;if(p==='h2')g=`<path d="M8 13h24M8 23h24" stroke="${c}" stroke-width="4.500"/>`;if(p==='v')g=`<path d="M20 0v36M14.200 0v36M25.800 0v36" stroke="${c}" stroke-width="2.600"/>`;if(p==='sash')g=`<path d="M10 5 30 31" stroke="${c}" stroke-width="7"/>`;if(p==='saw')g=`<path d="M8 0h24v14l-3 6-3-6-3 6-3-6-3 6-3-6-3 6-3-6z" fill="${c}"/>`;if(p==='chk')g=`<path d="M14 0v36M20 0v36M26 0v36M8 9h24M8 16h24M8 23h24M8 30h24" stroke="${c}" stroke-width="1.800"/>`;if(p==='dia')g=`<path d="m15 4 4 5-4 5-4-5zm10 0 4 5-4 5-4-5zm-5 7 4 5-4 5-4-5zm-5 7 4 5-4 5-4-5zm10 0 4 5-4 5-4-5zm-5 7 4 5-4 5-4-5z" fill="${c}"/>`;if(p==='dot')g=[[15,10],[25,10],[20,17],[15,24],[25,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.500" fill="${c}"/>`).join('');if(p==='yoke')g=`<path d="M8 0h24v11l-12 6-12-6z" fill="${c}"/>`;
  if(q==='h1')v=`<path d="M4 9l8 8M36 9l-8 8" stroke="${d}" stroke-width="3.500"/>`;if(q==='h2')v=`<path d="M7 6l6 6M3 11l7 8M33 6l-6 6M37 11l-7 8" stroke="${d}" stroke-width="2.400"/>`;if(q==='v')v=`<path d="M14 3 5 18M26 3l9 15" stroke="${d}" stroke-width="2.600"/>`;if(q==='saw')v=`<path d="M14 2l-6 7 4 2 2 4zM26 2l6 7-4 2-2 4z" fill="${d}"/>`;
  return `<svg viewBox="0 0 40 34" aria-hidden="true"><clipPath id="${i}a"><path d="${B}"/></clipPath><clipPath id="${i}b"><path d="${L}${R}"/></clipPath><path d="${L}${R}" fill="${s}"/><g clip-path="url(#${i}b)">${v}</g><path d="${B}" fill="${b}"/><g clip-path="url(#${i}a)" fill="none">${g}</g><path d="${L}${R}${B}" fill="none" stroke="#000a" stroke-width=".8"/></svg>`;};
const SLOW=0,raceT=t=>SLOW&&t>=166.400?151.750+(t-166.400)*.218182:t;   // ゴール前のスローの間は、レースの時刻に直す
// 1000m通過の速い・遅い。この10年（2016〜2025年）の有馬記念の平均60.7秒とくらべて、0.7秒より速ければ速め、0.8秒より遅ければ遅め（40年の平均は61.1秒）
const paceName=v=>v<=60.05?'速め':v<61.45?'ふつう':'遅め';
const mkTrk=race=>{
  const cv=e=>{const r=Math.min(3,devicePixelRatio||1),w=e.clientWidth,h=e.clientHeight;if(e.width!==Math.round(w*r)||e.height!==Math.round(h*r)){e.width=Math.round(w*r);e.height=Math.round(h*r);}const g=e.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return [g,w,h];};
  const lerp=(a,q)=>{const i=Math.max(0,Math.min(a.length-2,Math.floor(q)));return a[i]+(a[i+1]-a[i])*Math.max(0,Math.min(1,q-i));};
  const at=t=>{const R=race(),k=Math.max(0,Math.min(R.s.length-1.001,(t-R.t0)/R.dt)),i=Math.floor(k),f=k-i,m=n=>R[n][i].map((v,h)=>(v+(R[n][i+1][h]-v)*f)/10);return {s:m('s'),y:m('y')};};
  const dirOf=c=>lerp(ST.crs.x,(c+9)/10)-lerp(ST.crs.x,(c-9)/10)>=0?1:-1;
  // 並び順の図：前後の差（横）は本当の距離のまま動かさない。縦だけ、番号が読めるように少し広げる。前後の時刻でならすので、こまごとに跳ねない
  const LR=(W,H0)=>Math.max(7.200,Math.min(14,W/46,(H0-13)/26.900));let LY={};
  const geo=(W,H0,r,s,y)=>{const mg=r+6,mx=Math.max(...s),lo=Math.min(...s),span=Math.max(30,Math.min(48,mx-lo+2)),T=H0-13-2*r;return {mg,mx,span,sx:(W-2*mg)/span,T,sy:T/Math.max(8,Math.max(...y)-.6)};};
  const LS=.1,LA=-2;   // 0.1秒ごとに先に決めておく
  function lay(W,H0){const k=W+'x'+H0;if(LY[k])return LY[k];const r=LR(W,H0),D=r*1.660,R=race(),n=Math.max(2,Math.ceil((R.t0+R.dt*(R.s.length-1)-LA)/LS)),E=new Float32Array(n*16);let e=new Float64Array(16);
    for(let f=0;f<n;f++){const {s,y}=at(LA+f*LS),G=geo(W,H0,r,s,y),q0=y.map(v=>Math.max(0,Math.min(G.T,(v-.8)*G.sy))),q=q0.map((v,i)=>v+e[i]*.96+i*1e-4),P=[];
      for(let a=0;a<16;a++)for(let b=a+1;b<16;b++){const dx=(s[a]-s[b])*G.sx,d=D*D-dx*dx;if(d>0){const g=Math.sqrt(d);q[a]<=q[b]?P.push([a,b,g]):P.push([b,a,g]);}}
      for(let k=0;k<(f?22:200);k++){let m=0;for(const [a,b,g] of P){const u=g-(q[b]-q[a]);if(u>.05){m=1;q[a]-=u*.48;q[b]+=u*.48;}}for(let i=0;i<16;i++)q[i]=Math.max(0,Math.min(G.T,q[i]));if(!m)break;}
      for(let i=0;i<16;i++){e[i]=q[i]-q0[i];E[f*16+i]=e[i];}}
    const S=new Float32Array(n*16),w=[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map(v=>Math.exp(-v*v/18)),z=w.reduce((a,b)=>a+b);
    for(let f=0;f<n;f++)for(let i=0;i<16;i++){let v=0;for(let c=0;c<13;c++)v+=w[c]*E[Math.max(0,Math.min(n-1,f+c-6))*16+i];S[f*16+i]=v/z;}
    return LY[k]={r,n,S};}
  // K: 1=右へ走る(下が内ラチ) -1=左へ走る(上が内ラチ)
  function form(e,s,y,K,t){const [g,W,H0]=cv(e),L=lay(W,H0),r=L.r,{mg,mx,span,sx,T,sy}=geo(W,H0,r,s,y),X=a=>W/2+K*(W/2-mg-a*sx),yr=H0/2+K*(H0/2-6),V=q=>H0/2+K*(H0/2-6-r-2-q);
    g.fillStyle='#0f3a28';g.fillRect(0,0,W,H0);
    g.font='700 12px "Barlow Condensed","Noto Sans JP",sans-serif';g.textBaseline='middle';
    for(let q=0;q<2600;q+=200){const a=mx-(2500-q);if(a<(q?.6:-1.500)||a>span+1)continue;const x=X(a);g.strokeStyle=q?'#ffffff59':'#fff';g.lineWidth=q?1.500:4;g.setLineDash(q?[4,4]:[]);g.beginPath();g.moveTo(x,0);g.lineTo(x,H0);g.stroke();g.setLineDash([]);if(!q){g.strokeStyle='#e02a2a';g.setLineDash([8,8]);g.beginPath();g.moveTo(x,0);g.lineTo(x,H0);g.stroke();g.setLineDash([]);}g.save();g.translate(x+(K>0?-8:8),H0/2);g.rotate(-Math.PI/2);g.fillStyle='#ffffffb8';g.textAlign='center';g.fillText(q?`残り${q}m`:'ゴール',0,0);g.restore();}
    {const a=mx-833;if(a>-1.500&&a<span+1){const x=X(a);g.strokeStyle='#e02a2a';g.lineWidth=3;g.beginPath();g.moveTo(x,0);g.lineTo(x,H0);g.stroke();g.save();g.translate(x+(K>0?-8:8),H0/2);g.rotate(-Math.PI/2);g.fillStyle='#ffffffb8';g.textAlign='center';g.fillText('ゴール板 あと1周',0,0);g.restore();}}
    g.strokeStyle='#fff';g.lineWidth=2.500;g.beginPath();g.moveTo(0,yr);g.lineTo(W,yr);g.stroke();
    g.font='700 13px "Noto Sans JP",sans-serif';g.fillStyle='#ffffffc4';g.textAlign=K>0?'left':'right';const ex=K>0?8:W-8,zy=q=>Math.max(12,Math.min(H0-12,q));g.fillText('内',ex,zy(yr-K*13));g.fillText('外',ex,zy(H0-yr+K*8));
    {g.globalAlpha=Math.abs(K);g.fillStyle='#ffffff8c';g.font='700 12px "Noto Sans JP",sans-serif';const ax=K>0?30:W-30,ay=zy(H0-yr+K*8);g.fillText('進む向き',ax,ay);const w=g.measureText('進む向き').width,x0=ax+(K>0?1:-1)*(w+6),d=K>0?1:-1;g.beginPath();g.moveTo(x0,ay-1.200);g.lineTo(x0+d*13,ay-1.200);g.lineTo(x0+d*13,ay-5);g.lineTo(x0+d*21,ay);g.lineTo(x0+d*13,ay+5);g.lineTo(x0+d*13,ay+1.200);g.lineTo(x0,ay+1.200);g.closePath();g.fill();g.globalAlpha=1;}
    const f=Math.max(0,Math.min(L.n-1.001,(t-LA)/LS)),i0=Math.floor(f),u=f-i0;g.textAlign='center';g.font=`700 ${(r*1.420).toFixed(1)}px "Barlow Condensed","Noto Sans JP",sans-serif`;
    for(let i=15;i>=0;i--){const d=L.S[i0*16+i]*(1-u)+L.S[i0*16+16+i]*u,x=X(mx-s[i]),v=V(Math.max(0,Math.min(T,Math.max(0,Math.min(T,(y[i]-.8)*sy))+d))),[b,c]=FC[i>>1];g.fillStyle=b;g.strokeStyle='#000b';g.lineWidth=1;g.beginPath();g.arc(x,v,r,0,7);g.fill();g.stroke();g.fillStyle=c;g.fillText(i+1,x,v+.5);}}
  function map(e,s){const [g,W,H0]=cv(e),c=ST.crs,k=Math.min((W-16)/772,(H0-14)/178),P=(i,o=0)=>{let x=lerp(c.x,i),y=lerp(c.y,i);const z=lerp(c.z,i);if(o){const d=.4,a=lerp(c.x,i+d)-lerp(c.x,i-d),b=lerp(c.y,i+d)-lerp(c.y,i-d),n=Math.hypot(a,b)||1;x+=b/n*o;y-=a/n*o;}return [W/2+(x-126)*k+(y-131)*k*.14,H0/2+3-(y-131)*k*.600-z*k*2.600];};
    const path=(a,b,st=1,o=0)=>{g.beginPath();for(let i=a;i<=b+1e-6;i+=st){const [x,y]=P(i,o);i===a?g.moveTo(x,y):g.lineTo(x,y);}};g.lineJoin=g.lineCap='round';
    const loop=o=>{path(83.300,250,1,o);g.closePath();},w=Math.max(6,k*34);loop(0);g.fillStyle='#14442d';g.fill();loop(38);g.strokeStyle='#a98f69';g.lineWidth=w*.55;g.stroke();path(0,52.300);g.strokeStyle='#3f9d58';g.lineWidth=w;g.stroke();loop(0);g.stroke();
    path(0,52.300);g.strokeStyle='#ffffff73';g.lineWidth=1;g.stroke();loop(0);g.stroke();
    {const [x,y]=P(250,-16),[u,v]=P(250,22);g.strokeStyle='#ff4a3d';g.lineWidth=2.500;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();}
    const mx=Math.max(...s),lo=Math.max(0,Math.min(...s)),a=Math.max(0,Math.min(251.900,mx/10)),b=Math.min(a,lo/10);path(b,a,Math.max(.2,(a-b)/12||1));g.strokeStyle='#fff';g.lineWidth=5;g.stroke();const [x,y]=P(a);g.beginPath();g.arc(x,y,5.500,0,7);g.fillStyle='#ff3b30';g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();}
  let K=1,t0=0,o3='',tx='',tU=0,L=153.170,NR=3;const redraw=()=>{rows();draw(L,false);};
  // 何頭ぶん出せるか。横に置いてあるとき（PC）は、映像の高さに合わせて16頭まで
  const rows=()=>{const e=$('trk'),side=e.parentNode.classList.contains('fw')&&matchMedia('(min-width:1100px)').matches;let n=3;if(side){const H=$('scr').clientHeight-22-$('tform').offsetHeight-10-e.firstElementChild.offsetHeight-10-e.querySelector('.th').offsetHeight;n=Math.max(3,Math.min(16,Math.floor(H/23)));e.style.setProperty('--rh',Math.min(46,Math.floor(H/n)-1)+'px');}if(n!==NR){NR=n;o3='';}};
  // 先頭がその地点を通った時刻、それぞれの馬のゴールの時刻
  let M=null,FT=null;const prep=()=>{LY={};const R=race();M=R.s.map(q=>Math.max(...q)/10);FT=R.s[0].map((_,h)=>{for(let i=1;i<R.s.length;i++)if(R.s[i][h]>=25000){const a=R.s[i-1][h];return R.t0+R.dt*(i-1+(25000-a)/(R.s[i][h]-a));}return 1e9;});};
  const when=x=>{let a=0,b=M.length-1;while(b-a>1){const c=a+b>>1;M[c]<x?a=c:b=c;}return race().t0+race().dt*(a+(x-M[a])/((M[b]-M[a])||1));};
  const ck=t=>{const R=race();return R.ck?R.ck(t):t;},rt=t=>1/Math.max(.5,ck(t+.5)-ck(t-.5));
  const ms=t=>{t=Math.max(0,t);const d=Math.floor(t*10+1e-6);return Math.floor(d/600)+':'+String(Math.floor(d%600/10)).padStart(2,'0')+'.'+d%10;};
  function draw(t,play){L=t;if(!ST)return;if(!M)prep();t=raceT(t);const {s,y}=at(t),mx=Math.max(...s),d=dirOf(Math.max(9,Math.min(2509,mx))),n=performance.now();if(!play||n-t0>600)K=d;else{const q=(n-t0)/1000/.28;K=d>0?Math.min(1,K+q):Math.max(-1,K-q);}t0=n;
    form($('tform'),s,y,K,t);map($('tmap'),s);if(play&&n-tU<190)return;tU=n;const F=Math.min(...FT),run=t>-1.250,A=at(t+.5).s,B=at(t-.5).s,sp=rt(Math.max(1,t)),v=h=>(A[h]-B[h])*3.600*sp;
    const gr=!run?0:lerp(ST.crs.g,Math.max(0,Math.min(2500,mx))/10),ld=s.indexOf(mx),x1=Math.abs(gr)<.25?'平ら':`${gr>0?'上り':'下り'} <span class="n">${Math.abs(gr).toFixed(1)}</span>%`,x2=run?`時速 <span class="n">${v(ld).toFixed(1)}</span>km`:'';
    // 先頭の200mごとの秒数（1000mを通ったあとの6秒は、その通過タイム）
    const k=Math.floor((Math.min(mx,2500)-100)/200),k1=when(1000),nn=$('trk').clientWidth<600,lp=run&&t>k1&&t<k1+9;$('trk').classList.toggle('lap',lp);let x3='';if(lp)x3=`<span>1000m通過</span><span class="n">${ck(k1).toFixed(1)}</span><span>秒</span><b class="pc">${paceName(ck(k1))}</b>`;else if(run&&k>=1)x3=`${t>=F?(nn?'':'最後の'):(nn?'':'前の')}200m <span class="n">${(ck(when(100+200*k))-ck(when(200*k-100))).toFixed(1)}</span>秒`;
    if(x1+x2+x3!==tx){tx=x1+x2+x3;$('tgr').innerHTML=x1;$('tsp').innerHTML=x2;$('tlp').innerHTML=x3;}$('tclk').textContent=ms(ck(Math.min(t,F)));
    if(!run){if(o3!=='-'){o3='-';$('t3').innerHTML=Array(NR).fill('<li></li>').join('');}return;}
    const o=[...s.keys()].sort((a,b)=>(FT[a]<=t||FT[b]<=t)?FT[a]-FT[b]:s[b]-s[a]).slice(0,NR),nw=NR===3&&$('trk').clientWidth<900,ky=o.join()+nw;if(ky!==o3){o3=ky;$('t3').innerHTML=o.map(i=>`<li>${cap(i+1)}${silk(i+1)}<b>${nw?SN[i]:H[i][0]}</b><span class="n"></span><span class="n"></span></li>`).join('');}
    [...$('t3').children].forEach((e,q)=>{const h=o[q],[g,w]=e.querySelectorAll('.n'),G=FT[h]<=t?ms(Math.round(ck(FT[h])*10)/10+1e-4):s[h]>=mx-1e-6?'先頭':'+'+Math.max(0,t-when(s[h])).toFixed(1);g.className=G==='先頭'?'n ld':'n';g.textContent=G;w.textContent=v(h).toFixed(1);});
    const fin=FT[o[0]]<=t;if($('trk').classList.contains('fin')!==fin){$('trk').classList.toggle('fin',fin);$('th1').textContent=fin?'タイム':'秒差';}}
  return {redraw,draw,form,at,ck,when:x=>{if(!M)prep();return when(x);},reset:t=>{M=null;LY={};o3='';tx='';L=t;}};
};
let CUR=null;const trk=mkTrk(()=>CUR||ST.race);
// ---- 映像：先に描いた背景の上に、計算したレースの16頭をその場で描いて走らせる ----
const CUTS=[['00open',-11,-4,1],['a1start',-4,5.2],['a2tele',5.2,13.6],['a3ride',13.6,24.8],['a4front',24.8,31],['a5crowd',31,37.2],['a6main',37.2,46.8],['a7goal',46.8,53.6],['a8side',53.6,58.4],['a9c1',58.4,66.4],['b1wide',66.4,71.5],['b1ride',71.5,76.2],['b2tele',76.2,83.4],['b3ride',83.4,101.8],['c1front',101.8,109.4],['c2ride',109.4,115.4],['c3tele',115.4,126.4],['c4front',126.4,131.6],['d1str',131.6,150.6],['d2goal',150.6,154.6],['d3win',154.6,166.4]];
const CH=[['スタート',-2.4],['1周目のスタンド前',31],['向こう正面',71.5],['各馬',83.4],['3コーナー',101.8],['最後の直線',131.6],['ゴール',150.6]];
// 買い目 t が、着順 o（0から）で当たっているか
const hit=(t,o)=>{const [a,b,c]=o.map(i=>i+1),W=n=>(n+1)>>1,n=t.no,s=[a,b,c],in3=n.every(x=>s.includes(x));switch(t.k){case 0:return n[0]===a;case 1:return s.includes(n[0]);case 2:{const p=[W(a),W(b)].sort((x,y)=>x-y),q=[...n].sort((x,y)=>x-y);return p[0]===q[0]&&p[1]===q[1];}case 3:return n.includes(a)&&n.includes(b);case 4:return in3;case 5:return n[0]===a&&n[1]===b;case 6:return in3;case 7:return n[0]===a&&n[1]===b&&n[2]===c;}return false;};
const film=(()=>{
  const A0=CUTS[0][1],A1=CUTS[CUTS.length-1][2];let L=null,g=null,seed=0,mode='r',wn=-1,ready=null,see=null,CC=[],ci=-2,dur=null,made=false,busy=false,showSub=true,ended=false,hudAt=0,seekT=null;
  const note=s=>{$('load').hidden=!s;$('load').textContent=s||'';},j=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json();}),rnd=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%99999999+1;};
  // いちばん起きやすい1〜3着
  const topTri=()=>{let k=0;D.P.forEach((v,i)=>{if(v>D.P[k])k=i;});const a=Math.floor(k/210),q=k%210,b0=Math.floor(q/14),b=b0<a?b0:b0+1;return [a,b,[...Array(16).keys()].filter(i=>i!==a&&i!==b)[q%14]];};
  // 並び順の図のための形（0.1秒ごと）
  const toST=g=>{const st=3,n=Math.floor((g.n-1)/st)+1,s=[],y=[];for(let k=0;k<n;k++){const a=[],b=[];for(let i=0;i<16;i++){a.push(g.S[i*g.n+k*st]*10);b.push(g.Y[i*g.n+k*st]*10);}s.push(a);y.push(b);}return {t0:g.t0,dt:g.dt*st,s,y,ck:g.ck};};
  function lines(){CC=SAY.make(g,{view:see,wx:S.wx,go:D.go});ci=-2;if(dur)SOUND.lines(CC).catch(()=>{});}
  function use(sd,m,w){seed=sd;g=GEN.race(sd,Object.assign({go:D.go},m==='t'?{tri:topTri()}:m==='w'?{win:w}:{}));CUR=toST(g);trk.reset(-4);L.setRace(g);lines();made=true;ended=false;$('rs').hidden=true;$('cc').textContent='';$('st').textContent='';}
  function state(k,a){if(k==='load')note('読み込み中…');else if(k==='horses')note('読み込み中…');else if(k==='ready')note('');else if(k==='play'){$('play').textContent='止める';$('big').style.display='none';}else if(k==='stop')$('play').textContent='再生';else if(k==='end')fin();else if(k==='err'){rec(null,String(a||'').slice(0,180));note('再生できません。もう一度押してください');console.error(a);$('play').textContent='再生';}}
  const boot=()=>ready||(ready=(async()=>{const [q,f]=await Promise.all([j('gen.json'),j('forms.json')]);gq=q;GEN.init(q,D.P);L=LIVE.make({cv:$('rv'),cf:$('cf'),host:$('scr'),base:'./',cuts:CUTS,snd:SOUND,tick,state});L.sky(S.wx);SOUND.rain(S.wx===2);SAY.init(f);})().catch(e=>{ready=null;throw e;}));
  // 声と馬のデータは、枠入りの映像を流しているあいだに読み込む
  let bg=null;const back=()=>bg||(bg=(async()=>{const p=$('pbar');p.hidden=false;const st=v=>p.firstChild.style.width=(v*100)+'%';await L.horses(v=>st(v*.8));see=RT.eye(L.R.E,CUTS);if(g)lines();const d=await SOUND.loadVoice('voice.bin').catch(()=>null);if(d){dur=Object.assign(dur||{},d);SAY.init(SAY.F,dur);if(g)lines();}p.hidden=true;})().catch(e=>{bg=null;$('pbar').hidden=true;throw e;}));
  async function run(sd,m=mode,w=wn){if(busy)return;busy=true;SOUND.unlock();$('big').style.display='none';for(const b of ['new','again'])$(b).disabled=true;
    try{if(L&&L.isOn())L.stop();if(!L)note('読み込み中…');await boot();if(!SOUND.ok){note('読み込み中…');const [,d]=await Promise.all([SOUND.loadAmb('a/amb.mp3',A0).catch(()=>false),SOUND.loadVoice('voice0.bin').catch(()=>null)]);if(d){dur=d;SAY.init(SAY.F,dur);}}if(sd!==seed||!made||m!==g._m||w!==g._w){note('計算中…');await new Promise(r=>setTimeout(r,30));use(sd,m,w);g._m=m;g._w=w;}else{ended=false;$('rs').hidden=true;}
      back().catch(()=>{});$('poster').style.display='none';['hudt','hudr'].forEach(k=>$(k).hidden=false);await L.go(seekT??A0);seekT=null;await L.play();}catch(e){console.error(e);note('読み込めません。もう一度押してください');$('big').style.display='';}
    busy=false;for(const b of ['new','again'])$(b).disabled=false;}
  // ---- 着順と、いまの買い目がどうなったか ----
  function fin(){ended=true;$('big').style.display='none';result();}
  function result(){if(!g)return;const o=g.order,ms=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0'),mg=(a,b)=>{const m=(b-a)*16.2/2.4;return m<.06?'ハナ':m<.22?'アタマ':m<.4?'クビ':m<.62?'1/2':m<.9?'3/4':m<9.5?(Math.round(m*2)/2).toString().replace('.5',' 1/2')+'馬身':'大差';};
    const r=o.slice(0,5).map((h,i)=>`<div class="o"><small>${i+1}着</small>${cap(h+1)}<span>${H[h][0]}</span><span class="n">${i?mg(g.gap[i-1],g.gap[i]).replace('馬身',''):ms(g.fin)}</span></div>`).join('');$('rs').innerHTML=`<b>着順</b>${r}<p id="pay1"></p><p id="pay2"></p>`;$('rs').hidden=false;pay();}
  function pay(){if(!ended||!$('pay1'))return;const o=g.order.slice(0,3),[a,b,c]=o,f=(L,n)=>{const k=[...n].sort((x,y)=>x-y).join(),q=(L||[]).find(x=>x.slice(0,-1).slice().sort((x,y)=>x-y).join()===k);return q?q[q.length-1]:null;},x=v=>v==null?'－':v.toFixed(1)+'倍';
    const u=D.umaren&&f(D.umaren,[a+1,b+1]),t3=D.trio&&f(D.trio,[a+1,b+1,c+1]),k=(a*15+(b<a?b:b-1))*14+[...Array(16).keys()].filter(i=>i!==a&&i!==b).indexOf(c),q=D.tri&&D.tri[k],t=Array.isArray(q)?q[q.length-1]:q;
    $('pay1').textContent=`単勝 ${x(D.win[a])}　馬連 ${x(u)}　3連複 ${x(t3)}　3連単 ${t==null?'－':Math.round(t).toLocaleString('ja-JP')+'倍'}`;
    if(!PLAN){$('pay2').textContent='';return;}const B=S.yen-S.yen%100,w=PLAN.L.filter(t=>hit(t,o)),y=w.reduce((s,t)=>s+t.u*100*t.lo,0);$('pay2').innerHTML=`買い目 ${yenf(B)}円 → <strong>${w.length?yenf(y)+'円':'不的中'}</strong>`;}
  const rec=()=>{};
  // ---- 画面の表示 ----
  function tick(t,end){trk.draw(t,!end);const n=performance.now();if(n-hudAt<90&&!end)return;hudAt=n;hud(t);}
  function hud(t){if(document.activeElement!==$('seek')||L.isOn())$('seek').value=Math.round((t-A0)*10);const left=Math.max(0,A1-t);$('rem').textContent=Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0');if(!g)return;
    const e=Math.max(0,Math.min(g.fin,g.ck(t)));$('clk').textContent=e<60?e.toFixed(1):Math.floor(e/60)+':'+(e%60).toFixed(1).padStart(4,'0');const mx=Math.max(...trk.at(t).s),rest=Math.min(2500,2500-mx),k1=g.t1,lp=t>k1&&t<k1+8;
    if($('hudl').hidden===lp){$('hudl').hidden=!lp;if(lp)$('hudl').innerHTML=`<span>1000m通過</span> <span class="n">${g.lap.toFixed(1)}</span>秒<small>${paceName(g.lap)}　10年平均 60.7秒</small>`;}
    $('hudr').innerHTML=t<-1.3?'まもなく発走':rest>0?`残り <span class="n" style="font-size:1.5em">${Math.ceil(rest/10)*10}</span>m`:'ゴール';
    let c=-1;for(let i=0;i<CC.length&&CC[i].t<=t;i++)if(t<CC[i].e+.3)c=i;if(c!==ci){ci=c;$('cc').innerHTML=showSub&&c>=0?esc(CC[c].tx).replace(/[、。]/g,'$&<wbr>'):'';}
    if(L.isOn())rec(L.st);if(t>=158.4&&$('rs').hidden)fin();document.querySelectorAll('#chap button').forEach((b,j)=>b.classList.toggle('on',t>=CH[j][1]&&(j===CH.length-1||t<CH[j+1][1])));const s=L.st;$('st').textContent=`No.${seed}${s.fps?`　${Math.round(s.fps)}fps　${s.h}p`:''}${s.soft?'　GPU未使用':''}`;}
  // 全画面：左右に空白が出ないように、少しだけ上下を切って広げる（切るのは全体の2割まで）
  const fit=()=>{const s=$('scr'),f=s.classList.contains('fs');if(!f){s.style.removeProperty('--cw');s.style.removeProperty('--ch');return;}const W=s.clientWidth,Hh=s.clientHeight,c=Math.min(W/16,Hh/9),v=Math.max(W/16,Hh/9),k=Math.min(v,c*1.25);s.style.setProperty('--cw',Math.ceil(k*16)+'px');s.style.setProperty('--ch',Math.ceil(k*9)+'px');};
  const inFull=()=>{const s=$('scr'),k=$('trk'),f=document.fullscreenElement===s||s.classList.contains('full');if(f!==s.classList.contains('fs')){s.classList.toggle('fs',f);if(f)s.append(k);else s.after(k);}fit();trk.redraw();};
  function full(){const s=$('scr');if(document.fullscreenElement){document.exitFullscreen();return;}if(s.classList.contains('full')){s.classList.remove('full','rot');document.body.style.overflow='';inFull();return;}const fake=()=>{s.classList.add('full');s.classList.toggle('rot',innerHeight>innerWidth);document.body.style.overflow='hidden';inFull();};if(s.requestFullscreen)s.requestFullscreen().catch(fake);else fake();}
  const press=()=>{document.querySelectorAll('#wk button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===mode));$('wnm').textContent=mode==='w'?H[wn][0]:'';document.querySelectorAll('#pk button').forEach((b,i)=>b.setAttribute('aria-pressed',mode==='w'&&i===wn));};
  function tops(){const t=topTri(),mp=Math.max(...D.P)/D.P.reduce((a,v)=>a+v,0);$('wt').textContent=t.map(i=>SN[i]).join(' → ');TOP=[t,mp];}
  // 馬場を変えたとき：確率を入れ替える。走らせているときは、その馬場で新しいレースにする
  // 天候を変えたとき：同じレースのまま、空と実況だけを変える
  function sky(){SOUND.rain(S.wx===2);if(!L)return;if(g&&made)lines();L.sky(S.wx);}
  let gq=null;function going(){tops();if(gq)GEN.init(gq,D.P);if(L&&made){const on=L.isOn();made=false;if(on)run(rnd());else{ended=false;$('rs').hidden=true;$('big').style.display='';}}}
  function init(){trk.redraw();addEventListener('resize',()=>{const s=$('scr');if(s.classList.contains('full'))s.classList.toggle('rot',innerHeight>innerWidth);fit();trk.redraw();});document.fonts?.ready.then(trk.redraw);$('chap').innerHTML=CH.map(([n],i)=>`<button data-i="${i}">${n}</button>`).join('');$('seek').max=Math.round((A1-A0)*10);
    tops();
    $('pk').innerHTML=H.map((h,i)=>`<button data-i="${i}" title="${h[0]}" aria-label="${h[0]}" aria-pressed="false">${cap(i+1)}</button>`).join('');
    const go=t=>{if(L&&made){if(L.isOn())L.go(t);else{L.go(t).then(()=>L.play());}}else{seekT=t;run(seed||rnd());}};
    $('big').onclick=()=>run(seed||rnd());$('new').onclick=()=>run(rnd());$('again').onclick=()=>run(seed||rnd());
    $('play').onclick=()=>{if(!L||!made)return run(seed||rnd());SOUND.unlock();L.isOn()?L.stop():L.time()>=L.T1-.1?run(seed):L.play();};$('scr').onclick=e=>{if(!e.target.closest('button')&&made&&!busy)$('play').click();};
    $('chap').onclick=e=>{const b=e.target.closest('button');if(b)go(CH[b.dataset.i][1]);};let was=false;$('seek').oninput=()=>{if(L&&L.isOn()){was=true;L.stop();}if(made)hud($('seek').value/10+A0);};$('seek').onchange=async()=>{const t=$('seek').value/10+A0;if(!made){seekT=t;return run(seed||rnd());}await L.go(t);if(was){was=false;L.play();}};
    const up=()=>$('scr').scrollIntoView({block:'nearest',behavior:'smooth'});
    $('wk').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.k;press();run(rnd());up();};$('pk').onclick=e=>{const b=e.target.closest('button');if(!b)return;wn=+b.dataset.i;mode='w';press();run(rnd());up();};
    const tg=(id,f)=>$(id).onclick=()=>{const v=$(id).getAttribute('aria-pressed')!=='true';$(id).setAttribute('aria-pressed',v);f(v);};tg('snd',v=>SOUND.mute(!v));tg('vo',v=>SOUND.setVoice(v));tg('sub',v=>{showSub=v;ci=-3;if(L)hud(L.time());});
    $('fs').onclick=$('out').onclick=full;addEventListener('keydown',e=>{if(e.key==='Escape'&&$('scr').classList.contains('full'))full();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&L&&L.isOn())L.stop();});document.addEventListener('fullscreenchange',inFull);}
  // 16頭を1頭ずつ見る所から使う
  const tool=async step=>{await boot();if(L.isOn())L.stop();return L.horses(step);};
  return {init,pay,run,tool,going,sky,isOn:()=>!!(L&&L.isOn()),repaint:()=>L&&L.repaint(),_:()=>({L,g,CC,see,dur,seed})};
})();
// ---- 買い方 ----
const S={yen:3000,m:1,wx:0,wd:-1,go:-1,gd:-1,tab:0,use:[1,1,1,1,1,1,1,1],tc:0,ax:[],pt:[],max:0,horse:0},YQ=[1000,3000,5000,10000,30000],NQ=[[0,'自動'],[3,'3点'],[5,'5点'],[10,'10点'],[20,'20点']];
const autoN=u=>S.max||(u<=10?5:u<=50?8:12);
let job=0;const cache=new Map();
const units=()=>Math.max(1,Math.floor(S.yen/100));
function chunk(gen,id,done,prog){const step=()=>{if(id!==job)return;const t=performance.now();let r;do{r=gen.next();}while(!r.done&&performance.now()-t<14);if(r.done)done(r.value);else{prog&&prog(r.value);setTimeout(step,0);}};step();}
// 使う券種。的中率重視では、ほかの券種があるかぎり単勝・複勝を使わない
const useOf=tab=>{if(tab||S.ax.length)return S.use;const v=S.use.map((x,i)=>i<2?0:x);return v.some(Boolean)?v:S.use;};
const kk=(m,tab)=>[units(),(tab?'e':'c')+m,autoN(units()),useOf(tab).join('')].join('|');
function solve(){
  if(wide())S.tab=0;const id=++job,k=kk(S.m,S.tab),U=units();sync();if(S.ax.length){axis(U);return;}const after=r=>{cache.set(k,r);if(id===job){show(r);second(id);}};
  if(cache.has(k)){show(cache.get(k));second(id);return;}
  $('res').style.opacity=.45;chunk(S.tab?OPT.evGen(M,U,S.m,autoN(U),useOf(1)):OPT.coverGen(M,U,S.m,autoN(U),useOf(0)),id,after);
}
function tick1(t){const k=t.k,a=t.no,sep=k===5||k===7?'<em>→</em>':'';return a.map(n=>k===2?wak(n):cap(n)).join(sep);}
const wide=()=>matchMedia('(min-width:1560px)').matches;
// 広い画面：もう1つの買い方も続けて計算する
function second(id){if(!wide())return;const k=kk(S.m,1),U=units();if(cache.has(k)){show(cache.get(k),1,'B');return;}$('resB').style.opacity=.45;chunk(OPT.evGen(M,U,S.m,autoN(U),useOf(1)),id,r=>{cache.set(k,r);if(id===job)show(r,1,'B');});}
let PLAN=null;
const tickets=(r,x)=>'<ul class="tk">'+r.L.map(t=>`<li><b>${OPT.KIND[t.k]}</b><span class="nos">${tick1(t)}</span><span class="n y">${yenf(t.u*100)}<small>円</small></span><span class="d"><i>${t.lo===t.hi?t.lo.toFixed(1):t.lo.toFixed(1)+'〜'+t.hi.toFixed(1)}倍</i><i>払戻${t.lo===t.hi?yenf(t.u*100*t.lo):yenf(t.u*100*t.lo)+'〜'+yenf(t.u*100*t.hi)}円</i><i>的中${pct(t.p,t.p<.1?1:0)}%</i></span></li>`).join('')+`</ul><div class="act"><button id="cp${x}">買い目をコピー</button><output id="cpo${x}"></output></div>`;
function copyBtn(r,x){const B=S.yen-S.yen%100;$('cp'+x).onclick=async()=>{const s=`有馬記念 中山11R 合計${yenf(B)}円\n`+r.L.map(t=>`${OPT.KIND[t.k]} ${t.no.join(t.k===5||t.k===7?'→':'-')} ${yenf(t.u*100)}円`).join('\n');try{await navigator.clipboard.writeText(s);$('cpo'+x).textContent='コピーしました';}catch(e){$('cpo'+x).textContent='コピーできませんでした';}};}
const memo=L=>L.some(t=>t.lo!==t.hi)?'ワイド・複勝は下限オッズで計算':'';
function show(r,tab=S.tab,x=''){if(!x){PLAN=r&&r.L.length?r:null;film.pay();}const res=$('res'+x);
  res.style.opacity=1;if(!r||!r.L.length){res.innerHTML='<p>該当なし</p>';$('note'+x).textContent='';return;}
  const B=S.yen-S.yen%100;
  res.innerHTML=`<div class="kpi"><div><span class="n">${pct(r.p)}<small>%</small></span>的中率</div><div><span class="n">${yenf(r.min*B)}<small>円</small></span>最低払戻</div><div><span class="n">${Math.round(100*r.ev)}<small>%</small></span>期待回収率</div></div>`+tickets(r,x);copyBtn(r,x);$('note'+x).textContent=memo(r.L);
}
// ---- 軸の馬を選んだとき：買い方をならべて比べる ----
let AX=null,AI=-1;
function axis(U){const key=[S.ax,S.pt,U,S.max,useOf(0).join('')].join('|');if(!AX||AX.key!==key){AX=OPT.styles(M,U,S.ax,useOf(0),S.max,S.pt);AX.key=key;AI=AX.best;}axisDraw();}
function axisDraw(){
  const a=S.ax.map(i=>i+1).join('・'),B=S.yen-S.yen%100,o=AX.L[AI],W=wide(),form=o=>{const p=o.pt.join('・'),k=o.k;return k===2?o.pt.length?`${AX.fs.join('・')}枠 − ${p}枠`:o.f.split('-').map(x=>x+'枠').join(' − '):k<2?a:o.f==='2頭'?a.replace('・',' − '):o.f==='BOX'?a:k===7&&S.ax.length>1?`${a} → ${a} → ${p}`:k===5||k===7?`${a} → ${p}`:`${a} − ${p}`;};
  const tag=i=>[i===AX.best?'<i class="tg on">おすすめ</i>':'',i===AX.hit?'<i class="tg">的中率1位</i>':'',i===AX.ev?'<i class="tg">回収率1位</i>':'',i===AX.big&&i!==AX.ev?'<i class="tg">高配当</i>':'',AX.L[i].r.min<1?'<i class="tg">予算割れあり</i>':''].join('');
  $('res').style.opacity=1;PLAN=o?o.r:null;film.pay();
  $('res').innerHTML=!AX.L.some(q=>q.r)?'<p>該当なし</p>':`<table class="wy"><thead><tr><th>買い方</th><th>的中率</th><th>払戻</th><th>回収率</th></tr></thead><tbody>`+AX.L.map((q,i)=>q.r?`<tr data-i="${i}" class="${i===AI?'on':''}"><td><button aria-pressed="${i===AI}"><b>${OPT.KIND[q.k]}</b> ${q.f}</button><small>${form(q)}<span>${q.r.L.length}点</span></small>${tag(i)}</td><td class="n">${pct(q.r.p,q.r.p<.1?1:0)}<small>%</small></td><td class="n">${yenf(q.r.min*B)}${q.r.max*B-q.r.min*B>=100?`<small>〜${yenf(q.r.max*B)}円</small>`:'<i>円</i>'}</td><td class="n">${Math.round(100*q.r.ev)}<small>%</small></td></tr>`:`<tr class="no"><td><b>${OPT.KIND[q.k]}</b> ${q.f}<small>${a}<span>${q.need}点</span></small></td><td colspan="3">${yenf(q.need*100)}円から</td></tr>`).join('')+'</tbody></table>'+(o&&!W?`<h3 class="wh3">${OPT.KIND[o.k]} ${o.f}</h3>`+tickets(o.r,''):'');
  if(o&&o.r){const x=W?'B':'';if(W){$('resB').style.opacity=1;$('resB').innerHTML=tickets(o.r,'B');$('tbB').textContent=`${OPT.KIND[o.k]} ${o.f}`;$('noteB').textContent=memo(o.r.L);}copyBtn(o.r,x);}
  $('note').textContent=W||!o||!o.r?'':memo(o.r.L);
}
function setAx(i){S.ax=S.ax.includes(i)?S.ax.filter(x=>x!==i):S.ax.length<6?[...S.ax,i].sort((a,b)=>a-b):S.ax;S.pt=S.ax.length?S.pt.filter(x=>!S.ax.includes(x)):[];AX=null;solve();}
function setPt(i){if(S.ax.includes(i))return;S.pt=S.pt.includes(i)?S.pt.filter(x=>x!==i):[...S.pt,i].sort((a,b)=>a-b);AX=null;solve();}
const dt=()=>{const m=/(\d+)-(\d+)-(\d+) (\d+):(\d+)/.exec(D.at);return m?`${+m[2]}月${+m[3]}日 ${+m[4]}時${m[5]}分`:'';};
function sync(){
  const press=(id,f)=>document.querySelectorAll('#'+id+' button').forEach((b,i)=>b.setAttribute('aria-pressed',!!f(i)));
  press('yq',i=>YQ[i]===S.yen);press('kq',i=>S.use[i]);press('ax',i=>S.ax.includes(i));press('pt',i=>S.pt.includes(i));{const A=S.ax.length>0;$('ptw').hidden=!A;$('ptn').textContent=S.pt.length?S.pt.length+'頭':'自動';$('ptc').hidden=!S.pt.length;[...$('pt').children].forEach((b,i)=>b.disabled=S.ax.includes(i));$('axc').hidden=!A;$('axn').textContent=S.ax.map(i=>S.ax.length>2?SN[i]:H[i][0]).join('・');$('tabs').hidden=A;$('axt').hidden=!A;$('axt').textContent=`軸 ${S.ax.map(i=>i+1).join('・')}`;if(!A)$('tbB').textContent='回収率重視';const q=$('axb');if(q)q.textContent=S.ax.includes(S.horse)?'軸から外す':'軸にする';}press('nq',i=>NQ[i][0]===S.max);$('ta').setAttribute('aria-selected',!S.tab);$('tb').setAttribute('aria-selected',!!S.tab);save();
}
function buyInit(){
  $('yq').innerHTML=YQ.map(v=>`<button>${yenf(v)}円</button>`).join('');$('kq').innerHTML=OPT.KIND.map(v=>`<button>${v}</button>`).join('');$('nq').innerHTML=NQ.map(([,l])=>`<button>${l}</button>`).join('');
  const on=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f([...$(id).children].indexOf(b));solve();});
  on('yq',i=>{S.yen=YQ[i];$('yen').value=yenf(S.yen);});on('nq',i=>S.max=NQ[i][0]);on('kq',i=>{const u=S.use.slice();u[i]=u[i]?0:1;if(!u.some(Boolean))u[i]=1;S.use=u;});
  $('ax').innerHTML=H.map((h,i)=>`<button aria-label="${h[0]}">${cap(i+1)}</button>`).join('');$('ax').onclick=e=>{const k=[...$('ax').children].indexOf(e.target.closest('button'));if(k>=0)setAx(k);};$('axc').onclick=()=>{S.ax=[];S.pt=[];AX=null;solve();};$('pt').innerHTML=$('ax').innerHTML;$('pt').onclick=e=>{const k=[...$('pt').children].indexOf(e.target.closest('button'));if(k>=0)setPt(k);};$('ptc').onclick=()=>{S.pt=[];AX=null;solve();};
  $('res').addEventListener('click',e=>{const r=e.target.closest('.wy tr[data-i]');if(r){AI=+r.dataset.i;axisDraw();}});
  let ww=wide();addEventListener('resize',()=>{if(wide()!==ww){ww=wide();solve();}});
  $('ta').onclick=()=>{S.tab=0;solve();};$('tb').onclick=()=>{S.tab=1;solve();};let tm;$('yen').oninput=()=>{const v=parseInt($('yen').value.normalize('NFKC').replace(/[^\d]/g,''),10);if(v>=100){S.yen=Math.min(v,1000000);clearTimeout(tm);tm=setTimeout(solve,350);}};$('yen').onblur=()=>{$('yen').value=yenf(S.yen);};
}
// ---- 16頭 ----
let rank;
function horses(){
  rank=[...D.p1.keys()].sort((a,b)=>D.p1[b]-D.p1[a]);const mk=i=>['◎','○','▲','△','△','△'][rank.indexOf(i)]||'';
  $('ba').innerHTML=H.map((h,i)=>`<button data-i="${i}" aria-pressed="${i===S.horse}" aria-label="${i+1}番 ${h[0]}"><span class="f" style="background:${FC[i>>1][0]};color:${FC[i>>1][1]}">${i+1}</span><span class="m">${mk(i)}</span><span class="v">${h[0]}</span><span class="j">${h[1]}</span><span class="n">${D.win[i]==null?'取消':D.win[i].toFixed(1)}</span><small>単勝</small><span class="n" style="color:var(--red)">${pct(D.p1[i],D.p1[i]<.1?1:0)}%</span><small>勝率</small></button>`).join('');
  $('ba').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.horse=+b.dataset.i;pick();};
  if(!horses.ok){horses.ok=true;solo.init();}
  $('hs1').onclick=()=>{run=0;pick();solo.open();};$('hs2').onclick=()=>{run=1;pick();solo.open();};pick();
}
let run=0;
const TURN='<svg viewBox="0 0 44 24" width="44" height="24" role="img" aria-label="左右に回せる" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9c0 4.500 8 8 18 8s18-3.500 18-8"/><path d="M1 13l3-5 4.500 3.500M43 13l-3-5-4.500 3.500"/></svg>';
const PNH=125/180;
// ---- 1頭ずつ、好きな向きから見る（レースと同じ道具でその場で描く） ----
const solo=(()=>{let R=null,on=false,raf=0,th=.35,vel=0,t0=0,last=0,busy=false,bg=null,drag=null,seen=false;const cv=()=>$('h3');
  // まわりの景色（馬の立っている場所から見たぐるりの絵）
  const around=()=>bg||(bg=new Promise((r,j)=>{const i=new Image();i.onload=()=>{const c=RT.tr(1520,13);R.pano(i,[c[0],c[1],c[2]],1.6,30,0,PNH);r();};i.onerror=()=>{bg=null;j(new Error('背景'));};i.src='t/pn.jpg';}));
  function draw(t){const c=RT.tr(1520,13),b=c[3]-1.5,d=run?6.1:5.5,T=[c[0],c[1],c[2]+(run?1.3:1.16)],C=[c[0]+Math.cos(b)*d,c[1]+Math.sin(b)*d,c[2]+1.5];R.Q.lod=0;R.draw(RT.solo(S.horse,!!run,-th),{n:'solo',wb:'6700'},t*30,null,{grass:.05,eye:[...C,...T,31,.95]});const g=cv().getContext('2d');g.drawImage($('rv'),240,0,1440,1080,0,0,cv().width,cv().height);}
  function tick(ts){if(!on)return;raf=requestAnimationFrame(tick);if(ts-last<10)return;const dt=Math.min(.1,(ts-last)/1000);last=ts;if(drag===null){th+=vel*dt;vel*=Math.pow(.12,dt);}if(!run&&drag===null&&Math.abs(vel)<.01){if(!dirty)return;}dirty=false;draw((ts-t0)/1000);}
  let dirty=true;const redraw=()=>{dirty=true;};
  async function open(){if(on||busy)return;busy=true;const tip=$('ht');tip.hidden=false;tip.textContent='読み込み中…';try{if(!R)R=await film.tool(v=>{tip.textContent=`読み込み中… ${Math.round(v*100)}%`;});else await film.tool();await around();on=true;t0=last=performance.now();dirty=true;draw(0);cv().hidden=false;$('hi').hidden=true;tip.innerHTML=TURN;raf=requestAnimationFrame(tick);}catch(e){console.error(e);tip.textContent='読み込めません。もう一度押してください';}busy=false;}
  function close(){if(!on)return;on=false;cancelAnimationFrame(raf);film.repaint();}
  function init(){const v=$('hv');v.onpointerdown=e=>{if(e.target.closest('button'))return;drag={x:e.clientX,th,t:performance.now(),lx:e.clientX};vel=0;v.setPointerCapture(e.pointerId);if(!on)open();};v.onpointermove=e=>{if(!drag)return;const k=Math.PI*1.5/v.clientWidth;th=drag.th+(e.clientX-drag.x)*k;const n=performance.now();vel=(e.clientX-drag.lx)*k/Math.max(.008,(n-drag.t)/1000)*.6+vel*.4;drag.lx=e.clientX;drag.t=n;redraw();};v.onpointerup=v.onpointercancel=()=>{if(drag&&performance.now()-drag.t>90)vel=0;drag=null;redraw();};
    new IntersectionObserver(([e])=>{if(!e.isIntersecting)close();else if(R&&seen&&!film.isOn())open();},{threshold:.05}).observe(v);}
  return {init,open:()=>{seen=true;return open();},close,redraw,get on(){return on;},get ready(){return !!R;}};
})();
function pick(){
  const i=S.horse,h=H[i],k=String(i+1).padStart(2,'0');document.querySelectorAll('#ba button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('hs1').setAttribute('aria-pressed',!run);$('hs2').setAttribute('aria-pressed',!!run);
  if(solo.on)solo.redraw();else{$('hi').src=`h/${k}_03.webp`;$('hi').alt=h[0]+'の立ち姿';$('hi').hidden=false;$('h3').hidden=true;if(!solo.ready)$('ht').innerHTML=TURN;}
  const w=(D.hw[i]||'').trim();
  const o0=D.win0&&D.win0[i],o1=D.win[i],q=o0&&o1?o0/o1:1,mv=o0&&o1?`<small class="pv">25日夜 ${o0.toFixed(1)}</small>`:'';
  $('hx').innerHTML=`<h3>${cap(i+1)} ${h[0]}</h3><p class="s" style="margin:0">${h[2]}・${h[3]}kg・${h[1]}騎手${w?'・馬体重'+esc(w):''}</p>${ped(i)}<dl><div><dt>勝率</dt><dd style="color:var(--red)">${pct(D.p1[i],D.p1[i]<.1?1:0)}<small>%</small></dd></div><div><dt>連対率</dt><dd>${pct(D.p1[i]+D.p2[i],D.p1[i]+D.p2[i]<.1?1:0)}<small>%</small></dd></div><div><dt>複勝率</dt><dd>${pct(D.p3[i],D.p3[i]<.1?1:0)}<small>%</small></dd></div><div><dt>単勝</dt><dd>${D.win[i]==null?'－':D.win[i].toFixed(1)}<small>倍</small>${mv}</dd></div><div><dt>1コーナー</dt><dd>${D.c1[i].toFixed(0)}<small>番手</small></dd></div><div><dt>4コーナー</dt><dd>${D.c4[i].toFixed(0)}<small>番手</small></dd></div></dl>${past(i)}<p class="pm"><b>○</b><span>${h[4]}</span><b>×</b><span>${h[5]}</span></p>`;save();
}
// ---- 展開 ----
let ro1=null,FW=-1,TOP=null;
function flow(){
  // FW: 勝ち馬を選んだときは、その馬が勝つレースだけの展開
  const q=FW>=0&&FL?FL[D.go][FW]:null,L=ST.laneg[D.go].map((l,k)=>q?{n:l.n,s:q.l[k][0],y:q.l[k][1],h:q.l[k][0].indexOf(Math.max(...q.l[k][0]))}:l),sum=(a,b,c)=>a.slice(b,c).reduce((z,x)=>z+x,0);
  document.querySelectorAll('#wf button').forEach((b,i)=>b.setAttribute('aria-pressed',i===FW+1));
  const [t,mp]=q?[q.t,q.p]:TOP;$('tp').innerHTML=`<span>${q?H[FW][0]+'が勝つとき':'最有力'}</span>${t.map(i=>cap(i+1)).join('<em>→</em>')}<b class="n">${pct(mp,mp<.001?2:1)}%</b>`;
  $('lanes').innerHTML=L.map((l,k)=>`<div class="lane"><h3>${l.n}<span>${k===3?'1着':'先頭'} ${H[l.h][0]}</span></h3><canvas role="img" aria-label="${l.n}の隊列"></canvas></div>`).join('');
  const T=L.map(l=>mkTrk(()=>({t0:-2,dt:1,s:Array(4).fill(l.s.map(v=>v*10)),y:Array(4).fill(l.y.map(v=>v*10))}))),lay=()=>document.querySelectorAll('#lanes canvas').forEach((e,k)=>T[k].form(e,L[k].s,L[k].y,1,0));lay();if(ro1)ro1.disconnect();ro1=new ResizeObserver(lay);ro1.observe($('lanes'));document.fonts?.ready.then(lay);
  const ld=q?q.ld:[...D.lead4.keys()].sort((a,b)=>D.lead4[b]-D.lead4[a]).slice(0,5).map(i=>[i,D.lead4[i]]),pc=q?q.pc:D.pace,w4=q?q.w4:[sum(D.w4,0,5),sum(D.w4,5,10),sum(D.w4,10)],b=(l,v,m)=>`<div class="bar"><span>${l}</span><span><i style="width:${100*v/m}%"></i></span><span class="n">${pct(v)}%</span></div>`;
  $('ld').innerHTML=ld.map(([i,v])=>b(cap(i+1)+H[i][0].slice(0,8),v,ld[0][1])).join('');
  $('pc').innerHTML=[['速め',pc[2]],['ふつう',pc[1]],['遅め',pc[0]]].map(([l,v])=>b(l,v,Math.max(...pc))).join('')+`<h3 style="margin-top:22px">${q?H[FW][0]:'勝ち馬'}の4コーナーの位置</h3>`+[['1〜5番手',w4[0]],['6〜10番手',w4[1]],['11番手以下',w4[2]]].map(([l,v])=>b(l,v,Math.max(...w4))).join('');
}
// ---- 血統と直近3走 ----
const ped=i=>{const q=HX&&HX[i];return q?`<p class="pd"><span><small>父</small>${esc(q.ped[0])}</span><span><small>母</small>${esc(q.ped[1])}</span><span><small>母の父</small>${esc(q.ped[2])}</span></p>`:'';};
const past=i=>{const q=HX&&HX[i];return q?`<h4>近3走</h4><ol class="rc">${q.rc.map(r=>{const f=r[8];return `<li><span class="f${f==='1'?' f1':f==='2'?' f2':f==='3'?' f3':''}">${/^\d+$/.test(f)?`${f}<small>着</small>`:esc(f)}</span><div><p><b>${esc(r[2])}</b>${r[3]?` <small>${r[3]}</small>`:''}<span class="dy">${r[0]} ${esc(r[1])}</span></p><p>${r[4]} ${r[5]}　${r[7]?r[7]+'番人気':''}<small>／${r[6]}頭</small>　${esc(r[13])}</p>${r[9]||r[11]||r[14]?`<p class="s rx">${[r[9]&&r[9]+(r[10]?`（${r[10]}）`:''),r[11],r[12]&&'上り'+r[12],r[14]&&(f==='1'?'2着 ':'1着 ')+esc(r[14])].filter(Boolean).map(q=>`<span>${q}</span>`).join('')}</p>`:''}</div></li>`;}).join('')}</ol>`:'';};
// ---- 回数と勝率 ----
let ro2=null;
const clampY=v=>Math.max(15,Math.ceil(v/5)*5);
function conv(){
  const o=byWin().slice(0,6),C=ST.convs[D.go],CO=['var(--red)','light-dark(#12110f,#f1eee5)','light-dark(#1f56c4,#7fa6ff)','light-dark(#0f7a33,#5fd08a)','light-dark(#b35c00,#ffae5c)','light-dark(#8a2f66,#f3a0c2)'],FX=[0,1,9,10,12,7],fr=CO.filter((_,k)=>!o.includes(FX[k])),cols=o.map(i=>FX.includes(i)?CO[FX.indexOf(i)]:fr.shift());
  // 横：10回から1万回までは、けたごとに同じ幅（はじめほど広い）。そこから10億回までは右端に縮める。縦：30回目より後のぶれが入る幅
  const f=C[C.length-1],mx=Math.max(...o.map(i=>f[i+1])),pk=Math.max(...C.filter(c=>c[0]>=30).map(c=>Math.max(...o.map(i=>c[i+1])))),Y=clampY(Math.max(mx*1.25,Math.min(pk+1,mx*1.75))),st=Y>30?10:5,YT=Array.from({length:Math.floor(Y/st)+1},(_,k)=>k*st),nE=f[0],V0=10,VM=1e4,D0=C.filter(c=>c[0]>=V0);
  const draw=()=>{const s=$('cv'),W=s.clientWidth,Ht=s.clientHeight,sm=W<520,l=30,r=sm?Math.min(140,W*.385):Math.min(204,W*.32),t=10,b=30,w=W-l-r,m=w*.88,lg=Math.log10,lx=v=>v<=VM?l+m*(lg(v)-lg(V0))/(lg(VM)-lg(V0)):l+m+(w-m)*(lg(v)-lg(VM))/(lg(nE)-lg(VM)),ly=v=>t+(1-v/Y)*(Ht-t-b);
    let h=`<clipPath id="cvc"><rect x="${l}" y="${t-3}" width="${Math.max(1,w+3)}" height="${Math.max(1,Ht-t-b+6)}"/></clipPath>`;for(const y of YT)h+=`<line x1="${l}" x2="${W-r}" y1="${ly(y)}" y2="${ly(y)}" stroke="var(--line)" stroke-opacity=".22"/><text class="ax" x="${l-6}" y="${ly(y)+4}" text-anchor="end">${y}</text>`;
    for(const v of [100,...(sm?[]:[250]),1000,VM])h+=`<line x1="${lx(v)}" x2="${lx(v)}" y1="${t}" y2="${Ht-b}" stroke="var(--line)" stroke-opacity=".28" stroke-dasharray="2 5"/>`;
    for(const [x,n,a] of [[V0,'10回','start'],[100,'100','middle'],...(sm?[]:[[250,'250','middle']]),[1000,'1,000','middle'],[VM,'1万',sm?'end':'middle'],[nE,oku(nE).replace('回',''),sm?'start':'middle']])h+=`<text class="ax" x="${lx(x)-(sm&&x===nE?14:0)}" y="${Ht-8}" text-anchor="${a}">${n}</text>`;
    let py=-99;const L=o.map((i,k)=>({i,k,y:ly(f[i+1])})).sort((a,b)=>a.y-b.y);L.forEach(q=>{q.y=Math.max(q.y,py+19);py=q.y;});const ov=Math.max(0,py-(Ht-b));if(ov)for(let z=L.length-1,lim=Ht-b;z>=0;z--){L[z].y=Math.min(L[z].y,lim);lim=L[z].y-19;}
    for(const {i,k,y} of L)h+=`<path d="${D0.map((c,j)=>(j?'L':'M')+lx(c[0]).toFixed(1)+' '+ly(c[i+1]).toFixed(1)).join('')}" clip-path="url(#cvc)" stroke="${cols[k]}"/><text x="${W-r+8}" y="${y+5}" style="fill:${cols[k]}">${f[i+1].toFixed(1)}% <tspan style="font-family:'Noto Sans JP',sans-serif;font-size:13px">${sm?SN[i]:H[i][0]}</tspan></text>`;s.innerHTML=h;};draw();if(ro2)ro2.disconnect();ro2=new ResizeObserver(draw);ro2.observe($('cv'));
}
// ---- 馬場 ----
function setWx(k,first){S.wx=k;$('poster').src=['a/poster.jpg?v=12271325','a/poster1.jpg?v=12271325','a/poster2.jpg?v=12271325'][k];document.querySelectorAll('#ws button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));if(first)return;film.sky();save();}
function setGo(k,first){D.go=k;Object.assign(D,D.g[k]);M=OPT.build(D);cache.clear();AX=null;document.querySelectorAll('#gs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));if(first)return;S.go=k;result16();conv();film.going();flow();$('ba').innerHTML='';horses();solve();}
// ---- 入力を残す ----
const save=()=>{const s={...S};try{localStorage.setItem('arima26',JSON.stringify(s));}catch(e){}};
function boot(d){let s=d&&d.yen?d:null;if(!s)try{s=JSON.parse(localStorage.getItem('arima26'));}catch(e){}if(s&&s.yen>=100&&Array.isArray(s.use)&&s.use.length===8)for(const k in S)if(s[k]!==undefined)S[k]=s[k];S.m=1;$('yen').value=yenf(S.yen);
  Promise.all(['data.json','static.json','horses.json','flow.json'].map(u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}))).then(([a,b,c,f])=>{D=a;ST=b;HX=c;FL=f;$('wf').innerHTML='<button>全体</button>'+H.map((h,i)=>`<button aria-label="${h[0]}">${cap(i+1)}</button>`).join('');$('wf').onclick=e=>{const k=[...$('wf').children].indexOf(e.target.closest('button'));if(k>=0&&k-1!==FW){FW=k-1;flow();}};const g0=S.go>=0&&S.go<3&&S.gd===D.go?S.go:D.go;S.gd=D.go;setGo(g0,true);$('gs').onclick=e=>{const k=[...$('gs').children].indexOf(e.target.closest('button'));if(k>=0&&k!==D.go)setGo(k);};{const w=D.wx||0,k=S.wx>=0&&S.wx<3&&S.wd===w?S.wx:w;S.wd=w;setWx(k,true);}$('ws').onclick=e=>{const k=[...$('ws').children].indexOf(e.target.closest('button'));if(k>=0&&k!==S.wx)setWx(k);};$('odt').textContent=`オッズ ${dt()}`;result16();film.init();buyInit();horses();flow();conv();solve();}).catch(e=>{$('res').innerHTML='<p>数字を読み込めなかった。ページを開き直すと直ることがある。</p>';console.error(e);});}
boot({});
}
