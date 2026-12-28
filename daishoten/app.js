window.BASE=window.BASE||'';{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),yenf=n=>Math.round(n).toLocaleString('ja-JP');
// ---- 馬 ----
const N=15,FR=[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8],H=[
['リベイクフルシティ','和田譲治','セ6',57,'大井のブリリアントカップを4月に0.9秒差で勝ち、東京記念と金盃も2着。','大井記念（2000m）は2年続けて5着。前走の勝島王冠も5着。'],
['ジュンゴールド','見越彬央','牡5',57,'2歳のときは京都の紫菊賞まで2連勝。8月に盛岡の芝の重賞で4着。','前走は1週間前の浦和1500mで8着。ダートで勝ったことがない。'],
['ホウオウルーレット','岩田康誠','牡7',57,'JBCクラシック2着、白山大賞典は1着。去年のこのレースは5着。','いつも後ろから行く。JBCクラシックは勝ったアウトレンジと0.9秒差。'],
['ケンシレインボー','山中悠希','牡4',57,'去年の東京ダービー7着、ジャパンダートクラシック6着。','今年は7戦して4着が最高。'],
['フォーエバーヤング','坂井瑠星','牡5',57,'国内は6戦6勝で、2年前のこのレースも勝った。今年はサウジカップとジョッキークラブゴールドカップを勝っている。','引退レース。11月1日のBCクラシックは5着で、最終追い切りは格下の馬に遅れた。'],
['フィンガー','戸崎圭太','牡3',56,'羽田盃と東京ダービーを逃げ切った。大井は4戦2勝。','ジャパンダートクラシックは、イッテラッシャイと競り合って9着。その相手が今回もいる。'],
['セラフィックコール','吉原寛人','牡6',57,'大井2400mの東京記念を0.7秒差で勝ち、JBCクラシックも3着。','大井の2000mは、帝王賞の8着と4着だけ。'],
['アウトレンジ','松山弘平','牡6',57,'JBCクラシックを0.9秒差で勝った。大井の2000mは2着、3着、2着。','大井ではまだ勝っていない。'],
['ナンセイホワイト','笹川翼','牡6',57,'3月に大井のフジノウェーブ記念を勝ち、マイルグランプリも3着。','今年の2000mは大井記念6着、帝王賞11着。'],
['ノットリグレット','保園翔也','牡8',57,'去年の園田・六甲盃で2着。ここまで56戦。','今年は6着が最高。前走は14頭立ての8着。'],
['ディクテオン','矢野貴之','セ8',57,'去年の勝ち馬。今年も帝王賞3着、韓国のコリアカップは2連覇。','9月6日のコリアカップから、3か月半以上あいた。'],
['イッテラッシャイ','斎藤新','牡3',56,'浦和記念を逃げ切った。1コーナーを先頭で回った6戦は5勝。','残りの1戦が大井のジャパンダートクラシックで、9.5秒差の16着。'],
['ジューンアヲニヨシ','藤本現暉','牡6',57,'2月に阪神ダート2000mの仁川Sを勝っている。','そのあとは4戦とも7着以下。'],
['メルカントゥール','川田将雅','牡3',56,'前走のシトリンSを2番手から勝った。川田騎手とはユニコーンSで2着。','地方のダートも、2000mも初めて。'],
['アヤサンジョウタロ','本田正重','牡3',56,'去年の全日本2歳優駿で、勝ち馬と0.4秒差の4着。','ジャパンダートクラシックは3.9秒差の11着。前走も9着。']];
const SN=['リベイク','ジュン','ルーレット','ケンシ','フォーエバー','フィンガー','セラフィック','アウトレンジ','ナンセイ','リグレット','ディクテオン','イッテラ','アヲニヨシ','メルカン','アヤサン'];
const FC=[['#fff','#111'],['#111','#fff'],['#d2161c','#fff'],['#1f56c4','#fff'],['#f2cf1d','#111'],['#138a3a','#fff'],['#ef8420','#111'],['#f3a0c2','#111']];
const cap=(n,big)=>{const [b,c]=FC[FR[n-1]-1];return `<span class="cap" style="background:${b};color:${c}">${n}</span>`;},wak=n=>`<span class="cap" style="border-radius:3px;background:${FC[n-1][0]};color:${FC[n-1][1]}">${n}</span>`;
let D,ST,M,HX,FL;
const pct=(x,d=0)=>(100*x).toFixed(d);
const oku=n=>`${+(n/1e8).toFixed(1)}億回`;
// ---- 上の見出し ----
const MARK='◎○▲△△△',byWin=()=>[...D.p1.keys()].sort((a,b)=>D.p1[b]-D.p1[a]),pw=v=>pct(v,v<.0995?1:0);
// ---- シミュレーションの結果（15頭） ----
function result(){const o=byWin(),m=D.p1[o[0]];$('sg1').textContent=oku(D.n);
  $('rk').innerHTML='<table><thead><tr><th></th><th></th><th></th><th class="br"></th><th>勝率</th><th>複勝率</th><th>単勝</th></tr></thead><tbody>'+o.map((i,k)=>`<tr><td class="mk">${MARK[k]||''}</td><td>${cap(i+1)}</td><td class="nm">${H[i][0]}</td><td class="br"><i style="width:${(100*D.p1[i]/m).toFixed(1)}%"></i></td><td class="n">${pw(D.p1[i])}<small>%</small></td><td class="n">${pw(D.p3[i])}<small>%</small></td><td class="n">${D.win[i]==null?'－':od1(D.win[i])}</td></tr>`).join('')+'</tbody></table>';}
