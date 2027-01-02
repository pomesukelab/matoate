/* ================= 外の景色 =================
   遊べる範囲の外側（見た目だけ。当たり判定も影もない）。
   FAR.g   街の続き・畑・工場・山など。方角ごとに 1 つの形にまとめ、材質は 1 つだけ（描く回数を増やさない）
   FAR.bg  ずっと遠くの山並みと街の影。空と同じように、見る人に付いて動く
   二人プレイで街を同じにする乱数（RND$）は使わない。FR（自前の乱数）だけを使うので、どの端末でも同じ景色になる */
const FAR={g:new THREE.Group(),bg:null,mats:[],smoke:null,lights:null,type:''};FAR.g.name='far';scene.add(FAR.g);
let FR=mulberry32(1);const fr=(a,b)=>a+(b-a)*FR(),fpick=a=>a[FR()*a.length|0];
// かすみ：外の景色は、同じ式で、効きだけを材質ごとに変えられるようにする
{const C=THREE.ShaderChunk,a='  float rfS = pow( max( dot( rfDir, realSunDir ), 0.0 ), 7.0 );';if(!C.fog_fragment.includes(a))console.warn('fog');C.fog_fragment=C.fog_fragment.replace(a,' #ifdef FARFOGK\n  rfF *= FARFOGK;\n #endif\n'+a);}
const FU={fSun:{value:new V3(0,1,0)},fSunC:{value:new V3()},fSky:{value:new V3()},fGnd:{value:new V3()},fHor:{value:new V3()},fSunK:{value:1},fNight:{value:0},fEm:{value:0},fNz:{value:new THREE.Vector2(-1e6,0)},fTime:{value:0},fHz:{value:1},fBz:{value:.7},fDk:{value:1},fShT:{value:null},fShP:{value:new THREE.Vector4()}};
const FAR_LIT=`uniform vec3 fSun,fSunC,fSky,fGnd,fHor;uniform float fNight,fEm,fTime,fHz;
#ifdef VRLIT
uniform vec3 vrSunC,vrSkyC,vrGndC;
#define F_SC vrSunC
#define F_SK vrSkyC
#define F_GD vrGndC
#else
#define F_SC fSunC
#define F_SK fSky
#define F_GD fGnd
#endif
vec3 fLin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}
float fH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`;
// 塀の外の建物の影（farShadows の絵）を読む。画素の計算だけに入れる（頂点の計算では texture2DLodEXT が使えない。FAR_LIT は、しぶきや粉じんの頂点の計算にも入る）
const FAR_SH=`uniform sampler2D fShT;uniform vec4 fShP;uniform vec2 fNz;
float fNt(vec3 w){return step(fNz.x+fract(dot(floor(w.xz*.02),vec2(.618,.414)))*fNz.y,w.z);}
float farSh(vec3 w){vec2 u=w.xz*fShP.x;if(w.y>.45||fShP.x<=0.||max(abs(u.x),abs(u.y))>.495)return 1.;return 1.-texture2DLodEXT(fShT,u+.5,clamp(log2(length(cameraPosition-w)*.004),0.,5.)).r;}
`;
// 建物の壁：窓は絵を使わず、画素の大きさに合わせてならしながら計算する（遠くでちらつかない）
// col.a の番号：0 色だけ　1 四角い窓　2 横長の窓　3 ガラスの壁　4 ベランダ　5 工場の壁　6 家　7 光る物　8 畑・緑地　9 水
const FAR_FS=`${FAR_LIT}${FAR_SH}varying vec3 vN;varying vec4 vC;varying vec2 vU;varying float vY;varying vec3 vW;
#include <fog_pars_fragment>
float fI(float x,float a,float b,float w){float p=x-w*.5,q=x+w*.5,P=floor(p),Q=floor(q);return ((Q-P)*(b-a)+clamp(q-Q-a,0.,b-a)-clamp(p-P-a,0.,b-a))/w;}
void main(){vec3 n=normalize(vN);float st=floor(vC.a*255.+.5),kn=floor(st/16.);st-=kn*16.;float gl=0.,ao=1.,lt=0.;vec3 al=fLin(vC.rgb),em=vec3(0.),V=normalize(cameraPosition-vW);
 if(st>.5&&st<6.5){
  vec2 w=max(fwidth(vU),vec2(.001)),id=floor(vU);float h=fH(id),fz=smoothstep(.45,1.3,max(w.x,w.y));
  float wx,wy;
  if(st<1.5){wx=fI(vU.x,.24,.76,w.x);wy=fI(vU.y,.30,.80,w.y);}
  else if(st<2.5){wx=fI(vU.x,.03,.97,w.x);wy=fI(vU.y,.34,.80,w.y);}
  else if(st<3.5){wx=fI(vU.x,.035,.965,w.x);wy=fI(vU.y,.05,.95,w.y);}
  else if(st<4.5){wx=fI(vU.x,.05,.95,w.x);wy=fI(vU.y,.36,.94,w.y);al*=mix(1.,.62,wy*wx);wx=fI(vU.x,.2,.8,w.x);wy*=.8;}
  else if(st<5.5){wx=0.;wy=0.;al*=.86+.14*fI(vU.x*6.,0.,.5,w.x*6.);}
  else{wx=fI(vU.x,.28,.72,w.x)*mix(step(.35,h),.65,fz);wy=fI(vU.y,.36,.78,w.y);}
  gl=wx*wy;
  float day=mix(h,.5,fz);vec3 r=reflect(-V,n);float cs=clamp(dot(V,n),0.,1.),f=.06+.5*pow(1.-cs,4.);
  vec3 sk=mix(fHor*.95,F_SK*1.15,clamp(r.y*1.7+.05,0.,1.));
  if(st>2.5&&st<3.5){f=.34+.4*pow(1.-cs,3.);sk*=.72+.5*day;}
  vec3 in_=al*.05+vec3(.012,.015,.018)+(st<3.5?vec3(.10,.09,.07)*step(.72,day)*(1.-fz)*.6*F_SK:vec3(0.));
  float fE=fEm*fNt(vW),pr=(.05+.40*kn/15.)*fE,on=mix(step(1.-pr,fH(id+3.7)),pr,fz);
  em=mix(vec3(1.,.66,.32),vec3(.82,.92,1.),step(.62,mix(fH(id+9.1),.5,fz)))*on*fE*(st<2.5?.62:.5)*(.35+1.1*day);
  vec3 g=in_*(.4+F_SK)+sk*f;al=al;lt=gl;
  ao=mix(.5,1.,smoothstep(0.,26.,vY));
  float nl=max(dot(n,fSun),0.);vec3 c=al*(F_SC*nl*mix(.45,1.,smoothstep(4.,30.,vY))+mix(F_GD,F_SK,n.y*.5+.5)*ao);
  c=mix(c,g*mix(.6,1.,ao),gl)+em*gl;
  c+=vec3(1.,.55,.22)*fNight*.05*exp(-vY*.12)*al;
  gl_FragColor=vec4(c,1.);
 }else{
  if(st>8.5){vec3 r=reflect(-V,n);vec3 c=mix(al*(F_SK*.5+F_SC*.05),mix(fHor,F_SK,clamp(r.y*1.3,0.,1.)),.12+.8*pow(1.-clamp(V.y,0.,1.),5.));gl_FragColor=vec4(c,1.);}
  else{if(st>6.5&&st<7.5)em=al*(.25+3.*fEm*fNt(vW));
  if(st>7.5){float t=fH(floor(vW.xz*.7));al*=.86+.28*mix(t,.5,smoothstep(.2,1.,max(fwidth(vW.x),fwidth(vW.z))));al*=1.+vec3(.20,.12,.10)*sin(vW.x*.29+2.*sin(vW.z*.21))*sin(vW.z*.33+1.6*sin(vW.x*.17));}
  ao=n.y>.7?1.:mix(.55,1.,smoothstep(0.,14.,vY));
  vec3 c=al*(F_SC*max(dot(n,fSun),0.)+mix(F_GD,F_SK,n.y*.5+.5)*ao)+em;
  c+=vec3(1.,.55,.22)*fNight*.05*exp(-vY*.12)*al;gl_FragColor=vec4(c,1.);}
 }
#include <fog_fragment>
}`;
const FAR_VS=`attribute vec4 col;varying vec3 vN;varying vec4 vC;varying vec2 vU;varying float vY;varying vec3 vW;
#include <fog_pars_vertex>
void main(){vN=normal;vC=col;vU=uv;vY=position.y;vW=position;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FKP='mix(1.,fHz,smoothstep(320.,1300.,rfD))',FKV='mix(1.,fHz,smoothstep(320.,1300.,D))';
function farMat(vs,fs,o){const m=new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),REALFOGU,FU,(o&&o.u)||{}),vertexShader:vs,fragmentShader:fs,fog:true},(o&&o.p)||{}));m.defines=Object.assign({},(o&&o.d)||{});m.extensions.derivatives=m.extensions.shaderTextureLOD=true;return m;}
let FARM=null;
// ---- 形をためる入れ物。1 つの頂点は 位置・向き・色と番号・窓の升目
class FarBuf{constructor(n){this.P=new Float32Array(n*3);this.N=new Int8Array(n*4);this.C=new Uint8Array(n*4);this.U=new Float32Array(n*2);this.I=[];this.n=0;this.cap=n;this.T=null;}
  grow(){const c=this.cap*2,G=(A,T,k)=>{const b=new T(c*k);b.set(A);return b;};this.P=G(this.P,Float32Array,3);this.N=G(this.N,Int8Array,4);this.C=G(this.C,Uint8Array,4);this.U=G(this.U,Float32Array,2);this.cap=c;}
  // f の中で足した形を、(x,y,z) に置いて yaw だけ回す
  at(x,y,z,yaw,f){const o=this.T;this.T=[x,y,z,Math.cos(yaw),Math.sin(yaw)];f(this);this.T=o;return this;}
  v(x,y,z,nx,ny,nz,c,st,u,w){if(this.n>=this.cap)this.grow();const T=this.T;if(T){const a=x*T[3]+z*T[4],b=-x*T[4]+z*T[3],e=nx*T[3]+nz*T[4],f=-nx*T[4]+nz*T[3];x=a+T[0];y+=T[1];z=b+T[2];nx=e;nz=f;}const i=this.n++;this.P[i*3]=x;this.P[i*3+1]=y;this.P[i*3+2]=z;this.N[i*4]=nx*127;this.N[i*4+1]=ny*127;this.N[i*4+2]=nz*127;this.C[i*4]=c[0]*255;this.C[i*4+1]=c[1]*255;this.C[i*4+2]=c[2]*255;this.C[i*4+3]=st;this.U[i*2]=u||0;this.U[i*2+1]=w||0;return i;}
  tri(a,b,c){this.I.push(a,b,c);}
  // 4 すみ（左下・右下・右上・左上。外から見て左回り）
  quad(a,b,c,d,col,st,u0,v0,u1,v1){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const i=this.v(a[0],a[1],a[2],nx,ny,nz,col,st||0,u0,v0);this.v(b[0],b[1],b[2],nx,ny,nz,col,st||0,u1,v0);this.v(c[0],c[1],c[2],nx,ny,nz,col,st||0,u1,v1);this.v(d[0],d[1],d[2],nx,ny,nz,col,st||0,u0,v1);this.I.push(i,i+1,i+2,i,i+2,i+3);}
  // 箱。o.f＝描く面（1:+x 2:-x 4:+z 8:-z 16:上）。外側の面は見えないので省ける
  box(cx,y0,cz,w,h,d,col,o){o=o||{};const f=o.f==null?31:o.f,st=o.st||0,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,y1=y0+h,bw=o.bw||3.2,fh=o.fh||3.5,nx=Math.max(1,Math.round(w/bw)),nz=Math.max(1,Math.round(d/bw)),nv=st&&st<7?Math.max(1,Math.round(h/fh)):1,s=(FR()*64|0),sk=st+(o.kn||0);
    if(f&1)this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,sk,s,0,s+nz,nv);
    if(f&2)this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,sk,s+7,0,s+7+nz,nv);
    if(f&4)this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,sk,s+13,0,s+13+nx,nv);
    if(f&8)this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,sk,s+29,0,s+29+nx,nv);
    if(f&16)this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],o.roof||col,o.rst||0);}
  // 切妻屋根の家。棟は x 方向（rot で z 方向）
  house(cx,cz,w,d,h,rh,col,roof,rot,f){const Y0=0,e=.5,hw=w/2,hd=d/2,X=(a,b)=>rot?[cx+b,cz-a]:[cx+a,cz+b],q=(a,b,y)=>{const p=X(a,b);return [p[0],y,p[1]];},s=FR()*64|0,nw=Math.max(1,Math.round(w/3)),nd=Math.max(1,Math.round(d/3)),nv=Math.max(1,Math.round(h/2.9));
    this.quad(q(-hw,hd,Y0),q(hw,hd,Y0),q(hw,hd,h),q(-hw,hd,h),col,6,s,0,s+nw,nv);this.quad(q(hw,-hd,Y0),q(-hw,-hd,Y0),q(-hw,-hd,h),q(hw,-hd,h),col,6,s+9,0,s+9+nw,nv);
    this.quad(q(hw,hd,Y0),q(hw,-hd,Y0),q(hw,-hd,h),q(hw,hd,h),col,6,s+21,0,s+21+nd,nv);this.quad(q(-hw,-hd,Y0),q(-hw,hd,Y0),q(-hw,hd,h),q(-hw,-hd,h),col,6,s+33,0,s+33+nd,nv);
    const r=h+rh,o=.18*rh/(hd||1);this.quad(q(-hw-e,hd+e,h-o),q(hw+e,hd+e,h-o),q(hw+e,0,r),q(-hw-e,0,r),roof,0);this.quad(q(hw+e,-hd-e,h-o),q(-hw-e,-hd-e,h-o),q(-hw-e,0,r),q(hw+e,0,r),roof,0);
    for(const sg of [1,-1]){const a=q(sg*hw,sg*hd,h),b=q(sg*hw,-sg*hd,h),c=q(sg*hw,0,r-.1),n=rot?[0,0,-sg]:[sg,0,0];const i=this.v(...a,...n,col,0);this.v(...b,...n,col,0);this.v(...c,...n,col,0);this.I.push(i,i+1,i+2);}}
  // 円柱・円すい台
  cyl(cx,y0,cz,r0,r1,h,seg,col,o){o=o||{};const st=o.st||0,nv=st&&st<7?Math.max(1,Math.round(h/(o.fh||3.5))):1,sl=(r0-r1)/h;let p0=-1;const bn=o.band;for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),l=Math.hypot(1,sl),A=this.v(cx+c*r0,y0,cz-s*r0,c/l,sl/l,-s/l,col,st,i*(o.uk||1),0),B=this.v(cx+c*r1,y0+h,cz-s*r1,c/l,sl/l,-s/l,bn||col,st,i*(o.uk||1),nv);if(i)this.I.push(p0,A,B,p0,B,p0+1);p0=A;}
    if(o.cap!==0){const m=this.v(cx,y0+h,cz,0,1,0,o.roof||col,0);let q=-1;for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,k=this.v(cx+Math.cos(a)*r1,y0+h,cz-Math.sin(a)*r1,0,1,0,o.roof||col,0);if(i)this.I.push(m,q,k);q=k;}}}
  // 2 点をつなぐ角材（4 面）
  beam(a,b,w,col,w2,st){const A=new V3(...a),D=new V3(...b).sub(A),L=D.length();D.divideScalar(L);const S=new V3(-D.z,0,D.x);if(S.lengthSq()<1e-4)S.set(1,0,0);S.normalize();const T=new V3().crossVectors(S,D),h=w/2,h2=(w2==null?w:w2)/2,p=(e,s,t,k)=>[e[0]+S.x*s*k+T.x*t*k,e[1]+S.y*s*k+T.y*t*k,e[2]+S.z*s*k+T.z*t*k];
    for(const [s0,t0,s1,t1] of [[1,1,-1,1],[-1,1,-1,-1],[-1,-1,1,-1],[1,-1,1,1]])this.quad(p(a,s0,t0,h),p(a,s1,t1,h),p(b,s1,t1,h2),p(b,s0,t0,h2),col,st||0);}
  geo(){const g=new THREE.BufferGeometry(),n=this.n;g.setAttribute('position',new THREE.BufferAttribute(this.P.slice(0,n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(this.N.slice(0,n*4),4,true));g.setAttribute('col',new THREE.BufferAttribute(this.C.slice(0,n*4),4,true));g.setAttribute('uv',new THREE.BufferAttribute(this.U.slice(0,n*2),2));g.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(this.I),1):new THREE.BufferAttribute(new Uint16Array(this.I),1));g.computeBoundingSphere();return g;}
}
// 方角ごと（8 方向）に分けてためる
const FSEC=8;let FB=null;const fsec=(x,z)=>FB[(Math.floor((Math.atan2(z,x)/(Math.PI*2)+1+.5/FSEC)*FSEC))%FSEC];
function farFlush(){FARM=FARM||farMat(FAR_VS,FAR_FS,{d:{FARFOGK:FKP,VRFOGK:FKV}});for(const b of FB){if(!b.n)continue;const m=new THREE.Mesh(b.geo(),FARM);m.matrixAutoUpdate=false;m.name='far';FAR.g.add(m);}FB=null;}
// 見えない面：外側の建物の、外を向いた面
const fFace=(x,z)=>31&~((x>BX_+4?1:0)|(x<ORG-4?2:0)|(z>BX_+4?4:0)|(z<ORG-4?8:0));
// ---- 街並み
const FWALL=[[.62,.60,.56],[.70,.69,.66],[.54,.52,.49],[.66,.62,.55],[.50,.40,.33],[.58,.47,.38],[.74,.73,.71],[.44,.45,.47],[.60,.55,.50],[.68,.66,.60],[.52,.36,.29],[.56,.57,.58]],FGLASS=[[.24,.34,.42],[.20,.28,.34],[.28,.40,.44],[.22,.24,.30],[.34,.42,.46],[.18,.30,.32]],FROOF=[[.44,.44,.42],[.36,.37,.36],[.52,.51,.48],[.40,.45,.40],[.33,.34,.36],[.48,.44,.40]];
function farTower(b,x,z,w,d,h,f,near){const kn=(FR()*FR()*15.9|0)*16,g=FR(),st=h>58?(g<.62?3:g<.85?2:4):h>24?(g<.2?3:g<.52?2:g<.76?1:4):(g<.62?1:g<.82?4:2),c=st===3?fpick(FGLASS):fpick(FWALL),k=fr(.86,1.1),col=[c[0]*k,c[1]*k,c[2]*k],roof=fpick(FROOF),fh=st===3?3.9:3.4,bw=st===3?1.9:st===4?3.6:st===2?2.4:3.1;
  if(h>64&&FR()<.6){const h1=h*fr(.5,.78),k2=fr(.62,.82);b.box(x,0,z,w,h1,d,col,{st,kn,f,roof,fh,bw});b.box(x,h1,z,w*k2,h-h1,d*k2,col,{st,kn,f,roof,fh,bw});FSH.push([x,z,w,d,h]);w*=k2;d*=k2;}
  else{b.box(x,0,z,w,h,d,col,{st,kn,f,roof,fh,bw});FSH.push([x,z,w,d,h]);}
  if(near||h>50){const q=fr(.28,.5);b.box(x+fr(-.18,.18)*w,h,z+fr(-.18,.18)*d,w*q,fr(2.6,5),d*q,fpick(FROOF),{f});if(near&&FR()<.6)b.box(x+fr(-.3,.3)*w,h,z+fr(-.3,.3)*d,fr(1.5,3.5),fr(1.2,2.4),fr(1.5,3.5),[.66,.67,.67],{f});}
  if(h>90&&FR()<.7){b.beam([x,h+3,z],[x,h+fr(14,30),z],.9,[.75,.3,.22],.3);FAR.red.push([x,h+22,z]);}else if(h>62)FAR.red.push([x+w*.4,h+1,z+d*.4]);
  if(near&&h<46&&FR()<.22){const c2=fpick([[.72,.16,.13],[.12,.30,.62],[.86,.62,.12],[.90,.90,.88],[.10,.46,.34]]),ww=Math.min(w*.8,12);const ax=Math.abs(x)>Math.abs(z);b.box(x+(ax?-Math.sign(x)*w*.42:0),h+1.4,z+(ax?0:-Math.sign(z)*d*.42),ax?.5:ww,4.6,ax?ww:.5,c2,{f:15&f,st:7});FBB.push([x+(ax?-Math.sign(x)*(w*.42+.27):0),h+3.7,z+(ax?0:-Math.sign(z)*(d*.42+.27)),ax?-Math.sign(x):0,ax?0:-Math.sign(z),ww*.97,FR()*9|0]);}}
// 屋上の広告の絵（街の看板と同じ絵。part_sign.js）
let FBB=[];
function farBoards(){if(!FBB.length)return;sgLoad();const P=[],U=[],I=[];for(const [x,y,z,nx,nz,w,k] of FBB){const r=k<7?SGA.h(k):SGA.b(k-7),a=w/2,b=2.2,tx=nz,tz=-nx,i=P.length/3;P.push(x-tx*a,y-b,z-tz*a,x+tx*a,y-b,z+tz*a,x+tx*a,y+b,z+tz*a,x-tx*a,y+b,z-tz*a);U.push(r[0],r[3],r[2],r[3],r[2],r[1],r[0],r[1]);I.push(i,i+1,i+2,i,i+2,i+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,farTexMat(SGT,{d:{'FTX_(c)':'(c)*.55',FLIT:'0.;c+=texture2D(map,vU).rgb*fEm*.9'}}));m.matrixAutoUpdate=false;FAR.g.add(m);}
function farBlocks(o){const K=o.K||12,cl=o.cl||[];
  const gq=(b,cx,cz)=>{const g=FR(),v=fr(.20,.34),c=g<.72?[v,v,v*1.02]:g<.86?[.30,.36,.20]:[.44,.39,.31];b.quad([cx-16.2,.09,cz+16.2],[cx+16.2,.09,cz+16.2],[cx+16.2,.09,cz-16.2],[cx-16.2,.09,cz-16.2],c,8);};
  for(const q of buildings)if(q.hp===Infinity&&q.h>5&&(q.maxX<ORG||q.minX>BX_||q.maxZ<ORG||q.minZ>BX_))FSH.push([(q.minX+q.maxX)/2,(q.minZ+q.maxZ)/2,q.maxX-q.minX,q.maxZ-q.minZ,q.top]);
  for(let i=-K;i<GN+K;i++)for(let j=-K;j<GN+K;j++){const x0=ORG+PITCH*i+BS,z0=ORG+PITCH*j+BS,cx=x0+17,cz=z0+17;if(o.skip&&o.skip(cx,cz,i,j))continue;if(i>=-1&&i<=GN&&j>=-1&&j<=GN){if(i<0||j<0||i>=GN||j>=GN)gq(fsec(cx,cz),cx,cz);continue;}
    const ed=Math.max(Math.abs(cx-10),Math.abs(cz-10))-290,near=ed<190,b=fsec(cx,cz),f=fFace(cx,cz),r=FR();
    if(r<.07){farPark(b,cx,cz,near);continue;}
    gq(b,cx,cz);
    let cen=0;for(const c of cl){const d=Math.hypot(cx-c[0],cz-c[1])/c[2];cen=Math.max(cen,(1-d)*c[3]);}
    const H=()=>{const u=FR();return cen>.05?fr(24,46)+cen*Math.pow(FR(),1.6)*o.tall:u<.55?fr(9,20):u<.88?fr(18,34):fr(30,o.mid||58);};
    if(cen>.35||r<.30)farTower(b,cx+fr(-2,2),cz+fr(-2,2),fr(20,31),fr(20,31),H(),f,near);
    else if(!near||r<.62){const ax=FR()<.5,s=fr(-3,3);for(const e of [-1,1])farTower(b,cx+(ax?e*8.6+s*.3:fr(-1,1)),cz+(ax?fr(-1,1):e*8.6+s*.3),ax?fr(12,15.5):fr(22,32),ax?fr(22,32):fr(12,15.5),H(),f,near);}
    else for(const ex of [-1,1])for(const ez of [-1,1]){if(FR()<.1)continue;farTower(b,cx+ex*8.6,cz+ez*8.6,fr(11,15.5),fr(11,15.5),FR()<.7?fr(8,20):fr(16,34),f,near);}}}
function farOutskirts(p,cl,sea,hi){const K0=12,K1=42;for(let i=-K1;i<GN+K1;i++)for(let j=-K1;j<GN+K1;j++){if(i>=-K0&&i<GN+K0&&j>=-K0&&j<GN+K0)continue;const x=ORG+PITCH*(i+.7),z=ORG+PITCH*(j+.7),d=Math.max(Math.abs(x),Math.abs(z));if(sea!=null&&x>sea)continue;if(FR()>p*(1.25-d/3200))continue;let c=0;for(const q of cl)c=Math.max(c,(1-Math.hypot(x-q[0],z-q[1])/q[2])*q[3]);
  const h=c>.05?fr(24,50)+c*Math.pow(FR(),1.5)*(hi||120):FR()<.8?fr(10,26):fr(26,56),w=c>.05?fr(24,38):fr(20,46),e=c>.05?fr(24,38):fr(18,42),k=fpick(FWALL),v=fr(.8,1.1);fsec(x,z).box(x,-.4,z,w,h,e,[k[0]*v,k[1]*v,k[2]*v],{st:h>50&&FR()<.6?3:fpick([1,2,4]),kn:(FR()*9|0)*16,f:16|(x>0?2:1)|(z>0?8:4),roof:fpick(FROOF),bw:3.2});if(h>100)FAR.red.push([x,h+3,z]);}}
function farPark(b,cx,cz,near){b.quad([cx-17,.12,cz+17],[cx+17,.12,cz+17],[cx+17,.12,cz-17],[cx-17,.12,cz-17],[.33,.40,.23],8);for(let k=near?9:4;k>0;k--)farBlob(b,cx+fr(-14,14),0,cz+fr(-14,14),fr(3,5),fr(6,11));}
// 遠い木のかたまり（丸い 5 角の山）
function farBlob(b,x,y,z,r,h,c){c=c||fpick([[.20,.31,.14],[.25,.36,.16],[.17,.27,.13],[.30,.38,.17]]);const N=5,a0=FR()*6.28,T=b.v(x,y+h,z,0,1,0,[c[0]*1.25,c[1]*1.25,c[2]*1.25],8);let p=-1,f0=-1;for(let i=0;i<=N;i++){const a=a0+i/N*Math.PI*2,k=fr(.86,1.1),cs=Math.cos(a),sn=-Math.sin(a),m=b.v(x+cs*r*k,y+h*.5,z+sn*r*k,cs*.8,.6,sn*.8,c,8),q=b.v(x+cs*r*.62,y+h*.1,z+sn*r*.62,cs*.9,-.3,sn*.9,[c[0]*.6,c[1]*.6,c[2]*.6],8);if(i){b.tri(p,m,T);b.tri(f0,q,m);b.tri(f0,m,p);}p=m;f0=q;}}
// 高架の続き（まっすぐ外へ）
function farHighway(){const H=9.2,R0=ORG+PITCH*2,xa=R0+3.2,xb=R0+RW-.6,cx=(xa+xb)/2,w=xb-xa,C=[.58,.57,.54],G=[.43,.45,.46];
  for(const [z0,z1] of [[BX_+1,1010],[-1010,ORG-1]]){const b=fsec(cx,(z0+z1)/2),L=z1-z0,zc=(z0+z1)/2;b.box(cx,H-.8,zc,w,.8,L,C,{roof:[.23,.23,.24]});b.box(cx,H-2.3,zc,w*.7,1.5,L,G,{f:15});for(const x of [xa+.2,xb-.2])b.box(x,H,zc,.4,1.05,L,C);for(const x of [xa+.2,xb-.2])b.box(x,H+1.05,zc,.12,1.9,L,[.60,.68,.72],{f:3});
    for(let z=z0>0?z0+18:z1-20;z>z0&&z<z1;z+=(z0>0?PITCH:-PITCH)){b.box(cx,0,z,3,H-3.3,2.4,C,{f:15});b.box(cx,H-3.4,z,w-1.6,1.6,3.2,C,{f:15});}
    for(let k=0;k<14;k++){const c=fpick([[.82,.82,.80],[.16,.17,.19],[.60,.10,.09],[.20,.30,.50],[.55,.56,.58]]),z=fr(z0+6,z1-6),x=cx+fpick([-4.6,-1.6,1.8,4.8]);b.box(x,H+.35,z,1.8,.8,4.4,c);b.box(x,H+1.1,z+.2,1.55,.55,2.3,[.10,.12,.14],{roof:c});}}}
// ---- 地面の続き。遊べる範囲の 3 倍先まで、同じ道路の絵を敷き、その先は空から見た街の絵
function farAerial(kind){const S=512,[c,x]=cv(S,S);const R=mulberry32(77),q=(a,b)=>a+(b-a)*R();
  if(kind==='town'){x.fillStyle='#55544f';x.fillRect(0,0,S,S);for(let i=0;i<S;i+=32)for(let j=0;j<S;j+=32){let u=i+3;while(u<i+29){const w=Math.min(q(6,16),i+29-u);let v=j+3;while(v<j+29){const h=Math.min(q(6,16),j+29-v),g=q(70,150);if(w>3&&h>3){x.fillStyle=R()<.08?`rgb(${60+R()*20|0},${84+R()*20|0},${44})`:`rgb(${g|0},${g*.98|0},${g*.94|0})`;x.fillRect(u,v,w-1,h-1);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(u,v+h-1.5,w-1,1.5);}v+=h;}u+=w;}}}
  else{x.fillStyle=kind==='field'?'#55613a':'#3d4a2b';x.fillRect(0,0,S,S);for(let i=0;i<260;i++){const g=q(.7,1.25);x.fillStyle=kind==='field'?fpickR(R,[`rgba(${96*g|0},${112*g|0},${58*g|0},.8)`,`rgba(${118*g|0},${116*g|0},${70*g|0},.7)`,`rgba(${70*g|0},${92*g|0},${48*g|0},.8)`]):`rgba(${52*g|0},${68*g|0},${36*g|0},.7)`;if(kind==='field')x.fillRect(Math.round(q(0,S)/16)*16,Math.round(q(0,S)/16)*16,fpickR(R,[16,32,48]),fpickR(R,[16,32]));else{x.beginPath();x.ellipse(q(0,S),q(0,S),q(5,26),q(5,20),q(0,3),0,7);x.fill();}}}
  return tex(c);}
const fpickR=(R,a)=>a[R()*a.length|0];
const FGT={};
const FTM=new Map();
function farTexMat(t,o){let m=FTM.get(t);if(m)return m;m=farMat(`varying vec2 vU;varying vec3 vW;
#include <fog_pars_vertex>
void main(){vU=uv;vW=position;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}${FAR_SH}uniform sampler2D map;varying vec2 vU;varying vec3 vW;
#include <fog_pars_fragment>
void main(){vec3 c=FTX_(texture2D(map,vU).rgb)*(F_SC*max(fSun.y,0.)*.92+F_SK*.92);
 c+=vec3(1.,.62,.28)*fEm*fNt(vW)*FLIT;gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`,{u:{map:{value:t}},d:Object.assign({'FTX_(c)':'(c)',FARFOGK:FKP,VRFOGK:FKV,FLIT:'step(.62,fH(floor(vW.xz*.09)))*.10'},(o&&o.d)||{}),p:(o&&o.p)||{}});FTM.set(t,m);return m;}
// 建物の影。太陽の向きは作戦の天気で決まるので、天気が決まってから、上から見た影の絵（1400 m 四方、1.4 m 刻み）を 1 枚作り、塀の外の地面と道路の計算で読む（FAR_LIT の farSh）。
// 前は、影の形を灰色一色で上から塗っていたので、屋上から見ると、影の中だけ道路の線や芝が消えていた。日の光だけをさえぎるので、重なっても濃くならない
let FSH=[];
function farShadows(){const N=1024,S=1400,P=FU.fShP.value,d=FU.fSun.value;FAR.shK=FAR.sunK;P.x=0;if(!FSH.length||d.y<.08||FU.fSunK.value<.06)return;
  const kx=-d.x/d.y,kz=-d.z/d.y,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),q=v=>(v/S+.5)*N;x.fillStyle='#fff';
  for(const [cx,cz,w,e,H] of FSH){const h=Math.min(H,110),a=w/2,b=e/2,ox=kx*h,oz=kz*h,sx=ox<0?-1:1,sz=oz<0?-1:1;x.beginPath();
    for(const [u,v] of [[-sx*a,-sz*b],[sx*a,-sz*b],[sx*a+ox,-sz*b+oz],[sx*a+ox,sz*b+oz],[-sx*a+ox,sz*b+oz],[-sx*a,sz*b]])x.lineTo(q(cx+u),q(cz+v));x.fill();}
  const I=x.getImageData(0,0,N,N).data,D=new Uint8Array(N*N);for(let i=0;i<D.length;i++)D[i]=I[i*4+3];c.width=c.height=1;
  let t=FU.fShT.value;if(!t){t=FU.fShT.value=new THREE.DataTexture(D,N,N,THREE.RedFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;}else t.image.data=D;t.needsUpdate=true;P.x=1/S;}
// 大通りの続き。中と同じ道路の絵を使う（交わる所は、片方を少し高くして重ねる）
function farRoads(lines,sea){if(!ART_M)return;const P_=[],U=[],I=[],E=1008,A=ORG-PITCH-18,B=A+(GN+2)*PITCH;const q=(R0,a,b,ns)=>{if(b-a<1)return;const i=P_.length/3,y=ns?.03:.05;if(ns)P_.push(R0,y,b,R0+RW,y,b,R0+RW,y,a,R0,y,a);else P_.push(a,y,R0+RW,b,y,R0+RW,b,y,R0,a,y,R0);const u=(a-A)/PITCH,v=(b-A)/PITCH;if(ns)U.push(0,-v,1,-v,1,-u,0,-u);else U.push(0,u,0,v,1,v,1,u);I.push(i,i+1,i+2,i,i+2,i+3);};
  for(const i of lines){const R0=ORG+PITCH*i,inn=i>=0&&i<=GN,e1=sea!=null?Math.min(E,sea):E;if(inn){if(sea==null||R0<sea){q(R0,-E,A,1);q(R0,B,E,1);}q(R0,-E,A,0);if(sea==null)q(R0,B,E,0);}else{if(sea==null||R0<sea)q(R0,-E,E,1);q(R0,-E,e1,0);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,farTexMat(ART_M.map,{d:{FLIT:'.05'},p:{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}}));m.matrixAutoUpdate=false;m.renderOrder=.5;FAR.g.add(m);}
// 乗り捨てられた車（塀の近くの大通りだけ）
function farCars(lines,n,sea){for(let k=0;k<n;k++){const i=fpick(lines),R0=ORG+PITCH*i,ns=FR()<.5,a=(FR()<.5?-1:1)*(FR()*300+330)+10,l=R0+fpick([4,8,12,16]),x=ns?l:a,z=ns?a:l;if(sea!=null&&x>sea)continue;if(x>ORG&&x<BX_&&z>ORG&&z<BX_)continue;const c=fpick([[.80,.80,.78],[.15,.16,.18],[.56,.10,.09],[.20,.29,.48],[.55,.56,.58],[.75,.62,.18]]),b=fsec(x,z),big=FR()<.12,L=big?8:4.4,w=big?2.4:1.8;b.box(x,.3,z,ns?w:L,big?2.6:.75,ns?L:w,c);if(!big)b.box(x,1.05,z,ns?1.5:2.3,.5,ns?2.3:1.5,[.09,.11,.13],{roof:c});}}
function farGround(kind,r0,r1,y,sea){let t=FGT[kind];if(!t){t=FGT[kind]=farAerial(kind);t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;txFree(t);}const S=512,P_=[],U=[],I=[];const q=(x0,x1,z0,z1)=>{if(sea!=null)x1=Math.min(x1,sea);if(x1<=x0)return;const i=P_.length/3;P_.push(x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0);U.push(x0/S,-z1/S,x1/S,-z1/S,x1/S,-z0/S,x0/S,-z0/S);I.push(i,i+1,i+2,i,i+2,i+3);};
  q(-r1,r1,r0,r1);q(-r1,r1,-r1,-r0);q(-r1,-r0,-r0,r0);q(r0,r1,-r0,r0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,farTexMat(t));m.matrixAutoUpdate=false;FAR.g.add(m);return m;}
// ---- ずっと遠く：山並みと街の影。空と同じで、見る人に付いて動く。描く深さは「いちばん奥」にする。山並み 3 つと街の影は、少しずつ手前にずらす
// （同じ深さだと、どちらが手前か決まらず、三角形の半分だけが消えて、とがった影が宙に浮いて見えた）
const BGM_VS=`attribute vec4 col;varying vec4 vC;varying vec3 vD;varying vec2 vU;void main(){vC=col;vD=position;vU=uv;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p;float L=(col.a>.5?3.+col.b:col.r>.9?0.:col.r>.5?1.:2.)*6e-7;
#ifdef VRLIT
gl_Position.z=p.w*(.999986-L);
#else
gl_Position.z=p.w*(.9999996-L);
#endif
}`;
const BGM_FS=`${FAR_LIT}uniform float fBz,fDk;uniform vec2 fNz;varying vec4 vC;varying vec3 vD;varying vec2 vU;
#ifdef VRLIT
uniform vec3 vrSun;uniform vec4 vrFogA,vrFogB,vrFogC,vrFogN;
#define B_B vrFogB
#define B_C vrFogC
#define B_S vrSun
#else
uniform vec4 realFogB,realFogC;uniform vec3 realSunDir;
#define B_B realFogB
#define B_C realFogC
#define B_S realSunDir
#endif
void main(){vec3 d=normalize(vD);float s=pow(max(dot(d,B_S),0.),7.);vec3 hz=B_B.rgb+B_C.rgb*s;
 // vC.r 奥行き（0 手前 1 奥）　vC.g 日の当たり　vC.b 木・岩の明るさ　vC.a 街の影なら 1
 vec3 al=mix(vec3(.050,.075,.045),vec3(.11,.10,.085),vC.b);if(vC.a>.5)al=vec3(.13,.135,.145);
 vec3 c=al*(F_SC*vC.g*1.1+F_SK*.9);
 float low=1.-smoothstep(-.004,vC.a>.5?.034:.06,d.y);float k=clamp(fBz*(.52+.62*vC.r),0.,1.);k=mix(k,1.,low*low);
 c=mix(c,hz,k);
 if(vC.a>.5&&fEm>0.){vec2 g=vec2(vU.x*1.,vU.y);float o=step(.80,fH(floor(g)+.5))*step(.3,fract(g.x))*step(.35,fract(g.y));c+=vec3(1.,.7,.36)*o*fEm*.5*(1.-k*.72)*step(fNz.x,d.z*440.);}
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
function farBackdrop(type){const P_=[],C=[],U=[],I=[];const NA=HQN?720:360,sun=_sunAz;
  const ridge=(rr,dep,hf,o)=>{o=o||{};const i0=P_.length/3,R=rr;for(let i=0;i<=NA;i++){const a=i/NA*Math.PI*2,x=Math.cos(a),z=Math.sin(a),h=Math.max(.002,hf(a)),e=.004;
      const sl=(hf(a+e)-hf(a-e))/(2*e),tx=-Math.sin(a),tz=Math.cos(a),lit=clamp(.55-(tx*sun.x+tz*sun.z)*sl*1.6+(x*-sun.x+z*-sun.z)*-.18,0,1);
      for(const [k,b] of [[-.06,0],[h*.45,.5],[h,1]]){P_.push(x*R,k*R,z*R);C.push(dep,lit*(.55+.45*b),(o.rock||0)*b,0);U.push(0,0);}}
    for(let i=0;i<NA;i++)for(let j=0;j<2;j++){const p=i0+i*3+j,q=p+3;I.push(p,p+1,q,q,p+1,q+1);}};
  const N=(a,f,s)=>NAT.fbm(Math.cos(a)*f+s,s*1.7,Math.sin(a)*f-s,5),rg=(a,f,s)=>1-Math.abs(N(a,f,s)*2-1);
  const B={city:[.030,.075],highrise:[.030,.070],port:[.026,.060],suburb:[.055,.10],forest:[.07,.13],gorge:[.075,.15]}[type]||[.03,.07];
  const dir=(a,c,w)=>Math.exp(-Math.pow(wrapPi(a-c)/w,2)),sea=type==='port'?a=>1-.86*dir(a,0,.95):()=>1;
  // 奥の連峰（1 つだけ、雪をかぶった高い山）、中の山、手前の丘
  ridge(500,1,a=>sea(a)*(B[1]*(.35+.8*rg(a,2.6,3.3)*rg(a,2.6,3.3))+.012*N(a,14,8)+.062*Math.pow(Math.max(0,1-Math.abs(wrapPi(a-2.25))/.34),1.45)),{rock:.8});
  ridge(480,.62,a=>sea(a)*(B[1]*.72*(.25+.85*Math.pow(rg(a,3.4,11.1),2))+.008*N(a,18,4)),{rock:.3});
  ridge(460,.24,a=>sea(a)*(B[0]*(.3+.95*Math.pow(rg(a,4.6,21.7),2))+.005*N(a,26,9)));
  const G={city:1,highrise:1,port:1}[type];
  if(G){FR=mulberry32(4242);const R=440;let a=0;while(a<Math.PI*2){const w=fr(.004,.016),cl=Math.max(dir(a,-.7,.5),dir(a,1.9,.35),dir(a,3.6,.4)*.8),sm=sea(a);let h=(.007+.012*FR()+cl*.05*Math.pow(FR(),2.2))*(sm<.5?0:1);if(h>0){const i=P_.length/3,x0=Math.cos(a)*R,z0=Math.sin(a)*R,x1=Math.cos(a+w)*R,z1=Math.sin(a+w)*R,lit=fr(.25,.7);
        P_.push(x0,-.05*R,z0,x1,-.05*R,z1,x1,h*R,z1,x0,h*R,z0);const n=Math.round(w*420),m=Math.round((h+.05)*340),u0=FR()*99|0;for(const [u,v] of [[0,0],[n,0],[n,m],[0,m]]){C.push(.02+.2*FR(),lit,i>>2&1,1);U.push(u0+u,v);}I.push(i,i+2,i+1,i,i+3,i+2);}a+=w*fr(.7,1.5);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('col',new THREE.BufferAttribute(new Uint8Array(C.map(v=>clamp(v,0,1)*255)),4,true));g.setIndex(I);
  if(!FAR.bgM){FAR.bgM=new THREE.ShaderMaterial({uniforms:Object.assign({},REALFOGU,FU),vertexShader:BGM_VS,fragmentShader:BGM_FS,side:THREE.DoubleSide,fog:false});}
  const m=FAR.bg=new THREE.Mesh(g,FAR.bgM);m.frustumCulled=false;m.renderOrder=3;m.matrixAutoUpdate=false;FAR.g.add(m);}
// ---- 赤い灯り（高いビルの上の航空障害灯）
function farRed(){const L=FAR.red;if(!L.length)return;const P_=new Float32Array(L.length*3),s=new Float32Array(L.length);L.forEach((p,i)=>{P_.set(p,i*3);s[i]=i*.37%1;});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P_,3));g.setAttribute('ph',new THREE.BufferAttribute(s,1));g.computeBoundingSphere();
  const m=FAR.lights=new THREE.Points(g,FAR.redM||(FAR.redM=new THREE.ShaderMaterial({uniforms:FU,vertexShader:`attribute float ph;uniform float fTime,fEm;uniform vec2 fNz;varying float a;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;a=(.25+.75*smoothstep(.2,1.,sin(fTime*2.6+ph*1.2)*.5+.5))*fEm*step(fNz.x,position.z);gl_PointSize=clamp(1500./-v.z,2.,7.);}`,fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.07,.03)*a*(exp(-r*r*5.)*2.2),1.);}`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));m.matrixAutoUpdate=false;FAR.g.add(m);}
// ---- 遠くで上がる煙の柱（戦いの跡）。1 つの形にまとめ、のぼる動きは頂点の計算でする
function puffTex(){const S=128,[c,x]=cv(S*2,S),R=mulberry32(5),im=x.createImageData(S*2,S),d=im.data;for(let k=0;k<2;k++){const B=[];for(let i=0;i<46;i++){const a=R()*6.283,q=Math.pow(R(),.7)*.62;B.push([Math.cos(a)*q,Math.sin(a)*q,.13+.24*R()*(1-q*.6)]);}
  for(let y=0;y<S;y++)for(let X=0;X<S;X++){const u=(X+.5)/S*2-1,v=1-(y+.5)/S*2;let h=0,nx=0,ny=0,w=0;for(const b of B){const dx=u-b[0],dy=v-b[1],r2=(dx*dx+dy*dy)/(b[2]*b[2]);if(r2<1){const t=Math.pow(1-r2,1.5);h+=t*.6;const z=Math.sqrt(1-r2)*t;nx+=dx/b[2]*z;ny+=dy/b[2]*z;w+=z;}}
    const e=Math.max(0,1-Math.pow(Math.hypot(u,v),6)),a=Math.min(1,h)*e,o=(y*S*2+X+k*S)*4;if(w>0){nx/=w;ny/=w;}d[o]=clamp(.5+.5*nx,0,1)*255;d[o+1]=clamp(.5+.5*ny,0,1)*255;d[o+2]=Math.min(1,h*.55)*255;d[o+3]=a*255;}}
  x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.premultiplyAlpha=false;return t;}
function farSmoke(L){const N=PHONE||QUEST?11:16,n=L.length*N,A=new Float32Array(n*16),B=new Float32Array(n*16),I=[],K=new Float32Array(n*8),P=new Float32Array(n*12);let i=0;
  for(const [x,z,s,fire] of L)for(let k=0;k<N;k++,i++){const sd=FR();for(let q=0;q<4;q++){const o=i*4+q;A.set([x,z,s,k/N],o*4);B.set([sd,0,fire==null?1:fire,q],o*4);K.set([q&1?1:-1,q&2?1:-1],o*2);P.set([x,q&2?s*260:0,z],o*3);}I.push(i*4,i*4+1,i*4+3,i*4,i*4+3,i*4+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('sa',new THREE.BufferAttribute(A,4));g.setAttribute('sb',new THREE.BufferAttribute(B,4));g.setAttribute('co',new THREE.BufferAttribute(K,2));g.setIndex(I);g.computeBoundingSphere();g.boundingSphere.radius+=200;
  if(!FAR.smM)FAR.smM=farMat(`attribute vec4 sa,sb;attribute vec2 co;varying vec2 vU,vO;varying float vA,vT;varying vec3 vR,vF;uniform float fTime;
#include <fog_pars_vertex>
void main(){float t=fract(sa.w+fTime*(.011+.002*sb.x)),e=pow(t,.72),s=sa.z;vec3 w=vec3(sa.x,0.,sa.y);w.y=e*235.*s+3.;w.xz+=vec2(.82,.36)*e*e*150.*s+vec2(sin(t*9.+sb.x*20.),cos(t*8.+sb.x*31.))*5.*s*e;
 float r=(6.+44.*pow(t,.8))*s;vec3 f=normalize(w-cameraPosition),R=normalize(cross(f,vec3(0.,1.,0.))),U=cross(R,f);float a=sb.x*6.28+t*1.4,c=cos(a),n=sin(a);vO=vec2(co.x*c-co.y*n,co.x*n+co.y*c);
 w+=(R*vO.x+U*vO.y)*r;vR=R;vF=f;vU=vec2((co.x*.5+.5)*.5+step(.5,sb.x)*.5,co.y*.5+.5);vO=vec2(c,n);vT=t;vA=smoothstep(0.,.03,t)*pow(1.-t,1.25);
 vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform sampler2D map;varying vec2 vU,vO;varying float vA,vT;varying vec3 vR,vF;
#include <fog_pars_fragment>
void main(){vec4 q=texture2D(map,vU);vec2 m=q.xy*2.-1.;m=vec2(m.x*vO.x-m.y*vO.y,m.x*vO.y+m.y*vO.x);vec3 U=cross(vR,vF),n=normalize(vR*m.x+U*m.y-vF*sqrt(max(.05,1.-dot(m,m))));
 float a=q.a*vA*.86;if(a<.012)discard;vec3 al=mix(vec3(.035,.032,.030),vec3(.20,.195,.19),smoothstep(.0,.75,vT));
 vec3 c=al*(F_SC*(max(dot(n,fSun),0.)*.8+.12)+mix(F_GD,F_SK,n.y*.5+.5)*(.5+.6*q.b));c+=vec3(1.,.30,.06)*exp(-vT*26.)*(.5+1.4*fEm)*q.b;gl_FragColor=vec4(c,a);
#include <fog_fragment>
}`,{u:{map:{value:puffTex()}},d:{FARFOGK:FKP,VRFOGK:FKV},p:{transparent:true,depthWrite:false}});
  const m=FAR.smoke=new THREE.Mesh(g,FAR.smM);m.matrixAutoUpdate=false;m.renderOrder=2;FAR.g.add(m);}
// ---- 街を囲む防護壁（遊べる範囲の端）の絵と、上の金網
let FWM=null,FFM=null;
function farWallMat(){if(FWM)return FWM;const W=1024,H=256,k=W/16.5,[c,x]=cv(W,H),R=mulberry32(451),q=(a,b)=>a+(b-a)*R();x.fillStyle='#87857e';x.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){const X=i*W/4,g=q(-9,9);x.fillStyle=g<0?`rgba(0,0,0,${-g/70})`:`rgba(255,250,240,${g/90})`;x.fillRect(X,0,W/4,H);}
  for(let i=0;i<9000;i++){const v=R()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${q(.02,.08)})`;x.fillRect(q(0,W),q(0,H),q(1,3),q(1,3));}
  for(let i=0;i<90;i++){const X=q(0,W),y=q(14,40),l=q(40,190),w=q(2,11),g=x.createLinearGradient(0,y,0,y+l);const a=q(.06,.26);g.addColorStop(0,`rgba(38,32,26,${a})`);g.addColorStop(1,'rgba(38,32,26,0)');x.fillStyle=g;x.fillRect(X,y,w,l);}
  // 継ぎ目・つり穴・支えの柱
  for(let i=0;i<4;i++){const X=i*W/4;x.fillStyle='rgba(20,18,16,.75)';x.fillRect(X,0,3,H);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(X+3,0,2,H);for(const [u,v] of [[.18,.24],[.82,.24],[.18,.72],[.82,.72]]){x.fillStyle='rgba(25,23,20,.8)';x.beginPath();x.arc(X+u*W/4,v*H,4,0,7);x.fill();}
    x.fillStyle='#5d615f';x.fillRect(X-9,0,8,H);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(X-9,0,2,H);}
  x.fillStyle='rgba(0,0,0,.20)';x.fillRect(0,H*.5,W,2);x.fillStyle='#4d504e';x.fillRect(0,0,W,13);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,0,W,3);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,13,W,4);
  // 足もとの黄と黒のしま
  x.save();x.beginPath();x.rect(0,H-40,W,28);x.clip();x.fillStyle='#b98f1c';x.fillRect(0,H-40,W,28);x.fillStyle='#1d1c1a';for(let u=-40;u<W+40;u+=32){x.beginPath();x.moveTo(u,H-12);x.lineTo(u+16,H-12);x.lineTo(u+44,H-40);x.lineTo(u+28,H-40);x.fill();}for(let i=0;i<420;i++){x.fillStyle=`rgba(120,116,108,${q(.3,.8)})`;x.fillRect(q(0,W),q(H-40,H-12),q(1,9),q(1,4));}x.restore();
  x.fillStyle='rgba(30,26,20,.55)';x.fillRect(0,H-12,W,12);
  // 文字
  x.textBaseline='middle';x.textAlign='center';x.fillStyle='rgba(236,234,224,.85)';x.font='900 58px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillText('防衛線 07',W*.125,H*.36);x.font='700 22px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillText('宇宙防衛軍 東部方面隊',W*.125,H*.58);
  x.fillStyle='#b3261c';x.fillRect(W*.55,H*.2,W*.15,H*.44);x.fillStyle='#eee9dc';x.fillRect(W*.55+4,H*.2+4,W*.15-8,H*.44-8);x.fillStyle='#b3261c';x.font='900 40px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillText('立入禁止',W*.625,H*.345,W*.13);x.fillStyle='#222';x.font='700 17px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans CJK JP",sans-serif';x.fillText('この先 避難区域',W*.625,H*.52,W*.13);
  for(let i=0;i<160;i++){x.fillStyle=`rgba(135,133,126,${q(.4,.9)})`;x.fillRect(q(W*.02,W*.24),q(H*.2,H*.66),q(1,5),q(1,3));x.fillRect(q(W*.55,W*.7),q(H*.2,H*.64),q(1,4),q(1,2));}
  const t=txFree(tex(c));t.repeat.set(40,1);return FWM=mkMat({map:t,normalMap:nrm(t,1.6),roughness:.9});}
function farFenceMat(){if(FFM)return FFM;const W=512,H=256,[c,x]=cv(W,H);x.clearRect(0,0,W,H);x.lineCap='round';
  x.strokeStyle='rgba(150,156,156,.62)';x.lineWidth=2;for(let u=-H;u<W+H;u+=16){x.beginPath();x.moveTo(u,H);x.lineTo(u+H*.72,H*.28);x.stroke();x.beginPath();x.moveTo(u,H*.28);x.lineTo(u+H*.72,H);x.stroke();}
  x.fillStyle='#767d7e';for(const u of [2,W/2])x.fillRect(u,H*.1,9,H);x.fillRect(0,H*.27,W,7);x.fillRect(0,H-9,W,9);x.fillStyle='rgba(255,255,255,.3)';for(const u of [2,W/2])x.fillRect(u,H*.1,3,H);x.fillRect(0,H*.27,W,2);
  x.strokeStyle='rgba(105,110,112,.95)';x.lineWidth=2.4;for(let u=0;u<=W;u+=32){x.beginPath();x.ellipse(u,H*.15,24,32,0,0,7);x.stroke();}x.lineWidth=2;for(const v of [.06,.16,.23]){x.beginPath();x.moveTo(0,H*v);x.lineTo(W,H*v);x.stroke();}
  const t=tex(c);t.repeat.set(80,1);return FFM=mkMat({map:t,roughness:.7,metalness:.3,transparent:true,side:THREE.DoubleSide,depthWrite:false});}
// ---- 夜の星：明るさをばらつかせ、いちばん奥に描く
{const n=starPts.geometry.attributes.position.count,a=new Float32Array(n),b=new Float32Array(n),R=mulberry32(88);for(let i=0;i<n;i++){a[i]=Math.pow(R(),5);b[i]=R();}starPts.geometry.setAttribute('mg',new THREE.BufferAttribute(a,1));starPts.geometry.setAttribute('tn',new THREE.BufferAttribute(b,1));
 starPts.material=new THREE.ShaderMaterial({uniforms:Object.assign({fPx:{value:1},fK:{value:1}},FU),vertexShader:`attribute float mg,tn;uniform float fPx,fTime,fK;varying vec3 c;varying float s;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;
#ifdef VRLIT
gl_Position.z=p.w*.99998;
#else
gl_Position.z=p.w*.9999997;
#endif
 float h=normalize(position).y;s=(1.25+1.5*mg)*fPx;gl_PointSize=s;c=mix(vec3(1.,.78,.58),vec3(.70,.82,1.),smoothstep(.15,.6,tn))*(.10+1.5*mg)*(.8+.2*sin(fTime*(1.5+tn*3.)+tn*90.))*smoothstep(.02,.3,h)*fK;}`,
 fragmentShader:'varying vec3 c;varying float s;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(1.-smoothstep(.35,1.,r)),1.);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
 starPts.onBeforeRender=r=>{starPts.material.uniforms.fPx.value=Math.max(1,r.getPixelRatio()*.8);};}
// ---- 絵（木の板絵 tr、真上から見た森 cn、斜面を横から見た森 sl）。作り方は asset/far/trees.mjs
const FTX={tr:{value:null},cn:{value:null},sl:{value:null},ld:0};
function farTex(){if(FTX.ld)return;FTX.ld=1;for(const [k,u,w] of [['tr','fp/x/trees.webp',0],['cn','fp/x/mori.webp',1]])fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>{const o={premultiplyAlpha:'none',colorSpaceConversion:'none'};return Promise.all(w?[0,512].map(x=>createImageBitmap(b,x,0,512,512,o)):[createImageBitmap(b,o)]);}).then(L=>L.forEach((i,n)=>{const t=new THREE.Texture(i);t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;if(w)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;txFree(t,1);FTX[n?'sl':k].value=t;})).catch(()=>{});
  // 届くまでの間の 1 色の絵（木は見えない）
  const q=(a)=>{const t=new THREE.DataTexture(new Uint8Array(a),1,1,THREE.RGBAFormat);t.needsUpdate=true;return t;};FTX.tr.value=q([110,128,160,0]);FTX.cn.value=q([92,128,128,190]);FTX.sl.value=q([92,128,160,190]);}
const TINT=[[.26,.41,.13],[.32,.44,.13],[.22,.36,.13],[.37,.42,.13],[.25,.36,.14]],TINTC=[[.16,.28,.14],[.19,.31,.14],[.14,.25,.15],[.21,.31,.13]];
// 遠くの木：カメラを向く板。L は [x,y,z,高さの倍率,絵の番号,色]
let FTM_=null;
function farTrees(L){if(!L.length)return;farTex();const n=L.length,P=new Float32Array(n*12),A=new Int8Array(n*16),B=new Float32Array(n*8),C=new Uint8Array(n*16),I=new (n*4>65535?Uint32Array:Uint16Array)(n*6),HT=[15,15,15,12,12,12,13,13];
  L.forEach((t,i)=>{const co=t[4]<4,c=t[5]||(co?fpick(TINTC):fpick(TINT)),k=fr(.76,1.2);for(let q=0;q<4;q++){const o=i*4+q;P[o*3]=t[0];P[o*3+1]=t[1];P[o*3+2]=t[2];A[o*4]=q&1?1:-1;A[o*4+1]=q&2?1:0;A[o*4+2]=t[4];A[o*4+3]=i&1;B[o*2]=HT[t[4]]*t[3];B[o*2+1]=0;C[o*4]=clamp(c[0]*k,0,1)*255;C[o*4+1]=clamp(c[1]*k,0,1)*255;C[o*4+2]=clamp(c[2]*k,0,1)*255;}I.set([i*4,i*4+1,i*4+3,i*4,i*4+3,i*4+2],i*6);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('ta',new THREE.BufferAttribute(A,4));g.setAttribute('th',new THREE.BufferAttribute(B,2));g.setAttribute('col',new THREE.BufferAttribute(C,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();g.boundingSphere.radius+=20;
  if(!FTM_)FTM_=farMat(`attribute vec4 ta,col;attribute vec2 th;varying vec2 vU;varying vec3 vC,vR,vF;varying float vH;
#include <fog_pars_vertex>
void main(){vec2 d=normalize(cameraPosition.xz-position.xz);vR=vec3(d.y,0.,-d.x);vF=vec3(d.x,0.,d.y);float m=ta.w>.5?-1.:1.;vec3 w=position+vR*(ta.x*th.x*.5)+vec3(0.,ta.y*th.x-.25,0.);vH=ta.y;vR*=m;
 float cx=mod(ta.z,4.),cy=floor(ta.z/4.);vU=vec2((cx+.5+.5*ta.x*m)/4.,(cy+1.-ta.y)/2.);vC=col.rgb;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform sampler2D tr;varying vec2 vU;varying vec3 vC,vR,vF;varying float vH;
#include <fog_pars_fragment>
void main(){vec4 q=texture2D(tr,vU);vec2 z=vU*vec2(1024.,512.);vec2 a=dFdx(z),b=dFdy(z);float l=max(0.,.5*log2(max(dot(a,a),dot(b,b))));if(q.a*(1.+l*.22)<.46)discard;
 vec2 m=q.gb*2.-1.;vec3 n=normalize(vR*m.x+vec3(0.,m.y+.12,0.)+vF*sqrt(max(.04,1.-dot(m,m))));vec3 al=vC*q.r*q.r*1.25;
 float s=dot(n,fSun);vec3 c=al*(F_SC*(max(s,0.)*.92+.10+.16*max(-dot(vF,fSun),0.)*q.r)+mix(F_GD,F_SK,n.y*.5+.5)*mix(.55,1.,vH));gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`,{u:{tr:FTX.tr},d:{FARFOGK:FKP,VRFOGK:FKV},p:{side:THREE.DoubleSide}});
  const m=new THREE.Mesh(g,FTM_);m.matrixAutoUpdate=false;FAR.g.add(m);return m;}
// ---- 木におおわれた山。真上から見た森の絵を、形の向きと合わせて照らす
let FHM=null;
function farHillMat(){farTex();return FHM||(FHM=farMat(`attribute vec4 col;varying vec3 vN,vW;varying vec4 vC;
#include <fog_pars_vertex>
void main(){vN=normal;vW=position;vC=col;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform sampler2D cn,sl;varying vec3 vN,vW;varying vec4 vC;
#include <fog_pars_fragment>
void main(){vec3 N=normalize(vN);bool X=abs(N.x)>abs(N.z);vec4 e=texture2D(cn,vW.zx/211.+.37),h=texture2D(cn,vW.xz/1270.+.1);
 // 斜面の木：横から見た森の絵を、見る人のまわりの円（近い山は半径 470 m、遠い山ほど山そのものの距離）に立てて貼る。どこから見ても木がまっすぐ立ち、歩いても絵はほとんどすべらない。遠い所ほど横のくり返しを増やして、木の大きさをそろえる
 float rr=max(dot(vW.xz,vW.xz),1.),R=floor(31.4*exp2(.5*floor(log2(rr/176400.)+e.r*1.2-.4)+.25)+.5);vec3 dx=dFdx(vW)/84.,dy=dFdy(vW)/84.;vec2 cp=cameraPosition.xz,v=normalize(vW.xz-cp),t=vec2(-v.y,v.x),a=vec2(dot(dx.xz,t),dx.y),b=vec2(dot(dy.xz,t),dy.y);float l=max(0.,.5*log2(max(dot(a,a),dot(b,b))*262144.));
 float sd=smoothstep(.9995,.998,N.y),rk=smoothstep(.42,.60,vC.a+(e.r-.35)*.9);vec4 q=vec4(.36,.5,.5,.75);vec3 T=vec3(0.);
 if(sd>0.){float r=sqrt(rr),r0=mix(470.,max(r,470.),smoothstep(500.,1600.,r)),k=dot(cp,v);vec2 o=cp+v*(sqrt(max(k*k-dot(cp,cp)+r0*r0,0.))-k);
  q=texture2DLodEXT(sl,vec2(atan(o.y,o.x)*.1591549*R,-vW.y/84.),l);vec2 m=q.gb*2.-1.;float f=sqrt(max(.04,1.-dot(m,m)));T=vec3(t.x*m.x-v.x*f,m.y,t.y*m.x-v.y*f);}
 if(sd<1.){vec4 c=texture2DLodEXT(cn,vW.xz/84.,max(0.,.25*log2(max(dot(dx.xz,dx.xz),1e-12)*max(dot(dy.xz,dy.xz),1e-12)*6.87e10)));vec2 m=c.gb*2.-1.;T=mix(vec3(m.x,sqrt(max(.04,1.-dot(m,m))),-m.y),T,sd);q=mix(c,q,sd);}
 // 岩：急な所。横から見た絵で、縦に伸びないようにする
 vec4 k=vec4(.35,.5,.5,.7);if(rk>0.)k=texture2DLodEXT(cn,vec2(X?vW.z:vW.x,-vW.y)/33.,l+1.35);vec3 n=normalize(N*mix(.55,1.,rk)+T*(1.-rk)+vec3(k.g-.5,(k.b-.5)*.8,k.g-.5)*rk*1.5);
 // 遠いほど絵がならされて木の丸みが消えるので、その分だけ明暗を強める。植えた杉の山（暗く、そろった緑）と、雑木の山（杉がまじり、木ごとに色がちがう）を、100m くらいのまとまりで分ける
 float br=clamp(.36+(q.r-.36)*(.95+.10*l),.10,1.15),pl=smoothstep(.84,.87,h.a+(e.r-.35)*.08),sp=smoothstep(.71,.79,q.a),r1=clamp((q.a-.5)*4.5,0.,1.),r2=clamp((q.a-.78)*4.5,0.,1.);
 vec3 cd=mix(vec3(.46,.66,.66),vec3(.62,.80,.66),r1),al=vC.rgb*br*br*1.2*mix(mix(cd,mix(vec3(.82,1.,.78),vec3(1.24,1.08,.80),r2),sp),mix(cd,vec3(.56,.74,.68),sp),pl)*(.86+.18*e.r)*(.86+.28*h.r);
 al=mix(al,mix(vec3(.17,.155,.135),vec3(.27,.25,.22),e.g)*(.5+1.25*k.r),rk);
 vec3 c=al*(F_SC*max(dot(n,fSun),0.)*smoothstep(-.08,.22,dot(N,fSun))+mix(F_GD,F_SK,n.y*.5+.5)*mix(.55+.7*q.r,.8,rk));gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`,{u:{cn:FTX.cn,sl:FTX.sl},d:{FARFOGK:FKP,VRFOGK:FKV}}));}
// o：q0 内側の四角の半分の幅、r1 外の半径、h(x,z,外へ何 m) 高さ、rock 岩の出やすさ、cx,cz 中心
function farHillMesh(o){const AR=o.ar||(HQN?480:236),RR=o.rr||(HQN?64:38),P=[],C=[],I=[],cx=o.cx||0,cz=o.cz||0,n0=mulberry32(31);
  const rad=(a,t)=>{const c=Math.cos(a),s=Math.sin(a),b=o.q0/Math.max(Math.abs(c),Math.abs(s));return b+(o.r1-b)*Math.pow(t,1.55);};
  for(let i=0;i<=RR;i++)for(let j=0;j<AR;j++){const a=(j+(i&1)*.5)/AR*Math.PI*2,r=rad(a,i/RR),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;P.push(x,farHillY(o,x,z)+(i>3?(n0()-.5)*Math.min(7,r*.006):0)-(i===0?.4:0),z);}
  for(let i=0;i<RR;i++)for(let j=0;j<AR;j++){const j1=(j+1)%AR,a=i*AR+j,b=i*AR+j1,c=a+AR,d=b+AR;if(i&1)I.push(a,b,d,a,d,c);else I.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal,col=new Uint8Array(N.count*4),T=o.tint||[.30,.42,.17];
  if(N.getY(5)<0)console.warn('hill');for(let k=0;k<N.count;k++){const v=.8+.42*NAT.n3(P[k*3]/70,3,P[k*3+2]/70),ny=N.getY(k),w=NAT.n3(P[k*3]/160+9,1,P[k*3+2]/160);const c=[(T[0]+.10*w)*v,T[1]*v,T[2]*v];col[k*4]=c[0]*255;col[k*4+1]=c[1]*255;col[k*4+2]=c[2]*255;col[k*4+3]=clamp((1-ny)*(o.rock||1)+(o.top?Math.max(0,P[k*3+1]-o.top)*.004:0),0,1)*255;}
  g.setAttribute('col',new THREE.BufferAttribute(col,4,true));g.computeBoundingSphere();const m=new THREE.Mesh(g,farHillMat());m.matrixAutoUpdate=false;m.frustumCulled=false;FAR.g.add(m);return m;}
function farHillY(o,x,z){const X=x-(o.cx||0),Z=z-(o.cz||0),q=Math.max(Math.abs(X),Math.abs(Z))-o.q0,r=Math.hypot(X,Z);if(q<=0)return o.y0||0;return o.h(x,z,q,r);}
const fsm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const fridge=(x,z,s,o)=>{const v=1-Math.abs(NAT.fbm(x/s+o,0,z/s+o*2.3,4)*2-1);return v*v;};
// ---- 送電線：鉄塔と、たるんだ電線
function farPylon(b,x,y,z,yaw,H){b.at(x,y,z,yaw,b=>{const c=[.50,.52,.53],w=H*.105,t=H*.018,hw=k=>w*(1-k)+t*k,n=6;const P=(sx,sz,k)=>[sx*hw(k),k*H,sz*hw(k)];for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]])b.beam(P(sx,sz,0),P(sx,sz,1),.32,c,.2);
    for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n;for(const [p,q] of [[[1,1],[-1,1]],[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[-1,1],[-1,-1]]]){b.beam(P(p[0],p[1],a),P(q[0],q[1],e),.16,c);}}
    for(const [k,L] of [[.66,.17],[.79,.14],[.92,.11]])for(const s of [1,-1]){b.beam([s*hw(k),k*H,0],[s*H*L,k*H+.4,0],.3,c,.16);b.beam([s*hw(k+.05),k*H+H*.05,0],[s*H*L,k*H+.4,0],.18,c,.12);b.beam([s*H*L,k*H+.4,0],[s*H*L,k*H-1.8,0],.22,[.75,.78,.76]);}});}
function farLine(pts,H){const yaw=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)];yaw.push(Math.atan2(c[0]-a[0],c[2]-a[2]));farPylon(fsec(pts[i][0],pts[i][2]),pts[i][0],pts[i][1],pts[i][2],yaw[i],H);}
  for(let i=0;i+1<pts.length;i++){const A=pts[i],B=pts[i+1],b=fsec((A[0]+B[0])/2,(A[2]+B[2])/2);for(const [k,L] of [[.66,.17],[.79,.14],[.92,.11]])for(const s of [1,-1]){const e=(p,y)=>[p[0]+Math.cos(y)*s*H*L,p[1]+k*H-1.8,p[2]-Math.sin(y)*s*H*L],a=e(A,yaw[i]),c=e(B,yaw[i+1]);let q=a;const N=7;for(let j=1;j<=N;j++){const t=j/N,g=4*t*(1-t)*H*.13,p=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-g,a[2]+(c[2]-a[2])*t];b.beam(q,p,.13,[.13,.14,.15]);q=p;}}}}
