'use strict';
// 馬と騎手をその場で描いて、先に描いてある背景の映像に重ねる
const RT=(()=>{
// カメラが馬と並んで走る場面
const RIDE={a3ride:1,b3ride:1,c2ride:1},NH=15,DIST=2000,LAP=1600;
const PI=Math.PI,SUN=(()=>{const e=8.5*PI/180;return [Math.cos(e)*Math.cos(e),Math.cos(e)*Math.sin(e),Math.sin(e)];})();
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
const TY={int16:Int16Array,int8:Int8Array,uint8:Uint8Array,uint16:Uint16Array,uint32:Uint32Array,float32:Float32Array,float16:Uint16Array};
function unpack(b){const d=new DataView(b),n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n))),o=8+n;return {h,g:k=>{const [p,s,t]=h[k];return new TY[t](b,o+p,s.reduce((a,x)=>a*x,1));}};}

// ---- コースの形 ----
let K_=null;
const gz=()=>0;                                             // 大井は平ら
function tr(c,v){const n=K_.length/4,f=clamp(c+160,0,n-1.001),i=Math.floor(f),u=f-i,q=j=>K_[i*4+j]*(1-u)+K_[i*4+4+j]*u;let tx=q(2),ty=q(3);const l=Math.hypot(tx,ty);tx/=l;ty/=l;const X=q(0)-ty*v,Y=q(1)+tx*v;return [X,Y,gz(X,Y),Math.atan2(ty,tx),Math.atan2(gz(X+tx*2,Y+ty*2)-gz(X-tx*2,Y-ty*2),4)];}
let CV=null;
function curva(c){if(!CV){const n=2400,k=new Float32Array(n);for(let i=0;i<n;i++){const a=tr(i-14,0)[3],b=tr(i-6,0)[3];k[i]=(((a-b+PI)%(2*PI)+2*PI)%(2*PI)-PI)/8;}CV=new Float32Array(n);let s=0;for(let i=-20;i<=20;i++)s+=k[clamp(i,0,n-1)];for(let i=0;i<n;i++){CV[i]=s/41;s+=k[Math.min(n-1,i+21)]-k[Math.max(0,i-20)];}}const f=clamp(c+10,0,CV.length-1.001),i=Math.floor(f);return CV[i]+(CV[i+1]-CV[i])*(f-i);}

// ---- 1レースぶんの動き。S,Y: 16×n（t0から dt きざみ） ----
const GOPEN=-1.32,STRIDE=7.08,PUSH=[450,460,440,460,400,480,440,430,460,470,440,520,460,420,470],
 WHIP={},PH0=[0.250824,0.946753,0.18932,0.179291,0.349889,0.230541,0.670446,0.115079,0.896309,0.85813,0.002827,0.541466,0.106851,0.257955,0.416896];
class Race{
 constructor(S,Y,n,t0=-4,dt=1/30,o={}){Object.assign(this,{S,Y,n,t0,dt});this.push=o.push||PUSH;this.out=o.out||[];this.whip=o.whip||WHIP;const V=this.V=new Float32Array(NH*n),W=this.VY=new Float32Array(NH*n),P=this.P=new Float64Array(NH*n);
  for(let h=0;h<NH;h++){const a=h*n;for(let i=0;i<n;i++){const p=Math.max(0,i-1),q=Math.min(n-1,i+1);V[a+i]=(S[a+q]-S[a+p])/((q-p)*dt);W[a+i]=(Y[a+q]-Y[a+p])/((q-p)*dt);}let c=0;for(let i=0;i<n;i++){const L=STRIDE*Math.pow(clamp(V[a+i]/15.2,.30,1),.55);c+=Math.max(V[a+i],0)/L*dt;P[a+i]=c;}const z=this.at(P,h,-1.3);for(let i=0;i<n;i++)P[a+i]-=z;}}
 at(A,h,t){const f=clamp((t-this.t0)/this.dt,0,this.n-1.0001),i=Math.floor(f),u=f-i,a=h*this.n;return A[a+i]*(1-u)+A[a+i+1]*u;}
 // 型の混ぜ具合・歩の位置・場所・向き・傾き（元の映像と同じ決め方）
 pose(h,t){if(h>=NH||this.out.includes(h))return {g:[0,1],w:[1,0],p:0,pos:[0,0,-900],yaw:0,lean:0,sl:0,v:0,s:0,y:0};const s=this.at(this.S,h,t),v=this.at(this.V,h,t),y=this.at(this.Y,h,t),vy=this.at(this.VY,h,t),p=(this.at(this.P,h,t)+PH0[h])*30,k=curva(s);let D=sm(DIST-this.push[h]-22,DIST-this.push[h]+22,s)*(1-.9*sm(DIST+12,DIST+60,s));const st=sm(.9,2.4,t),go=Math.max(0,1-st)*.85*(t>-1.4?1:0);D=Math.max(D,go);
  const r=s<1600?sm(.0018,.0042,k):0;let w=0;for(const [c0,n] of this.whip[h+1]||[]){const c1=c0+n*STRIDE;w=Math.max(w,sm(c0-3.5,c0,s)*(1-sm(c1,c1+3.5,s)));}
  const g=1-sm(-1.35,-.85,t),L=[[0,r*(1-D)*(1-w)*(1-g)],[1,(1-r)*(1-D)*(1-w)*(1-g)],[2,r*D*(1-w)*(1-g)],[3,(1-r)*D*(1-w)*(1-g)],[4,w*(1-g)],[5,g]].sort((a,b)=>b[1]-a[1]),z=L[0][1]+L[1][1];
  const [X,Y,Z,a,sl]=tr(Math.min(s,2300),y),yaw=v>1?a+Math.atan2(vy,Math.max(v,6)):a;return {g:[L[0][0],L[1][0]],w:[L[0][1]/z,L[1][1]/z],p,pos:[X,Y,Z],yaw,lean:k*v*v/9.8*.62,sl,v,s,y};}
}

// ---- 材質（部品の順は h.bin の parts と同じ） ----
const lin=c=>{const n=parseInt(c.slice(1),16);return [n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});};
const CAP=['#eeeeea','#151515','#151515','#cf1a1e','#cf1a1e','#1a54c0','#1a54c0','#ecd01c','#ecd01c','#128a36','#128a36','#ee8219','#ee8219','#f09cc0','#f09cc0','#eeeeea'],SKC=['#c4967a','#bc8c70','#b28064'],
 MANE={bay:[13,11,10],chestnut:[92,46,24],gray:[150,148,150]},HC=[['bay'],['bay'],['bay'],['bay'],['bay'],['bay'],['chestnut',[70,46,32]],['bay'],['bay'],['gray'],['bay'],['chestnut',[80,53,37]],['bay'],['bay'],['bay'],['bay']],ROUGH=[0,1,2,1,1,0,0,1,0,1,1,0,2,2,0,0],
 // 馬ごとの馬具：br=頭絡と手綱の色 r=シャドーロール b=胸の当て布
 GEAR={br:{0:'#dedbd2',1:'#e27aa8',3:'#e8709c',4:'#d2323c',6:'#2f9a6c',7:'#e6e4de',9:'#201f20',10:'#3465cc',12:'#e6a0b8',14:'#2c9a68'},roll:[],breast:[]};
function mats(parts){const A=new Float32Array(16*parts.length*2*4);for(let h=0;h<16;h++)parts.forEach((p,q)=>{const i=h+1,br=GEAR.br[h];let c='#808080',r=.5,s=.5,m=0,sh=0;
  const T={body:['#ffffff',.6,.30,0,.3],hoof:['#3c342e',.42,.4],eyes:['#050302',.05,1.],bridle:[br||'#171412',.46,.45],bit:['#b8b8ba',.22,.5,1],roll:['#e6e4dc',.95,.1],breast:['#e4ba1e',.7,.3],cloth:['#ffffff',.78,.4,0,.15],saddle:['#141214',.42,.5],girth:['#cfcdc6',.85,.2],j_face:[SKC[i%3],.46,.4],j_glove:[i%4?'#121212':'#dcdcd8',.6,.3],j_silk:['#ffffff',.36,.45,0,.25],j_pants:['#e4e4e0',.52,.35],j_boot:['#100f10',.22,.5],j_helmet:[CAP[h],.42,.4],j_goggles:['#101318',.06,.6],j_gstrap:['#121212',.6,.3],j_chin:['#121212',.6,.3],j_stirrup:['#9a9a9c',.3,.5,1],j_rein:[br||'#241c17',.55,.35],j_whip:['#121212',.6,.3]}[p]||[c];
  [c,r=.5,s=.5,m=0,sh=0]=T;const l=lin(c),o=(h*parts.length+q)*8;A.set([l[0],l[1],l[2],r,s*.08,m,sh,q],o);});return A;}

