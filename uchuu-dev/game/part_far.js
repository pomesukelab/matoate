/* ================= 外の景色 =================
   遊べる範囲の外側（見た目だけ。当たり判定も影もない）。
   FAR.g   街の続き・畑・工場・山など。方角ごとに 1 つの形にまとめ、材質は 1 つだけ（描く回数を増やさない）
   FAR.bg  ずっと遠くの山並みと街の影。空と同じように、見る人に付いて動く
   二人プレイで街を同じにする乱数（RND$）は使わない。FR（自前の乱数）だけを使うので、どの端末でも同じ景色になる */
const FAR={g:new THREE.Group(),bg:null,mats:[],smoke:null,lights:null,type:''};FAR.g.name='far';scene.add(FAR.g);
let FR=mulberry32(1);const fr=(a,b)=>a+(b-a)*FR(),fpick=a=>a[FR()*a.length|0];
// かすみ：外の景色は、同じ式で、効きだけを材質ごとに変えられるようにする
{const C=THREE.ShaderChunk,a='  float rfS = pow( max( dot( rfDir, realSunDir ), 0.0 ), 7.0 );';if(!C.fog_fragment.includes(a))console.warn('fog');C.fog_fragment=C.fog_fragment.replace(a,' #ifdef FARFOGK\n  rfF *= FARFOGK;\n #endif\n'+a);}
const FU={fSun:{value:new V3(0,1,0)},fSunC:{value:new V3()},fSky:{value:new V3()},fGnd:{value:new V3()},fHor:{value:new V3()},fSunK:{value:1},fNight:{value:0},fEm:{value:0},fTime:{value:0},fHz:{value:1},fBz:{value:.7},fDk:{value:1}};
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
// 建物の壁：窓は絵を使わず、画素の大きさに合わせてならしながら計算する（遠くでちらつかない）
// col.a の番号：0 色だけ　1 四角い窓　2 横長の窓　3 ガラスの壁　4 ベランダ　5 工場の壁　6 家　7 光る物　8 畑・緑地　9 水
const FAR_FS=`${FAR_LIT}varying vec3 vN;varying vec4 vC;varying vec2 vU;varying float vY;varying vec3 vW;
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
  float pr=(.05+.40*kn/15.)*fEm,on=mix(step(1.-pr,fH(id+3.7)),pr,fz);
  em=mix(vec3(1.,.66,.32),vec3(.82,.92,1.),step(.62,mix(fH(id+9.1),.5,fz)))*on*fEm*(st<2.5?.62:.5)*(.35+1.1*day);
  vec3 g=in_*(.4+F_SK)+sk*f;al=al;lt=gl;
  ao=mix(.5,1.,smoothstep(0.,26.,vY));
  float nl=max(dot(n,fSun),0.);vec3 c=al*(F_SC*nl*mix(.45,1.,smoothstep(4.,30.,vY))+mix(F_GD,F_SK,n.y*.5+.5)*ao);
  c=mix(c,g*mix(.6,1.,ao),gl)+em*gl;
  c+=vec3(1.,.55,.22)*fNight*.05*exp(-vY*.12)*al;
  gl_FragColor=vec4(c,1.);
 }else{
  if(st>8.5){vec3 r=reflect(-V,n);vec3 c=mix(al*(F_SK*.5+F_SC*.05),mix(fHor,F_SK,clamp(r.y*1.3,0.,1.)),.12+.8*pow(1.-clamp(V.y,0.,1.),5.));gl_FragColor=vec4(c,1.);}
  else{if(st>6.5&&st<7.5)em=al*(.25+3.*fEm);
  if(st>7.5){float t=fH(floor(vW.xz*.7));al*=.86+.28*mix(t,.5,smoothstep(.2,1.,max(fwidth(vW.x),fwidth(vW.z))));}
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
function farMat(vs,fs,o){const m=new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign(THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),REALFOGU,FU,(o&&o.u)||{}),vertexShader:vs,fragmentShader:fs,fog:true},(o&&o.p)||{}));m.defines=Object.assign({},(o&&o.d)||{});m.extensions.derivatives=true;return m;}
let FARM=null;
// ---- 形をためる入れ物。1 つの頂点は 位置・向き・色と番号・窓の升目
class FarBuf{constructor(n){this.P=new Float32Array(n*3);this.N=new Int8Array(n*4);this.C=new Uint8Array(n*4);this.U=new Float32Array(n*2);this.I=[];this.n=0;this.cap=n;}
  grow(){const c=this.cap*2,G=(A,T,k)=>{const b=new T(c*k);b.set(A);return b;};this.P=G(this.P,Float32Array,3);this.N=G(this.N,Int8Array,4);this.C=G(this.C,Uint8Array,4);this.U=G(this.U,Float32Array,2);this.cap=c;}
  v(x,y,z,nx,ny,nz,c,st,u,w){if(this.n>=this.cap)this.grow();const i=this.n++;this.P[i*3]=x;this.P[i*3+1]=y;this.P[i*3+2]=z;this.N[i*4]=nx*127;this.N[i*4+1]=ny*127;this.N[i*4+2]=nz*127;this.C[i*4]=c[0]*255;this.C[i*4+1]=c[1]*255;this.C[i*4+2]=c[2]*255;this.C[i*4+3]=st;this.U[i*2]=u||0;this.U[i*2+1]=w||0;return i;}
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
  if(near&&h<46&&FR()<.22){const c2=fpick([[.72,.16,.13],[.12,.30,.62],[.86,.62,.12],[.90,.90,.88],[.10,.46,.34]]),ww=Math.min(w*.8,12);const ax=Math.abs(x)>Math.abs(z);b.box(x+(ax?-Math.sign(x)*w*.42:0),h+1.4,z+(ax?0:-Math.sign(z)*d*.42),ax?.5:ww,4.6,ax?ww:.5,c2,{f:15&f,st:7});}}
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
function farPark(b,cx,cz,near){b.quad([cx-17,.12,cz+17],[cx+17,.12,cz+17],[cx+17,.12,cz-17],[cx-17,.12,cz-17],[.36,.46,.24],8);for(let k=near?9:4;k>0;k--)farBlob(b,cx+fr(-14,14),0,cz+fr(-14,14),fr(3,5),fr(6,11));}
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
}`,`${FAR_LIT}uniform sampler2D map;varying vec2 vU;varying vec3 vW;
#include <fog_pars_fragment>
void main(){vec3 c=texture2D(map,vU).rgb*(F_SC*max(fSun.y,0.)*.85+F_SK*.85);
 c+=vec3(1.,.62,.28)*fEm*FLIT;gl_FragColor=vec4(c,1.);
#include <fog_fragment>
}`,{u:{map:{value:t}},d:Object.assign({FARFOGK:FKP,VRFOGK:FKV,FLIT:'step(.62,fH(floor(vW.xz*.09)))*.10'},(o&&o.d)||{}),p:(o&&o.p)||{}});FTM.set(t,m);return m;}
// 建物の影。太陽の向きは作戦の天気で決まるので、天気が決まってから作る。地面と同じ色を、空の明かりだけで塗る（重なっても濃くならない）
let FSH=[];
function farShadows(){if(FAR.sh){FAR.g.remove(FAR.sh);FAR.sh.geometry.dispose();FAR.sh=null;}FAR.shK=FAR.sunK;const d=FU.fSun.value;if(!FSH.length||d.y<.08||FU.fSunK.value<.06)return;const kx=-d.x/d.y,kz=-d.z/d.y,n=FSH.length,P_=new Float32Array(n*18),I=new (n*6>65535?Uint32Array:Uint16Array)(n*12),q=[];
  FSH.forEach((s,i)=>{const [x,z,w,e]=s,h=Math.min(s[4],110),a=w/2,b=e/2,ox=kx*h,oz=kz*h,sx=ox<0?-1:1,sz=oz<0?-1:1,p=[[-sx*a,-sz*b],[sx*a,-sz*b],[sx*a+ox,-sz*b+oz],[sx*a+ox,sz*b+oz],[-sx*a+ox,sz*b+oz],[-sx*a,sz*b]];
    for(let k=0;k<6;k++){P_[i*18+k*3]=x+p[k][0];P_[i*18+k*3+1]=.1;P_[i*18+k*3+2]=z+p[k][1];}for(let k=0;k<4;k++){I[i*12+k*3]=i*6;I[i*12+k*3+1]=i*6+k+1;I[i*12+k*3+2]=i*6+k+2;}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P_,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
  if(!FAR.shM)FAR.shM=farMat(`varying vec3 vW;
#include <fog_pars_vertex>
void main(){vW=position;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,`${FAR_LIT}varying vec3 vW;
#include <fog_pars_fragment>
void main(){gl_FragColor=vec4(vec3(.105,.105,.11)*F_SK*.85+vec3(1.,.55,.22)*fNight*.003,1.);
#include <fog_fragment>
}`,{d:{FARFOGK:FKP,VRFOGK:FKV},p:{side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}});
  const m=FAR.sh=new THREE.Mesh(g,FAR.shM);m.matrixAutoUpdate=false;m.renderOrder=.6;FAR.g.add(m);}
// 大通りの続き。中と同じ道路の絵を使う（交わる所は、片方を少し高くして重ねる）
function farRoads(lines,sea){if(!ART_M)return;const P_=[],U=[],I=[],E=1008,A=ORG-PITCH-18,B=A+(GN+2)*PITCH;const q=(R0,a,b,ns)=>{if(b-a<1)return;const i=P_.length/3,y=ns?.03:.05;if(ns)P_.push(R0,y,b,R0+RW,y,b,R0+RW,y,a,R0,y,a);else P_.push(a,y,R0+RW,b,y,R0+RW,b,y,R0,a,y,R0);const u=(a-A)/PITCH,v=(b-A)/PITCH;if(ns)U.push(0,-v,1,-v,1,-u,0,-u);else U.push(0,u,0,v,1,v,1,u);I.push(i,i+1,i+2,i,i+2,i+3);};
  for(const i of lines){const R0=ORG+PITCH*i,inn=i>=0&&i<=GN,e1=sea!=null?Math.min(E,sea):E;if(inn){if(sea==null||R0<sea){q(R0,-E,A,1);q(R0,B,E,1);}q(R0,-E,A,0);if(sea==null)q(R0,B,E,0);}else{if(sea==null||R0<sea)q(R0,-E,E,1);q(R0,-E,e1,0);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,farTexMat(ART_M.map,{d:{FLIT:'.05'},p:{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}}));m.matrixAutoUpdate=false;m.renderOrder=.5;FAR.g.add(m);}
// 乗り捨てられた車（塀の近くの大通りだけ）
function farCars(lines,n,sea){for(let k=0;k<n;k++){const i=fpick(lines),R0=ORG+PITCH*i,ns=FR()<.5,a=(FR()<.5?-1:1)*(FR()*300+330)+10,l=R0+fpick([4,8,12,16]),x=ns?l:a,z=ns?a:l;if(sea!=null&&x>sea)continue;if(x>ORG&&x<BX_&&z>ORG&&z<BX_)continue;const c=fpick([[.80,.80,.78],[.15,.16,.18],[.56,.10,.09],[.20,.29,.48],[.55,.56,.58],[.75,.62,.18]]),b=fsec(x,z),big=FR()<.12,L=big?8:4.4,w=big?2.4:1.8;b.box(x,.3,z,ns?w:L,big?2.6:.75,ns?L:w,c);if(!big)b.box(x,1.05,z,ns?1.5:2.3,.5,ns?2.3:1.5,[.09,.11,.13],{roof:c});}}
function farGround(kind,r0,r1,y,sea){let t=FGT[kind];if(!t){t=FGT[kind]=farAerial(kind);t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;}const S=512,P_=[],U=[],I=[];const q=(x0,x1,z0,z1)=>{if(sea!=null)x1=Math.min(x1,sea);if(x1<=x0)return;const i=P_.length/3;P_.push(x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0);U.push(x0/S,-z1/S,x1/S,-z1/S,x1/S,-z0/S,x0/S,-z0/S);I.push(i,i+1,i+2,i,i+2,i+3);};
  q(-r1,r1,r0,r1);q(-r1,r1,-r1,-r0);q(-r1,-r0,-r0,r0);q(r0,r1,-r0,r0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new THREE.Mesh(g,farTexMat(t));m.matrixAutoUpdate=false;FAR.g.add(m);return m;}
// ---- ずっと遠く：山並みと街の影。空と同じで、見る人に付いて動く。描く深さは「いちばん奥」にする
const BGM_VS=`attribute vec4 col;varying vec4 vC;varying vec3 vD;varying vec2 vU;void main(){vC=col;vD=position;vU=uv;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p;
#ifdef VRLIT
gl_Position.z=p.w*.999986;
#else
gl_Position.z=p.w*.9999996;
#endif
}`;
const BGM_FS=`${FAR_LIT}uniform float fBz,fDk;varying vec4 vC;varying vec3 vD;varying vec2 vU;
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
 if(vC.a>.5&&fEm>0.){vec2 g=vec2(vU.x*1.,vU.y);float o=step(.80,fH(floor(g)+.5))*step(.3,fract(g.x))*step(.35,fract(g.y));c+=vec3(1.,.7,.36)*o*fEm*.5*(1.-k*.72);}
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
        P_.push(x0,-.05*R,z0,x1,-.05*R,z1,x1,h*R,z1,x0,h*R,z0);const n=Math.round(w*420),m=Math.round((h+.05)*340),u0=FR()*99|0;for(const [u,v] of [[0,0],[n,0],[n,m],[0,m]]){C.push(.02+.2*FR(),lit,0,1);U.push(u0+u,v);}I.push(i,i+2,i+1,i,i+3,i+2);}a+=w*fr(.7,1.5);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('col',new THREE.BufferAttribute(new Uint8Array(C.map(v=>clamp(v,0,1)*255)),4,true));g.setIndex(I);
  if(!FAR.bgM){FAR.bgM=new THREE.ShaderMaterial({uniforms:Object.assign({},REALFOGU,FU),vertexShader:BGM_VS,fragmentShader:BGM_FS,side:THREE.DoubleSide,fog:false});}
  const m=FAR.bg=new THREE.Mesh(g,FAR.bgM);m.frustumCulled=false;m.renderOrder=-.5;m.matrixAutoUpdate=false;FAR.g.add(m);}
// ---- 赤い灯り（高いビルの上の航空障害灯）
function farRed(){const L=FAR.red;if(!L.length)return;const P_=new Float32Array(L.length*3),s=new Float32Array(L.length);L.forEach((p,i)=>{P_.set(p,i*3);s[i]=i*.37%1;});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P_,3));g.setAttribute('ph',new THREE.BufferAttribute(s,1));g.computeBoundingSphere();
  const m=FAR.lights=new THREE.Points(g,FAR.redM||(FAR.redM=new THREE.ShaderMaterial({uniforms:FU,vertexShader:`attribute float ph;uniform float fTime,fEm;varying float a;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;a=(.25+.75*smoothstep(.2,1.,sin(fTime*2.6+ph*1.2)*.5+.5))*fEm;gl_PointSize=clamp(1500./-v.z,2.,7.);}`,fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.07,.03)*a*(exp(-r*r*5.)*2.2),1.);}`,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));m.matrixAutoUpdate=false;FAR.g.add(m);}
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
  const t=tex(c);t.repeat.set(40,1);return FWM=mkMat({map:t,normalMap:nrm(t,1.6),roughness:.9});}
function farFenceMat(){if(FFM)return FFM;const W=512,H=256,[c,x]=cv(W,H);x.clearRect(0,0,W,H);x.lineCap='round';
  x.strokeStyle='rgba(150,156,156,.62)';x.lineWidth=2;for(let u=-H;u<W+H;u+=16){x.beginPath();x.moveTo(u,H);x.lineTo(u+H*.72,H*.28);x.stroke();x.beginPath();x.moveTo(u,H*.28);x.lineTo(u+H*.72,H);x.stroke();}
  x.fillStyle='#767d7e';for(const u of [2,W/2])x.fillRect(u,H*.1,9,H);x.fillRect(0,H*.27,W,7);x.fillRect(0,H-9,W,9);x.fillStyle='rgba(255,255,255,.3)';for(const u of [2,W/2])x.fillRect(u,H*.1,3,H);x.fillRect(0,H*.27,W,2);
  x.strokeStyle='rgba(105,110,112,.95)';x.lineWidth=2.4;for(let u=0;u<=W;u+=32){x.beginPath();x.ellipse(u,H*.15,24,32,0,0,7);x.stroke();}x.lineWidth=2;for(const v of [.06,.16,.23]){x.beginPath();x.moveTo(0,H*v);x.lineTo(W,H*v);x.stroke();}
  const t=tex(c);t.repeat.set(80,1);return FFM=mkMat({map:t,roughness:.7,metalness:.3,transparent:true,side:THREE.DoubleSide,depthWrite:false});}
// ---- 夜の星：明るさをばらつかせ、いちばん奥に描く
{const n=starPts.geometry.attributes.position.count,a=new Float32Array(n),b=new Float32Array(n),R=mulberry32(88);for(let i=0;i<n;i++){a[i]=Math.pow(R(),5);b[i]=R();}starPts.geometry.setAttribute('mg',new THREE.BufferAttribute(a,1));starPts.geometry.setAttribute('tn',new THREE.BufferAttribute(b,1));
 starPts.material=new THREE.ShaderMaterial({uniforms:Object.assign({fPx:{value:1}},FU),vertexShader:`attribute float mg,tn;uniform float fPx,fTime;varying vec3 c;varying float s;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;
#ifdef VRLIT
gl_Position.z=p.w*.99998;
#else
gl_Position.z=p.w*.9999997;
#endif
 float h=normalize(position).y;s=(1.25+1.5*mg)*fPx;gl_PointSize=s;c=mix(vec3(1.,.78,.58),vec3(.70,.82,1.),smoothstep(.15,.6,tn))*(.10+1.5*mg)*(.8+.2*sin(fTime*(1.5+tn*3.)+tn*90.))*smoothstep(.02,.3,h);}`,
 fragmentShader:'varying vec3 c;varying float s;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(1.-smoothstep(.35,1.,r)),1.);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
 starPts.onBeforeRender=r=>{starPts.material.uniforms.fPx.value=Math.max(1,r.getPixelRatio()*.8);};}
// ================= 組み立て =================
function farClear(){for(const m of FAR.g.children){if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();}FAR.g.children.length=0;FAR.bg=FAR.lights=FAR.smoke=null;FAR.type='';FAR.red=[];FAR.sh=null;FAR.shK='';FSH=[];}
function farBuild(type){farClear();FAR.type=type;if(type==='underground')return;const R0=RND$;FR=mulberry32(9000+Object.keys(ENV).indexOf(type)*77);
  try{FB=[];for(let i=0;i<FSEC;i++)FB.push(new FarBuf(6000));
    if(type==='city'||type==='highrise'){const hi=type==='highrise';farBlocks({tall:hi?170:130,mid:hi?84:56,cl:hi?[[640,-520,360,1],[-620,300,300,.8],[300,700,260,.9],[-300,-760,320,.8]]:[[700,-560,300,1],[-720,420,260,.8],[420,760,220,.7]]});farOutskirts(.2,[[1500,-900,420,1],[-1300,1200,380,.9],[-1700,-500,360,.8],[600,1700,340,.8]]);farHighway();farSmoke([[-520,-610,.9],[560,430,1.15],[-880,240,1],[930,-260,1.3],[120,930,1],[-260,-1180,1.4]]);const L=[];for(let i=-13;i<=GN+13;i++)if(i<0||i>GN?(hi?i%2===0:((i%3)+3)%3===2):art(i))L.push(i);farCars(L,150);farRoads(L);farGround('town',1000,3300,-.4);}
    farFlush();farRed();farBackdrop(type);
  }finally{RND$=R0;FB=null;}}
function farWeather(w,name){const U=FU,K={clear:[.62,.74],cloudy:[.70,.78],overcast:[.86,.9],rain:[1,1],dusk:[.72,.8],night:[.86,.86]}[name]||[.7,.8];U.fBz.value=K[0];U.fHz.value=K[1];
  U.fNight.value=w.night?1:0;U.fEm.value=w.night?1:name==='dusk'?.5:name==='rain'?.4:name==='overcast'?.16:.0;}
function farFrame(){const g=FAR.g;g.visible=!(VR.on&&VR.lobby);if(!g.visible||!g.children.length)return;if(FAR.bg)FAR.bg.renderOrder=VR.on?3:-.5;const U=FU,si=sun.intensity,hi=hemi.intensity;U.fSun.value.copy(SUN_OFF).normalize();U.fSunC.value.set(sun.color.r*si,sun.color.g*si,sun.color.b*si);U.fSky.value.set(hemi.color.r*hi,hemi.color.g*hi,hemi.color.b*hi);U.fGnd.value.set(hemi.groundColor.r*hi,hemi.groundColor.g*hi,hemi.groundColor.b*hi);U.fHor.value.set(REALU.fogB.x,REALU.fogB.y,REALU.fogB.z);U.fTime.value=time%1000;
  U.fSunK.value=si;FAR.sunK=[U.fSun.value.x.toFixed(2),U.fSun.value.y.toFixed(2),U.fSun.value.z.toFixed(2),si>.06?1:0].join();if(FAR.shK!==FAR.sunK)farShadows();}