const od1=v=>v.toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1});
// ---- 隊列と、コースのどこにいるか ----
const SKS=[['#17171a','gen','#66686f','#17171a','v','#66686f'],['#189a40','','','#189a40'],['#17171a','h1','#e8391f','#17171a','h1','#e8391f'],['#f3f3f0','sash','#16914a','#16914a','v','#f3f3f0'],['#a2183a','','','#a2183a','h2','#f3f3f0'],['#19130f','h1','#f3f3f0','#d8222a','h1','#f3f3f0'],['#14785a','h2','#f3f3f0','#f3f3f0','h1','#e2331f'],['#f3f3f0','star','#1c4dcc','#f3f3f0','h1','#e4331f'],['#ecd420','sash','#d81c20','#ecd420'],['#6a2c9c','star','#ecd420','#6a2c9c','h1','#ecd420'],['#17171a','h1','#e02a1e','#17171a','h1','#e02a1e'],['#17171a','star','#e22f20','#e22f20'],['#e67cb0','star','#f0d83c','#f3f3f0'],['#86c8e8','v','#a82028','#a82028','h1','#f3f3f0'],['#ecd420','sash','#1f50c8','#ecd420']];
const silk=n=>{const [b,p,c,s,q,d]=SKS[n-1],B='M14 2h12l5 4-2 7v20H11V13L9 6z',L='M14 2 2 15l6 6 5-7z',R='M26 2l12 13-6 6-5-7z',i='k'+n;let g='',v='';
  if(p==='x')g=`<path d="M10 4 30 32M30 4 10 32" stroke="${c}" stroke-width="5"/>`;if(p==='h1')g=`<path d="M8 17h24" stroke="${c}" stroke-width="6"/>`;if(p==='h2')g=`<path d="M8 13h24M8 23h24" stroke="${c}" stroke-width="4.500"/>`;if(p==='v')g=`<path d="M20 0v36M14.200 0v36M25.800 0v36" stroke="${c}" stroke-width="2.600"/>`;if(p==='sash')g=`<path d="M10 5 30 31" stroke="${c}" stroke-width="7"/>`;if(p==='saw')g=`<path d="M8 0h24v14l-3 6-3-6-3 6-3-6-3 6-3-6-3 6-3-6z" fill="${c}"/>`;if(p==='chk')g=`<path d="M14 0v36M20 0v36M26 0v36M8 9h24M8 16h24M8 23h24M8 30h24" stroke="${c}" stroke-width="1.800"/>`;if(p==='dia')g=`<path d="m15 4 4 5-4 5-4-5zm10 0 4 5-4 5-4-5zm-5 7 4 5-4 5-4-5zm-5 7 4 5-4 5-4-5zm10 0 4 5-4 5-4-5zm-5 7 4 5-4 5-4-5z" fill="${c}"/>`;if(p==='gen')g=[0,1,2,3].flatMap(r=>[0,1,2].map(q=>(r+q)%2?'':`<rect x="${9+q*7.4}" y="${2+r*8}" width="7.4" height="8" fill="${c}"/>`)).join('');if(p==='star')g=[[15,8],[25,8],[20,16],[12,17],[28,17],[15,26],[25,26]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0-3.6 1-1.2 3.500-1 1.600.7 2.200 3.200 0 1.800-2.200 3.200-1.600.7-3.500-1-1-1.200z" fill="${c}"/>`).join('');if(p==='dot')g=[[15,10],[25,10],[20,17],[15,24],[25,24]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.500" fill="${c}"/>`).join('');if(p==='yoke')g=`<path d="M8 0h24v11l-12 6-12-6z" fill="${c}"/>`;
  if(q==='h1')v=`<path d="M4 9l8 8M36 9l-8 8" stroke="${d}" stroke-width="3.500"/>`;if(q==='h2')v=`<path d="M7 6l6 6M3 11l7 8M33 6l-6 6M37 11l-7 8" stroke="${d}" stroke-width="2.400"/>`;if(q==='v')v=`<path d="M14 3 5 18M26 3l9 15" stroke="${d}" stroke-width="2.600"/>`;if(q==='saw')v=`<path d="M14 2l-6 7 4 2 2 4zM26 2l6 7-4 2-2 4z" fill="${d}"/>`;
  return `<svg viewBox="0 0 40 34" aria-hidden="true"><clipPath id="${i}a"><path d="${B}"/></clipPath><clipPath id="${i}b"><path d="${L}${R}"/></clipPath><path d="${L}${R}" fill="${s}"/><g clip-path="url(#${i}b)">${v}</g><path d="${B}" fill="${b}"/><g clip-path="url(#${i}a)" fill="none">${g}</g><path d="${L}${R}${B}" fill="none" stroke="#000a" stroke-width=".8"/></svg>`;};
const raceT=t=>t;
// 1000m通過の速い・遅い。この10年（2016〜2025年）の東京大賞典の平均62.7秒とくらべて、0.9秒より速ければ速め、0.9秒より遅ければ遅め
const paceName=v=>v<=61.75?'速め':v<63.55?'ふつう':'遅め';
// いまいる所の名前
const PLACE=[[500,'スタンド前'],[657,'1コーナー'],[814,'2コーナー'],[1300,'向こう正面'],[1457,'3コーナー'],[1614,'4コーナー'],[9999,'最後の直線']],place=x=>PLACE.find(q=>x<q[0])[1];
const OUT=i=>!!(D&&D.out&&D.out.includes(i));
const mkTrk=race=>{
  const cv=e=>{const r=Math.min(3,devicePixelRatio||1),w=e.clientWidth,h=e.clientHeight;if(e.width!==Math.round(w*r)||e.height!==Math.round(h*r)){e.width=Math.round(w*r);e.height=Math.round(h*r);}const g=e.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);return [g,w,h];};
  const lerp=(a,q)=>{const i=Math.max(0,Math.min(a.length-2,Math.floor(q)));return a[i]+(a[i+1]-a[i])*Math.max(0,Math.min(1,q-i));};
  const at=t=>{const R=race(),k=Math.max(0,Math.min(R.s.length-1.001,(t-R.t0)/R.dt)),i=Math.floor(k),f=k-i,m=n=>R[n][i].map((v,h)=>(v+(R[n][i+1][h]-v)*f)/10);return {s:m('s'),y:m('y')};};
  const dirOf=c=>lerp(ST.crs.x,(c+9)/10)-lerp(ST.crs.x,(c-9)/10)>=0?1:-1;
  // 並び順の図：前後の差（横）は本当の距離のまま動かさない。縦だけ、番号が読めるように少し広げる。前後の時刻でならすので、こまごとに跳ねない
  const LR=(W,H0)=>Math.max(7.200,Math.min(14,W/46,(H0-13)/26.900));let LY={};
  const geo=(W,H0,r,s,y)=>{const mg=r+6,mx=Math.max(...s),lo=Math.min(...s),span=Math.max(30,Math.min(48,mx-lo+2)),T=H0-13-2*r;return {mg,mx,span,sx:(W-2*mg)/span,T,sy:T/Math.max(8,Math.max(...y)-.6)};};
  const LS=.1,LA=-2;   // 0.1秒ごとに先に決めておく
  function lay(W,H0){const k=W+'x'+H0;if(LY[k])return LY[k];const r=LR(W,H0),D=r*1.660,R=race(),n=Math.max(2,Math.ceil((R.t0+R.dt*(R.s.length-1)-LA)/LS)),E=new Float32Array(n*N);let e=new Float64Array(N);
    for(let f=0;f<n;f++){const {s,y}=at(LA+f*LS),G=geo(W,H0,r,s,y),q0=y.map(v=>Math.max(0,Math.min(G.T,(v-.8)*G.sy))),q=q0.map((v,i)=>v+e[i]*.96+i*1e-4),P=[];
      for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){if(OUT(a)||OUT(b))continue;const dx=(s[a]-s[b])*G.sx,d=D*D-dx*dx;if(d>0){const g=Math.sqrt(d);q[a]<=q[b]?P.push([a,b,g]):P.push([b,a,g]);}}
      for(let k=0;k<(f?22:200);k++){let m=0;for(const [a,b,g] of P){const u=g-(q[b]-q[a]);if(u>.05){m=1;q[a]-=u*.48;q[b]+=u*.48;}}for(let i=0;i<N;i++)q[i]=Math.max(0,Math.min(G.T,q[i]));if(!m)break;}
      for(let i=0;i<N;i++){e[i]=q[i]-q0[i];E[f*N+i]=e[i];}}
    const S=new Float32Array(n*N),w=[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map(v=>Math.exp(-v*v/18)),z=w.reduce((a,b)=>a+b);
    for(let f=0;f<n;f++)for(let i=0;i<N;i++){let v=0;for(let c=0;c<13;c++)v+=w[c]*E[Math.max(0,Math.min(n-1,f+c-6))*N+i];S[f*N+i]=v/z;}
    return LY[k]={r,n,S};}
  // K: 1=右へ走る(下が内ラチ) -1=左へ走る(上が内ラチ)
  function form(e,s,y,K,t){const [g,W,H0]=cv(e),L=lay(W,H0),r=L.r,{mg,mx,span,sx,T,sy}=geo(W,H0,r,s,y),X=a=>W/2+K*(W/2-mg-a*sx),yr=H0/2+K*(H0/2-6),V=q=>H0/2+K*(H0/2-6-r-2-q);
    g.fillStyle='#0f3a28';g.fillRect(0,0,W,H0);
    g.font='700 12px "Barlow Condensed","Noto Sans JP",sans-serif';g.textBaseline='middle';
    for(let q=0;q<2000;q+=200){if(q===1600)continue;const a=mx-(2000-q);if(a<(q?.6:-1.500)||a>span+1)continue;const x=X(a);g.strokeStyle=q?'#ffffff59':'#fff';g.lineWidth=q?1.500:4;g.setLineDash(q?[4,4]:[]);g.beginPath();g.moveTo(x,0);g.lineTo(x,H0);g.stroke();g.setLineDash([]);if(!q){g.strokeStyle='#e02a2a';g.setLineDash([8,8]);g.beginPath();g.moveTo(x,0);g.lineTo(x,H0);g.stroke();g.setLineDash([]);}g.save();g.translate(x+(K>0?-8:8),H0/2);g.rotate(-Math.PI/2);g.fillStyle='#ffffffb8';g.textAlign='center';g.fillText(q?`残り${q}m`:'ゴール',0,0);g.restore();}
    {const a=mx-400;if(a>-1.500&&a<span+1){const x=X(a);g.strokeStyle='#e02a2a';g.lineWidth=3;g.beginPath();g.moveTo(x,0);g.lineTo(x,H0);g.stroke();g.save();g.translate(x+(K>0?-8:8),H0/2);g.rotate(-Math.PI/2);g.fillStyle='#ffffffb8';g.textAlign='center';g.fillText('ゴール板 あと1周',0,0);g.restore();}}
    g.strokeStyle='#fff';g.lineWidth=2.500;g.beginPath();g.moveTo(0,yr);g.lineTo(W,yr);g.stroke();
    g.font='700 13px "Noto Sans JP",sans-serif';g.fillStyle='#ffffffc4';g.textAlign=K>0?'left':'right';const ex=K>0?8:W-8,zy=q=>Math.max(12,Math.min(H0-12,q));g.fillText('内',ex,zy(yr-K*13));g.fillText('外',ex,zy(H0-yr+K*8));
    {g.globalAlpha=Math.abs(K);g.fillStyle='#ffffff8c';g.font='700 12px "Noto Sans JP",sans-serif';const ax=K>0?30:W-30,ay=zy(H0-yr+K*8);g.fillText('進む向き',ax,ay);const w=g.measureText('進む向き').width,x0=ax+(K>0?1:-1)*(w+6),d=K>0?1:-1;g.beginPath();g.moveTo(x0,ay-1.200);g.lineTo(x0+d*13,ay-1.200);g.lineTo(x0+d*13,ay-5);g.lineTo(x0+d*21,ay);g.lineTo(x0+d*13,ay+5);g.lineTo(x0+d*13,ay+1.200);g.lineTo(x0,ay+1.200);g.closePath();g.fill();g.globalAlpha=1;}
    const f=Math.max(0,Math.min(L.n-1.001,(t-LA)/LS)),i0=Math.floor(f),u=f-i0;g.textAlign='center';g.font=`700 ${(r*1.420).toFixed(1)}px "Barlow Condensed","Noto Sans JP",sans-serif`;
    for(let i=N-1;i>=0;i--){if(OUT(i))continue;const d=L.S[i0*N+i]*(1-u)+L.S[i0*N+N+i]*u,x=X(mx-s[i]),v=V(Math.max(0,Math.min(T,Math.max(0,Math.min(T,(y[i]-.8)*sy))+d))),[b,c]=FC[FR[i]-1];g.fillStyle=b;g.strokeStyle='#000b';g.lineWidth=1;g.beginPath();g.arc(x,v,r,0,7);g.fill();g.stroke();g.fillStyle=c;g.fillText(i+1,x,v+.5);}}
  function map(e,s){const [g,W,H0]=cv(e),c=ST.crs,k=Math.min((W-22)/700,(H0-22)/118),P=(i,o=0)=>{let x=lerp(c.x,i),y=lerp(c.y,i);if(o){const d=.4,a=lerp(c.x,i+d)-lerp(c.x,i-d),b=lerp(c.y,i+d)-lerp(c.y,i-d),n=Math.hypot(a,b)||1;x+=b/n*o;y-=a/n*o;}return [W/2+(x-143)*k+(y-100)*k*.10,H0/2-(y-100)*k*.56];};
    const path=(a,b,st=1,o=0)=>{g.beginPath();for(let i=a;i<=b+1e-6;i+=st){const [x,y]=P(i,o);i===a?g.moveTo(x,y):g.lineTo(x,y);}};g.lineJoin=g.lineCap='round';
    const loop=o=>{path(40,200,1,o);g.closePath();},w=Math.max(6,k*30);loop(0);g.fillStyle='#14442d';g.fill();g.strokeStyle='#cdbf9f';g.lineWidth=w;g.stroke();g.strokeStyle='#fff9';g.lineWidth=1;g.stroke();
    {const [x,y]=P(200,-26),[u,v]=P(200,26);g.strokeStyle='#ff4a3d';g.lineWidth=2.500;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();}
    const mx=Math.max(...s),lo=Math.max(0,Math.min(...s)),a=Math.max(0,Math.min(210,mx/10)),b=Math.min(a,lo/10);path(b,a,Math.max(.2,(a-b)/12||1));g.strokeStyle='#0c2a1c';g.lineWidth=5;g.stroke();const [x,y]=P(a);g.beginPath();g.arc(x,y,5.500,0,7);g.fillStyle='#ff3b30';g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();}
  let K=1,t0=0,o3='',tx='',tU=0,L=-4,NR=3,MD='';const redraw=()=>{rows();draw(L,false);};
  // 何頭ぶん出せるか。横に置いてあるとき（PC）は、映像の高さに合わせて15頭まで
  const rows=()=>{const e=$('trk'),side=e.parentNode.classList.contains('fw')&&matchMedia('(min-width:1100px)').matches;let n=3;if(side){const H=$('scr').clientHeight-22-$('tform').offsetHeight-10-e.firstElementChild.offsetHeight-10-e.querySelector('.th').offsetHeight;n=Math.max(3,Math.min(N-(D&&D.out||[]).length,Math.floor(H/23)));e.style.setProperty('--rh',Math.min(46,Math.floor(H/n)-1)+'px');}if(n!==NR){NR=n;o3='';}};
  // 先頭がその地点を通った時刻、それぞれの馬のゴールの時刻
  let M=null,FT=null;const prep=()=>{LY={};const R=race();M=R.s.map(q=>Math.max(...q)/10);FT=R.s[0].map((_,h)=>{for(let i=1;i<R.s.length;i++)if(R.s[i][h]>=20000){const a=R.s[i-1][h];return R.t0+R.dt*(i-1+(20000-a)/(R.s[i][h]-a));}return 1e9;});};
  const when=x=>{let a=0,b=M.length-1;while(b-a>1){const c=a+b>>1;M[c]<x?a=c:b=c;}return race().t0+race().dt*(a+(x-M[a])/((M[b]-M[a])||1));};
  const ck=t=>{const R=race();return R.ck?R.ck(t):t;},rt=t=>1/Math.max(.5,ck(t+.5)-ck(t-.5));
  const ms=t=>{t=Math.max(0,t);const d=Math.floor(t*10+1e-6);return Math.floor(d/600)+':'+String(Math.floor(d%600/10)).padStart(2,'0')+'.'+d%10;};
  // 右の数字：発走前は単勝のオッズ、走っているあいだは先頭との秒差、ゴールしたらタイム
  const md=k=>{if(MD===k)return;MD=k;for(const c of ['pre','fin'])$('trk').classList.toggle(c,c===k);$('th1').textContent=k==='pre'?(D.est?'予想オッズ':'単勝オッズ'):k==='fin'?'タイム':'秒差';};
  function draw(t,play){L=t;if(!ST)return;if(!M)prep();t=raceT(t);const {s,y}=at(t),mx=Math.max(...s),d=dirOf(Math.max(9,Math.min(2100,mx))),n=performance.now();if(!play||n-t0>600)K=d;else{const q=(n-t0)/1000/.28;K=d>0?Math.min(1,K+q):Math.max(-1,K-q);}t0=n;
    form($('tform'),s,y,K,t);map($('tmap'),s);if(play&&n-tU<190)return;tU=n;const F=Math.min(...FT),run=t>-1.250,A=at(t+.5).s,B=at(t-.5).s,sp=rt(Math.max(1,t)),v=h=>(A[h]-B[h])*3.600*sp;
    const ld=s.indexOf(mx),x1=!run?'スタート':mx>=2000?'ゴール':place(mx),x2=run?`時速 <span class="n">${v(ld).toFixed(1)}</span>km`:'';
    // 先頭の200mごとの秒数（1000mを通ったあとの6秒は、その通過タイム）
    const k=Math.floor(Math.min(mx,2000)/200),k1=when(1000),nn=$('trk').clientWidth<600,lp=run&&t>k1&&t<k1+9;$('trk').classList.toggle('lap',lp);let x3='';if(lp)x3=`<span>1000m通過</span><span class="n">${ck(k1).toFixed(1)}</span><span>秒</span><b class="pc">${paceName(ck(k1))}</b>`;else if(run&&k>=1)x3=`${t>=F?(nn?'':'最後の'):(nn?'':'前の')}200m <span class="n">${(ck(when(200*k))-(k>1?ck(when(200*k-200)):0)).toFixed(1)}</span>秒`;
    if(x1+x2+x3!==tx){tx=x1+x2+x3;$('tgr').innerHTML=x1;$('tsp').innerHTML=x2;$('tlp').innerHTML=x3;}$('tclk').textContent=ms(ck(Math.min(t,F)));
    if(!run){const nw=NR===3&&$('trk').clientWidth<900,ky='-'+NR+nw,od=i=>D.win[i]==null?1e9:D.win[i];if(ky!==o3){o3=ky;$('t3').innerHTML=[...Array(N).keys()].filter(i=>!OUT(i)).sort((a,b)=>od(a)-od(b)).slice(0,NR).map(i=>`<li>${cap(i+1)}${silk(i+1)}<b>${nw?SN[i]:H[i][0]}</b><span class="n">${D.win[i]==null?'－':od1(D.win[i])}</span><span class="n"></span></li>`).join('');}md('pre');return;}
    const o=[...s.keys()].filter(i=>!OUT(i)).sort((a,b)=>(FT[a]<=t||FT[b]<=t)?FT[a]-FT[b]:s[b]-s[a]).slice(0,NR),nw=NR===3&&$('trk').clientWidth<900,ky=o.join()+nw;if(ky!==o3){o3=ky;$('t3').innerHTML=o.map(i=>`<li>${cap(i+1)}${silk(i+1)}<b>${nw?SN[i]:H[i][0]}</b><span class="n"></span><span class="n"></span></li>`).join('');}
    [...$('t3').children].forEach((e,q)=>{const h=o[q],[g,w]=e.querySelectorAll('.n'),G=FT[h]<=t?ms(Math.round(ck(FT[h])*10)/10+1e-4):s[h]>=mx-1e-6?'先頭':'+'+Math.max(0,t-when(s[h])).toFixed(1);g.className=G==='先頭'?'n ld':'n';g.textContent=G;w.textContent=v(h).toFixed(1);});
    md(FT[o[0]]<=t?'fin':'run');}
  return {redraw,draw,form,at,ck,when:x=>{if(!M)prep();return when(x);},reset:t=>{M=null;LY={};o3='';tx='';L=t;}};
};
let CUR=null;const trk=mkTrk(()=>CUR||ST.race);
// ---- 映像：先に描いた背景の上に、計算したレースの15頭をその場で描いて走らせる ----
const CUTS=[['00open',-12,-4,1],['a1start',-4,5.5],['a2tele',5.5,12],['a3ride',12,21],['a5crowd',21,26.5],['a4front',26.5,33.5],['a8side',33.5,37.5],['b1wide',37.5,45],['b3ride',45,66],['b2tele',66,73],['c1front',73,80.5],['c3tele',80.5,86.5],['c2ride',86.5,93],['c4front',93,100],['d1str',100,117.5],['d15side',117.5,121.6],['d2goal',121.6,126.4],['d3win',126.4,139]];
const CH=[['スタート',-2.4],['スタンド前',12],['向こう正面',45],['3コーナー',80.5],['最後の直線',100],['ゴール',121.6]];
const film=(()=>{
  const A0=CUTS[0][1],A1=CUTS[CUTS.length-1][2];let L=null,g=null,seed=0,mode='r',wn=-1,ready=null,see=null,CC=[],ci=-2,dur=null,made=false,busy=false,showSub=true,ended=false,hudAt=0,seekT=null;
  const note=s=>{$('load').hidden=!s;$('load').textContent=s||'';},j=u=>fetch(BASE+u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json();}),rnd=()=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%99999999+1;};
  // いちばん起きやすい1〜3着
  const topTri=()=>{let k=0;D.P.forEach((v,i)=>{if(v>D.P[k])k=i;});const a=Math.floor(k/182),q=k%182,b0=Math.floor(q/13),b=b0<a?b0:b0+1;return [a,b,[...Array(N).keys()].filter(i=>i!==a&&i!==b)[q%13]];};
  // 並び順の図のための形（0.1秒ごと）
  const toST=g=>{const st=3,n=Math.floor((g.n-1)/st)+1,s=[],y=[];for(let k=0;k<n;k++){const a=[],b=[];for(let i=0;i<N;i++){a.push(g.S[i*g.n+k*st]*10);b.push(g.Y[i*g.n+k*st]*10);}if((g.out||[]).length){const m=Math.min(...a.filter((_,i)=>!OUT(i)));for(const i of g.out)a[i]=m;}s.push(a);y.push(b);}return {t0:g.t0,dt:g.dt*st,s,y,ck:g.ck};};
  function lines(){CC=SAY.make(g,{view:see,wx:S.wx,go:D.go});ci=-2;if(dur)SOUND.lines(CC).catch(()=>{});}
  function use(sd,m,w){seed=sd;g=GEN.race(sd,Object.assign({go:D.go},m==='t'?{tri:topTri()}:m==='w'?{win:w}:{}));CUR=toST(g);trk.reset(-4);L.setRace(g);lines();made=true;ended=false;$('rs').hidden=true;$('cc').textContent='';$('st').textContent='';}
  let nogl=false;
  function state(k,a){if(k==='err'&&/webgl2/.test(String(a)))nogl=true;if(nogl){note(see?'ページを開き直すと再生できます':'ブラウザの設定で「グラフィック アクセラレーション」をオンにすると再生できます');$('play').textContent='再生';return;}if(k==='load')note('読み込み中…');else if(k==='horses')note('読み込み中…');else if(k==='ready')note('');else if(k==='play'){$('play').textContent='止める';$('big').style.display='none';}else if(k==='stop')$('play').textContent='再生';else if(k==='end')fin();else if(k==='err'){rec(null,String(a||'').slice(0,180));note('再生できません。もう一度押してください');console.error(a);$('play').textContent='再生';}}
  const boot=()=>ready||(ready=(async()=>{const [q,f]=await Promise.all([j('gen.json'),j('forms.json')]);gq=q;q.out=D.out||[];GEN.init(q,D.P);L=LIVE.make({cv:$('rv'),cf:$('cf'),host:$('scr'),base:BASE||'./',cuts:CUTS,snd:SOUND,tick,state});L.sky(S.wx);SOUND.rain(S.wx===2);SAY.init(f);})().catch(e=>{ready=null;throw e;}));
  // 声と馬のデータは、枠入りの映像を流しているあいだに読み込む
  let bg=null;const back=()=>bg||(bg=(async()=>{const p=$('pbar');p.hidden=false;const st=v=>p.firstChild.style.width=(v*100)+'%';await L.horses(v=>st(v*.8));see=RT.eye(L.R.E,CUTS);if(g)lines();const d=await SOUND.loadVoice(BASE+'voice.bin').catch(()=>null);if(d){dur=Object.assign(dur||{},d);SAY.init(SAY.F,dur);if(g)lines();}p.hidden=true;})().catch(e=>{bg=null;$('pbar').hidden=true;if(e&&e.message==='webgl2'){L.stop();state('err','webgl2');}throw e;}));
  async function run(sd,m=mode,w=wn){if(busy)return;busy=true;SOUND.unlock();$('big').style.display='none';for(const b of ['new','again'])$(b).disabled=true;
    try{if(L&&L.isOn())L.stop();if(!L)note('読み込み中…');await boot();if(!SOUND.ok){note('読み込み中…');const [,d]=await Promise.all([SOUND.loadAmb(BASE+'a/amb.mp3',A0).catch(()=>false),SOUND.loadVoice(BASE+'voice0.bin').catch(()=>null)]);if(d){dur=d;SAY.init(SAY.F,dur);}}if(sd!==seed||!made||m!==g._m||w!==g._w){note('計算中…');await new Promise(r=>setTimeout(r,30));use(sd,m,w);g._m=m;g._w=w;}else{ended=false;$('rs').hidden=true;}
      back().catch(()=>{});$('poster').style.display='none';['hudt','hudr'].forEach(k=>$(k).hidden=false);await L.go(seekT??A0);seekT=null;await L.play();}catch(e){console.error(e);note('読み込めません。もう一度押してください');$('big').style.display='';}
    busy=false;for(const b of ['new','again'])$(b).disabled=false;}
  // ---- 着順と、いまの買い目がどうなったか ----
  function fin(){ended=true;$('big').style.display='none';result();}
  function result(){if(!g)return;const o=g.order,ms=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0'),mg=(a,b)=>{const m=(b-a)*16.2/2.4;return m<.06?'ハナ':m<.22?'アタマ':m<.4?'クビ':m<.62?'1/2':m<.9?'3/4':m<9.5?(Math.round(m*2)/2).toString().replace('.5',' 1/2')+'馬身':'大差';};
    const r=o.slice(0,5).map((h,i)=>`<div class="o"><small>${i+1}着</small>${cap(h+1)}<span>${H[h][0]}</span><span class="n">${i?mg(g.gap[i-1],g.gap[i]).replace('馬身',''):ms(g.fin)}</span></div>`).join('');$('rs').innerHTML=`<b>着順</b>${r}<p id="pay1"></p><p id="pay2"></p>`;$('rs').hidden=false;pay();}
  function pay(){if(!ended||!$('pay1')||!M)return;const o=g.order.slice(0,3).map(i=>i+1),x=(k,no)=>{const q=M.get(k,no);return q<0?'－':od1(M.T[q].lo)+'倍';};
    $('pay1').textContent=`単勝 ${x(0,o.slice(0,1))}　馬連 ${x(3,o.slice(0,2))}　馬単 ${x(5,o.slice(0,2))}　3連複 ${x(6,o)}　3連単 ${x(7,o)}`;
    if(!PLAN){$('pay2').textContent='';return;}const B=S.yen-S.yen%100,w=[];let y=0;const u=new Map(PLAN.L.map(t=>[t.q,t.u]));M.hits(o,(t,v)=>{const n=u.get(t);if(n){y+=n*v*100;w.push(M.T[t]);}});$('pay2').innerHTML=`買い目 ${yenf(B)}円 → <strong>${w.length?yenf(y)+'円':'不的中'}</strong>${w.length?`　${w.map(t=>OPT.KIND[t.k]+' '+t.no.join(OPT.SEP[t.k])).join('　')}`:''}`;}
  const rec=()=>{};
  // ---- 画面の表示 ----
  function tick(t,end){trk.draw(t,!end);const n=performance.now();if(n-hudAt<90&&!end)return;hudAt=n;hud(t);}
  function hud(t){if(document.activeElement!==$('seek')||L.isOn())$('seek').value=Math.round((t-A0)*10);const left=Math.max(0,A1-t);$('rem').textContent=Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0');if(!g)return;
    const e=Math.max(0,Math.min(g.fin,g.ck(t)));$('clk').textContent=e<60?e.toFixed(1):Math.floor(e/60)+':'+(e%60).toFixed(1).padStart(4,'0');const mx=Math.max(...trk.at(t).s),rest=Math.min(2000,2000-mx),k1=g.t1,lp=t>k1&&t<k1+8;
    if($('hudl').hidden===lp){$('hudl').hidden=!lp;if(lp)$('hudl').innerHTML=`<span>1000m通過</span> <span class="n">${g.lap.toFixed(1)}</span>秒<small>${paceName(g.lap)}　10年平均 62.7秒</small>`;}
    $('hudr').innerHTML=t<-1.3?'まもなく発走':rest>0?`残り <span class="n" style="font-size:1.5em">${Math.ceil(rest/10)*10}</span>m`:'ゴール';
    let c=-1;for(let i=0;i<CC.length&&CC[i].t<=t;i++)if(t<CC[i].e+.3)c=i;if(c!==ci){ci=c;$('cc').innerHTML=showSub&&c>=0?esc(CC[c].tx).replace(/[、。]/g,'$&<wbr>'):'';}
    if(L.isOn())rec(L.st);if(t>=130.4&&$('rs').hidden)fin();document.querySelectorAll('#chap button').forEach((b,j)=>b.classList.toggle('on',t>=CH[j][1]&&(j===CH.length-1||t<CH[j+1][1])));const s=L.st;$('st').textContent=`No.${seed}${s.fps?`　${Math.round(s.fps)}fps　${s.h}p`:''}${s.soft?'　GPU未使用':''}`;}
  // 全画面：左右に空白が出ないように、少しだけ上下を切って広げる（切るのは全体の2割まで）
  const fit=()=>{const s=$('scr'),f=s.classList.contains('fs');if(!f){s.style.removeProperty('--cw');s.style.removeProperty('--ch');return;}const W=s.clientWidth,Hh=s.clientHeight,c=Math.min(W/16,Hh/9),v=Math.max(W/16,Hh/9),k=Math.min(v,c*1.25);s.style.setProperty('--cw',Math.ceil(k*16)+'px');s.style.setProperty('--ch',Math.ceil(k*9)+'px');};
  const inFull=()=>{const s=$('scr'),k=$('trk'),f=document.fullscreenElement===s||s.classList.contains('full');if(f!==s.classList.contains('fs')){s.classList.toggle('fs',f);if(f)s.append(k);else s.after(k);}fit();trk.redraw();};
  function full(){const s=$('scr');if(document.fullscreenElement){document.exitFullscreen();return;}if(s.classList.contains('full')){s.classList.remove('full','rot');document.body.style.overflow='';inFull();return;}const fake=()=>{s.classList.add('full');s.classList.toggle('rot',innerHeight>innerWidth);document.body.style.overflow='hidden';inFull();};if(s.requestFullscreen)s.requestFullscreen().catch(fake);else fake();}
  const press=()=>{document.querySelectorAll('#wk button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===mode));$('wnm').textContent=mode==='w'?H[wn][0]:'';document.querySelectorAll('#pk button').forEach((b,i)=>b.setAttribute('aria-pressed',mode==='w'&&i===wn));};
  function tops(){const t=topTri(),mp=Math.max(...D.P)/D.P.reduce((a,v)=>a+v,0);$('wt').textContent=t.map(i=>SN[i]).join(' → ');TOP=[t,mp];}
  // 馬場を変えたとき：確率を入れ替える。走らせているときは、その馬場で新しいレースにする
  // 天候を変えたとき：同じレースのまま、空と実況だけを変える
  function sky(){SOUND.rain(S.wx===2);if(!L)return;if(g&&made)lines();L.sky(S.wx);}
  // 馬場を変えたとき：走らせているときは、同じ着順のまま、その馬場の時計で走らせ直す
  let gq=null;function going(){if(L&&made){const on=L.isOn();made=false;if(on)run(seed);else{ended=false;$('rs').hidden=true;$('big').style.display='';}}}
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
  // 15頭を1頭ずつ見る所から使う
  const tool=async step=>{await boot();if(L.isOn())L.stop();const r=await L.horses(step);L.keep();return r;};
  return {init,pay,run,tool,going,sky,isOn:()=>!!(L&&L.isOn()),repaint:()=>L&&L.repaint(),R:()=>L&&L.R,_:()=>({L,g,CC,see,dur,seed})};
})();
// ---- 買い目 ----
const S={v:3,yen:10000,wx:0,wd:-1,go:-1,gd:-1,ax:[],pt:[],row:'t15',ed:{},lk:6,horse:4},YQ=[3000,5000,10000,30000,50000],LK=[6,5,3,4,7];
let ROWS=[],PLAN=null,AXB=[],LN=20,LF=[];
const units=()=>Math.max(1,Math.floor(S.yen/100)),kno=t=>t.k+':'+t.no.join('-'),nos=t=>t.no.map(n=>t.k===2?wak(n):cap(n)).join(t.k===5||t.k===7?'<em>→</em>':''),odds=t=>od1(t.lo)+(t.hi>t.lo?'〜'+od1(t.hi):'');
const edq=id=>{const e=S.ed[id];return e?{add:e.add.map(k=>M.id.get(k)??-1),del:e.del.map(k=>M.id.get(k)??-1)}:null;},edited=id=>{const e=S.ed[id];return !!(e&&e.add.length+e.del.length);};
const P1=v=>`${pct(v,v<.0995?1:0)}<small>%</small>`,yen100=v=>yenf(Math.floor(v/10+1e-6)*10);
function solve(){
  const U=units();if(S.ax.length){const x=OPT.axis(M,S.ax.map(i=>i+1),S.pt.map(i=>i+1));ROWS=x.L;AXB=x.B;}else{ROWS=OPT.rules(M);AXB=[];}
  ROWS.forEach(o=>{const x=OPT.make(M,o,U,edq(o.id));o.r=x.r;o.need=x.need;});if(!ROWS.some(o=>o.id===S.row&&o.r)){const q=ROWS.find(o=>o.r);S.row=q?q.id:'';}
  LF=LF.filter(x=>x<=M.N);draw();
}
const cur=()=>ROWS.find(o=>o.id===S.row);
// 自分で組を入れる・外す
function flip(q){const o=cur();if(!o)return;const t=M.T[q],k=kno(t),e=S.ed[o.id]||(S.ed[o.id]={add:[],del:[]}),base=o.part.includes(q),rm=(a,x)=>{const i=a.indexOf(x);if(i>=0)a.splice(i,1);return i>=0;};
  if(base){if(!rm(e.del,k))e.del.push(k);}else if(!rm(e.add,k))e.add.push(k);if(!e.add.length&&!e.del.length)delete S.ed[o.id];solve();}
function draw(){
  const B=units()*100,o=cur();PLAN=o&&o.r;sync();film.pay();
  // くらべる表
  const past=!S.ax.length,ok=ROWS.filter(q=>q.r),top=f=>ok.reduce((a,q)=>a&&f(a)>=f(q)?a:q,null),t1=top(q=>q.r.p),t2=past?top(q=>q.past?D.past.row[q.past].rec:0):null;
  $('res').innerHTML=`<table class="wy"><thead><tr><th>買い方</th><th>的中率</th><th>払戻</th><th>${past?'過去の<br>回収率':'回収率'}</th></tr></thead>`+ROWS.map((q,i)=>{const r=q.r,on=q.id===S.row,tg=[q===t1?'的中率1位':'',q===t2?'過去の回収率1位':'',edited(q.id)?'変更あり':''].filter(Boolean).map(x=>`<i class="tg">${x}</i>`).join('');return r?`<tbody data-i="${i}" class="${on?'on':''}"><tr><td><button aria-pressed="${on}"><b>${q.name}</b> <span class="pn">${r.n}点</span></button></td><td class="n">${P1(r.p)}</td><td class="n">${yen100(r.min*B)}${r.max*B-r.min*B>=100?'':'<i>円</i>'}</td><td class="n">${past?P1(D.past.row[q.past].rec):P1(r.ev)}</td></tr><tr class="f"><td colspan="2">${q.form}</td><td>${r.max*B-r.min*B>=100?`〜${yen100(r.max*B)}円`:''}</td><td></td></tr>${tg?`<tr class="f"><td colspan="4">${tg}</td></tr>`:''}</tbody>`:`<tbody class="no"><tr><td><b>${q.name}</b> ${q.need}点</td><td colspan="3">${yenf(q.need*100)}円から</td></tr><tr class="f"><td colspan="4">${q.form}</td></tr></tbody>`;}).join('')+'</table>';
  $('note').textContent=past?(M.T[M.by[0][0]].lo>=2.05?'1番人気が2倍を超えているので、過去の回収率は当てはまらない':`過去＝1番人気が2倍以下、11頭以上の大井と交流重賞${D.past.n}レース`):'';
  panel(o,B);list();save();
}
// 選んだ買い方の中身
function panel(o,B){
  if(!o||!o.r){$('bh').textContent='買い目';$('bb').innerHTML='<p>この予算で買える買い方がない。</p>';return;}
  const r=o.r,h=past=>past?D.past.row[past]:null,z=h(o.past),f=M.pop[0],ks=[...new Set(r.L.map(t=>t.k))].sort((a,b)=>b-a===0?0:a===6?-1:b===6?1:a-b),e=S.ed[o.id];
  $('bh').innerHTML=`${o.name}<small>${r.n}点　${yenf(B)}円</small>`;
  const st=(l,v,s)=>`<div><dt>${l}</dt><dd>${v}${s?`<small>${s}</small>`:''}</dd></div>`;
  let x=`<dl class="kp">${st('的中率',pct(r.p,1),'%')}${st('元が取れる',pct(r.back,1),'%')}${st('最低の払戻',yen100(r.min*B),'円')}${st('最高の払戻',yen100(r.max*B),'円')}</dl>`;
  if(z){const q=D.past.near,v=q.row[o.past];x+=`<p class="s pz">${D.fc&&!OD?'':`<span>人気の割れ方が近い${q.n}レース　的中${pct(v.hit)}%　元が取れた${pct(v.back)}%　最長${v.run}連敗</span>`}<span>過去${D.past.n}レースの回収率${pct(z.rec)}%</span></p>`;}
  for(const k of ks){const L=r.L.filter(t=>t.k===k).sort((a,b)=>a.lo-b.lo),y=L.reduce((s,t)=>s+t.u,0)*100;x+=`<table class="bt"><caption>${OPT.KIND[k]}<span>${L.length}点　${yenf(y)}円</span></caption><thead><tr><th>組</th><th>オッズ</th><th>金額</th><th>払戻</th><th></th></tr></thead><tbody>${L.map(t=>`<tr><td class="nos">${nos(t)}</td><td class="n">${odds(t)}</td><td class="n y">${yenf(t.u*100)}</td><td class="n">${yen100(t.u*100*t.lo)}</td><td><button data-q="${t.q}" aria-label="外す">外す</button></td></tr>`).join('')}</tbody></table>`;}
  if(e&&edited(o.id)){const g=k=>{const q=M.id.get(k);return q===undefined?'':`<span class="nos">${OPT.KIND[M.T[q].k]} ${nos(M.T[q])}</span>`;},b0=OPT.make(M,o,units(),null).r;x+=`<div class="edt">${e.add.length?`<p>入れた ${e.add.map(g).join(' ')}</p>`:''}${e.del.length?`<p>外した ${e.del.map(g).join(' ')}</p>`:''}${b0?`<p class="n2">的中率 ${pct(b0.p,1)}→${pct(r.p,1)}%　元が取れる ${pct(b0.back,1)}→${pct(r.back,1)}%　最低の払戻 ${yen100(b0.min*B)}→${yen100(r.min*B)}円</p>`:''}<button id="bun">元に戻す</button></div>`;}
  // 前に出した買い目とのちがい（オッズが動いて入れ替わった組）
  const pv=D.prev&&D.prev.row&&D.prev.row[o.id];if(pv&&!edited(o.id)){const now=new Set(r.L.map(kno)),old=new Set(pv),dn=pv.filter(k=>!now.has(k)),up=[...now].filter(k=>!old.has(k)),g=k=>{const q=M.id.get(k);if(q===undefined)return '';const t=M.T[q];return `<span class="nos">${OPT.KIND[t.k]} ${nos(t)} <small>${t.rk}番人気 ${odds(t)}倍</small></span>`;};if(dn.length||up.length)x+=`<div class="edt"><p><b>${D.prev.at}とのちがい</b></p>${dn.length?`<p>消えた ${dn.map(g).join(' ')}</p>`:''}${up.length?`<p>増えた ${up.map(g).join(' ')}</p>`:''}</div>`;}
  // 1番人気の着順ごと
  const nm=r.sc.map(([a,b],i)=>`<tr><td>${cap(f)} ${['1着','2・3着','4着以下'][i]}</td><td class="n">${P1(a)}</td><td class="n">${P1(b)}</td></tr>`).join('');x+=`<table class="bt sc"><caption>1番人気の着順ごと</caption><thead><tr><th></th><th>起きる確率</th><th>的中率</th></tr></thead><tbody>${nm}</tbody></table>`;
  // 抜けている組：来やすい順
  const have=new Set(r.L.map(t=>t.q)),k0=ks.includes(6)?6:ks[0],ns=M.by[k0].filter(q=>!have.has(q)).sort((a,b)=>M.T[b].p-M.T[a].p).slice(0,5);
  if(ns.length&&k0!==0&&k0!==1){x+=`<table class="bt mi"><caption>抜けている組<span>${OPT.KIND[k0]}　来やすい順</span></caption><thead><tr><th>組</th><th>オッズ</th><th>確率</th><th>入れると</th><th></th></tr></thead><tbody>${ns.map(q=>{const t=M.T[q],ed=edq(o.id)||{add:[],del:[]},w=OPT.make(M,o,units(),o.part.includes(q)?{add:ed.add,del:ed.del.filter(z=>z!==q)}:{add:[...ed.add,q],del:ed.del}).r;return `<tr><td class="nos">${nos(t)}</td><td class="n">${odds(t)}</td><td class="n">${P1(t.p)}</td><td class="ef">${w?`<span>的中 <b class="n">${pct(w.p,1)}</b>%</span><span>元 <b class="n">${pct(w.back,1)}</b>%</span>`:'予算が足りない'}</td><td><button data-q="${q}" aria-label="入れる">入れる</button></td></tr>`;}).join('')}</tbody></table>`;}
  x+=`<div class="act"><button id="cp">買い目をコピー</button><output id="cpo"></output></div>`;$('bb').innerHTML=x;
  $('cp').onclick=async()=>{const s=`東京大賞典 大井9R 合計${yenf(B)}円\n`+ks.map(k=>`${OPT.KIND[k]}\n`+r.L.filter(t=>t.k===k).sort((a,b)=>a.lo-b.lo).map(t=>`${t.no.join(OPT.SEP[k])} ${yenf(t.u*100)}円`).join('\n')).join('\n');try{await navigator.clipboard.writeText(s);$('cpo').textContent='コピーしました';}catch(e){$('cpo').textContent='コピーできませんでした';}};
  const u=$('bun');if(u)u.onclick=()=>{delete S.ed[o.id];solve();};
}
// 全部の組：人気の順。過去の回収率は人気の帯ごと
function list(){
  const k=S.lk,A=M.by[k].filter(q=>LF.every(x=>M.T[q].no.includes(k===2?M.fr[x-1]:x))),have=new Map((PLAN?PLAN.L:[]).map(t=>[t.q,t.u])),bd=D.past.band[OPT.KIND[k]]||[],full=!LF.length;
  document.querySelectorAll('#lk button').forEach((b,i)=>b.setAttribute('aria-pressed',LK[i]===k));document.querySelectorAll('#lf button').forEach((b,i)=>b.setAttribute('aria-pressed',LF.includes(i+1)));
  let h='',c=-1;A.slice(0,LN).forEach(q=>{const t=M.T[q];if(full&&!S.ax.length){const b=bd.findIndex(([a,z])=>t.rk>=a&&t.rk<=z);if(b>=0&&b!==c){c=b;h+=`<tr class="bd"><td colspan="5">${bd[b][0]}〜${bd[b][1]}番人気<span>過去の回収率 <b class="n">${pct(bd[b][3])}</b>%</span></td></tr>`;}}
    const u=have.get(q);h+=`<tr class="${u?'in':''}"><td class="n rk">${t.rk}</td><td class="nos">${nos(t)}</td><td class="n">${odds(t)}</td><td class="n">${t.p<.0005?'<small>0.1%未満</small>':P1(t.p)}</td><td>${u?`<button data-q="${q}" class="on" aria-label="外す">${yenf(u*100)}円</button>`:`<button data-q="${q}" aria-label="入れる">入れる</button>`}</td></tr>`;});
  $('lb').innerHTML=`<table class="bt al"><thead><tr><th>人気</th><th>組</th><th>オッズ</th><th>確率</th><th>買い目</th></tr></thead><tbody>${h}</tbody></table>`;$('ln').textContent=`${A.length.toLocaleString('ja-JP')}通り`;$('lm').hidden=A.length<=LN;$('lm').textContent=`あと${(A.length-LN).toLocaleString('ja-JP')}通り`;
}
function setAx(i){S.ax=S.ax.includes(i)?S.ax.filter(x=>x!==i):S.ax.length<6?[...S.ax,i].sort((a,b)=>a-b):S.ax;S.pt=S.ax.length?S.pt.filter(x=>!S.ax.includes(x)):[];for(const k in S.ed)if(k[0]==='x')delete S.ed[k];solve();}
function setPt(i){if(S.ax.includes(i))return;S.pt=S.pt.includes(i)?S.pt.filter(x=>x!==i):[...S.pt,i].sort((a,b)=>a-b);solve();}
const dt=()=>{const m=/(\d+)-(\d+)-(\d+) (\d+):(\d+)/.exec(D.at);return m?`${+m[2]}月${+m[3]}日 ${+m[4]}時${m[5]}分`:'';};
function sync(){
  const press=(id,f)=>document.querySelectorAll('#'+id+' button').forEach((b,i)=>b.setAttribute('aria-pressed',!!f(i)));
  press('yq',i=>YQ[i]===S.yen);press('ax',i=>S.ax.includes(i));press('pt',i=>S.pt.includes(i)||(!S.pt.length&&AXB.includes(i+1)));const A=S.ax.length>0;$('ptw').hidden=!A;$('ptn').textContent=S.pt.length?S.pt.length+'頭':'自動';$('ptc').hidden=!S.pt.length;[...$('pt').children].forEach((b,i)=>b.disabled=S.ax.includes(i));$('axc').hidden=!A;$('axn').textContent=S.ax.map(i=>S.ax.length>2?SN[i]:H[i][0]).join('・');
}
// 票が少ないうちは、買い目を予想オッズといまのオッズで切りかえる（1 予想、0 いま）
let OD=0;const book=()=>OPT.build(OD&&D.fc?{...D,...D.fc}:D);
function odt(){const f=!!D.fc;$('odt').className=f?'seg':'s';if(f)$('odt').innerHTML=`<button aria-pressed="${OD===1}">予想オッズ</button><button aria-pressed="${OD===0}">${dt()}</button>`;else $('odt').textContent=D.est?'予想オッズ':`オッズ ${dt()}`;}
function buyInit(){
  odt();$('odt').onclick=e=>{const k=[...$('odt').children].indexOf(e.target.closest('button'));if(k<0||!D.fc||OD===1-k)return;OD=1-k;M=book();odt();solve();};
  $('yq').innerHTML=YQ.map(v=>`<button>${v>=10000?v/10000+'万':yenf(v)}円</button>`).join('');$('yq').onclick=e=>{const k=[...$('yq').children].indexOf(e.target.closest('button'));if(k<0)return;S.yen=YQ[k];$('yen').value=yenf(S.yen);solve();};
  const chips=H.map((h,i)=>`<button aria-label="${h[0]}">${cap(i+1)}</button>`).join('');for(const id of ['ax','pt','lf'])$(id).innerHTML=chips;const on=(id,f)=>$(id).onclick=e=>{const k=[...$(id).children].indexOf(e.target.closest('button'));if(k>=0)f(k);};on('ax',setAx);on('pt',setPt);on('lf',k=>{LF=LF.includes(k+1)?LF.filter(x=>x!==k+1):LF.length<(S.lk>5?3:2)?[...LF,k+1]:LF;LN=20;list();});
  $('axc').onclick=()=>{S.ax=[];S.pt=[];solve();};$('ptc').onclick=()=>{S.pt=[];solve();};
  $('lk').innerHTML=LK.map(k=>`<button>${OPT.KIND[k]}</button>`).join('');on('lk',i=>{S.lk=LK[i];if(LF.length>(S.lk>5?3:2))LF=[];LN=20;list();save();});$('lm').onclick=()=>{LN+=LN<60?40:100;list();};
  $('res').onclick=e=>{const r=e.target.closest('tbody[data-i]');if(!r)return;S.row=ROWS[+r.dataset.i].id;draw();const y=$('bp').getBoundingClientRect();if(y.top<0||y.top>innerHeight*.5)$('bp').scrollIntoView({behavior:'smooth',block:'start'});};
  for(const id of ['bb','lb'])$(id).addEventListener('click',e=>{const b=e.target.closest('button[data-q]');if(!b)return;const y=b.getBoundingClientRect().top,q=b.dataset.q;flip(+q);const n=id==='lb'&&$('lb').querySelector(`button[data-q="${q}"]`);if(n)scrollBy(0,n.getBoundingClientRect().top-y);});
  let tm;$('yen').oninput=()=>{const v=parseInt($('yen').value.normalize('NFKC').replace(/[^\d]/g,''),10);if(v>=100){S.yen=Math.min(v,1000000);clearTimeout(tm);tm=setTimeout(solve,350);}};$('yen').onblur=()=>{$('yen').value=yenf(S.yen);};
}
// ---- 15頭 ----
let rank;
function horses(){
  rank=[...D.p1.keys()].sort((a,b)=>D.p1[b]-D.p1[a]);const mk=i=>['◎','○','▲','△','△','△'][rank.indexOf(i)]||'';
  $('ba').innerHTML=H.map((h,i)=>`<button data-i="${i}" aria-pressed="${i===S.horse}" aria-label="${i+1}番 ${h[0]}"><span class="f" style="background:${FC[FR[i]-1][0]};color:${FC[FR[i]-1][1]}">${i+1}</span><span class="m">${mk(i)}</span><span class="v">${h[0]}</span><span class="j">${h[1]}</span><span class="n">${D.win[i]==null?'取消':od1(D.win[i])}</span><small>単勝</small><span class="n" style="color:var(--red)">${pct(D.p1[i],D.p1[i]<.1?1:0)}%</span><small>勝率</small></button>`).join('');
  $('ba').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.horse=+b.dataset.i;pick();};
  if(!horses.ok){horses.ok=true;solo.init();}
  $('hs1').onclick=()=>{run=0;pick();solo.open();};$('hs2').onclick=()=>{run=1;pick();solo.open();};pick();
}
let run=0;
const TURN='<svg viewBox="0 0 44 24" width="44" height="24" role="img" aria-label="左右に回せる" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9c0 4.500 8 8 18 8s18-3.500 18-8"/><path d="M1 13l3-5 4.500 3.500M43 13l-3-5-4.500 3.500"/></svg>';
const PNH=125/180;
// ---- 1頭ずつ、好きな向きから見る（レースと同じ道具でその場で描く） ----
const solo=(()=>{let R=null,on=false,raf=0,th=.47,vel=0,t0=0,last=0,busy=false,bg=null,drag=null,seen=false;const cv=()=>$('h3');
  // まわりの景色（馬の立っている場所から見たぐるりの絵）
  const around=()=>bg||(bg=new Promise((r,j)=>{const i=new Image();i.onload=()=>{const c=RT.tr(1080,9);R.pano(i,[c[0],c[1],c[2]],1.6,30,0,PNH);r();};i.onerror=()=>{bg=null;j(new Error('背景'));};i.src=BASE+'t/pn.jpg';}));
  function draw(t){const c=RT.tr(1080,9),b=c[3]+.75,d=run?6.1:5.5,T=[c[0],c[1],c[2]+(run?1.3:1.16)],C=[c[0]+Math.cos(b)*d,c[1]+Math.sin(b)*d,c[2]+1.5];if(R.Q.w<1920&&!film._().L.st.soft){R.Q.w=1920;R.Q.h=1080;R.targets();}R.Q.lod=0;R.draw(RT.solo(S.horse,!!run,-th),{n:'solo',wb:'6500'},t*30,null,{grass:.05,eye:[...C,...T,31,.95]});const f=$('rv');cv().getContext('2d').drawImage(f,f.width/8,0,f.width*.75,f.height,0,0,cv().width,cv().height);}
  function tick(ts){if(!on)return;if(film.R()!==R){on=false;open();return;}raf=requestAnimationFrame(tick);if(ts-last<10)return;const dt=Math.min(.1,(ts-last)/1000);last=ts;if(drag===null){th+=vel*dt;vel*=Math.pow(.12,dt);}if(!run&&drag===null&&Math.abs(vel)<.01){if(!dirty)return;}dirty=false;draw((ts-t0)/1000);}
  let dirty=true;const redraw=()=>{dirty=true;};
  async function open(){if(on||busy)return;busy=true;const tip=$('ht');tip.hidden=false;tip.textContent='読み込み中…';try{const q=await film.tool(v=>{tip.textContent=`読み込み中… ${Math.round(v*100)}%`;});if(q!==R){R=q;bg=null;}await around();on=true;t0=last=performance.now();dirty=true;draw(0);cv().hidden=false;$('hi').hidden=true;tip.innerHTML=TURN;raf=requestAnimationFrame(tick);}catch(e){console.error(e);tip.textContent='読み込めません。もう一度押してください';}busy=false;}
  function close(){if(!on)return;on=false;cancelAnimationFrame(raf);film.repaint();}
  function init(){const v=$('hv');v.onpointerdown=e=>{if(e.target.closest('button'))return;drag={x:e.clientX,th,t:performance.now(),lx:e.clientX};vel=0;v.setPointerCapture(e.pointerId);if(!on)open();};v.onpointermove=e=>{if(!drag)return;const k=Math.PI*1.5/v.clientWidth;th=drag.th+(e.clientX-drag.x)*k;const n=performance.now();vel=(e.clientX-drag.lx)*k/Math.max(.008,(n-drag.t)/1000)*.6+vel*.4;drag.lx=e.clientX;drag.t=n;redraw();};v.onpointerup=v.onpointercancel=()=>{if(drag&&performance.now()-drag.t>90)vel=0;drag=null;redraw();};
    new IntersectionObserver(([e])=>{if(!e.isIntersecting)close();else if(R&&seen&&!film.isOn())open();},{threshold:.05}).observe(v);}
  return {init,open:()=>{seen=true;return open();},close,redraw,get on(){return on;},get ready(){return !!R;}};
})();
function pick(){
  const i=S.horse,h=H[i],k=String(i+1).padStart(2,'0');document.querySelectorAll('#ba button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('hs1').setAttribute('aria-pressed',!run);$('hs2').setAttribute('aria-pressed',!!run);
  if(solo.on)solo.redraw();else{$('hi').src=BASE+`h/${k}_03.webp`;$('hi').alt=h[0]+'の立ち姿';$('hi').hidden=false;$('h3').hidden=true;if(!solo.ready)$('ht').innerHTML=TURN;}
  const w=(D.hw[i]||'').trim();
  const o0=D.win0&&D.win0[i],o1=D.win[i],q=o0&&o1?o0/o1:1,mv=o0&&o1?`<small class="pv">前夜 ${od1(o0)}</small>`:'';
  $('hx').innerHTML=`<h3>${cap(i+1)} ${h[0]}</h3><p class="s" style="margin:0">${h[2]}・${h[3]}kg・${h[1]}騎手${w?'・馬体重'+esc(w):''}</p>${ped(i)}<dl><div><dt>勝率</dt><dd style="color:var(--red)">${pct(D.p1[i],D.p1[i]<.1?1:0)}<small>%</small></dd></div><div><dt>連対率</dt><dd>${pct(D.p1[i]+D.p2[i],D.p1[i]+D.p2[i]<.1?1:0)}<small>%</small></dd></div><div><dt>複勝率</dt><dd>${pct(D.p3[i],D.p3[i]<.1?1:0)}<small>%</small></dd></div><div><dt>単勝</dt><dd>${D.win[i]==null?'－':od1(D.win[i])}<small>倍</small>${mv}</dd></div><div><dt>1コーナー</dt><dd>${D.c1[i].toFixed(0)}<small>番手</small></dd></div><div><dt>4コーナー</dt><dd>${D.c4[i].toFixed(0)}<small>番手</small></dd></div></dl>${past(i)}<p class="pm"><b>○</b><span>${h[4]}</span><b>×</b><span>${h[5]}</span></p>`;save();
}
// ---- 展開 ----
let ro1=null,FW=-1,TOP=null;
function flow(){
  // FW: 勝ち馬を選んだときは、その馬が勝つレースだけの展開
  const q=FW>=0&&FL?FL[FW]:null,L=ST.lanes.map((l,k)=>q?{n:l.n,s:q.l[k][0],y:q.l[k][1],h:q.l[k][0].indexOf(Math.max(...q.l[k][0]))}:l),sum=(a,b,c)=>a.slice(b,c).reduce((z,x)=>z+x,0);
  document.querySelectorAll('#wf button').forEach((b,i)=>b.setAttribute('aria-pressed',i===FW+1));
  const [t,mp]=q?[q.t,q.p]:TOP;$('tp').innerHTML=`<span>${q?H[FW][0]+'が勝つとき':'最有力'}</span>${t.map(i=>cap(i+1)).join('<em>→</em>')}<b class="n">${pct(mp,mp<.001?2:1)}%</b>`;
  $('lanes').innerHTML=L.map((l,k)=>`<div class="lane"><h3>${l.n}<span>${k===3?'1着':'先頭'} ${H[l.h][0]}</span></h3><canvas role="img" aria-label="${l.n}の隊列"></canvas></div>`).join('');
  const T=L.map(l=>mkTrk(()=>({t0:-2,dt:1,s:Array(4).fill(l.s.map(v=>v*10)),y:Array(4).fill(l.y.map(v=>v*10))}))),lay=()=>document.querySelectorAll('#lanes canvas').forEach((e,k)=>T[k].form(e,L[k].s,L[k].y,1,0));lay();if(ro1)ro1.disconnect();ro1=new ResizeObserver(lay);ro1.observe($('lanes'));document.fonts?.ready.then(lay);
  const ld=q?q.ld:[...D.lead4.keys()].sort((a,b)=>D.lead4[b]-D.lead4[a]).slice(0,5).map(i=>[i,D.lead4[i]]),pc=q?q.pc:D.pace,w4=q?q.w4:[sum(D.w4,0,5),sum(D.w4,5,10),sum(D.w4,10)],b=(l,v,m)=>`<div class="bar"><span>${l}</span><span><i style="width:${100*v/m}%"></i></span><span class="n">${pct(v)}%</span></div>`;
  $('ld').innerHTML=ld.map(([i,v])=>b(cap(i+1)+H[i][0],v,ld[0][1])).join('');
  $('pc').innerHTML=[['速め',pc[2]],['ふつう',pc[1]],['遅め',pc[0]]].map(([l,v])=>b(l,v,Math.max(...pc))).join('')+`<h3 style="margin-top:22px">${q?H[FW][0]:'勝ち馬'}の4コーナーの位置</h3>`+[['1〜5番手',w4[0]],['6〜10番手',w4[1]],['11番手以下',w4[2]]].map(([l,v])=>b(l,v,Math.max(...w4))).join('');
}
// ---- 血統と直近3走 ----
const ped=i=>{const q=HX&&HX[i];return q?`<p class="pd"><span><small>父</small>${esc(q.ped[0])}</span><span><small>母</small>${esc(q.ped[1])}</span><span><small>母の父</small>${esc(q.ped[2])}</span></p>`:'';};
const past=i=>{const q=HX&&HX[i];return q?`<h4>近3走</h4><ol class="rc">${q.rc.map(r=>{const f=r[8];return `<li><span class="f${f==='1'?' f1':f==='2'?' f2':f==='3'?' f3':''}">${/^\d+$/.test(f)?`${f}<small>着</small>`:esc(f)}</span><div><p><b>${esc(r[2])}</b>${r[3]?` <small>${r[3]}</small>`:''}<span class="dy">${r[0]} ${esc(r[1])}</span></p><p>${r[4]} ${r[5]}　${r[7]?r[7]+'番人気':''}${r[6]?`<small>／${r[6]}頭</small>`:''}　${esc(r[13])}</p>${r[9]||r[11]||r[14]?`<p class="s rx">${[r[9]&&r[9]+(r[10]?`（${r[10]}）`:''),r[11],r[12]&&'上り'+r[12],r[14]&&(f==='1'?'2着 ':'1着 ')+esc(r[14])].filter(Boolean).map(q=>`<span>${q}</span>`).join('')}</p>`:''}</div></li>`;}).join('')}</ol>`:'';};
// ---- 回数と勝率 ----
let ro2=null;
const clampY=v=>Math.max(15,Math.ceil(v/5)*5);
function conv(){
  const o=byWin().slice(0,6),C=ST.conv,CO=['var(--red)','light-dark(#12110f,#f1eee5)','light-dark(#1f56c4,#7fa6ff)','light-dark(#0f7a33,#5fd08a)','light-dark(#b35c00,#ffae5c)','light-dark(#8a2f66,#f3a0c2)'],cols=o.map((_,k)=>CO[k]);
  // 横：10回から1万回までは、けたごとに同じ幅（はじめほど広い）。そこから10億回までは右端に縮める。縦：30回目より後のぶれが入る幅
  const f=C[C.length-1],mx=Math.max(...o.map(i=>f[i+1])),pk=Math.max(...C.filter(c=>c[0]>=30).map(c=>Math.max(...o.map(i=>c[i+1])))),Y=clampY(Math.max(mx*1.04,Math.min(pk+1,mx*1.75))),st=Y>30?10:5,YT=Array.from({length:Math.floor(Y/st)+1},(_,k)=>k*st),nE=f[0],V0=10,VM=1e4,D0=C.filter(c=>c[0]>=V0);
  const draw=()=>{const s=$('cv'),W=s.clientWidth,Ht=s.clientHeight,sm=W<520,l=30,r=sm?Math.min(140,W*.385):Math.min(204,W*.32),t=10,b=30,w=W-l-r,m=w*.88,lg=Math.log10,lx=v=>v<=VM?l+m*(lg(v)-lg(V0))/(lg(VM)-lg(V0)):l+m+(w-m)*(lg(v)-lg(VM))/(lg(nE)-lg(VM)),ly=v=>t+(1-v/Y)*(Ht-t-b);
    let h=`<clipPath id="cvc"><rect x="${l}" y="${t-3}" width="${Math.max(1,w+3)}" height="${Math.max(1,Ht-t-b+6)}"/></clipPath>`;for(const y of YT)h+=`<line x1="${l}" x2="${W-r}" y1="${ly(y)}" y2="${ly(y)}" stroke="var(--line)" stroke-opacity=".22"/><text class="ax" x="${l-6}" y="${ly(y)+4}" text-anchor="end">${y}</text>`;
    for(const v of [100,...(sm?[]:[250]),1000,VM])h+=`<line x1="${lx(v)}" x2="${lx(v)}" y1="${t}" y2="${Ht-b}" stroke="var(--line)" stroke-opacity=".28" stroke-dasharray="2 5"/>`;
    for(const [x,n,a] of [[V0,'10回','start'],[100,'100','middle'],...(sm?[]:[[250,'250','middle']]),[1000,'1,000','middle'],[VM,'1万',sm?'end':'middle'],[nE,oku(nE).replace('回',''),sm?'start':'middle']])h+=`<text class="ax" x="${lx(x)-(sm&&x===nE?14:0)}" y="${Ht-8}" text-anchor="${a}">${n}</text>`;
    let py=-99;const L=o.map((i,k)=>({i,k,y:ly(f[i+1])})).sort((a,b)=>a.y-b.y);L.forEach(q=>{q.y=Math.max(q.y,py+19);py=q.y;});const ov=Math.max(0,py-(Ht-b));if(ov)for(let z=L.length-1,lim=Ht-b;z>=0;z--){L[z].y=Math.min(L[z].y,lim);lim=L[z].y-19;}
    for(const {i,k,y} of L)h+=`<path d="${D0.map((c,j)=>(j?'L':'M')+lx(c[0]).toFixed(1)+' '+ly(c[i+1]).toFixed(1)).join('')}" clip-path="url(#cvc)" stroke="${cols[k]}"/><text x="${W-r+8}" y="${y+5}" style="fill:${cols[k]}">${f[i+1].toFixed(1)}% <tspan style="font-family:'Noto Sans JP',sans-serif;font-size:13px">${sm?SN[i]:H[i][0]}</tspan></text>`;s.innerHTML=h;};draw();if(ro2)ro2.disconnect();ro2=new ResizeObserver(draw);ro2.observe($('cv'));
}
// ---- 馬場 ----
function setWx(k,first){S.wx=k;$('poster').src=BASE+['a/poster.jpg?v=12281240','a/poster1.jpg?v=12281240','a/poster2.jpg?v=12281240'][k];document.querySelectorAll('#ws button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));if(first)return;film.sky();save();}
function setGo(k,first){D.go=k;document.querySelectorAll('#gs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));if(first)return;S.go=k;film.going();save();}
// ---- 入力を残す ----
const save=()=>{const s={...S};try{localStorage.setItem('tds26',JSON.stringify(s));}catch(e){}};
function boot(d){let s=d&&d.yen?d:null;if(!s)try{s=JSON.parse(localStorage.getItem('tds26'));}catch(e){}if(s&&s.yen>=100&&(s.v===S.v||s.v===2)){const n=s.v===2;for(const k in S)if(s[k]!==undefined&&!(n&&(k==='v'||k==='row')))S[k]=s[k];}$('yen').value=yenf(S.yen);
  Promise.all(['data.json','static.json','horses.json','flow.json'].map(u=>fetch(BASE+u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}))).then(([a,b,c,f])=>{D=a;ST=b;HX=c;FL=f;OD=D.fc?1:0;M=book();$('wf').innerHTML='<button>全体</button>'+H.map((h,i)=>`<button aria-label="${h[0]}">${cap(i+1)}</button>`).join('');$('wf').onclick=e=>{const k=[...$('wf').children].indexOf(e.target.closest('button'));if(k>=0&&k-1!==FW){FW=k-1;flow();}};
    const g0=S.go>=0&&S.go<4&&S.gd===D.go?S.go:D.go;S.gd=D.go;setGo(g0,true);$('gs').onclick=e=>{const k=[...$('gs').children].indexOf(e.target.closest('button'));if(k>=0&&k!==D.go)setGo(k);};{const w=D.wx||0,k=S.wx>=0&&S.wx<3&&S.wd===w?S.wx:w;S.wd=w;setWx(D.nw?0:k,true);$('wxb').hidden=!!D.nw;}$('ws').onclick=e=>{const k=[...$('ws').children].indexOf(e.target.closest('button'));if(k>=0&&k!==S.wx)setWx(k);};
    result();film.init();buyInit();horses();flow();conv();solve();}).catch(e=>{$('res').innerHTML='<p>数字を読み込めなかった。ページを開き直すと直ることがある。</p>';console.error(e);});}
boot({});
}