// ---- 絵の具（シェーダー） ----
const COMMON=`#version 300 es
precision highp float;precision highp int;precision highp isampler2D;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;
uniform highp isampler2D uPos;uniform sampler2D uNrm;uniform sampler2D uH;uniform mat4 uVP;uniform float uSub;
ivec2 vt(int id,int f){return ivec2(id&2047,f*ROWS+(id>>11));}
vec3 P(int id,int f){return vec3(texelFetch(uPos,vt(id,f),0).xyz)*1e-4;}
vec3 Nn(int id,int f){return texelFetch(uNrm,vt(id,f),0).xyz;}
vec4 HD(int h,int k){return texelFetch(uH,ivec2(k,h+int(uSub)*16),0);}
vec3 W(vec3 p,vec4 a,vec4 b){float f=p.z,l=p.x-p.y*b.x,u=p.y+f*b.y,c=cos(a.w),s=sin(a.w);return vec3(a.x+f*c-l*s,a.y+f*s+l*c,a.z+u);}
vec3 WN(vec3 n,vec4 a){float c=cos(a.w),s=sin(a.w);return vec3(n.z*c-n.x*s,n.z*s+n.x*c,n.y);}
void skin(int id,int h,out vec3 p,out vec3 n){vec4 b=HD(h,1),c=HD(h,2),d=HD(h,3);p=mix(P(id,int(c.x)),P(id,int(c.y)),c.z)*b.z;n=mix(Nn(id,int(c.x)),Nn(id,int(c.y)),c.z)*b.z;if(b.w>.002){p+=mix(P(id,int(d.x)),P(id,int(d.y)),d.z)*b.w;n+=mix(Nn(id,int(d.x)),Nn(id,int(d.y)),d.z)*b.w;}}
`;
const VS_H=`layout(location=0) in vec2 aUV;layout(location=1) in float aPart;layout(location=2) in float aAO;layout(location=3) in float aH;
out vec2 vUV;flat out int vPart,vH;out float vAO;out vec3 vN,vW;
void main(){int h=int(aH);vec3 p,n;skin(gl_VertexID,h,p,n);vec4 a=HD(h,0);vW=W(p,a,HD(h,1));vN=WN(n,a);vUV=aUV;vPart=int(aPart);vH=h;vAO=aAO;gl_Position=uVP*vec4(vW,1.);}`;
const VS_D=`layout(location=1) in float aPart;layout(location=3) in float aH;void main(){int h=int(aH);vec3 p,n;skin(gl_VertexID,h,p,n);gl_Position=uVP*vec4(W(p,HD(h,0),HD(h,1)),1.);}`;
const FS_0=`#version 300 es
precision highp float;void main(){}`;
// 光：太陽（影つき）＋まわりの光
// 手前の柵：カメラと一緒に流れて見える柵（並走のカット）は、流れの向きに重ねて薄さを出す
const MASK=`uniform sampler2D uMk;uniform vec2 uMv;
float ral(){if(uMv.x==0.&&uMv.y==0.)return 0.;vec2 u=gl_FragCoord.xy*uRs;float a=0.,j=ign();for(int i=0;i<10;i++)a+=textureLod(uMk,u+uMv*((float(i)+j)*.1-.5)+vec2(0.,(float(i&1)-.5)*.6*uRs.y),0.).r;return a*.1;}
`,RAIL=MASK+`vec3 front(vec3 c){if(uMv.x==0.&&uMv.y==0.)return c;return mix(c,plate(),ral());}
`;
const PLATE=`uniform mat3 uHp,uHq;uniform sampler2D uPq;uniform float uTw,uMx,uWx;
// 雨の日の画面：少し暗く、色がうすい
vec3 wg(vec3 c){if(uWx<1.5)return c;float l=dot(c,vec3(.3,.59,.11));return mix(vec3(l),c,.80)*vec3(.795,.83,.865)+vec3(.020,.023,.027);}
vec3 cr(sampler2D s,vec2 a){vec2 z=vec2(textureSize(s,0)),p=a*z,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(c-1.)/z,t3=(c+2.)/z,t=(c+w2/w)/z;
 return max(vec3(0.),(textureLod(s,vec2(t.x,t0.y),0.).rgb*w.x*w0.y+textureLod(s,vec2(t0.x,t.y),0.).rgb*w0.x*w.y+textureLod(s,t,0.).rgb*w.x*w.y+textureLod(s,vec2(t3.x,t.y),0.).rgb*w3.x*w.y+textureLod(s,vec2(t.x,t3.y),0.).rgb*w.x*w3.y)/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y));}
vec3 plt(vec2 n){if(uTw<.5){vec2 u=n*.5+.5;return wg(textureLod(uPl,vec2(u.x,1.-u.y),0.).rgb);}
 vec3 h=uHp*vec3(n,1.);vec2 u=h.xy/h.z*.5+.5,e=abs(u-.5);u.y=1.-u.y;if(uTw<1.5)return wg(cr(uPl,u));
 float a=smoothstep(.488,.4985,max(e.x,e.y));if(a<=0.&&uMx<=0.)return wg(cr(uPl,u));
 vec3 g=uHq*vec3(n,1.);vec2 v=g.xy/g.z*.5+.5;e=abs(v-.5);v.y=1.-v.y;float b=smoothstep(.488,.4985,max(e.x,e.y)),p=(1.-a)*(1.-uMx),q=(1.-b)*uMx,k=p+q>1e-4?q/(p+q):a;
 if(k<=0.)return wg(cr(uPl,u));vec3 c=cr(uPq,v);return wg(k>=1.?c:mix(cr(uPl,u),c,k));}
`;
const LIGHT=`uniform highp sampler2D uSA;uniform highp sampler2DShadow uSP;uniform mat4 uSM;uniform vec4 uSX;uniform sampler2DArray uSunMap;uniform vec3 uSun;uniform vec3 uSH[9];uniform sampler2DArray uSpec;uniform float uProbe,uEx,uT;uniform mat3 uWB;uniform sampler3D uLut;uniform vec2 uRs;uniform sampler2D uPl;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
float grain(){return (hash(gl_FragCoord.xy+uT*vec2(37.,17.))+hash(gl_FragCoord.yx+uT*vec2(11.,53.)+7.)-1.)*.011;}
${PLATE}vec3 plate(){return plt(gl_FragCoord.xy*uRs*2.-1.);}
float sunv(vec3 w,float hh){if(uWx>.5)return 0.;vec2 u=(w.xy-vec2(-330.,-45.))/vec2(900.,470.);u.y=1.-u.y;vec3 a=texture(uSunMap,vec3(u,0.)).rgb,b=texture(uSunMap,vec3(u,1.)).rgb;float v;if(hh<.5)v=mix(a.x,a.y,clamp((hh-.05)/.45,0.,1.));else if(hh<1.)v=mix(a.y,a.z,(hh-.5)*2.);else if(hh<1.5)v=mix(a.z,b.x,(hh-1.)*2.);else if(hh<2.)v=mix(b.x,b.y,(hh-1.5)*2.);else v=mix(b.y,b.z,clamp((hh-2.)/.7,0.,1.));return v;}
// uSX: x,y=1mが影の地図のどれだけか  z=奥行き1あたりのm
const vec2 T8[8]=vec2[8](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893));
float shad(vec3 q,float rot,float bias,float r0){if(q.x<.001||q.y<.001||q.x>.999||q.y>.999)return 1.;float z=q.z-bias,bd=0.,bn=0.;mat2 R=mat2(cos(rot),-sin(rot),sin(rot),cos(rot));vec2 m=uSX.xy;
 for(int i=0;i<4;i++){float d=textureLod(uSA,q.xy+R*T8[i*2]*r0*m,0.).r;if(d<z){bd+=d;bn+=1.;}}
 float r=bn>0.?clamp((z-bd/bn)*uSX.z*.0052,.012,.22):.02,v=0.;for(int i=0;i<8;i++)v+=textureLod(uSP,vec3(q.xy+R*T8[i]*r*m,z),0.);return v*.125;}
vec3 amb(vec3 n){if(uWx>.5){float z=n.z*.5+.5;return mix(vec3(.032,.044,.020),vec3(.425,.458,.502),z*(.84+.16*z));}return max(vec3(0.),uSH[0]*.282095+uSH[1]*.488603*n.y+uSH[2]*.488603*n.z+uSH[3]*.488603*n.x+uSH[4]*1.092548*n.x*n.y+uSH[5]*1.092548*n.y*n.z+uSH[6]*.315392*(3.*n.z*n.z-1.)+uSH[7]*1.092548*n.x*n.z+uSH[8]*.546274*(n.x*n.x-n.y*n.y));}
vec3 envl(vec3 d,float r){if(uWx>.5){float e=.05+r*.55;return mix(vec3(.040,.055,.030),mix(vec3(.330,.360,.400),vec3(.461,.495,.540),smoothstep(-.02,.75,d.z)),smoothstep(.07-e,.07+e,d.z));}vec2 u=vec2(atan(d.x,d.y)/6.2831853+.5,asin(clamp(d.z,-1.,1.))/3.14159265+.5);return textureLod(uSpec,vec3(u,uProbe),r*4.2).rgb;}
vec3 show(vec3 c){c=uWB*(c*exp2(uEx));vec3 x=clamp((log2(max(c,vec3(1e-6)))+12.)/17.,0.,1.);return wg(texture(uLut,x*(32./33.)+.5/33.).rgb);}
`;
const FS_H=FS_0.split('\n')[0]+`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;
in vec2 vUV;flat in int vPart,vH;in float vAO;in vec3 vN,vW;out vec4 o0;
uniform sampler2DArray uCoat,uSilk,uCloth,uRough;uniform sampler2D uNmap,uMat,uH;uniform vec3 uCam;uniform float uSub,uGr;uniform int uRl[16];
`+LIGHT+RAIL+`
void main(){vec4 m0=texelFetch(uMat,ivec2(vPart*2,vH),0),m1=texelFetch(uMat,ivec2(vPart*2+1,vH),0);vec3 N=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)N=-N;vec3 al=m0.rgb;float ro=m0.a,ao=vAO,hh=vW.z-texelFetch(uH,ivec2(0,vH+int(uSub)*16),0).z;vec2 uv=vec2(vUV.x,1.-vUV.y);
GRASS{vec2 r=normalize(vec2(-V.y,V.x));float x=dot(vW.xy,r)*150.,b=hash(vec2(floor(x),3.)),c=hash(vec2(floor(x*.43+7.),9.));if(hh<uGr*max((.25+.75*b)*(1.-abs(fract(x)-.5)*1.6),(.2+.6*c)*(1.-abs(fract(x*.43+7.)-.5)*1.9)))discard;}
 if(vPart==PBODY){vec3 c=texture(uCoat,vec3(uv,float(vH))).rgb;c=c*c*(c*.305306+.682171)+c*.012523;float mx=max(c.r,max(c.g,c.b));al=.90*(mx-(mx-c)*.86);ro=mix(.12,1.05,texture(uRough,vec3(uv,float(uRl[vH]))).r);
  vec3 dx=dFdx(vW),dy=dFdy(vW);vec2 ux=dFdx(vUV),uy=dFdy(vUV);vec3 a=cross(dy,N),b=cross(N,dx),T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float k=max(dot(T,T),dot(B,B));if(k>1e-12){k=inversesqrt(k);vec3 t=texture(uNmap,uv).xyz*2.-1.;N=normalize(T*k*t.x+B*k*t.y+N*max(t.z,.2));}}
 else if(vPart==PCLOTH){vec3 c=texture(uCloth,vec3(uv,float(vH))).rgb;al=c*c*(c*.305306+.682171)+c*.012523;}
 else if(vPart==PSILK){vec3 c=texture(uSilk,vec3(uv,float(vH))).rgb;al=c*c*(c*.305306+.682171)+c*.012523;}
 if(uWx>1.5){al*=vPart==PBODY?.70:.80;ro=max(.17,ro*(vPart==PBODY?.60:.74));}
 float nv=clamp(dot(N,V),.02,1.),nl=dot(N,uSun);vec4 q=uSM*vec4(vW+N*.012,1.);float vis=0.;
 if(nl>0.){vis=sunv(vW,hh);if(vis>.01)vis*=shad(q.xyz,ign()*6.2831,.012/uSX.z,.10);}
 vec3 E=vec3(2.7,2.16,1.512)*vis*max(nl,0.),A=amb(N);float a2=ro*ro;a2*=a2;vec3 Hh=normalize(V+uSun);float nh=clamp(dot(N,Hh),0.,1.),vh=clamp(dot(V,Hh),0.,1.),d=nh*nh*(a2-1.)+1.,D=a2/(3.14159*d*d),k=(ro+1.);k=k*k*.125;float G=1./(4.*mix(nv,1.,k)*mix(max(nl,.001),1.,k)*1.);
 vec3 F0=mix(vec3(m1.x),al,m1.y),F=F0+(1.-F0)*pow(1.-vh,5.),df=al*(1.-m1.y);
 vec3 c=df*(E*.31831+A*ao)+E*D*G*F;
 vec4 r4=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(r4.x*r4.x,exp2(-9.28*nv))*r4.x+r4.y;vec2 AB=vec2(-1.04,1.04)*a4+r4.zw;float so=clamp(pow(nv+ao,exp2(-10.*ro-1.))-1.+ao,0.,1.);c+=envl(reflect(-V,N),ro)*(F0*AB.x+AB.y)*so*.88;
 if(m1.z>0.){float s=pow(1.-nv,3.2)*m1.z*.25;c+=vec3(.75,.62,.5)*s*(A*ao+E*.31831);}
 o0=vec4(front(show(c))+grain(),1.);}`;