// ---- 鳥：羽ばたいて輪を描く（1 回で全部描く）
let FBDM=null;
function farBirds(n,cx,cy,cz,R,col,s){const P=[],A=[],B=[];for(let i=0;i<n;i++){const a=[fr(0,6.28),fr(.4,1)*R,fr(-.25,.25)*R*.4+cy,fr(.5,1)*(FR()<.5?1:-1)],b=[cx+fr(-.4,.4)*R,cz+fr(-.4,.4)*R,fr(0,6.28),s*fr(.8,1.2)];for(const t of [[[0,0,.35],[0,0,-.3],[1,0,.05]],[[0,0,.35],[-1,0,.05],[0,0,-.3]],[[1,0,.05],[.0,0,-.3],[1.9,0,-.25]],[[-1,0,.05],[-1.9,0,-.25],[0,0,-.3]]])for(const v of t){P.push(...v);A.push(...a);B.push(...b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('ba',new THREE.Float32BufferAttribute(A,4));g.setAttribute('bb',new THREE.Float32BufferAttribute(B,4));
  if(!FBDM)FBDM=farMat(`attribute vec4 ba,bb;uniform float fTime;varying vec3 vN;
#include <fog_pars_vertex>
void main(){float t=ba.x+fTime*ba.w*9./ba.y,g=smoothstep(-.2,.5,sin(fTime*.7+bb.z*3.)),f=sin(fTime*(8.+bb.z)+bb.z*9.)*g*.6+.16,k=abs(position.x);vec3 p=position;p.y+=k*f;p.x*=1.-.12*abs(f);
 float b=.28*sign(ba.w);p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;float y=-t-(ba.w<0.?3.14159:0.);p.xz=vec2(p.x*cos(y)+p.z*sin(y),-p.x*sin(y)+p.z*cos(y));vN=vec3(0.,1.,0.);
 vec3 w=vec3(bb.x+cos(t)*ba.y,ba.z+sin(fTime*.3+bb.z)*2.,bb.y+sin(t)*ba.y)+p*bb.w;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform vec3 bc;varying vec3 vN;
#include <fog_pars_fragment>
void main(){gl_FragColor=vec4(bc*((gl_FrontFacing?1.:.0)*F_SC*max(fSun.y,0.)+(gl_FrontFacing?F_SK:F_GD+F_SK*.3)),1.);
#include <fog_fragment>
}`,{u:{bc:{value:new V3()}},d:{FARFOGK:FKP,VRFOGK:FKV},p:{side:THREE.DoubleSide}});
  FBDM.uniforms.bc.value.set(...col);const m=new THREE.Mesh(g,FBDM);m.frustumCulled=false;m.matrixAutoUpdate=false;FAR.g.add(m);}
// ================= 住宅地 =================
const FHW=[[.80,.78,.72],[.74,.70,.62],[.86,.84,.80],[.66,.62,.56],[.78,.74,.70],[.62,.55,.46],[.70,.73,.74]],FHR=[[.20,.22,.25],[.30,.18,.14],[.24,.26,.30],[.17,.18,.19],[.36,.24,.19],[.19,.26,.33]];
function farHouses(b,cx,cz,p,T){for(const ex of [-1,1])for(const ez of [-1,1]){if(FR()>p)continue;const x=cx+ex*8.4+fr(-1,1),z=cz+ez*8.4+fr(-1,1),w=fr(8.5,11.5),d=fr(7,8.8),h=FR()<.82?fr(5.4,6.2):fr(3,3.4),rot=FR()<.5;b.house(x,z,w,d,h,fr(1.5,2.4),fpick(FHW),fpick(FHR),rot);FSH.push([x,z,rot?d:w,rot?w:d,h+1]);
    if(FR()<.45)b.house(x+(rot?0:ex*3.4),z+(rot?ez*3.4:0),4.6,5.6,2.9,1.1,fpick(FHW),fpick(FHR),!rot);if(FR()<.6)T.push([x+fr(3,6)*(FR()<.5?-1:1),0,z+fr(5,7)*(FR()<.5?-1:1),fr(.35,.62),4+(FR()*4|0)]);}}
function farField(b,cx,cz){const ax=FR()<.5,n=2+(FR()*3|0),k=FR();for(let i=0;i<n;i++){const a=-16.4+32.8*i/n+.35,e=-16.4+32.8*(i+1)/n-.35,g=FR(),wt=k<.16,c=wt?[.20,.25,.25]:k<.62?[.31+.05*g,.40+.05*g,.18]:k<.8?[.52+.06*g,.46+.04*g,.23]:g<.5?[.40,.31,.21]:[.26,.36,.19];
    const q=ax?[[cx-16.4,cz+e],[cx+16.4,cz+e],[cx+16.4,cz+a],[cx-16.4,cz+a]]:[[cx+a,cz+16.4],[cx+e,cz+16.4],[cx+e,cz-16.4],[cx+a,cz-16.4]];b.quad(...q.map(v=>[v[0],wt?.06:.16+.25*g,v[1]]),c,wt?9:8);
    if(!wt&&k>.8)for(let j=0;j<5;j++){const t=a+(e-a)*(j+.5)/5;ax?b.box(cx,.1,cz+t,32,.55,.6,[.22,.33,.16],{st:8,f:20}):b.box(cx+t,.1,cz,.6,.55,32,[.22,.33,.16],{st:8,f:19});}}}
function farVinyl(b,cx,cz){for(let i=-2;i<=2;i++){const x=cx+i*6.4,N=5;for(let j=0;j<N;j++){const a=Math.PI*j/N,e=Math.PI*(j+1)/N;b.quad([x+Math.cos(a)*2.7,Math.sin(a)*2.6,cz+14],[x+Math.cos(a)*2.7,Math.sin(a)*2.6,cz-14],[x+Math.cos(e)*2.7,Math.sin(e)*2.6,cz-14],[x+Math.cos(e)*2.7,Math.sin(e)*2.6,cz+14],[.84,.88,.87],5,0,0,2.34,0);}for(const s of [1,-1])b.quad([x-2.7*s,0,cz+14*s],[x+2.7*s,0,cz+14*s],[x+1.7*s,2.4,cz+14*s],[x-1.7*s,2.4,cz+14*s],[.72,.77,.76],5);}}
function farSuburb(){const T=[],K=4,o={q0:468,r1:1650,cx:10,cz:10,rock:.62,top:150,tint:[.22,.35,.13],h:(x,z,q,r)=>fsm(10,360,q)*(176*fridge(x,z,430,3.1)+58*NAT.fbm(x/190+2,0,z/190,4))*(1-.3*fsm(1100,1650,r))-3+2.4*fsm(0,40,q)};
  for(let i=-K;i<GN+K;i++)for(let j=-K;j<GN+K;j++){if(i>=-1&&i<=GN&&j>=-1&&j<=GN)continue;const cx=ORG+PITCH*i+BS+17,cz=ORG+PITCH*j+BS+17,b=fsec(cx,cz),g=FR(),d=Math.max(Math.abs(cx-10),Math.abs(cz-10))-300;
    if(g<.50-d*.0012)farHouses(b,cx,cz,.9,T);else if(g<.80)farField(b,cx,cz);else if(g<.86)farVinyl(b,cx,cz);else if(g<.95){b.quad([cx-16.4,.12,cz+16.4],[cx+16.4,.12,cz+16.4],[cx+16.4,.12,cz-16.4],[cx-16.4,.12,cz-16.4],[.21,.24,.14],8);for(let k=0;k<13;k++)T.push([cx+fr(-15,15),0,cz+fr(-15,15),fr(.6,1.05),FR()*8|0]);}
    else{farTower(b,cx,cz,fr(24,31),fr(20,30),fr(10,24),fFace(cx,cz),true);}}
  // 山のふもとの木、送電線、煙、鳥
  const N=HQN?1900:950;for(let i=0,t=0;i<N&&t<N*4;t++){const a=fr(0,6.283),r=fr(478,900),x=10+Math.cos(a)*r*1.2,z=10+Math.sin(a)*r*1.2,q=Math.max(Math.abs(x-10),Math.abs(z-10))-468;if(q<6||q>430)continue;const y=farHillY(o,x,z);if(y<2&&FR()<.7)continue;const s=fr(.7,1.25),w=FR()<.45?FR()*3|0:4+(FR()*4|0);T.push([x,y-(y>3?(w<4?2.6:4.6)*s:.4),z,s,w]);i++;}
  farHillMesh(o);farTrees(T);
  const L=[];for(let k=-6;k<=6;k++){const x=k*165+60,z=-404-26*Math.abs(k)*.6-(k&1)*8;L.push([x,Math.max(0,farHillY(o,x,z)),z]);}farLine(L,50);farRed0(L,50);
  farSmoke([[-640,-430,.9],[520,560,1.1],[-420,820,1.3],[860,-160,1]]);farBirds(HQN?16:10,40,48,-60,60,[.03,.03,.035],.9);}
function farRed0(L,H){for(const p of L)FAR.red.push([p[0],p[1]+H+1,p[2]]);}
// ================= 森 =================
function farForest(){const T=[],q0=MAP+52,o={q0,r1:2100,rock:.70,top:190,tint:[.20,.33,.13],h:(x,z,q,r)=>fsm(6,420,q)*(250*fridge(x,z,470,1.7)+74*NAT.fbm(x/200+5,0,z/200,4))*(1-.25*fsm(1300,2100,r))-1.5+1.5*fsm(0,30,q)};
  const N=HQN?3600:1700;for(let i=0;i<N;i++){const s=FR()*4|0,q=22+Math.pow(FR(),1.7)*330,u=fr(-1,1)*(MAP+q),v=MAP+q,x=s===0?u:s===1?u:s===2?v:-v,z=s===0?v:s===1?-v:u;T.push([x,farHillY(o,x,z)-.3,z,fr(.85,1.5),FR()<.68?FR()*3|0:3+(FR()*5|0)]);}
  farHillMesh(o);farTrees(T);
  const L=[];for(let k=-5;k<=5;k++){const z=k*190+30,x=436+22*Math.sin(k*1.7);L.push([x,Math.max(0,farHillY(o,x,z)),z]);}farLine(L,54);
  // 尾根の上のレーダー基地
  let bx=0,by=-1,bz=0;for(let i=0;i<240;i++){const a=fr(3.7,5.0),r=fr(560,900),x=Math.cos(a)*r,z=Math.sin(a)*r,y=farHillY(o,x,z);if(y>by){by=y;bx=x;bz=z;}}farRadar(bx,by-2,bz);
  farSmoke([[-560,300,1],[380,-760,1.2],[760,520,1.3]]);farBirds(HQN?14:9,-40,42,-60,70,[.03,.03,.035],1);}
function farRadar(x,y,z){const b=fsec(x,z);b.at(x,y,z,.4,b=>{b.box(0,-6,0,46,9,30,[.52,.52,.49],{roof:[.40,.40,.39]});b.box(-15,3,-5,12,6,12,[.66,.66,.63],{st:2,roof:[.4,.4,.4]});for(const [u,w,R] of [[8,-3,9],[19,8,5.5]]){b.cyl(u,3,w,R*.62,R*.62,4,10,[.60,.60,.58]);const N=6,M=12,c=[.86,.87,.86];let P=null;for(let i=0;i<=N;i++){const t=-.55+(Math.PI/2+.55)*i/N,Q=[];for(let j=0;j<=M;j++){const a=j/M*Math.PI*2;Q.push(b.v(u+Math.cos(t)*Math.cos(a)*R,3+4+R*.55+Math.sin(t)*R,w-Math.cos(t)*Math.sin(a)*R,Math.cos(t)*Math.cos(a),Math.sin(t),-Math.cos(t)*Math.sin(a),c,0));}if(P)for(let j=0;j<M;j++)b.I.push(P[j],P[j+1],Q[j+1],P[j],Q[j+1],Q[j]);P=Q;}}
    b.beam([-18,3,8],[-18,44,8],1.6,[.70,.20,.14],.5);b.beam([-18,18,8],[-18,26,8],1.65,[.86,.86,.84],1.2);b.beam([-22,30,8],[-14,30,8],.5,[.8,.8,.8]);});FAR.red.push([x-18,y+46,z+8]);}
// ================= 渓谷 =================
// 川の出入り口：がけを V 字に切り、北（上流）はダム、南（下流）は谷と赤い橋
const fgNotch=(side,u)=>{if(side>1)return 1;const c=side===0?riverX(MAP+40):-riverX(-MAP-40),d=Math.abs(u-c);return side===0?fsm(13,58,d):fsm(20,64,d);};
function fgHt(side,u){return (58+42*NAT.fbm(u/90+side*7,0,3.1,4)+18*NAT.fbm(u/23+side*3,1,0,3));}
function fgTop(side,u,f){return fgHt(side,u)*fgNotch(side,u)+(4*(NAT.fbm(u/20,f*3,side+5,3)-.5)+f*6)*Math.max(.12,fgNotch(side,u));}
function farCliffs(){const NU=HQN?240:140,NT=HQN?36:24,TT=HQN?7:4,o0=MAP+12,U0=-MAP-97,U1=MAP+97;
  for(let side=0;side<4;side++){const P=[],C=[],I=[],R=NT+TT;for(let i=0;i<=NU;i++){const u=U0+(U1-U0)*i/NU,nk=fgNotch(side,u),Ht=fgHt(side,u)*nk,bt=11*(NAT.fbm(u/44+side*3,2,1.7,3)-.5)*2+4*(NAT.fbm(u/15+side*5,4,.7,2)-.5)*2;
      for(let j=0;j<=R;j++){let v,y,m;if(j<=NT){const f=j/NT;y=f*Ht;const sy=y+2.4*NAT.n3(u/46,side,1)*2;let st=0;for(const [H,A] of [[13.5,3.1],[5.2,1.15]]){const k=((sy/H)%1+1)%1;st+=A*(fsm(0,.18,k)-k);}
            v=o0+4+f*8+bt*(.35+.65*(1-f*.4))*Math.min(1,Ht/30)+st+2.6*(NAT.fbm(u/11,y/8,side,3)-.5)*2-8.5*Math.pow(Math.max(0,1-y/17),2)*(.6+.8*NAT.n3(u/19,side,5));v=Math.max(v,MAP+2.5);m=0;}
          else{const f=(j-NT)/TT;y=fgTop(side,u,f);v=o0+12+bt*.6+f*80;m=1;}
          const x=side===0?u:side===1?-u:side===2?v:-v,z=side===0?v:side===1?-v:side===2?-u:u;P.push(x,y-1.6,z);C.push(m*255,0,0,255);}}
    for(let i=0;i<NU;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+R+1;I.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('col',new THREE.BufferAttribute(new Uint8Array(C),4,true));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,farCliffMat());m.matrixAutoUpdate=false;FAR.g.add(m);}}
let FCM=null;
function farCliffMat(){farTex();if(FCM)return FCM;fetch('fp/x/cliff.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{const t=new THREE.Texture(i);t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;txFree(t,1);FTX.cl.value=t;}).catch(()=>{});
  return FCM=farMat(`attribute vec4 col;varying vec3 vN,vW;varying vec4 vC;
#include <fog_pars_vertex>
void main(){vN=normal;vW=position;vC=col;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform sampler2D cl,cn;varying vec3 vN,vW;varying vec4 vC;
#include <fog_pars_fragment>
void main(){vec3 N=normalize(vN);bool X=abs(N.x)>abs(N.z);vec2 p=vec2(X?vW.z:vW.x,-vW.y);vec2 pw=p+vec2(3.1*sin(p.y*.083+p.x*.021),2.3*sin(p.x*.057)+1.1*sin(p.x*.17+p.y*.06));vec4 q=texture2D(cl,pw/vec2(58.,24.)),e=texture2D(cl,pw/vec2(15.,6.1)+.31),f=texture2D(cl,p/vec2(150.,61.)+.7),h=texture2D(cn,vW.xz/48.),j=texture2D(cn,vW.xz/170.+.3);
 vec3 Tx=X?vec3(0.,0.,1.):vec3(1.,0.,0.);vec2 m=(q.gb-.5)*1.7+(e.gb-.5)*1.1;vec3 n=normalize(N+(Tx*m.x+vec3(0.,m.y,0.))*.95);
 float y=vW.y+(f.r-.5)*9.,b=sin(y*.62)*.5+sin(y*1.7+1.)*.3+sin(y*.21)*.6;vec3 al=mix(vec3(.265,.225,.180),vec3(.40,.365,.315),clamp(.45+b*.42+(f.g-.5),0.,1.));al=mix(al,vec3(.29,.20,.145),smoothstep(.55,.9,f.b)*.55);
 float cv=mix(1.,q.a,.30+.40*f.r)*mix(1.,e.a,.42);al*=(.40+1.05*q.r)*(.62+.62*e.r)*mix(.42,1.,cv);al*=mix(1.,.62,smoothstep(.52,.74,texture2D(cl,vec2(p.x/9.,p.y/140.)).r)*smoothstep(.2,.0,N.y));
 float gr=smoothstep(.50,.74,N.y+(j.r-.35)*.65+m.y*.12);gr=max(gr,vC.r*smoothstep(.3,.6,N.y));vec3 g=vec3(.29,.41,.16)*h.r*h.r*1.55*(.7+.8*j.r);al=mix(al,g,gr);n=normalize(mix(n,N+vec3(h.g*2.-1.,0.,1.-h.b*2.)*.9,gr));
 float ao=mix(.55,1.,smoothstep(0.,34.,vW.y))*mix(cv,1.,.35);vec3 c=al*(F_SC*max(dot(n,fSun),0.)*smoothstep(-.06,.18,dot(N,fSun))*mix(.55,1.,cv)+mix(F_GD,F_SK,n.y*.5+.5)*ao);gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`,{u:{cl:FTX.cl,cn:FTX.cn},d:{FARFOGK:FKP,VRFOGK:FKV}});}
FTX.cl={value:(()=>{const t=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true;return t;})()};
// 水の幕（滝・ダムの放水）。L は [x,z,上の y,下の y,幅,向き]
let FWF=null;
function farFalls(L){const P=[],U=[],F=[],I=[];L.forEach(([x,z,y1,y0,w,yaw,sp],n)=>{const c=Math.cos(yaw),s=Math.sin(yaw),N=10,H=y1-y0,sd=n*.37+.13,W=w*1.5,put=(e,y,o,u,v,a,b,q)=>{P.push(x+c*e+s*o,y,z-s*e+c*o);U.push(u,v);F.push(a,b,q);return P.length/3-1;};
    for(let i=0;i<=N;i++){const t=i/N,o=(sp||2)*Math.pow(t,1.5),k=.72+.5*t;let a;for(const e of [-1,1])a=put(e*W*.5*k,y1-H*t,o,(e*.5+.5)*W,t*H,W,H,sd);if(i)I.push(a-3,a-1,a-2,a-2,a-1,a);}
    // 滝つぼのしぶきのもや：正面を向いた、ふちのぼけた板を 3 枚重ねる（高さを負にして見分ける）
    for(let j=0;j<3;j++){const R=w*(1.0+.45*j),h=w*(1.5+.7*j),o=(sp||2)+1.2+j*1.6,e0=(j-1)*w*.28,a=put(e0-R,y0-h*.25,o,0,0,1,-1,sd+j),b=put(e0+R,y0-h*.25,o,1,0,1,-1,sd+j),d=put(e0+R,y0+h,o,1,1,1,-1,sd+j),f=put(e0-R,y0+h,o,0,1,1,-1,sd+j);I.push(a,b,d,a,d,f);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aF',new THREE.Float32BufferAttribute(F,3));g.setIndex(I);g.computeBoundingSphere();if(!FWF)FWF=farMat(`attribute vec3 aF;varying vec2 vU;varying vec3 vF;
#include <fog_pars_vertex>
void main(){vU=uv;vF=aF;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}uniform sampler2D cl;varying vec2 vU;varying vec3 vF;
#include <fog_pars_fragment>
void main(){vec3 c;float al,q=vF.z;if(vF.y<0.){vec2 e=vU*2.-1.;float n=texture2D(cl,vec2(vU.x*.55+q+fTime*.012,vU.y*.5-fTime*.05+q)).r,m=texture2D(cl,vec2(vU.x*1.3-fTime*.02,vU.y*1.1-fTime*.09+q*2.)).r;al=max(0.,1.-dot(e,e)*(.75+.9*(1.-n)));al*=al*(.30+.75*n*m*1.6)*.62;c=vec3(.80,.86,.89)*(F_SC*.30+F_SK*.78);}
 else{float x=vU.x/vF.x,y=vU.y/vF.y,t=sqrt(max(vU.y,0.))*3.1-fTime*1.9,a=texture2D(cl,vec2(vU.x*.10+q,t*.040)).r,b=texture2D(cl,vec2(vU.x*.31+q*3.,t*.085)).r,d=texture2D(cl,vec2(vU.x*.83+q,t*.050+.3)).r,k=smoothstep(.34,.74,a*.40+b*.38+d*.34);
  float w=min(x,1.-x)*2.+(a-.5)*.95+(b-.5)*.45-.20;al=smoothstep(.02,.42,w)*mix(.62+.38*k,k,smoothstep(.12,.95,y)*.75)*(1.-.55*smoothstep(.80,1.,y));al*=smoothstep(0.,.03,y);
  c=mix(vec3(.30,.40,.43),vec3(.88,.93,.95),k*(.65+.35*b))*(F_SC*.34+F_SK*.72);}
 if(al<.02)discard;gl_FragColor=vec4(c,al);
#include <fog_fragment>
}`,{u:{cl:FTX.cl},d:{FARFOGK:FKP,VRFOGK:FKV},p:{transparent:true,depthWrite:false,side:THREE.DoubleSide}});const m=new THREE.Mesh(g,FWF);m.matrixAutoUpdate=false;m.renderOrder=1.5;FAR.g.add(m);}
function farDam(){const z0=-MAP-46,cx=riverX(z0),H=66,b=fsec(cx,z0),C=[.60,.59,.56],N=18,W=62,dy=[.50,.49,.46];const X=t=>cx+(t-.5)*2*W,Z=(t,k)=>z0-13*(1-Math.pow((t-.5)*2,2))+k*17;for(let i=0;i<N;i++){const a=i/N,e=(i+1)/N;for(let j=0;j<4;j++){const y0=H*j/4,y1=H*(j+1)/4,k0=Math.pow(1-j/4,1.6),k1=Math.pow(1-(j+1)/4,1.6),v=.94+.10*FR();b.quad([X(a),y0-2,Z(a,k0)],[X(e),y0-2,Z(e,k0)],[X(e),y1-2,Z(e,k1)],[X(a),y1-2,Z(a,k1)],[C[0]*v,C[1]*v,C[2]*v],0);}
    b.quad([X(a),H-2,Z(a,0)],[X(e),H-2,Z(e,0)],[X(e),H-2,Z(e,0)-8],[X(a),H-2,Z(a,0)-8],dy,0);b.quad([X(a),H-2,Z(a,0)+.3],[X(e),H-2,Z(e,0)+.3],[X(e),H-.6,Z(e,0)+.3],[X(a),H-.6,Z(a,0)+.3],[.66,.65,.62],0);}
  for(const t of [.33,.44,.56,.67]){const x=X(t),z=Z(t,0);b.box(x,H-9,z+.6,1.8,17,5,C);b.box(x,H+8,z-2,5,3.4,6,[.72,.72,.70],{roof:[.35,.42,.46]});}for(const t of [.385,.5,.615])b.box(X(t),H-9,Z(t,0)+1,6.2,6.5,.8,[.55,.20,.14]);
  farFalls([[X(.5),Z(.5,.02)+1.5,H-10,-1,7,0,17],[X(.385),Z(.385,.02)+1.5,H-10,-1,7,0,17],[X(.615),Z(.615,.02)+1.5,H-10,-1,7,0,17]]);}
function farArch(){const z=MAP+52,cx=riverX(z)+2,y=47,b=fsec(cx,z),R=[.62,.13,.10],W=66;b.box(cx,y,z,W*2+16,1.6,9,[.50,.50,.48],{roof:[.24,.24,.25]});for(const s of [1,-1]){b.box(cx,y+1.6,z+s*4.3,W*2+16,1.1,.25,R);let p=null;const N=14;for(let i=0;i<=N;i++){const t=i/N,x=cx+(t-.5)*2*W,h=y-2-30*Math.pow((t-.5)*2,2),q=[x,h,z+s*3.6];if(p){b.beam(p,q,1.7,R);b.beam([p[0],p[1]-3.2,p[2]],[q[0],q[1]-3.2,q[2]],1.1,R);b.beam(p,[q[0],q[1]-3.2,q[2]],.5,R);}b.beam(q,[x,y,z+s*3.6],.7,R);b.beam(q,[q[0],q[1]-3.2,q[2]],.6,R);if(s>0)b.beam(q,[x,h,z-3.6],.5,R);p=q;}}}
function farGorge(){const T=[],q0=MAP+84,o={q0,y0:30,r1:2300,rock:1.0,top:210,tint:[.21,.33,.13],h:(x,z,q,r)=>{const vl=z>0?fsm(24,150,Math.abs(x-riverX(Math.min(z,MAP+90)))):fsm(40,180,Math.abs(x-riverX(-MAP-90)));return vl*(34+58*fsm(0,46,q)+fsm(30,470,q)*(290*fridge(x,z,480,6.3)+80*NAT.fbm(x/200+5,0,z/200,4)))*(1-.2*fsm(1500,2300,r))+(z<0?(1-vl)*58:-1.2);}};
  const o0=MAP+12,N=HQN?2600:1250;for(let i=0;i<N;i++){const side=FR()*4|0,u=fr(-MAP-88,MAP+88),f=.03+Math.pow(FR(),1.5)*.95;if(fgNotch(side,u)<.45)continue;const bt=11*(NAT.fbm(u/44+side*3,2,1.7,3)-.5)*2+4*(NAT.fbm(u/15+side*5,4,.7,2)-.5)*2,v=o0+12+bt*.6+f*80,y=fgTop(side,u,f)-1.9;T.push([side===0?u:side===1?-u:side===2?v:-v,y,side===0?v:side===1?-v:side===2?-u:u,fr(.6,1.3),FR()<.7?FR()*4|0:4+(FR()*4|0)]);}
  for(let i=0;i<N*.35;i++){const a=fr(0,6.283),r=fr(420,760),x=Math.cos(a)*r*1.15,z=Math.sin(a)*r*1.15,q=Math.max(Math.abs(x),Math.abs(z))-q0;if(q<12)continue;T.push([x,farHillY(o,x,z)-.5,z,fr(.8,1.4),FR()*4|0]);}
  farCliffs();farHillMesh(o);farTrees(T);farDam();farArch();
  // 横のがけの細い滝
  const F=[];for(const [side,u,w] of [[2,-120,5],[3,70,6],[2,190,3.5]]){const bt=11*(NAT.fbm(u/44+side*3,2,1.7,3)-.5)*2+4*(NAT.fbm(u/15+side*5,4,.7,2)-.5)*2,v=o0+7+bt*.35,y=fgHt(side,u);F.push([side===2?v:-v,side===2?-u:u,y-1,-1,w,side===2?-Math.PI/2:Math.PI/2,7]);}farFalls(F);
  farSmoke([[-820,360,1.3],[640,-700,1.4]]);farBirds(HQN?12:8,60,78,20,80,[.05,.045,.04],1.3);}
// ================= 港 =================
const FCT=[[.52,.19,.14],[.17,.27,.42],[.22,.34,.27],[.66,.38,.17],[.5,.51,.52],[.8,.8,.78],[.38,.25,.17],[.22,.43,.46],[.13,.17,.27]];
function farCrane(b,x,z,c){const w=[.84,.84,.82],y=30;b.at(x,0,z,0,b=>{for(const a of [-8,8])for(const e of [-7,7])b.beam([a,0,e],[a,y,e],1.4,c);for(const a of [-8,8])b.beam([a,y,-7],[a,y,7],1.3,c);for(const e of [-7,7]){b.beam([-8,y,e],[8,y,e],1.3,c);b.beam([-8,12,e],[8,12,e],1,c);}
    b.beam([-22,y+5,0],[52,y+5,0],2.2,c,1.5);b.beam([0,y,-6],[0,y+26,0],1.2,c,.9);b.beam([0,y,6],[0,y+26,0],1.2,c,.9);b.beam([0,y+26,0],[46,y+6,0],.45,w);b.beam([0,y+26,0],[24,y+6,0],.45,w);b.beam([0,y+26,0],[-20,y+6,0],.45,w);b.box(-13,y+6,0,10,4.6,6,w);b.box(20,y+1.2,0,3,2.4,2.6,[.2,.25,.3]);});FAR.red.push([x,y+27.5,z]);}
function farTank(b,x,z,r,h,c){b.cyl(x,0,z,r,r,h,14,c||[.80,.80,.77],{roof:[.70,.70,.68]});b.cyl(x,h,z,r*.98,r*.2,h*.12,14,[.74,.74,.72],{cap:0});FSH.push([x,z,r*1.8,r*1.8,h]);}
function farStack(b,x,z,h,r,y){const n=6;for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n,q=k=>r*(1-.42*k),top=i>=n-4;b.cyl(x,(y||0)+h*a,z,q(a),q(e),h/n,10,top&&(i&1)?[.70,.17,.12]:[.76,.75,.72],{cap:i===n-1?1:0});}FAR.red.push([x,(y||0)+h+1.5,z],[x+r,(y||0)+h*.55,z]);}
function farPlant(b,x,z,w,d,y){y=y||0;for(let i=0;i<9;i++){const px=x+fr(-.45,.45)*w,pz=z+fr(-.45,.45)*d;b.box(px,y,pz,fr(8,26),fr(6,20),fr(8,24),fpick([[.55,.57,.56],[.62,.60,.55],[.42,.47,.50],[.50,.44,.38]]),{st:5});}
  for(let i=0;i<7;i++){const px=x+fr(-.45,.45)*w,pz=z+fr(-.45,.45)*d,h=fr(18,46);b.cyl(px,y,pz,fr(1.4,3),fr(1.2,2.6),h,8,[.68,.69,.68]);b.beam([px+3,y,pz],[px+3,y+h*.9,pz],.5,[.45,.47,.48]);for(let k=1;k<5;k++)b.box(px,y+h*k/5,pz,7,.4,7,[.42,.44,.45]);}
  for(let i=0;i<5;i++){const pz=z+(i/4-.5)*d*.9;b.box(x,y+5.5,pz,w*.95,.9,2.2,[.52,.53,.52]);for(let k=0;k<8;k++)b.box(x+(k/7-.5)*w*.92,y,pz,.5,5.5,1.8,[.4,.42,.42],{f:15});}}
// 船。船首は +z。kind 0 貨物船　1 タンカー　2 護衛艦
function farShip(b,x,z,yaw,L,kind,tilt){const B=L*(kind===2?.115:.15),D=L*(kind===2?.035:.055),hc=kind===2?[.44,.47,.49]:kind?[.42,.13,.10]:fpick([[.10,.17,.30],[.12,.12,.13],[.16,.30,.24]]),dk=kind===2?[.36,.38,.39]:[.34,.25,.20],W=[.86,.86,.83];
  b.at(x,-1.7,z,yaw,b=>{const S=[[-.5,.78],[-.42,.95],[.18,1],[.34,.78],[.44,.40],[.5,.03]];for(let i=0;i+1<S.length;i++){const [a,p]=S[i],[e,q]=S[i+1],h0=D*(1+Math.max(0,a-.2)*1.5),h1=D*(1+Math.max(0,e-.2)*1.5),bp=B/2*p,bq=B/2*q,k=kind===2?.9:.86;
      for(const s of [1,-1]){const A=[s*bp*k,-1,a*L],C=[s*bq*k,-1,e*L],E=[s*bq,h1,e*L],F=[s*bp,h0,a*L];s>0?b.quad(C,A,F,E,hc,0):b.quad(A,C,E,F,hc,0);}b.quad([-bp,h0,a*L],[bp,h0,a*L],[bq,h1,e*L],[-bq,h1,e*L],dk,0);}
    b.quad([-B/2*.67,-1,-L/2],[B/2*.67,-1,-L/2],[B/2*.78,D,-L/2],[-B/2*.78,D,-L/2],hc,0);
    if(kind===0){for(let zc=-.30;zc<.36;zc+=.062)for(let c=0;c<4;c++){const n=2+(FR()*4|0),w=B*.9/4;if(zc>.27&&(c===0||c===3))continue;b.box((c-1.5)*w,D+1,zc*L,w*.96,n*2.6,L*.057,fpick(FCT),{f:31});}b.box(0,D,-.40*L,B*.86,L*.10,L*.055,W,{st:2,fh:2.8});b.box(0,D+L*.10,-.40*L,B*1.02,3,L*.04,W,{st:2});b.box(0,D,-.455*L,B*.3,L*.115,L*.03,[.16,.22,.40]);}
    else if(kind===1){b.box(0,D,-.41*L,B*.8,L*.075,L*.06,W,{st:2,fh:2.8});b.box(0,D+L*.075,-.41*L,B,3,L*.04,W,{st:2});b.box(0,D,-.46*L,B*.26,L*.10,L*.03,[.55,.16,.10]);b.box(0,D+.5,.02*L,1.4,1.6,L*.72,[.55,.50,.42]);for(const q of [-.18,0,.2])b.beam([0,D,q*L],[0,D+14,q*L],1,[.8,.78,.7]);}
    else{const G=[.50,.53,.55];b.box(0,D,.06*L,B*.72,L*.055,L*.14,G,{st:0});b.box(0,D+L*.055,.075*L,B*.62,L*.035,L*.075,G);b.box(0,D+L*.075,.105*L,B*.5,1.4,L*.012,[.08,.10,.12]);b.beam([0,D+L*.09,.03*L],[0,D+L*.20,.02*L],2,G,.5);b.beam([-B*.3,D+L*.15,.024*L],[B*.3,D+L*.15,.024*L],.7,G);b.box(0,D,-.10*L,B*.6,L*.05,L*.10,G);b.box(0,D+L*.05,-.09*L,B*.3,L*.035,L*.04,[.34,.36,.37]);b.box(0,D,-.27*L,B*.7,L*.045,L*.12,G);b.box(0,D+1,.27*L,B*.3,3.4,L*.035,G);b.beam([0,D+3,.28*L],[0,D+5,.35*L],.6,G);}});if(kind===2)FAR.red.push([x,D+L*.2,z]);}
function farLight(b,x,z,h,c){b.cyl(x,1,z,h*.13,h*.09,h,10,c,{band:c});b.cyl(x,1+h*.42,z,h*.121,h*.107,h*.2,10,[.9,.9,.88],{cap:0});b.cyl(x,1+h,z,h*.13,h*.13,h*.05,10,[.3,.3,.3]);b.cyl(x,1+h*1.05,z,h*.07,h*.07,h*.14,8,[.95,.92,.75],{st:7});b.cyl(x,1+h*1.19,z,h*.09,.05,h*.08,8,c);}
function farPort(){const B=BX_,Y=132,T=[];farBlocks({tall:120,mid:50,cl:[[-700,-560,300,1],[-560,620,260,.8]],skip:(x,z)=>x>Y-22});farOutskirts(.2,[[-1500,-900,420,1],[-900,1500,380,.9]],Y+1,120);farHighway();const L=[];for(let i=-13;i<GN-2;i++)if(i<0?((i%3)+3)%3===2:art(i))L.push(i);farCars(L,110,Y);farRoads(L,Y);farGround('town',1000,3300,-.4,B);
  // 岸壁の続き（南北へ）：倉庫、コンテナ、クレーン、タンク
  const con=[.40,.40,.38];for(const s of [1,-1]){const z0=s>0?301:-281,z1=s*1010,zc=(z0+z1)/2,D=Math.abs(z1-z0);for(let k=0;k<10;k++){const a=z0+(z1-z0)*k/10,e=z0+(z1-z0)*(k+1)/10,v=fr(.92,1.06),lo=Math.min(a,e),hi=Math.max(a,e);fsec(216,(a+e)/2).quad([Y,.04,hi],[B+1,.04,hi],[B+1,.04,lo],[Y,.04,lo],[con[0]*v,con[1]*v,con[2]*v],8);fsec(B,(a+e)/2).quad([B+1.2,-5,hi],[B+1.2,-5,lo],[B+1.2,.1,lo],[B+1.2,.1,hi],[.46,.45,.42],0);}
    for(let k=0;k<5;k++){const z=z0+s*(60+k*118);farCrane(fsec(B,z),B-14,z,k&1?[.66,.15,.11]:[.16,.34,.56]);}
    for(let z=22;z<330;z+=26)for(let c=0;c<5;c++)for(let q=0;q<3;q++){if(FR()<.24)continue;const x=212+c*13,n=1+(FR()*4|0),zz=z0+s*(z+q*2.8);for(let k=0;k<n;k++)fsec(x,zz).box(x,k*2.6,zz,12.2,2.55,2.44,fpick(FCT),{f:k===n-1?31:15});if(q===1)FSH.push([x,zz,12.2,8,n*2.2]);}
    for(let k=0;k<4;k++){const z=z0+s*(40+k*74);fsec(168,z).box(168,0,z,54,13,40,fpick([[.62,.66,.68],[.55,.50,.42],[.42,.50,.56],[.66,.64,.60]]),{st:5,roof:fpick([[.34,.42,.50],[.44,.44,.43],[.46,.30,.24]])});FSH.push([168,z,54,40,13]);}
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)farTank(fsec(200,z0+s*400),168+i*42,z0+s*(382+j*44),fr(14,17),fr(11,17));farPlant(fsec(210,z0+s*620),214,z0+s*620,130,110);farStack(fsec(180,z0+s*600),176,z0+s*590,92,5);farStack(fsec(196,z0+s*600),200,z0+s*604,92,5);}
  // 沖の防波堤と灯台、ブイ
  const cs=[.58,.57,.54];for(const [z0,z1,x] of [[-560,-70,610],[70,540,640]]){for(let z=z0;z<z1;z+=24){const b=fsec(x,z);b.box(x,-3,z+12,11,6.2+fr(-.1,.1),23.7,cs,{roof:[.52,.51,.49]});b.box(x+4.6,3,z+12,1.8,2.2,23.7,cs);for(let k=0;k<3;k++)farBlob(b,x+9+fr(-1,3),-4,z+4+k*8,fr(2.6,3.6),fr(5,7),[.42,.42,.40]);}}
  farLight(fsec(610,-70),610,-82,19,[.72,.13,.10]);farLight(fsec(640,70),640,84,19,[.90,.90,.88]);FAR.red.push([610,24,-82],[640,24,84]);
  for(let k=0;k<8;k++){const x=360+(k>>1)*66,z=(k&1?1:-1)*(34+k*3),b=fsec(x,z),c=k&1?[.14,.46,.22]:[.72,.14,.10];b.cyl(x,-1.9,z,1.5,1.5,1.1,8,c);b.cyl(x,-.8,z,.9,.25,3.2,6,c);if(!(k&1))FAR.red.push([x,3.2,z]);}
  // 船
  farShip(fsec(520,-300),520,-318,.35,190,0);farShip(fsec(980,130),980,150,1.9,240,0);farShip(fsec(1200,-260),1220,-300,2.6,210,1);farShip(fsec(760,420),790,470,2.9,150,2);farShip(fsec(900,560),930,640,2.9,150,2);farShip(fsec(460,300),470,330,-.5,46,1);
  // 対岸：工場と煙突、つり橋
  const b1=fsec(1900,-300);for(const [x0,x1,z0,z1] of [[1750,2700,-1500,-260],[1880,2700,-260,900],[1500,2500,1250,2300]])fsec((x0+x1)/2,(z0+z1)/2).box((x0+x1)/2,-3,(z0+z1)/2,x1-x0,5,z1-z0,[.36,.37,.33],{roof:[.33,.36,.29]});
  for(const [x,z] of [[1820,-1150],[1830,-860],[1810,-520],[1940,-60],[1930,320],[1960,660],[1580,1500],[1600,1900]]){const b=fsec(x,z);farPlant(b,x+60,z,170,190,2);for(let k=0;k<4;k++)b.cyl(x-20+fr(-10,20),2,z+(k-1.5)*52,20,20,18,12,[.78,.78,.75]);farStack(b,x+70,z+fr(-70,70),fr(120,190),7,2);if(FR()<.7)farStack(b,x+95,z+fr(-70,70),fr(110,170),6.5,2);}
  for(let k=0;k<70;k++){const z=fr(-1450,860),x=fr(2050,2600);fsec(x,z).box(x,2,z,fr(24,60),fr(14,70),fr(24,50),fpick(FWALL),{st:fpick([1,2,3]),kn:(FR()*9|0)*16,f:18|(z>0?8:4)});}
  farBridge([560,-1010],[1760,-1180]);
  farTurb([[430,560],[470,690],[520,820],[590,945],[700,1050]],78);
  farHillMesh({q0:1,r1:250,ar:64,rr:12,cx:1120,cz:700,rock:.8,tint:[.21,.33,.13],h:(x,z,q,r)=>58*Math.pow(Math.max(0,1-r/250),.8)*(.55+.9*NAT.fbm(x/70,0,z/70,3))-4});farHillMesh({q0:1,r1:150,ar:48,rr:9,cx:900,cz:-620,rock:.9,tint:[.21,.33,.13],h:(x,z,q,r)=>34*Math.pow(Math.max(0,1-r/150),.7)*(.55+.9*NAT.fbm(x/50,0,z/50,3))-4});
  for(let k=0;k<(HQN?150:80);k++){const a=fr(0,6.28),r=Math.sqrt(FR())*190,x=1120+Math.cos(a)*r,z=700+Math.sin(a)*r,y=58*Math.pow(Math.max(0,1-r/250),.8)*(.55+.9*NAT.fbm(x/70,0,z/70,3))-4;if(y>3){const s=fr(.7,1.2),w=FR()*8|0;T.push([x,y-(y>4?(w<4?2.6:4.6)*s:1),z,s,w]);}}farTrees(T);
  farSmoke([[-640,-430,1],[1900,-560,1.6],[-300,860,1.2],[1650,1700,1.7],[1235,-310,1.1]]);farBirds(HQN?22:14,330,16,-40,42,[.78,.79,.80],.95);farBirds(HQN?12:8,360,22,170,36,[.78,.79,.80],.95);}
// 斜張橋
function farBridge(A,B){const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),b=fsec((A[0]+B[0])/2,(A[1]+B[1])/2),W=[.80,.81,.80],H=175,Y=46;b.at(A[0],0,A[1],yaw,b=>{b.box(0,Y,L/2,24,3.4,L+600,[.62,.63,.62],{roof:[.28,.28,.29]});for(let z=-280;z<L+300;z+=70){if(z>L*.2&&z<L*.8)continue;b.box(0,-4,z,9,Y+4,5,[.60,.60,.58],{f:15});}
    for(const t of [.28,.72]){const z=L*t;for(const s of [1,-1]){b.beam([s*17,-4,z],[s*15,Y,z],7,W,6);b.beam([s*15,Y,z],[s*3,H,z],6,W,4);for(let k=1;k<=9;k++)for(const e of [1,-1])b.beam([s*4,H-4-k*5,z],[s*11.5,Y+3,z+e*k*L*.0235],.75,[.88,.88,.86]);}b.box(0,Y-6,z,34,4,6,W);b.box(0,H-46,z,16,4,5,W);}});for(const t of [.28,.72])FAR.red.push([A[0]+dx*t,H+3,A[1]+dz*t],[A[0]+dx*t,H*.6,A[1]+dz*t]);}
// 風車：羽根は頂点の計算で回す
let FTBM=null;
function farTurb(L,H){const P=[],N=[],C=[],A=[],I=[];for(const [x,z] of L){const b=fsec(x,z);b.cyl(x,-4,z,2.6,1.5,H+4,10,[.84,.85,.85]);b.box(x,H-1.6,z,8,3.4,3.4,[.82,.83,.83]);b.box(x,-4,z,12,7,12,[.55,.54,.52]);FAR.red.push([x+2,H+3,z]);const ph=fr(0,6.28);
    for(let k=0;k<3;k++){const a=k*2.0944,c=Math.cos(a),s=Math.sin(a),R=H*.56,V=[[0,-.8],[.2,-1.7],[1,-.22],[1,.12],[.2,.8],[0,.8]];const i0=P.length/3;for(const [r,w] of V){const y=r*R,q=w;P.push(-5.4,y*c-q*s,y*s+q*c);N.push(-127,0,0);C.push(225,226,226,0);A.push(x,H,z,ph);}for(let i=1;i<5;i++)I.push(i0,i0+i,i0+i+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N),3,true));g.setAttribute('col',new THREE.BufferAttribute(new Uint8Array(C),4,true));g.setAttribute('ta',new THREE.Float32BufferAttribute(A,4));g.setIndex(I);if(!FTBM)FTBM=farMat(`attribute vec4 col,ta;uniform float fTime;varying vec3 vN;varying vec4 vC;varying vec2 vU;varying float vY;varying vec3 vW;
#include <fog_pars_vertex>
void main(){float a=ta.w+fTime*1.15,c=cos(a),s=sin(a);vec3 p=vec3(position.x,position.y*c-position.z*s,position.y*s+position.z*c)+ta.xyz;vN=normal;vC=col;vU=vec2(0.);vY=30.;vW=p;vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,FAR_FS,{d:{FARFOGK:FKP,VRFOGK:FKV},p:{side:THREE.DoubleSide}});const m=new THREE.Mesh(g,FTBM);m.frustumCulled=false;m.matrixAutoUpdate=false;FAR.g.add(m);}
// ================= 組み立て =================
function farClear(){for(const m of FAR.g.children){if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();}FAR.g.children.length=0;FAR.bg=FAR.lights=FAR.smoke=null;FAR.type='';FAR.red=[];FAR.shK='';FSH=[];FBB=[];}
function farBuild(type){farClear();FAR.type=type;if(type==='underground')return;const R0=RND$;FR=mulberry32(9000+Object.keys(ENV).indexOf(type)*77);
  try{FB=[];for(let i=0;i<FSEC;i++)FB.push(new FarBuf(6000));
    if(type==='city'||type==='highrise'){const hi=type==='highrise';farBlocks({tall:hi?170:130,mid:hi?84:56,cl:hi?[[640,-520,360,1],[-620,300,300,.8],[300,700,260,.9],[-300,-760,320,.8]]:[[700,-560,300,1],[-720,420,260,.8],[420,760,220,.7]]});farOutskirts(.2,[[1500,-900,420,1],[-1300,1200,380,.9],[-1700,-500,360,.8],[600,1700,340,.8]]);farHighway();farSmoke([[-520,-610,.9],[560,430,1.15],[-880,240,1],[930,-260,1.3],[120,930,1],[-260,-1180,1.4]]);const L=[];for(let i=-13;i<=GN+13;i++)if(i<0||i>GN?(hi?i%2===0:((i%3)+3)%3===2):art(i))L.push(i);farCars(L,150);farRoads(L);farGround('town',1000,3300,-.4);}
    else if(type==='suburb')farSuburb();else if(type==='forest')farForest();else if(type==='gorge')farGorge();else if(type==='port')farPort();
    farFlush();farBoards();farRed();farBackdrop(type);
  }finally{RND$=R0;FB=null;}if(REALX&&REALX.scan)REALX.scan();}
function farWeather(w,name){const U=FU,K={clear:[.62,.74],cloudy:[.70,.78],overcast:[.86,.9],rain:[1,1],dusk:[.72,.8],night:[.86,.86]}[name]||[.7,.8];U.fBz.value=K[0];U.fHz.value=K[1]*(FAR.type==='port'?.74:FAR.type==='gorge'?.78:1);
  U.fNight.value=w.night?1:0;U.fEm.value=w.night?1:name==='dusk'?.5:name==='rain'?.4:name==='overcast'?.16:.0;}
function farFrame(){const g=FAR.g;g.visible=!(VR.on&&VR.lobby);if(!g.visible||!g.children.length)return;const U=FU,si=sun.intensity,hi=hemi.intensity;U.fSun.value.copy(SUN_OFF).normalize();U.fSunC.value.set(sun.color.r*si,sun.color.g*si,sun.color.b*si);U.fSky.value.set(hemi.color.r*hi,hemi.color.g*hi,hemi.color.b*hi);U.fGnd.value.set(hemi.groundColor.r*hi,hemi.groundColor.g*hi,hemi.groundColor.b*hi);U.fHor.value.set(REALU.fogB.x,REALU.fogB.y,REALU.fogB.z);U.fTime.value=time%1000;
  U.fSunK.value=si;FAR.sunK=[U.fSun.value.x.toFixed(2),U.fSun.value.y.toFixed(2),U.fSun.value.z.toFixed(2),si>.06?1:0].join();if(FAR.shK!==FAR.sunK)farShadows();}