// たてがみ・前髪・尾
const VS_R=`layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;layout(location=2) in vec4 a2;layout(location=3) in float aH;layout(location=4) in vec4 a3;
uniform sampler2D uAx;uniform float uTime,uWid;uniform vec3 uCam;out vec3 vN,vW,vT;out float vU,vR;flat out int vH;out float vK;
vec3 AX(int k){return texelFetch(uAx,ivec2(k,vH+int(uSub)*16),0).xyz;}
void fr(int i,out vec3 t,out vec3 u){vec3 a=AX(max(i-1,0)),b=AX(min(i+1,30));t=normalize(b-a);u=normalize(cross(t,vec3(1.,0.,0.)));}
void fd(int i,out vec3 t){vec3 a=AX(31+max(i-1,0)),b=AX(31+min(i+1,5));t=normalize(b-a);}
const vec3 X=vec3(1.,0.,0.),YY=vec3(0.,1.,0.),Z=vec3(0.,0.,1.);
// a0: x=種類(0たてがみ 1前髪 2尾) y=根元からの割合 z=左右 w=太さ
vec3 mane(float u,float t,float w){float m=a1.x;int i=int(m);float f=m-float(i);vec3 c=mix(AX(i),AX(i+1),f),t0,u0,t1,u1;fr(i,t0,u0);fr(i+1,t1,u1);vec3 T=mix(t0,t1,f),U=mix(u0,u1,f);if(U.y<0.)U=-U;float L=a1.y*1.05,ph=t*8.5+a1.w,fl=sin(6.283*(ph-u*.75))*(.20+.10*a2.x)*u,fv=sin(6.283*(ph*.61-u*.6)+1.7+a2.y)*.16*u,li=.62+.16*a2.z,ou=-(.36+.18*a2.w);
 return c+X*a1.z+L*(U*(u*li*(1.-.62*u)+fv)-T*(u*u*.62*w+u*.22*w)+X*(u*ou*(1.-.2*u)+fl*.9));}
vec3 fore(float u,float t,float w){vec3 h0=AX(37),z=normalize(AX(38)-h0),x=AX(39)-AX(40);x=normalize(x-z*dot(x,z));vec3 y=cross(z,x);vec3 d=a1.xyz*vec3(1.,.8,1.)+YY*u*u*4.2*w*(1.+.5*sin(t*50.+a1.w))+X*sin(t*44.+u*4.+a1.w*.7)*u*1.5*w-Z*u*u*7.*w;return h0+x*d.x+y*d.y+z*d.z;}
vec3 tail(float u,float t,float w){float m=a1.x;int j=int(m);float g=m-float(j);vec3 dc=mix(AX(31+j),AX(31+min(j+1,5)),g),t0,t1;fd(j,t0);fd(min(j+1,5),t1);vec3 td=mix(t0,t1,g),q=dc+a1.yzw*vec3(1.,.8,.8);float L=a2.x*.93,ph=t*2.35+.12*a3.x,du=1./13.,bk=.86*w;
 int n=int(ceil(u*13.-.001));for(int k=1;k<=n;k++){float v=float(k)*du,s=min(1.,u*13.-float(k-1)),e=exp(-v*3.2);vec3 d=td*e*.9+(-Z*bk-YY*(.40-.10*w)*(1.+.9*v))*(1.-e)+X*a3.x*.10*v+YY*a3.y*.09*v+X*a2.y*.045*v+YY*a2.z*.045*v+YY*sin(6.283*(ph-v*.62))*.34*v*w+X*sin(6.283*(ph*.5-v*.5+.2+.1*a3.z))*.24*v*w+YY*sin(6.283*(ph*2.-v*1.6)+a2.w)*.07*v;q+=normalize(d)*L*du*s;}return q;}
vec3 at(float u,float t,float w){return a0.x<.5?mane(u,t,w):a0.x<1.5?fore(u,t,w):tail(u,t,w);}
void main(){vH=int(aH);vec4 A=HD(vH,0),B=HD(vH,1),E=HD(vH,2);float t=uTime+HD(vH,3).w+float(vH)*.37,w=max(E.w,.02),u=a0.y;vec3 p=at(u,t,w),p2=at(min(1.,u+.06),t,w),p1=at(max(0.,u-.02),t,w);vec3 w0=W(p*.01,A,B),dT=W(p2*.01,A,B)-W(p1*.01,A,B);vT=normalize(dT);vec3 V=normalize(uCam-w0);vec3 sd=normalize(cross(vT,V));float wd=a0.w*uWid*(1.-.55*u)*(a0.x>1.5?mix(.92,.42,u):a0.x>.5?.8:mix(1.,.62,u));vW=w0+sd*a0.z*wd;vN=normalize(cross(sd,vT));vU=u;vR=a3.w;vK=a0.x;gl_Position=uVP*vec4(vW,1.);}`;
const FS_R=FS_0.split('\n')[0]+`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;
in vec3 vN,vW,vT;in float vU,vR,vK;flat in int vH;out vec4 o0;uniform vec3 uCam,uMane[16];
uniform sampler2D uH;uniform float uSub;
`+LIGHT+RAIL+`
void main(){vec3 V=normalize(uCam-vW),T=normalize(vT),al=uMane[vH]*(.75+.5*vR)*(uWx>1.5?.66:1.);float hh=vW.z-texelFetch(uH,ivec2(0,vH+int(uSub)*16),0).z;vec4 q=uSM*vec4(vW,1.);float vis=sunv(vW,hh);if(vis>.01)vis*=shad(q.xyz,ign()*6.2831,.09/uSX.z,.10);
 float tl=dot(T,uSun),tv=dot(T,V),sl=sqrt(max(0.,1.-tl*tl)),sv=sqrt(max(0.,1.-tv*tv)),df=sl*.42,sp=pow(max(0.,sl*sv-tl*tv),18.),s2=pow(max(0.,sl*sv-tl*tv),6.);vec3 E=vec3(2.7,2.16,1.512)*vis,n=normalize(V-T*tv);
 float bk=pow(max(0.,-dot(V,uSun)),3.)*.9;vec3 c=al*(E*.31831*(df*1.25+bk)+amb(normalize(n+vec3(0.,0.,.4)))*(.62+.35*vU))+E*(vec3(.0042)*sp+al*.10*s2)+envl(reflect(-V,n),.6)*(.012+al*.06);o0=vec4(front(show(c))+grain(),1.);}`;
// 地面に落ちる馬の影。芝の葉の高さで、ふちを散らす
const VS_G=`layout(location=0) in vec3 aP;out vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
const FS_G=FS_0.split('\n')[0]+`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
in vec3 vW;out vec4 o0;uniform vec3 uCam;
`+LIGHT+MASK+`
void main(){vec3 p=plate();float s=0.,v=sunv(vW,.05),j=ign();if(v>.02){vec3 up=(uCam-vW)/max(.3,uCam.z-vW.z);float a=j*6.2831;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));for(int i=0;i<8;i++){vec3 w=vW+up*(.012+.075*(float(i)+j)*.125);vec4 q=uSM*vec4(w,1.);if(q.x<.001||q.y<.001||q.x>.999||q.y>.999)continue;s+=1.-textureLod(uSP,vec3(q.xy+R*T8[i]*.055*uSX.xy,q.z-.03/uSX.z),0.);}s*=.125;
  float px=length(dFdx(vW.xy))+length(dFdy(vW.xy)),h=hash(floor(vW.xy*vec2(83.,97.)));s=mix(s,smoothstep(h-.35,h+.35,s),.55*(1.-smoothstep(.004,.02,px)))*v;}
 float l=dot(p,vec3(.3,.59,.11)),k=s*smoothstep(.20,.34,l);if(k>.004)k*=1.-ral();o0=vec4(mix(p,SHADE,k)+grain(),1.);}`;
// 足もとの暗がり（馬ごとの小さな板を、かけ算で重ねる）
const VS_O=`layout(location=0) in vec4 aP;out vec2 vF;void main(){vF=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*vec2(5.2,2.)-vec2(2.6,1.);gl_Position=uVP*vec4(aP.xyz,1.);}`;
const FS_O=FS_0.split('\n')[0]+`
precision highp float;precision highp sampler2D;in vec2 vF;uniform float uWx;uniform vec2 uRs;out vec4 o0;
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
`+MASK+`void main(){float k=uWx>.5?.30*exp(-(vF.x*vF.x/1.9+vF.y*vF.y/.30))+.26*exp(-(vF.x*vF.x/1.25+vF.y*vF.y/.10)):.26*exp(-(vF.x*vF.x/1.15+vF.y*vF.y/.16));k*=1.-ral();o0=vec4(vec3(1.-k),1.);}`;
// 砂ぼこりと砂つぶ
const VS_K=`layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;uniform vec3 uXx,uYy;out vec2 vQ;out vec4 vB;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;vQ=q;vB=aB;vW=aA.xyz+(uXx*q.x*(aB.z<.5?1.25:1.)+uYy*q.y)*aA.w;gl_Position=uVP*vec4(vW,1.);}`;
const FS_K=FS_0.split('\n')[0]+`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
in vec2 vQ;in vec4 vB;in vec3 vW;out vec4 o0;uniform vec3 uCam;
`+LIGHT+RAIL+`
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){float r=dot(vQ,vQ);if(r>1.)discard;vec3 V=normalize(uCam-vW);float a=vB.x;
 float vis=sunv(vW,max(.05,vW.z)),bk=pow(max(0.,-dot(V,uSun)),5.);vec3 E=vec3(2.7,2.16,1.512)*vis,A=amb(vec3(0.,0.,1.));A=mix(vec3(dot(A,vec3(.3,.59,.11))),A,.35);vec3 al=vec3(.62,.565,.50)*(uWx>1.5?.45:1.),c;
 if(vB.z<.5){float n=vn(vQ*2.1+vB.y*17.)*.6+vn(vQ*4.7+vB.y*31.)*.4;a*=pow(1.-r,1.35)*smoothstep(.12,.78,n+.30*(1.-r));c=al*(E*(.17+.55*bk)+A*.66);}
 else{a*=smoothstep(1.,.5,r);c=al*.62*(E*(.14+.10*vQ.y)+A*.50);}
 if(a<.004)discard;o0=vec4(front(show(c))+grain(),a);}`;
const VS_F=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS_B=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D uPl;uniform float uT;out vec4 o;
${PLATE}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=plt(u*2.-1.);o=vec4(c+(h2(gl_FragCoord.xy+uT*vec2(37.,17.))+h2(gl_FragCoord.yx+uT*vec2(11.,53.)+7.)-1.)*.011,1.);}`;
// 雨：手前から奥まで4枚。線の太さと速さは、近いほど大きい
const FS_W=`#version 300 es
precision highp float;in vec2 u;uniform float uT2;uniform vec2 uAs;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){float a=0.;vec2 p=vec2(u.x*uAs.x,u.y);for(int i=0;i<4;i++){float s=float(i),z=1.+s*.62;vec2 q=p*vec2(30.,1.55)*z;q.x+=p.y*(3.1+.5*s)*z+s*7.31;float c=floor(q.x),r=h2(vec2(c,s*17.+3.)),y=q.y+uT2*(5.2+1.6*r)+r*43.,d=floor(y),k=h2(vec2(c+s*7.,d*1.7+s*31.));if(k<.30)continue;
  float fx=abs(fract(q.x)-.5-(h2(vec2(d,c))-.5)*.7),fy=fract(y),L=.16+.22*k,w=max(.030,uAs.y*z*30.);a+=(1.-smoothstep(w*.35,w,fx))*smoothstep(0.,.05,fy)*(1.-smoothstep(L*.55,L,fy))*(.30-.045*s)*(.55+.45*k);}
 o=vec4(vec3(.80,.835,.87),min(.42,a));}`;
const FS_M=FS_0.split('\n')[0]+`
precision highp float;in float vD;out vec4 o0;void main(){if(vD>.6)discard;o0=vec4(1.);}`;

// 1頭ずつ見る所の背景：立っている場所から見たぐるりの絵を、地面と、まわりの円柱に写す
const FS_P=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D tE;uniform vec3 uO;uniform mat3 uB;uniform vec2 uF;uniform vec4 uL;out vec4 o;
vec3 cub(vec2 e){vec2 z=vec2(textureSize(tE,0)),x=e*z-.5,i=floor(x),f=x-i,f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,a=(i-.5+w1/g0)/z,b=(i+1.5+w3/g1)/z;return (textureLod(tE,vec2(a.x,a.y),0.).rgb*g0.x+textureLod(tE,vec2(b.x,a.y),0.).rgb*g1.x)*g0.y+(textureLod(tE,vec2(a.x,b.y),0.).rgb*g0.x+textureLod(tE,vec2(b.x,b.y),0.).rgb*g1.x)*g1.y;}
void main(){vec2 p=vec2(u.x,1.-u.y)*2.-1.;vec3 d=normalize(uB*vec3(p*uF,-1.));float a=dot(d.xy,d.xy),b=dot(uO.xy,d.xy),c=dot(uO.xy,uO.xy)-uL.y*uL.y,t=(-b+sqrt(max(0.,b*b-a*c)))/a,g=d.z<-1e-4?-uO.z/d.z:1e9;vec3 q=uO+d*min(t,g)-vec3(0.,0.,uL.x);
 float el=asin(q.z/length(q))/3.14159265+.5;o=vec4(cub(vec2(atan(q.y,q.x)/6.2831853+.5,(uL.w-el)/(uL.w-uL.z))),1.);}`;

// ---- 本体 ----
function make(cv,o={}){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:!!o.keep});if(!gl)throw new Error('webgl2');gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');
 const ani=gl.getExtension('EXT_texture_filter_anisotropic');let H=null,E=null,ready=false;const Q={w:o.w||1920,h:o.h||1080,hair:o.hair??1,lod:o.lod||0,sh:1};
 const prog=(v,f,def={})=>{for(const k in def){v=v.replaceAll(k,def[k]);f=f.replaceAll(k,def[k]);}const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q)+'\n'+s.split('\n').map((l,i)=>i+1+': '+l.slice(0,160)).slice(0,14).join('\n'));gl.attachShader(p,q);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return {p,u};};
 const tex=(t,f)=>{const x=gl.createTexture();gl.bindTexture(t,x);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,f===gl.NEAREST?f:gl.LINEAR);gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x;};
 const T={},G={},F={};const T2=gl.TEXTURE_2D,TA=gl.TEXTURE_2D_ARRAY,T3=gl.TEXTURE_3D;
 const buf=(a,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,a,gl.STATIC_DRAW);return b;};
 const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('絵 '+u));i.src=u;});
 async function load(base,step=()=>{}){
  const get=u=>fetch(base+u).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer();});const [hb,eb,aob]=await Promise.all([get('h.bin'),get('e.bin'),get('ao.bin')]);step(.35);H=unpack(hb);E=unpack(eb);K_=E.g('trk');const nv=H.h.nv,nf=H.h.nf,rows=Math.ceil(nv/2048);
  // 形と向きの表を、こまごとに組み立てる
  const dec=(mk,ck,ak,bk,k,k16,sm_,s16,out,sc)=>{const m=H.g(mk),c=H.g(ck),a=H.g(ak),b=H.g(bk),n3=nv*3,C=[];for(let j=0;j<k;j++)C.push(j<k16?a.subarray(j*n3,(j+1)*n3):b.subarray((j-k16)*n3,(j-k16+1)*n3));return f=>{const v=new Float32Array(n3);for(let i=0;i<n3;i++)v[i]=m[i]*sm_;for(let j=0;j<k;j++){const q=C[j],w=c[f*k+j]/(j<k16?32767:127);if(Math.abs(w)<1e-7)continue;for(let i=0;i<n3;i++)v[i]+=q[i]*w;}out(f,v);};};
  const PA=new Int16Array(2048*rows*nf*4),NA=new Int8Array(2048*rows*nf*4);
  const dp=dec('pm','pc','pa','pb',H.h.k,H.h.k16,.01,1,(f,v)=>{let o=f*rows*8192;for(let i=0;i<nv;i++,o+=4){PA[o]=Math.round(v[i*3]*100);PA[o+1]=Math.round(v[i*3+1]*100);PA[o+2]=Math.round(v[i*3+2]*100);}});
  const dn=dec('nm','nc','na','nb',H.h.kn,H.h.kn16,1/32767,1,(f,v)=>{let o=f*rows*8192;for(let i=0;i<nv;i++,o+=4){const x=v[i*3],y=v[i*3+1],z=v[i*3+2],l=127/(Math.hypot(x,y,z)||1);NA[o]=Math.round(x*l);NA[o+1]=Math.round(y*l);NA[o+2]=Math.round(z*l);}});
  for(let f=0;f<nf;f++){dp(f);dn(f);if(f%2===1){step(.35+.35*f/nf);await new Promise(r=>setTimeout(r));}}
  T.pos=tex(T2,gl.NEAREST);gl.texImage2D(T2,0,gl.RGBA16I,2048,rows*nf,0,gl.RGBA_INTEGER,gl.SHORT,PA);T.nrm=tex(T2,gl.NEAREST);gl.texImage2D(T2,0,gl.RGBA8_SNORM,2048,rows*nf,0,gl.RGBA,gl.BYTE,NA);
  G.parts=H.h.parts;G.rows=rows;let s=0;G.gf=H.h.gaits.map(([n,k])=>{const r=[s,k];s+=k;return r;});G.ax=H.g('ax');
  // 頂点
  const uv=H.g('uv'),U=new Float32Array(nv*2);for(let i=0;i<nv*2;i++)U[i]=uv[i]/20000;G.uv=buf(U);G.pt=buf(H.g('pt'));G.ao=buf(new Uint8Array(aob));G.lod=[0,1,2].map(l=>{const [a,b,c]=H.h.lod[l],ix=H.g('ix'+l);return {b:buf(ix,gl.ELEMENT_ARRAY_BUFFER),n:[a,b,c],t:ix.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,z:ix.BYTES_PER_ELEMENT};});G.inst=gl.createBuffer();
  const vao=(l,full)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);if(full){gl.bindBuffer(gl.ARRAY_BUFFER,G.uv);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,G.ao);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,1,gl.UNSIGNED_BYTE,true,0,0);}gl.bindBuffer(gl.ARRAY_BUFFER,G.pt);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.UNSIGNED_BYTE,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,G.inst);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(3,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.lod[l].b);gl.bindVertexArray(null);return v;};G.va=[0,1,2].map(l=>vao(l,true));
  T.mat=tex(T2,gl.NEAREST);gl.texImage2D(T2,0,gl.RGBA32F,G.parts.length*2,16,0,gl.RGBA,gl.FLOAT,mats(G.parts));T.hd=tex(T2,gl.NEAREST);T.axt=tex(T2,gl.NEAREST);
  hairgeo();ground();
  // 光と色
  T.spec=tex(TA,gl.LINEAR_MIPMAP_LINEAR);{const a=E.g('spec'),[n,h,w]=E.h.spec[1],b=new Uint16Array(n*h*w*4);for(let i=0;i<n*h*w;i++){b[i*4]=a[i*3];b[i*4+1]=a[i*3+1];b[i*4+2]=a[i*3+2];b[i*4+3]=15360;}gl.texImage3D(TA,0,gl.RGBA16F,w,h,n,0,gl.RGBA,gl.HALF_FLOAT,b);gl.texParameteri(TA,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.generateMipmap(TA);}
  G.sh=E.g('sh');G.shc=E.g('shc');T.lut=tex(T3,gl.LINEAR);gl.texParameteri(T3,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage3D(T3,0,gl.RGB8,33,33,33,0,gl.RGB,gl.UNSIGNED_BYTE,E.g('lut'));gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  // 手前の柵
  {const v=E.g('ov'),[m,M]=E.h.ob,n=v.length/3,A=new Float32Array(v.length);for(let i=0;i<n;i++)for(let k=0;k<3;k++)A[i*3+k]=m[k]+(M[k]-m[k])*v[i*3+k]/65535;{const q=E.g('oi');G.oc=E.h.oc.map(([c,a,b])=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=a*3;i<b*3;i++){const k=q[i]*3,x=A[k],y=A[k+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return [c,a,b,(x0+x1)/2,(y0+y1)/2,Math.hypot(x1-x0,y1-y0)/2];});}G.ova=gl.createVertexArray();gl.bindVertexArray(G.ova);buf(A);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);buf(E.g('oi'),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);}
  for(const k of ['gt','go']){G[k]=gl.createVertexArray();gl.bindVertexArray(G[k]);buf(E.g(k+'V'));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);const f=E.g(k+'F');buf(f,gl.ELEMENT_ARRAY_BUFFER);G[k+'n']=f.length;gl.bindVertexArray(null);}
  G.cam=E.g('cam');G.cams=E.h.cams;step(.75);
  // 絵
  const layers=async(name,L,w,h,f,ifmt)=>{T[name]=tex(TA,gl.LINEAR_MIPMAP_LINEAR);const lv=Math.floor(Math.log2(Math.max(w,h)))+1;gl.texStorage3D(TA,lv,ifmt,w,h,L.length);if(ani)gl.texParameterf(TA,ani.TEXTURE_MAX_ANISOTROPY_EXT,4);const I=await Promise.all(L.map(u=>img(base+u)));I.forEach((im,i)=>{gl.bindTexture(TA,T[name]);gl.texSubImage3D(TA,0,0,0,i,w,h,1,f,gl.UNSIGNED_BYTE,im);});gl.bindTexture(TA,T[name]);gl.generateMipmap(TA);};
  const n16=[...Array(16).keys()].map(i=>Math.min(NH,i+1));gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  await Promise.all([layers('coat',n16.map(i=>`t/a${i}.jpg`),1024,1024,gl.RGBA,gl.RGBA8),layers('silk',n16.map(i=>`t/s${i}.jpg`),1024,688,gl.RGBA,gl.RGBA8),layers('cloth',n16.map(i=>`t/z${i}.jpg`),1024,320,gl.RGBA,gl.RGBA8),layers('rough',[0,1,2].map(i=>`t/r${i}.jpg`),1024,1024,gl.RED,gl.R8),(async()=>{T.sun=tex(TA,gl.LINEAR);const I=await Promise.all([0,1].map(i=>img(base+`t/sun${i}.jpg`)));gl.bindTexture(TA,T.sun);gl.texStorage3D(TA,1,gl.RGBA8,1800,940,2);I.forEach((im,i)=>gl.texSubImage3D(TA,0,0,0,i,1800,940,1,gl.RGBA,gl.UNSIGNED_BYTE,im));})(),(async()=>{const im=await img(base+'t/n.jpg');T.nm=tex(T2,gl.LINEAR_MIPMAP_LINEAR);gl.texImage2D(T2,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(T2);if(ani)gl.texParameterf(T2,ani.TEXTURE_MAX_ANISOTROPY_EXT,4);})()]);
  const D={ROWS:String(rows),PBODY:String(G.parts.indexOf('body')),PCLOTH:String(G.parts.indexOf('cloth')),PSILK:String(G.parts.indexOf('j_silk')),SHADE:o.shade||'SHADEF'};
  const shade='vec3(.50*p.r,.545*p.g,.62*p.b)';if(D.SHADE==='SHADEF')D.SHADE=shade;
  const N0=Object.assign({GRASS:'if(false)'},D),N1=Object.assign({GRASS:'if(uGr>0.&&hh<uGr)'},D);const ho=FS_H.replace(/GRASS\{[^\n]*\n/,'');
  F.h=prog(COMMON+VS_H,ho,D);F.hg=prog(COMMON+VS_H,FS_H,N1);F.d=prog(COMMON+VS_D,FS_0,D);F.r=prog(COMMON+VS_R,FS_R,D);F.g=prog(COMMON+VS_G,FS_G,D);F.ao=prog(COMMON+VS_O,FS_O,D);F.o=prog(COMMON+`layout(location=0) in vec3 aP;void main(){gl_Position=uVP*vec4(aP,1.);}`,FS_0,D);F.m=prog(COMMON+`layout(location=0) in vec3 aP;uniform vec4 uFn;out float vD;void main(){vD=dot(aP.xy-uFn.xy,uFn.zw);gl_Position=uVP*vec4(aP,1.);}`,FS_M,D);F.w=prog(VS_F,FS_W);F.k=prog(COMMON+VS_K,FS_K,D);G.kb=gl.createBuffer();G.kv=gl.createVertexArray();gl.bindVertexArray(G.kv);gl.bindBuffer(gl.ARRAY_BUFFER,G.kb);gl.bufferData(gl.ARRAY_BUFFER,KM*32,gl.DYNAMIC_DRAW);for(const i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);F.b=prog(VS_F,FS_B);F.p=prog(VS_F,FS_P);
  G.sN=gl.createSampler();for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.samplerParameteri(G.sN,k,v);
  G.sC=gl.createSampler();for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.samplerParameteri(G.sC,k,v);
  G.ov=gl.createBuffer();G.oq=gl.createVertexArray();gl.bindVertexArray(G.oq);gl.bindBuffer(gl.ARRAY_BUFFER,G.ov);gl.bufferData(gl.ARRAY_BUFFER,16*4*16,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);{const I=[];for(let h=0;h<16;h++)I.push(h*4,h*4+1,h*4+2,h*4+2,h*4+1,h*4+3);buf(new Uint16Array(I),gl.ELEMENT_ARRAY_BUFFER);}gl.bindVertexArray(null);G.smp=gl.getParameter(gl.SAMPLES);
  G.fva=gl.createVertexArray();for(const k of ['plate','plb']){T[k]=tex(T2,gl.LINEAR);gl.texParameteri(T2,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(T2,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);gl.texImage2D(T2,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([40,40,40,255]));}
  targets();ready=true;step(1);
 }
 function hairgeo(){const M=H.g('h_mane'),A=H.g('h_fore'),L=H.g('h_tail'),nm=M.length/8,na=A.length/24,nt=L.length/11;G.hair=[1,.36,.12].map((q,l)=>{const V=[],I=[];let n=0;const w=1/Math.sqrt(q)*.0034;const strand=(ty,seg,wd,put)=>{for(let s=0;s<=seg;s++)for(const e of [-1,1])V.push(ty,s/seg,e,wd*w,...put(s/seg,s));for(let s=0;s<seg;s++)I.push(n+s*2,n+s*2+1,n+s*2+2,n+s*2+2,n+s*2+1,n+s*2+3);n+=(seg+1)*2;};let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
   for(let i=0;i<nm*q;i++){const m=M.subarray(i*8,i*8+8),r=rnd();strand(0,[5,3,2][l],1,()=>[m[0],m[1],m[2],m[3],m[4],m[5],m[6],m[7],0,0,0,r]);}
   for(let i=0;i<na*q;i++){const f=A.subarray(i*24,i*24+24),r=rnd(),sg=[7,4,2][l];strand(1,sg,.85,u=>{const x=u*6.999,k=Math.floor(x),z=x-k,g=j=>f[k*3+j]*(1-z)+f[k*3+3+j]*z;return [g(0),g(1),g(2),i,0,0,0,0,0,0,0,r];});}
   for(let i=0;i<nt*q;i++){const t=L.subarray(i*11,i*11+11),r=rnd();strand(2,[10,6,3][l],1.15,()=>[t[0],t[1],t[2],t[3],t[4],t[5],t[6],t[7],t[8],t[9],t[10],r]);}
   const v=gl.createVertexArray();gl.bindVertexArray(v);buf(new Float32Array(V));[[0,0],[1,4],[2,8],[4,12]].forEach(([a,o])=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,64,o*4);});gl.bindBuffer(gl.ARRAY_BUFFER,G.inst);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(3,1);buf(new Uint32Array(I),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return {v,n:I.length};});
  G.mane=new Float32Array(48);HC.forEach(([k,c],i)=>{const m=c||MANE[k];m.forEach((v,j)=>{v/=255;G.mane[i*3+j]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});});}
 const GN=80,GM=24;function ground(){G.gv=gl.createBuffer();G.gA=new Float32Array((GN+1)*(GM+1)*3);const I=[];for(let i=0;i<GN;i++)for(let j=0;j<GM;j++){const a=i*(GM+1)+j;I.push(a,a+1,a+GM+1,a+GM+1,a+1,a+GM+2);}G.gn=I.length;G.gva=gl.createVertexArray();gl.bindVertexArray(G.gva);gl.bindBuffer(gl.ARRAY_BUFFER,G.gv);gl.bufferData(gl.ARRAY_BUFFER,G.gA.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);buf(new Uint16Array(I),gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);}
 const SW=2048,SHh=1024,MW=1920,MH=1080;
 function targets(){const fb=(c,d)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);if(c)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T2,c,0);else gl.drawBuffers([gl.NONE]);if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,T2,d,0);const s=gl.checkFramebufferStatus(gl.FRAMEBUFFER);if(s!==gl.FRAMEBUFFER_COMPLETE)throw new Error('描く場所 '+s);return f;};
  if(!T.sa){T.sa=tex(T2,gl.NEAREST);gl.texStorage2D(T2,1,gl.DEPTH_COMPONENT32F,SW,SHh);G.sa=fb(null,T.sa);T.mk=tex(T2,gl.LINEAR);gl.texStorage2D(T2,1,gl.R8,MW,MH);G.mk=fb(T.mk,null);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(cv.width!==Q.w||cv.height!==Q.h){cv.width=Q.w;cv.height=Q.h;}}
 // im: ぐるりの絵  at: 絵の中心の地面の点  h: 目の高さ  R: 円柱の半径  lo,hi: 絵の下と上（0=真下 1=真上）
 function pano(im,at,h,rad,lo,hi){T.pn=tex(T2,gl.LINEAR);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texParameteri(T2,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texImage2D(T2,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);G.pn={at,L:[h,rad,lo,hi]};T.solo=tex(T2,gl.LINEAR);G.sw=Q.w;G.sh_=Q.h;gl.texStorage2D(T2,1,gl.RGBA8,Q.w,Q.h);G.fs=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fs);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T2,T.solo,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
 const camAt=(c,f)=>{const x=clamp(f-c.ff,0,c.k-1.001),i=Math.floor(x),u=x-i,a=(c.o+i)*8,r=[];for(let k=0;k<8;k++)r.push(G.cam[a+k]*(1-u)+G.cam[a+8+k]*u);return r;};
 function vp(q,jx,jy,far){const C=[q[0],q[1],q[2]],z=nrm(sub(C,[q[3],q[4],q[5]])),x=nrm(cross([0,0,1],z)),y=cross(z,x),f=q[6]/18,n=1.5,r=far||2500,a=(r+n)/(n-r),b=2*r*n/(n-r),fy=f*16/9,m=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,C),-dot(y,C),-dot(z,C),1],o=new Float32Array(16);for(let c=0;c<4;c++){const [X,Y,Z,W]=[m[c*4],m[c*4+1],m[c*4+2],m[c*4+3]];o[c*4]=f*X+jx*Z;o[c*4+1]=fy*Y+jy*Z;o[c*4+2]=a*Z+b*W;o[c*4+3]=-Z;}return o;}
 // 今の画面の点が、背景のこまのどこに写っているか（q: 今のカメラ、p: 背景のこまのカメラ）
 const hom=(q,p)=>{const B=q=>{const z=nrm(sub([q[0],q[1],q[2]],[q[3],q[4],q[5]])),x=nrm(cross([0,0,1],z));return [x,cross(z,x),z,q[6]/18,q[6]/18*16/9];},[x,y,z,f,g]=B(q),[X,Y,Z,F,G]=B(p);return new Float32Array([F*dot(X,x)/f,G*dot(Y,x)/f,-dot(Z,x)/f,F*dot(X,y)/g,G*dot(Y,y)/g,-dot(Z,y)/g,-F*dot(X,z),-G*dot(Y,z),dot(Z,z)]);},ONE=new Float32Array([1,0,0,0,1,0,0,0,1]),PF=[null,null],WB6=new Float32Array([.9860,0,0,-.0222,1.0058,0,-.0028,-.0009,1.0545]),WEX={};let WX=0;
 // まばらな背景（曇り・雨）は、絵の細かさがこまごとに変わって見えないように、いつも少しだけずらして読む
 const off=(H,x,y)=>{const o=new Float32Array(H);for(let i=0;i<3;i++)o[6+i]+=H[i]*x+H[3+i]*y;return o;};
 const put=(t,src)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T2,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(T2,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);};
 const KM=1400,KD=new Float32Array(KM*8),hsh=(a,b,c)=>{let v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
 const st={lod:[0,0,0],dust:1},HD_=new Float32Array(16*16),AX_=new Float32Array(41*4*16),AO_=new Float32Array(16*16);
 const setT=(p,L)=>{L.forEach(([n,t,x,sm],i)=>{if(p.u[n]===undefined)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(t,x);gl.bindSampler(i,sm||null);gl.uniform1i(p.u[n],i);});};
 const free=()=>{for(let i=0;i<18;i++)gl.bindSampler(i,null);gl.activeTexture(gl.TEXTURE0);};
 // f: 30分の1秒を1とする時刻（60こまのときは .5 も来る）  src: 背景のこま（video か image か VideoFrame）
 // opt.pf: src の時刻  opt.nx: {f,src} 次のこま（間の時刻を描くときに使う）  opt.sw: 前に渡した次のこまを、今のこまにする
 function draw(race,cam,f,src,opt={}){
  if(!ready)return;const t=f/30,c0=opt.eye||camAt(cam,f),C=[c0[0],c0[1],c0[2]];
  if(opt.sw&&PF[1]!==null){[T.plate,T.plb]=[T.plb,T.plate];PF[0]=PF[1];PF[1]=null;}else if(src){put(T.plate,src);PF[0]=opt.pf===undefined?f:opt.pf;PF[1]=null;}
  if(opt.nx){if(opt.nx.src)put(T.plb,opt.nx.src);PF[1]=opt.nx.f;}
  const pt=opt.eye?T.solo:T.plate,wx=opt.eye?0:WX,far=PF[1]!==null&&PF[1]-PF[0]>1.01,ride_=RIDE[cam.n],tw=opt.eye||PF[0]===null||ride_||(PF[0]===f&&!wx)?0:PF[1]!==null?2:1,mx=tw>1&&far?clamp((f-PF[0])/(PF[1]-PF[0]),0,1):0,o1=wx?.6/1920:0,o2=wx?.6/1080:0,Hp=tw?off(hom(c0,camAt(cam,PF[0])),o1,o2):ONE,Hq=tw>1?off(hom(c0,camAt(cam,PF[1])),o1,o2):ONE,pl=u=>{gl.uniformMatrix3fv(u.uHp,false,Hp);gl.uniformMatrix3fv(u.uHq,false,Hq);gl.uniform1f(u.uTw,tw);gl.uniform1f(u.uMx,mx);gl.uniform1f(u.uWx,wx);};
  // 16頭の置き場所と、型の混ぜ具合
  const P0=[];for(let h=0;h<16;h++){const p=race.pose(h,t),o=h*16,q=[];P0[h]=p;for(let j=0;j<2;j++){const [s0,n]=G.gf[p.g[j]],x=(n>1?((p.p%n)+n)%n:0),a=Math.floor(x);q.push(s0+a,s0+(a+1)%n,x-a);}
    HD_[o]=p.pos[0];HD_[o+1]=p.pos[1];HD_[o+2]=p.pos[2];HD_[o+3]=p.yaw;HD_[o+4]=Math.tan(p.lean);HD_[o+5]=Math.tan(p.sl);HD_[o+6]=p.w[0];HD_[o+7]=p.w[1];HD_[o+8]=q[0];HD_[o+9]=q[1];HD_[o+10]=q[2];HD_[o+11]=Math.min(1,p.v/14);HD_[o+12]=q[3];HD_[o+13]=q[4];HD_[o+14]=q[5];HD_[o+15]=0;
    const A=G.ax,w0=p.w[0]*.01,w1=p.w[1]>.002?p.w[1]*.01:0,a0=q[0]*123,a1=q[1]*123,b0=q[3]*123,b1=q[4]*123;for(let i=0;i<41;i++)for(let d=0;d<3;d++){const k=i*3+d;AX_[(h*41+i)*4+d]=(A[a0+k]*(1-q[2])+A[a1+k]*q[2])*w0+(w1?(A[b0+k]*(1-q[5])+A[b1+k]*q[5])*w1:0);}}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T2,T.hd);gl.texImage2D(T2,0,gl.RGBA32F,4,16,0,gl.RGBA,gl.FLOAT,HD_);gl.bindTexture(T2,T.axt);gl.texImage2D(T2,0,gl.RGBA32F,41,16,0,gl.RGBA,gl.FLOAT,AX_);
  // 画面に入る馬と、細かさの段
  const M=vp(c0,0,0),L=[[],[],[]],near=[];let smin=1e9,smax=-1e9,wmin=1e9;for(let h=0;h<16;h++){const p=P0[h].pos,w=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15];if(w<2||p[2]<-500)continue;const x=(M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12])/w,px=c0[6]/18/w*Q.w/2,mg=1+4*px/Q.w*2,y=(M[1]*p[0]+M[5]*p[1]+M[9]*(p[2]+1)+M[13])/w;if(Math.abs(x)>mg+20*px/Q.w*2||Math.abs(y)>2.6)continue;near.push(h);smin=Math.min(smin,P0[h].s);smax=Math.max(smax,P0[h].s);if(Math.abs(x)>mg)continue;wmin=Math.min(wmin,w);const hp=px*2.4*Q.h/Q.w*16/9;L[hp>150?0:hp>58?1:2].push([w,h]);}
  L.forEach(l=>l.sort((a,b)=>a[0]-b[0]));st.lod=L.map(l=>l.length);
  if(opt.eye&&T.pn){const z=nrm(sub(C,[c0[3],c0[4],c0[5]])),x=nrm(cross([0,0,1],z)),y=cross(z,x),k=18/c0[6];gl.bindFramebuffer(gl.FRAMEBUFFER,G.fs);gl.viewport(0,0,G.sw,G.sh_);gl.disable(gl.DEPTH_TEST);gl.useProgram(F.p.p);setT(F.p,[['tE',T2,T.pn]]);gl.uniform3fv(F.p.u.uO,sub(C,G.pn.at));gl.uniformMatrix3fv(F.p.u.uB,false,[...x,...y,...z]);gl.uniform2f(F.p.u.uF,k,k*Q.h/Q.w);gl.uniform4fv(F.p.u.uL,G.pn.L);gl.bindVertexArray(G.fva);gl.drawArrays(gl.TRIANGLES,0,3);}
  const inst=a=>{gl.bindBuffer(gl.ARRAY_BUFFER,G.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STREAM_DRAW);};
  const herd=(ls,lift)=>{ls.forEach((l,i)=>{if(!l.length)return;const g=G.lod[Math.min(2,i+lift)],id=l.map(x=>x[1]);gl.bindVertexArray(G.va[Math.min(2,i+lift)]);inst(id);gl.drawElementsInstanced(gl.TRIANGLES,g.n[0],g.t,0,id.length);const ro=id.filter(q=>GEAR.roll.includes(q)),br=id.filter(q=>GEAR.breast.includes(q));if(ro.length&&g.n[1]){inst(ro);gl.drawElementsInstanced(gl.TRIANGLES,g.n[1],g.t,g.n[0]*g.z,ro.length);}if(br.length&&g.n[2]){inst(br);gl.drawElementsInstanced(gl.TRIANGLES,g.n[2],g.t,(g.n[0]+g.n[1])*g.z,br.length);}});};
  let SV,SM,SX,oc=[],mv=[0,0];
  if(near.length){
   // 太陽から見た奥行き（影用）
   const zz=SUN,xx=nrm(cross([0,0,1],zz)),yy=cross(zz,xx);let b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(const h of near){const p=P0[h].pos;for(const [u,v] of [[2.2,2.9],[-2.2,-.4]]){const q=[p[0],p[1],p[2]+v],X=dot(xx,p),Y=dot(yy,q),Z=dot(zz,p);b=[Math.min(b[0],X-2.4),Math.max(b[1],X+2.4),Math.min(b[2],Y-.3),Math.max(b[3],Y+.3),Math.min(b[4],Z-3),Math.max(b[5],Z+3)];}}
   b[4]-=26;const sx=2/(b[1]-b[0]),sy=2/(b[3]-b[2]),sz=2/(b[5]-b[4]+30),z0=b[5]+30;SV=new Float32Array([sx*xx[0],sy*yy[0],-sz*zz[0],0,sx*xx[1],sy*yy[1],-sz*zz[1],0,sx*xx[2],sy*yy[2],-sz*zz[2],0,-sx*(b[0]+b[1])/2,-sy*(b[2]+b[3])/2,sz*z0-1,1]);SM=SV.map((v,i)=>i%4===3?v:v*.5+(i%4<3?SV[(i>>2)*4+3]*.5:0));SX=[1/(b[1]-b[0]),1/(b[3]-b[2]),2/sz,b[1]-b[0]];
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.viewport(0,0,SW,SHh);gl.bindFramebuffer(gl.FRAMEBUFFER,G.sa);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(F.d.p);setT(F.d,[['uPos',T2,T.pos],['uNrm',T2,T.nrm],['uH',T2,T.hd]]);gl.uniform1f(F.d.u.uSub,0);gl.uniformMatrix4fv(F.d.u.uVP,false,SV);
   // GPUのない端末では、影の計算を省く（影の地図は、何もない状態のまま使う）
   if(Q.sh&&!wx){const l1=[],l2=[],lk=new Set(L[0].concat(L[1]).map(x=>x[1]));for(const h of near)(lk.has(h)?l1:l2).push([0,h]);herd([[],l1,l2],0);}
   // 馬より手前にあって、画面に入る物だけを選ぶ（柵・照明の柱・小屋・木）
   const zf=nrm(sub([c0[3],c0[4],c0[5]],C)),fl=Math.hypot(zf[0],zf[1])||1,fx=zf[0]/fl,fy=zf[1]/fl,tn=18/c0[6]*1.35;let dm=0;for(const h of near){const p=P0[h].pos;dm=Math.max(dm,Math.hypot(p[0]-C[0],p[1]-C[1]));}
   oc=opt.eye?[]:G.oc.filter(q=>{const x=q[3]-C[0],y=q[4]-C[1],r=q[5],w=x*fx+y*fy;return w>-r&&Math.hypot(x,y)-r<dm+8&&Math.abs(x*fy-y*fx)<Math.max(w,0)*tn+r*1.5;});
  }
  const rails=p=>{gl.bindVertexArray(G.ova);let a=-1,e=-1;for(const [,i,j] of oc){if(i!==e){if(a>=0)gl.drawElements(gl.TRIANGLES,(e-a)*3,gl.UNSIGNED_INT,a*12);a=i;}e=j;}if(a>=0)gl.drawElements(gl.TRIANGLES,(e-a)*3,gl.UNSIGNED_INT,a*12);};
  const ride=RIDE[cam.n]&&near.length&&!opt.eye;
  if(ride){ // 並走のカット：馬より手前の柵だけの型を作り、流れの向きを出す
   const c1=camAt(cam,f-.25),c2=camAt(cam,f+.25),z=nrm(sub([c0[3],c0[4],c0[5]],C));let w0=tr((smin+smax)/2,0),n=[0,0],g=null;for(let r=0,sc=(smin+smax)/2;r<4;r++){n=[-Math.sin(w0[3]),Math.cos(w0[3])];const k=((w0[0]-C[0])*n[0]+(w0[1]-C[1])*n[1])/((z[0]*n[0]+z[1]*n[1])||1e-6);g=[C[0]+z[0]*k,C[1]+z[1]*k,w0[2]+.8,1];sc+=(g[0]-w0[0])*Math.cos(w0[3])+(g[1]-w0[1])*Math.sin(w0[3]);w0=tr(sc,0);}
   const pr=m=>{const q=[0,1,3].map(i=>m[i]*g[0]+m[4+i]*g[1]+m[8+i]*g[2]+m[12+i]);return [q[0]/q[2]*.5,q[1]/q[2]*.5];},a=pr(vp(c1,0,0)),b=pr(vp(c2,0,0));mv=[b[0]-a[0],b[1]-a[1]];
   gl.bindFramebuffer(gl.FRAMEBUFFER,G.mk);gl.viewport(0,0,MW,MH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(F.m.p);gl.uniformMatrix4fv(F.m.u.uVP,false,M);gl.uniform4f(F.m.u.uFn,w0[0],w0[1],n[0],n[1]);rails();}
  // ---- ここから画面へ：背景 → 手前の物の奥行き → 地面の影 → 馬 → 毛 ----
  const uT=(Math.round(f*2)%97+97)%97;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,Q.w,Q.h);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
  gl.useProgram(F.b.p);setT(F.b,[['uPl',T2,pt],['uPq',T2,T.plb]]);pl(F.b.u);gl.uniform1f(F.b.u.uT,uT);gl.bindVertexArray(G.fva);gl.drawArrays(gl.TRIANGLES,0,3);
  if(near.length){
   {const a=smin-34,e=smax+34,A=G.gA;for(let i=0;i<=GN;i++)for(let j=0;j<=GM;j++){const p=tr(a+(e-a)*i/GN,-14+42*j/GM),o=(i*(GM+1)+j)*3;A[o]=p[0];A[o+1]=p[1];A[o+2]=p[2]+.02;}gl.bindBuffer(gl.ARRAY_BUFFER,G.gv);gl.bufferSubData(gl.ARRAY_BUFFER,0,A);}
   let pi=0;{const m=(smin+smax)/2;let d=1e9;G.shc.forEach((v,i)=>{const e=Math.abs(v-m);if(e<d){d=e;pi=i;}});}
   const LT=[['uSA',T2,T.sa,G.sN],['uSP',T2,T.sa,G.sC],['uSunMap',TA,T.sun],['uSpec',TA,T.spec],['uLut',T3,T.lut],['uPl',T2,pt],['uMk',T2,T.mk],['uPq',T2,T.plb]];
   const lt=p=>{const u=p.u;pl(u);gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform4fv(u.uSX,SX);gl.uniform3fv(u.uSun,SUN);if(u.uSH)gl.uniform3fv(u.uSH,G.sh.subarray(pi*27,pi*27+27));gl.uniform1f(u.uProbe,pi);gl.uniform1f(u.uEx,wx?WEX[cam.n]||1.5:c0[7]);if(u.uWB)gl.uniformMatrix3fv(u.uWB,false,wx?WB6:E.h.wb[cam.wb].flat());gl.uniform1f(u.uT,uT);gl.uniform2f(u.uRs,1/Q.w,1/Q.h);if(u.uMv)gl.uniform2f(u.uMv,mv[0],mv[1]);if(u.uSub)gl.uniform1f(u.uSub,0);gl.uniform3fv(u.uCam,C);gl.uniformMatrix4fv(u.uVP,false,M);};
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
   if(!ride&&oc.length){gl.colorMask(false,false,false,false);gl.useProgram(F.o.p);gl.uniformMatrix4fv(F.o.u.uVP,false,M);rails();if(cam.n==='a1start'){const g=t>=GOPEN?'go':'gt';gl.bindVertexArray(G[g]);gl.drawElements(gl.TRIANGLES,G[g+'n'],gl.UNSIGNED_INT,0);}gl.colorMask(true,true,true,true);}
   if(Q.sh&&!wx){gl.depthMask(false);gl.useProgram(F.g.p);setT(F.g,LT);lt(F.g);gl.bindVertexArray(G.gva);gl.drawElements(gl.TRIANGLES,G.gn,gl.UNSIGNED_SHORT,0);gl.depthMask(true);}
   {let k=0;for(const l of L)for(const [,h] of l){const p=P0[h].pos,c=Math.cos(P0[h].yaw),s=Math.sin(P0[h].yaw);for(let i=0;i<4;i++){const a=(i&1)*5.2-2.6,b=(i>>1)*2-1,X=p[0]+a*c-b*s,Y=p[1]+a*s+b*c,o=(k*4+i)*4;AO_[o]=X;AO_[o+1]=Y;AO_[o+2]=p[2]+a*Math.tan(P0[h].sl)+.02;AO_[o+3]=0;}k++;}if(k){gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.useProgram(F.ao.p);setT(F.ao,[['uMk',T2,T.mk]]);gl.uniform2f(F.ao.u.uMv,mv[0],mv[1]);gl.uniform2f(F.ao.u.uRs,1/Q.w,1/Q.h);gl.uniform1f(F.ao.u.uWx,wx);gl.uniformMatrix4fv(F.ao.u.uVP,false,M);gl.bindVertexArray(G.oq);gl.bindBuffer(gl.ARRAY_BUFFER,G.ov);gl.bufferSubData(gl.ARRAY_BUFFER,0,AO_);gl.drawElements(gl.TRIANGLES,k*6,gl.UNSIGNED_SHORT,0);gl.disable(gl.BLEND);gl.depthMask(true);}}
   const FH=opt.grass?F.hg:F.h;gl.useProgram(FH.p);setT(FH,[...LT,['uPos',T2,T.pos],['uNrm',T2,T.nrm],['uH',T2,T.hd],['uCoat',TA,T.coat],['uSilk',TA,T.silk],['uCloth',TA,T.cloth],['uRough',TA,T.rough],['uNmap',T2,T.nm],['uMat',T2,T.mat]]);lt(FH);gl.uniform1iv(FH.u.uRl,ROUGH);if(FH.u.uGr)gl.uniform1f(FH.u.uGr,opt.grass||0);herd(L,Q.lod);
   if(Q.hair){gl.useProgram(F.r.p);setT(F.r,[...LT,['uH',T2,T.hd],['uAx',T2,T.axt],['uPos',T2,T.pos],['uNrm',T2,T.nrm]]);lt(F.r);gl.uniform3fv(F.r.u.uMane,G.mane);gl.uniform1f(F.r.u.uTime,t);gl.uniform1f(F.r.u.uWid,1);L.forEach((l,i)=>{if(!l.length||(!Q.sh&&i>1))return;const g=G.hair[Math.min(2,i+Q.lod+(Q.sh?0:1))];gl.bindVertexArray(g.v);inst(l.map(x=>x[1]));gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0,l.length);});}
  }
  // 砂ぼこり
  if(near.length&&!opt.eye&&st.dust>0&&Q.sh){let n=0;const DU=.85*st.dust*(wx===2?.25:1),SX_=[];
   for(const h of near){const p=P0[h],v=p.v;if(v<3||n>KM-80)continue;const vis=L[0].concat(L[1],L[2]).find(q=>q[1]===h);if(!vis)continue;const far=vis[0],lite=far>150,ph=(p.p/30)*3,rate=3*v/7.08*Math.pow(clamp(v/15.2,.3,1),-.55),e0=Math.floor(ph),life=1.35,ne=Math.min(11,Math.floor(life*rate)+1),fast=clamp(v/15,0,1),kick=(t<4?1.7:1);
    for(let j=0;j<ne;j++){const e=e0-j,ag=(ph-e)/rate;if(ag<0||ag>life||t-ag<-1.3)continue;const r1=hsh(h,e,1),r2=hsh(h,e,2),r3=hsh(h,e,3),se=p.s-v*ag-.35-1.1*r1+ag*(2.6*Math.exp(-ag*2.2)),ye=p.y+(r2-.5)*.62,q=tr(se,ye),z=.10+.55*Math.pow(ag,.62)*(.7+.6*r3),R_=.24+.92*Math.pow(ag,.62)*(.75+.5*r1),al=DU*fast*kick*(.50+.34*r3)*sm(0,.07,ag)*Math.pow(1-ag/life,1.5);
     if(al>.006&&n<KM){KD.set([q[0],q[1],z,R_,al,r2,0,0],n*8);n++;}
     if(!lite&&ag<.52)for(let c=0;c<(far<45?9:5);c++){const a=hsh(h,e,10+c),b=hsh(h,e,20+c),d=hsh(h,e,30+c),z2=.06+(1.6+2.9*a)*ag-4.9*ag*ag;if(z2<0||n>=KM)continue;const q2=tr(p.s-v*ag-.3+ag*(v*.18-3.4*b),p.y+(d-.5)*.5+(d-.5)*1.5*ag);KD.set([q2[0],q2[1],z2,.005+.010*b*a,Math.min(.8,DU*.9)*fast,a,1,0],n*8);n++;}}}
   if(n){const zc=nrm(sub(C,[c0[3],c0[4],c0[5]])),xc=nrm(cross([0,0,1],zc)),yc=cross(zc,xc);
    // 奥から順に重ねる
    const od=[...Array(n).keys()].map(i=>[M[3]*KD[i*8]+M[7]*KD[i*8+1]+M[11]*KD[i*8+2],i]).sort((a,b)=>b[0]-a[0]),B=new Float32Array(n*8);od.forEach(([,i],k)=>B.set(KD.subarray(i*8,i*8+8),k*8));
    let pi=0;{const m=(smin+smax)/2;let d=1e9;G.shc.forEach((v,i)=>{const e=Math.abs(v-m);if(e<d){d=e;pi=i;}});}
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(F.k.p);const u=F.k.u;setT(F.k,[['uSA',T2,T.sa,G.sN],['uSP',T2,T.sa,G.sC],['uSunMap',TA,T.sun],['uSpec',TA,T.spec],['uLut',T3,T.lut],['uPl',T2,pt],['uMk',T2,T.mk],['uPq',T2,T.plb]]);pl(u);gl.uniform3fv(u.uSun,SUN);if(u.uSH)gl.uniform3fv(u.uSH,G.sh.subarray(pi*27,pi*27+27));gl.uniform1f(u.uEx,wx?WEX[cam.n]||1.5:c0[7]);if(u.uWB)gl.uniformMatrix3fv(u.uWB,false,wx?WB6:E.h.wb[cam.wb].flat());gl.uniform1f(u.uT,uT);gl.uniform2f(u.uRs,1/Q.w,1/Q.h);if(u.uMv)gl.uniform2f(u.uMv,mv[0],mv[1]);gl.uniform3fv(u.uCam,C);gl.uniformMatrix4fv(u.uVP,false,M);gl.uniform3fv(u.uXx,xc);gl.uniform3fv(u.uYy,yc);
    gl.bindVertexArray(G.kv);gl.bindBuffer(gl.ARRAY_BUFFER,G.kb);gl.bufferSubData(gl.ARRAY_BUFFER,0,B);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.BLEND);gl.depthMask(true);st.kn=n;}}
  gl.disable(gl.DEPTH_TEST);if(wx===2){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(F.w.p);gl.uniform1f(F.w.u.uT2,(t+20)%600);gl.uniform2f(F.w.u.uAs,Q.w/Q.h,1.15/Q.h);gl.bindVertexArray(G.fva);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);}
  gl.bindVertexArray(null);free();
 }
 return {load,draw,pano,gl,Q,st,targets,sky(k){WX=k;PF[0]=PF[1]=null;},get wx(){return WX;},cam:n=>G.cams.find(c=>c.n===n),cams:()=>G.cams,get E(){return E;}};}
// e: e.bin をほどいたもの。時刻tのカメラから見た、16頭の画面の横の位置（0〜1）と大きさ
function solo(h0,run,th=0,c=1080,v=9){return {pose(h,t){let [X,Y,Z,a]=tr(c,v);a+=th;if(h!==h0)return {g:[6,6],w:[1,0],p:0,pos:[X,Y,-900],yaw:a,lean:0,sl:0,v:0,s:c,y:v};return run?{g:[1,1],w:[1,0],p:t*2.16*30,pos:[X,Y,Z],yaw:a,lean:0,sl:0,v:15,s:c,y:v}:{g:[6,6],w:[1,0],p:0,pos:[X,Y,Z],yaw:a,lean:0,sl:0,v:0,s:c,y:v};},at:tr(c,v)};}
function eye(E,cuts){K_=K_||E.g('trk');const A=E.g('cam'),L=cuts.map(([n,a,b])=>[a,b,E.h.cams.find(c=>c.n===n)]);return (t,S,Y)=>{const q=L.find(c=>t>=c[0]-1e-6&&t<c[1]-1e-6);if(!q||!q[2])return null;const c=q[2],f=clamp(Math.round(t*30-c.ff),0,c.k-1),o=(c.o+f)*8,C=[A[o],A[o+1],A[o+2]],z=nrm(sub(C,[A[o+3],A[o+4],A[o+5]])),x=nrm(cross([0,0,1],z)),g=A[o+6]/36;return S.map((s,i)=>{const p=tr(Math.min(s,2300),Y[i]),d=sub([p[0],p[1],p[2]+1.4],C),w=-dot(d,z);return w<1?[9,0]:[.5+g*dot(d,x)/w,g*2.4/w];});};}
return {RIDE,make,Race,tr,curva,unpack,eye,solo};
})();
