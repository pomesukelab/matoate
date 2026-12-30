// ---- 敵の新しい模型：形（fp/en/*.bin）と絵を読み、脚の関節・触角・大あご・腹・羽・回転翼の動きを頂点の計算で付ける
const EN={ld:0,tex:[]};
// 形のファイルは gzip で縮めてある（配る側が縮めないので、読んだあとに自分で戻す）
async function enBin(u){const r=await fetch(u);if(!r.ok)throw new Error(u);const b=await r.arrayBuffer(),h=new Uint8Array(b,0,2);return h[0]===31&&h[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}
// 形：位置(16bit×4)・法線・接線・絵の座標・部位（番号、ひざから先、毛）。細かさ 4 段の面の並びは 1 本につながっている
function enGeo(buf){const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),v=h.v;let o=4+n;const S=h.s/32767,Q=new Int16Array(buf,o,v*4);o+=v*8;const N=new Int8Array(buf,o,v*4);o+=v*4;const T=new Int8Array(buf,o,v*4);o+=v*4;const U=new Uint16Array(buf,o,v*2);o+=v*4;const A=new Uint8Array(buf,o,v*4);o+=v*4;const I=h.i32?new Uint32Array(buf,o,h.i):new Uint16Array(buf,o,h.i);
  const P=new Float32Array(v*3);for(let i=0;i<v;i++)for(let c=0;c<3;c++)P[i*3+c]=Q[i*4+c]*S+h.c[c];const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,4,true),tg:new THREE.BufferAttribute(T,4,true),uv:new THREE.BufferAttribute(U,2,true),aL:new THREE.BufferAttribute(A,4)};
  const bs=new THREE.Sphere(new THREE.Vector3(0,1.5,0),6),lod=h.lod.map(([a,c])=>{const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);let mx=0;for(let i=a;i<a+c;i++)if(I[i]>mx)mx=I[i];g.setIndex(new THREE.BufferAttribute(I.slice(a,a+c),1));g.boundingSphere=bs;g.userData.keep=true;return g;});return {h,lod};}
const EN_VS=`attribute vec4 tg,aL,aAnim,aBody,aHead,aMisc;uniform vec4 eH[16],eK[16],eG[16],enS,enB;varying vec3 vTg;varying vec2 vEn;
vec3 enR(vec3 v,vec3 a,float t){float c=cos(t),s=sin(t);return v*c+cross(a,v)*s+a*(dot(a,v)*(1.-c));}
vec3 enX(vec3 v,float t){float c=cos(t),s=sin(t);return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);}
vec3 enY(vec3 v,float t){float c=cos(t),s=sin(t);return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x);}
vec3 enV(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec2 enC(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
vec3 enM(vec3 v,vec2 u,vec2 q,vec2 y){vec2 w=enC(vec2(dot(v.xz,u),v.y),q),h=enC(vec2(w.x,v.z*u.x-v.x*u.y),y);return vec3(h.x*u.x-h.y*u.y,w.y,h.x*u.y+h.y*u.x);}
#ifdef EN_MECH
uniform vec4 eP[12];float enG=0.;
#endif
void enPose(inout vec3 p,inout vec3 n,inout vec3 t){int i=int(aL.x+.5);
#ifdef EN_MECH
 {int g=int(aL.z+.5);if(g>0&&g<12&&mod(floor(aMisc.x/exp2(float(g)+3.)+.01),2.)>.5){p+=eP[g].xyz;enG=eP[g].w;}}
#endif
 vec4 H=eH[i],K=eK[i],B=vec4(aBody.xyz,sqrt(max(0.,1.-dot(aBody.xyz,aBody.xyz)))),Bi=vec4(-B.xyz,B.w);vec3 C=vec3(0.,1.2,0.),T=vec3(aMisc.y,aBody.w,aHead.w);float m=i==0?0.:K.w,am=aAnim.y,hw=0.,sd=H.x<0.?-1.:1.;
 if(m<.5){
#ifdef EN_MECH
  hw=smoothstep(eH[0].x,eH[0].y,p.y);
#else
  hw=smoothstep(eH[0].x,eH[0].y,p.z);
#endif
 }else if(m<1.5){if(mod(floor(aMisc.x/exp2(float(i-1))+.01),2.)>.5){
#ifdef EN_MECH
  p=H.xyz;
#else
  if(aL.w<.5)p=H.xyz;
#endif
 }
#ifdef EN_MECH
  else if(i>2){float l=sin(aAnim.x+H.w)*enS.x*am*aL.w*.01+aMisc.z;vec3 A=vec3(-1.,0.,0.);p=enR(p-H.xyz,A,l)+H.xyz;n=enR(n,A,l);t=enR(t,A,l);if(i==3)p.z-=aHead.z;hw=1.;}
#endif
  else{vec3 F=eG[i].xyz,a3=K.xyz-H.xyz,b3=F-K.xyz,G=F,D;vec2 u=a3.xz;float ul=length(u),ph=aAnim.x+H.w,bs,hd,r2;u/=max(ul,1e-4);bs=b3.z*u.x-b3.x*u.y;vec2 a=vec2(ul,a3.y),b=vec2(dot(b3.xz,u),b3.y),qk,ql,qy=vec2(1.,0.);
#ifdef EN_MECH
   {float l=sin(ph)*enS.x*am,k=l+max(0.,cos(ph))*enS.y*am,v=i==1?max(aMisc.w,0.):max(-aMisc.w,0.);vec2 c=enC(a3.zy,vec2(cos(l),sin(l)))+enC(b3.zy,vec2(cos(k),sin(k)));G.zy=H.zy+c+v*vec2(.55,1.25);}
   D=enV(G-C-T,Bi)+C-H.xyz;hd=dot(D.xz,u);r2=max(hd*hd+D.y*D.y,.01);
#else
   if(am>=0.){float f=fract(ph*.15915494),z,o=0.;if(f<.56)z=1.-2.*f/.56;else{f=(f-.56)/.44;z=-cos(3.14159*f);o=sin(3.14159*f);}G.z+=z*enS.x*am;o*=am;G.y+=o*enS.y;G.xz-=(F.xz-H.xz)*o*.2;
    float fl=max(-aMisc.w,0.);if(fl>0.){float q=aAnim.z*6.5+H.w*2.3+float(i)*1.7;G+=fl*vec3((sin(q*1.31)*.5-.35)*F.x*.45,1.1+sin(q)*1.1,cos(q*.83)*.9);}}
   else if(am<-1.5){float q=fract(H.w*3.7+float(i)*.37+aAnim.x),s=aAnim.z,z1=(s-2.4-3.*q)*7.,z2=(s-5.-7.*fract(q*7.3))*7.,w1=exp(-z1*z1)+.7*exp(-z2*z2);G.xz-=(F.xz-H.xz)*(clamp((1.-aMisc.w)*3.85,0.,1.)*(.16+.20*q)+w1*.12);G.y+=w1*.5;}
   D=mix(enV(G-C-T,Bi)+C,F,enB.x)-H.xyz;
   if(i<3&&aHead.z!=0.){float f=i==1?max(aHead.z,-aHead.z):aHead.z,g=aMisc.z;vec3 R=mix(eG[9].xyz,eG[10].xyz,min(g,1.));R.x*=sd;R.y+=sin(aAnim.z*17.+H.w)*.06;if(g>1.5){g=(g-2.)*6.28319;R=D+vec3(-sd*.25,max(0.,sin(g))*1.1,cos(g)*.95);}D=mix(D,R,clamp(f,0.,1.));}
   r2=max(dot(D,D)-bs*bs,.01);hd=sqrt(max(r2-D.y*D.y,.002));
#endif
   float aa=dot(a,a),bb=dot(b,b),c=clamp((r2-aa-bb)/(2.*sqrt(aa*bb)),-.985,.9995);vec2 b1=enC(a,vec2(c,-sqrt(1.-c*c)))*sqrt(bb/aa),w=a+b1,g=vec2(hd,D.y);
   qk=vec2(dot(b,b1),b.x*b1.y-b.y*b1.x)/bb;ql=normalize(vec2(dot(w,g),w.x*g.y-w.y*g.x));
#ifndef EN_MECH
   {vec2 e=vec2(hd,bs),f=vec2(dot(D.xz,u),D.z*u.x-D.x*u.y);qy=normalize(vec2(dot(e,f),e.x*f.y-e.y*f.x));}
   if(am<0.){float y,l,k,e;
    if(am<-1.5){float q=fract(H.w*3.7+float(i)*.37+aAnim.x),s=aAnim.z,o=smoothstep(.15+.5*q,1.4+1.6*q,s),v=sin(s*(12.+6.*q)+q*40.)*exp(-s*1.5)*.5*(1.-.5*o),z1=(s-2.4-3.*q)*8.,z2=(s-5.-7.*fract(q*7.3))*8.,w1=(exp(-z1*z1)+.7*exp(-z2*z2))*.35,h=max(-aMisc.w,0.)*o,lb=-1.02+.34*q-atan(a.y,a.x);l=mix(mix(.12,-.30+.25*q,o),lb,h)+v*.6+w1*.4;k=mix(mix(.10,1.25+.45*q,o),lb+2.95-.35*q+atan(b.y,b.x),h)+v-w1;y=sd*((q-.5)*.5*o+v*.25);e=1.-clamp(aMisc.w*1.352,0.,1.);}
    else{float a_=clamp(aAnim.x,0.,1.),b_=clamp(aAnim.x-1.,0.,1.);y=sd*mix(mix(.5,.1,a_),-.18,b_);l=-mix(mix(.5,-.10,a_),.38,b_);k=-mix(mix(.30,-.45,a_),.40,b_);e=-am;}
    qk=normalize(mix(qk,vec2(cos(k),-sin(k)),e));ql=normalize(mix(ql,vec2(cos(l),sin(l)),e));qy=normalize(mix(qy,vec2(cos(y),-sin(y)),e));}
#endif
   vec2 qs=enC(ql,qk);
#ifdef EN_MECH
   if(aL.y>230.){p=enM(b3,u,qs,qy)+enM(a3,u,ql,qy)+H.xyz+enV(p-F,Bi);n=enV(n,Bi);t=enV(t,Bi);}else
#endif
   if(aL.y>127.){p=enM(p-K.xyz,u,qs,qy)+enM(a3,u,ql,qy)+H.xyz;n=enM(n,u,qs,qy);t=enM(t,u,qs,qy);}else{p=enM(p-H.xyz,u,ql,qy)+H.xyz;n=enM(n,u,ql,qy);t=enM(t,u,ql,qy);}
#ifdef EN_MECH
   {float l=(D.x-F.x+H.x)/max(-D.y,.5),c=1./sqrt(1.+l*l),s=l*c;p.xy-=H.xy;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c)+H.xy;}
#endif
  }
 }else if(m<2.5){float s=aAnim.z,q=s+H.w,j=smoothstep(.22,.7,fract(aAnim.w)),e=1.,y,l,k;if(am<-1.5){e=exp(-s*1.6);j=0.;q=s*7.+H.w;}y=(sin(q*1.3)*.16+sin(q*11.)*.05*j)*e+sd*.30*j;l=sin(q*1.9+1.)*.09*e-(1.-e)*.5+.42*j;k=(sin(q*2.7)*.20+.05+sin(q*13.)*.12*j)*e+(1.-e)*.7-.25*j;
  vec2 d=K.xz-H.xz;d/=max(length(d),1e-4);vec3 A=vec3(-d.y,0.,d.x);if(aL.y>127.){p=enR(p-K.xyz,A,-k)+K.xyz;n=enR(n,A,-k);t=enR(t,A,-k);}p=enY(enR(p-H.xyz,A,l),y)+H.xyz;n=enY(enR(n,A,l),y);t=enY(enR(t,A,l),y);hw=step(eH[0].x,50.);}
 else if(m<3.5){float y=sd*fract(aAnim.w);p=enY(p-H.xyz,y)+H.xyz;n=enY(n,y);t=enY(t,y);hw=1.;}
 else if(m<4.5){float z=clamp((H.z-p.z)/enB.y,0.,1.2),h=K.x*(floor(aAnim.w+.001)*.01-1.),l=h*.42*smoothstep(.15,.85,z),r=h*.58+(am<-1.5?0.:sin(aAnim.x*2.+.6)*.035*max(am,0.)+sin(aAnim.z*1.1)*.018),g=am<-1.5?0.:max(aMisc.w,0.);vec3 M=vec3(0.,H.y,H.z-.45*enB.y);p.xy=vec2(p.x,p.y-H.y)*(1.-g*.10*sin(min(z,1.)*3.1416))+vec2(0.,H.y);p.z+=g*.16*z;
  p=enX(enX(p-M,l)+M-H.xyz,r)+H.xyz;l+=r;n=enX(n,l);t=enX(t,l);}
 else if(m<5.5){float y=aAnim.x*enS.z*K.x;p=enY(p-H.xyz,y)+H.xyz;n=enY(n,y);t=enY(t,y);}
 if(hw>0.){vec3 c=vec3(0.,eH[0].zw);vec2 q=aHead.xy*hw;p=enY(enX(p-c,q.x),q.y)+c;n=enY(enX(n,q.x),q.y);t=enY(enX(t,q.x),q.y);}
 p=enV(p-C,B)+C+T;n=enV(n,B);t=enV(t,B);}
`;
// 体（aBody・aHead・aMisc）は脚と別に動かせる。脚は、ももとすねの 2 本の長さから、足先が地面の同じ所に付くように毎回曲げ直す（体が沈む、のけぞる、傾くときも、足はすべらない）
// aBody=体の向き（四元数の xyz）と上下、aHead=頭（ロボットは上半身）の縦・横の向き、前脚を上げる量、体の前後、aMisc=取れた脚、体の左右、前脚の形、もがき・腹の縮み（倒れた後は、足が地面に残っている割合。マイナスは、背中になって脚を腹の上へたたむ割合）
function enUni(h,o){const V=(q,w)=>q?new THREE.Vector4(q[0],q[1],q[2],w):new THREE.Vector4(),a=[],b=[],c=[];for(let i=0;i<16;i++){const q=h.piv[i];a.push(V(q&&q.h,q&&q.ph));b.push(V(q&&q.k,q&&q.m));c.push(V(q&&(q.a||(q.m===1?q.f:null)),0));} // eG は足先（ロボットは足首）の場所
  const d=o.hd||[99,100,0,0];a[0].set(d[0],d[1],d[2],d[3]);if(o.fr){c[9]=V(o.fr,0);c[10]=V(o.gr,0);} // eH[0]=頭（ロボットは上半身）の始まりと首の場所、eG[9]・eG[10]=前脚を上げたときと、つかむときの足先（付け根から。x は外向き）
  return {eP:mchUni(o.k),eH:{value:a},eK:{value:b},eG:{value:c},enS:{value:new THREE.Vector4(o.st||0,o.li||0,o.rot||0,9)},enB:{value:new THREE.Vector4(o.fo||0,o.ab||1,0,0)}};}
function enVert(sh,U,nm){Object.assign(sh.uniforms,U);sh.vertexShader=EN_VS+sh.vertexShader.replace('#include <begin_vertex>',(nm?'':'vec3 enN=normal,enT=vec3(1.,0.,0.),enP=position;enPose(enP,enN,enT);enP-=enN*EN_IN;')+'vec3 transformed=enP;');
  if(nm)sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 enN=normal,enT=tg.xyz,enP=position;enPose(enP,enN,enT);\n#ifdef USE_INSTANCING\nif(aL.z>127.&&distance(cameraPosition,instanceMatrix[3].xyz)-length(instanceMatrix[0].xyz)*1.5>enS.w*(.45+.55*fract(sin(dot(tg.xyz,vec3(12.9,78.2,37.7)))*437.585)))enP=vec3(0.,1.5,0.);\n#endif\nvec3 objectNormal=enN;').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n{vec3 q=enT;\n#ifdef USE_INSTANCING\nq=mat3(instanceMatrix)*q;\n#endif\nvTg=normalMatrix*q;vEn=vec2(tg.w,aL.z);\n#ifdef EN_MECH\nvEn.y=max(enG,eP[0].w*aAnim.z);\n#endif\n}');}
function enMat(t,h,o){o=o||{};const U=enUni(h,o),df={};if(o.mech)df.EN_MECH=1;
  const m=new THREE.MeshStandardMaterial({map:t.c,vertexColors:false,roughness:1,metalness:o.mech?1:0});t.c.encoding=THREE.sRGBEncoding;m.defines=Object.assign(m.defines||{},df);
  m.onBeforeCompile=sh=>{sh.uniforms.enN={value:t.n};sh.uniforms.enM={value:t.m};enVert(sh,U,true);
    sh.fragmentShader='uniform sampler2D enN,enM;varying vec3 vTg;varying vec2 vEn;vec3 enQ,enA;\n'+sh.fragmentShader
      .replace('#include <roughnessmap_fragment>','enQ=texture2D(enN,vUv).rgb;enA=texture2D(enM,vUv).rgb;\n#ifdef VRLIT\nfloat roughnessFactor=clamp(enQ.b,.06,1.);\n#else\nfloat roughnessFactor=clamp(enQ.b,.12,1.);\n#endif\n').replace('#include <metalnessmap_fragment>',o.mech?'float metalnessFactor=enA.g;{float q=(vEn.y>2.?vEn.y-2.:min(vEn.y,1.))*clamp(1.45-enA.r*.6,0.,1.);diffuseColor.rgb*=mix(vec3(1.),vec3(.16,.145,.135),q);roughnessFactor=mix(roughnessFactor,.95,q*.8);metalnessFactor*=1.-.75*q;}':'float metalnessFactor=0.;')
      .replace('#include <emissivemap_fragment>',o.mech?'{float eb=max(enA.b-.24,0.)*1.32;totalEmissiveRadiance+=eb*eb*vec3(2.2,.10,.045)*(1.-step(2.,vEn.y));}':'')
      .replace('#include <normal_fragment_maps>','{vec3 n0=normal,t0=vTg-n0*dot(vTg,n0);t0=dot(t0,t0)>1e-6?normalize(t0):normalize(vec3(n0.y,-n0.x,.001));vec3 b0=cross(n0,t0)*(vEn.x<0.?-1.:1.);vec2 q=(enQ.xy*2.-1.004)*EN_NK;normal=normalize(t0*q.x+b0*q.y+n0*sqrt(max(.04,1.-dot(q,q))));}')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n{float ao=mix(1.,enA.r,.85);reflectedLight.directDiffuse*=mix(1.,enA.r,.35);\n#ifdef VRLIT\nreflectedLight.directDiffuse*=ao;\n#endif\nreflectedLight.directSpecular*=mix(1.,enA.r,.7);\n#ifndef EN_MECH\nfloat fz=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);fz*=fz;reflectedLight.directDiffuse*=1.+enA.g*fz*2.2;\n#endif\n#ifndef VRLIT\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(3.));\n#endif\n}')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n#ifndef VRLIT\nreflectedLight.indirectDiffuse*=enA.r;{float hz=clamp(1.+1.2*dot(reflect(-normalize(vViewPosition),normal),normalize(vNormal)),0.,1.);reflectedLight.indirectSpecular*=enA.r*hz*hz*mix(.75,.42,smoothstep(20.,70.,vViewPosition.z));}\n#endif\n');};
  m.defines.EN_NK='1.';m.customProgramCacheKey=()=>'en'+(o.mech?1:0);m.userData.en=U;
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.defines=Object.assign(dm.defines||{},df,{EN_IN:o.mech?'.035':'.018'}); // 影の形は少しやせさせる：粗い形の影が、細かい形の表面にしま模様で落ちないように
  dm.onBeforeCompile=sh=>enVert(sh,U,false);dm.customProgramCacheKey=()=>'enD'+(o.mech?1:0);return {m,dm,U};}
// ---- 種類ごとの値。st=歩幅の半分（歩く速さと足並みから決めた、足が地面をすべらない大きさ。ロボットは脚を振る角度）、li=足を上げる高さ（ロボットはひざの曲げ）、rot=回転翼の速さ、R=体を囲む球、K=足並みの速さの倍率、w=歩くときの体の揺れ、n=同時に出る数
// hd=頭（ロボットは上半身）の始まる所 2 つと、首の高さ・前後、ab=腹の長さ、fr=前脚を上げたときの足先、gr=前脚でつかむときの足先（どちらも付け根から）、fo=足が体についていく割合（飛ぶ虫）
const ENS=[{k:'ANT',st:1.022,li:.72,R:5.4,K:1,w:1,hd:[1.30,1.62,2.16,1.42],ab:2.95,fr:[2.9,1.9,3.4],gr:[.55,-1.0,3.3]},{k:'SPIDER',st:.782,li:.5,R:5.2,K:1,w:1,ab:2.7,fr:[2.2,3.2,2.5],gr:[1.0,-.2,4.2]},{k:'WASP',st:.22,li:.2,R:3.9,K:1,hd:[.72,.95,1.30,.80],ab:2.65,fo:.55,fr:[.8,-1.2,1.0],gr:[.5,-1.2,1.2]},{k:'BEETLE',st:.586,li:.42,R:5.2,K:1,w:1.3,hd:[.70,1.0,1.4,.85],fr:[1.6,.6,2.0],gr:[.9,-.4,2.6]},{k:'DRONE',mech:1,rot:10,R:2.7,K:1},{k:'ROBOT',mech:1,st:.38,li:.62,R:6,K:.8,hd:[3.3,3.8,3.5,-.1]},{k:'QUEEN',t:1,st:.776,li:.6,R:6.2,K:.45,n:8,w:.8,hd:[1.30,1.62,2.16,1.42],ab:4.1,fr:[3.1,2.2,3.2],gr:[.9,-.8,3.5]}];
// 細かさを替える距離（体の大きさでならした m）と、段ごとの数の上限、影の数の上限。p=スマホと PC、v=VR
const END={p:[20,50,100],v:[12,30,66]},ENM={p:[12,40,110],v:[7,28,70]},ENH={p:90,v:40};
async function enLoad(){if(EN.ld)return;EN.ld=1;const B='fp/en/',P_=B+(QUEST||VR.on?'':'p/'),bin=k=>enBin(B+k+'.bin'),tex=async u=>{const [c,n,m]=await Promise.all([fpTex(u+'c.jpg',4),fpTex(u+'n.jpg',4),fpTex(u+'m.jpg',2)]);return {c,n,m};};
  try{const wt=fpTex(B+'WING.jpg',4),T=await Promise.all(ENS.map(async O=>{const [b,t,l]=await Promise.all([bin(O.k),O.t?null:tex(P_+O.k+'_'),O.mech?tex(B+O.k+'_l'):null]);return {b,t,l};}));T[6].t=T[0].t; // 女王の絵はアリと同じ物

    T.forEach((q,i)=>{const O=ENS[i],{h,lod}=enGeo(q.b),A=enMat(q.t,h,O),A2=q.l?enMat(q.l,h,O):A,n=O.n||MAXN[i],lo=q.l?h.meta.lo:9;EN.h[i]=h;EN.U.push(A.U);if(i===5)mchGeo(h,lod);
      EN.L[i]=lod.map((g,l)=>{const m=enInst(g,l<lo?A.m:A2.m,l<3?Math.min(n,Math.max(ENM.p[l],ENM.v[l])):n);m.receiveShadow=true;m.customDepthMaterial=A.dm;return m;});
      const s=EN.S[i]=enInst(lod[2],EN.sm,Math.min(n,ENH.p));s.customDepthMaterial=A.dm;s.onBeforeRender=()=>{s.userData.n=s.count;s.count=0;};s.onAfterRender=()=>{s.count=s.userData.n;}; // 影だけを落とす形。画面には描かない
      for(const x of [O.t?null:q.t,q.l])if(x)EN.tex.push(x.c,x.n,x.m);if(i===5)mchMesh(A);});
    EN.W=enWings(await wt);EN.tex.push(EN.W[0].material.map);enLegs();EN.ld=2;if(VR.on){VKA.q.push(...EN.tex);enOn();}else{EN.wq=EN.tex.map(t=>()=>renderer.initTexture(t));for(let i=0;i<ENS.length;i++)EN.wq.push(()=>{enPeek([...EN.L[i],EN.S[i],...(i===2?EN.W:[])]);hmGeo(i);});EN.wq.push(enOn);}
  }catch(e){EN.ld=3;console.warn('敵の模型を読めませんでした。前の形で続けます',e);}}
function enInst(g,mt,n){const h=new THREE.BufferGeometry(),dy=(a,k)=>new THREE.InstancedBufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage);for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(g.index);h.boundingSphere=g.boundingSphere;h.userData.keep=true;if(g.attributes.aW)h.setAttribute('aAnim',dy(new Float32Array(n*4),4)); // 羽
  else{const ib=h.userData.ib=new THREE.InstancedInterleavedBuffer(new Float32Array(n*16),16).setUsage(THREE.DynamicDrawUsage);['aAnim','aBody','aHead','aMisc'].forEach((k,i)=>h.setAttribute(k,new THREE.InterleavedBufferAttribute(ib,4,i*4)));}
  const m=new THREE.InstancedMesh(h,mt,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=dy(new Float32Array(n*3).fill(1),3);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);return m;}
// 遊んでいる途中で初めて描くと、計算式と絵の用意で一瞬止まる。読み終えたら、1 コマに 1 つずつ、大きさ 0 で描いておく
function enPeek(L){for(const m of L){m.setMatrixAt(0,EN.z);m.instanceMatrix.needsUpdate=true;m.count=1;m.visible=true;if(m.material===EN.sm)m.castShadow=true;}EN.pk=L;}
function enWarm(){if(EN.pk){for(const m of EN.pk){m.count=0;m.visible=false;}EN.pk=null;}for(let i=G.state==='title'?1:4;i-->0&&EN.wq&&EN.wq.length&&!EN.pk;)EN.wq.shift()();} // 出撃したあとは急いで、敵が近づく前に切り替える
function enOn(){for(let i=0;i<ENS.length;i++)hmGeo(i);EN.ok=true;EN.wq=null;enHide();ENR.length=0;_lsOK=false;}
function enHide(){for(const m of [...meshes.flat(),...LODM,...VE.L.flat(),VE.wing])if(m){m.count=0;m.visible=false;}}
const SPHQ=[[0,2.15,1.45,1.35],[0,2.2,-2.45,2.15]],enSph=e=>e.type==='queen'&&EN.ok?SPHQ:SPH[e.def.mesh];
// 脚の付け根・ひざ・足先を、脚の当たり判定と、脚が取れる計算に渡す
function enLegs(){for(const i of [0,1,3]){const L=[];for(let k=1;k<9;k++){const q=EN.h[i].piv[k];if(q&&q.m===1&&q.f)L.push(q);}const u=meshes[i][0].geometry.userData;u.hips=L.map(q=>q.h);u.legs=L;}}
// ---- ハチの羽：付け根で上げ下げし、少し前の位置を薄く重ねて、速い羽ばたきのぶれに見せる
function enWings(t){t.encoding=THREE.LinearEncoding;const VSW=`attribute vec3 aW;attribute vec4 aAnim;varying float vWa;
vec3 enWg(vec3 p){float f=aAnim.y,w=aW.y,t=aAnim.x-aW.z*.34-w*.35,a=mix(-.16-w*.05,.16+sin(t)*.92,f),s=mix(1.18+w*.1,mix(.10,.52,w)+cos(t)*.16,f),q=cos(t)*.55*f,c,d;c=cos(q);d=sin(q);p=vec3(p.x,p.y*c-p.z*d,p.y*d+p.z*c);c=cos(s);d=sin(s);p=vec3(p.x*c+p.z*d,p.y,p.z*c-p.x*d);c=cos(a);d=sin(a);p=vec3(p.x*c-p.y*d,p.x*d+p.y*c,p.z);p.x*=aW.x;return p;}
`;const m=new THREE.MeshStandardMaterial({map:t,roughness:.34,metalness:0,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.vertexShader=VSW+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=enWg(position)+vec3(aW.x*mix(.50,.47,aW.y),mix(1.70,1.62,aW.y),mix(.24,-.10,aW.y));vWa=aAnim.y>.5?mix(.62,.26,min(1.,aW.z*.5)):(aW.z<.5?.9:0.);if(vWa<=0.)transformed=vec3(0.);');
    sh.fragmentShader='varying float vWa;\n'+sh.fragmentShader.replace('#include <map_fragment>','vec4 wq=texture2D(map,vUv);diffuseColor.rgb*=mix(vec3(.60,.33,.10)*(.65+.7*wq.b),vec3(.050,.022,.010),wq.r);diffuseColor.a*=clamp(wq.g*1.25,0.,1.)*vWa;')
      .replace('#include <normal_fragment_maps>','normal=normalize(normal*.35+(viewMatrix*vec4(0.,1.,0.,0.)).xyz);');};m.customProgramCacheKey=()=>'enW'; // 薄い膜なので、裏からも日が透ける：光は上から当たるものとして計算する
  return [[3,6,2],[1,2,1]].map(([G_,nu,nv])=>{const P=[],N=[],U=[],W=[],I=[];for(let g=G_-1;g>=0;g--)for(const w of [0,1])for(const s of [1,-1]){const o=P.length/3,L=w?1.8:2.6,C_=w?.66:.86;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv;P.push(u*L,Math.sin(v*Math.PI)*.05*u-(v-.25)*.05,-(v-.28)*C_);N.push(0,1,0);U.push(.012+u*.965,(w?.5:0)+(.05+v*.9)*.5);W.push(s,w,g);}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,c,b,b,c,d);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aW',new THREE.Float32BufferAttribute(W,3));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new V3(0,1.5,0),4);const q=enInst(g,m,G_>1?60:MAXN[2]);q.receiveShadow=false;return q;});}
// ---- 毎コマ：見えている敵を、距離ごとの細かさに分けて並べる。体・頭・前脚の身ぶりは part_act.js
const _enF=new THREE.Frustum(),_enP=new M4(),_enB=new THREE.Sphere(),_enM=new M4(),EP=new Float32Array(16);
function enUp(m,n,vis){m.count=n;m.visible=vis&&n>0;if(!n)return;const up=(a,k)=>{a.updateRange.count=n*k;a.needsUpdate=true;},ib=m.geometry.userData.ib;up(m.instanceMatrix,16);up(m.instanceColor,3);if(ib)up(ib,16);else up(m.geometry.attributes.aAnim,4);}
function enSet(m,i,r,g,b){_m2.toArray(m.instanceMatrix.array,i*16);m.geometry.userData.ib.array.set(EP,i*16);const c=m.instanceColor.array;c[i*3]=r;c[i*3+1]=g;c[i*3+2]=b;}
// 拡大して見ている向き（Quest の銃の照準器と、車両の砲手のモニター）：d＝向き、t＝映す広さ、k＝何倍近くにいるものとして見るか、n＝増えた点の数
// ここにいる遠くの敵は、2 段目までの細かい形にする（そうしないと、拡大した絵の中で角ばって見える）。いちばん細かい形は使わず、増える分にも上限（三角形で 1 万ほど。アリなら 9 体、歩行兵器なら 2 体）
const EZ={on:false,d:new V3(),t:0,k:1,n:0};
function enZoom(vr){const s=vr&&VSC.on,C=s?VSC.cam:vr&&MON.on&&MON.k!=='mlrs'?MON.cam:null;EZ.n=0;if(!(EZ.on=!!C))return;const t=Math.tan(C.fov*Math.PI/360);C.getWorldDirection(EZ.d);EZ.t=t*Math.hypot(1,C.aspect);EZ.k=t/(s?.24:.133);}
function enSync(time){const cp=camera.position,vr=VR.on,C=EN.c,H=EN.n,D=vr?END.v:END.p,cap=vr?ENM.v:ENM.p,hc=vr?ENH.v:ENH.p,kd=EN.kd;let sh=0,w0=0,w1=0,no=0;if(meshes[0][0].visible)enHide();
  _vd.set(0,0,-1).applyQuaternion(camera.quaternion);const yaw=Math.atan2(_vd.x,_vd.z),fx=Math.sin(yaw),fz=Math.cos(yaw),steep=Math.abs(_vd.y)>.72,q=vr?VRC.q*VRC.lod/24:1,far=vr?scene.fog.far+20:1e9,sr=vr?VL.dynR+4:(sun.shadow.camera.right||50)*1.1,sf=vr?VL.dynR*.55:sr*.5,sx=cp.x+fx*sf,sz=cp.z+fz*sf,cast=vr||meshes[0][0].castShadow&&sun.castShadow,disc=vr||!meshes[0][0].castShadow; // disc：足もとの丸い影。スマホと PC で本物の影が出るときは描かない（写実版と同じ）
  const zf=vr?1:Math.min(1,Math.tan(camera.fov*Math.PI/360)/.7);{const w=vr?15:clamp(renderer.domElement.height*.0155,5,20)/zf;for(const u of EN.U)u.enS.value.w=w;} // zf：のぞいて画角が狭いときは、そのぶん近くにいるものとして細かさを選ぶ
  if(!vr){camera.updateMatrixWorld();_enF.setFromProjectionMatrix(_enP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));}
  enZoom(vr);for(const c of C)c.fill(0);H.fill(0);const dt=clamp(time-(EN.t||0),0,.1),ka=1-Math.exp(-dt*14);EN.t=time;EN.f=(EN.f|0)+1;
  for(const e of enemies){if(e.hidden)continue;if(!e.vo)enEase(e,0,1);const mi=e.def.mesh,k=e.type==='queen'?6:mi,O=ENS[k],s=e.s,R=O.R*s,dx=e.pos.x-cp.x,dz=e.pos.z-cp.z,d=Math.sqrt(dx*dx+dz*dz),S=EN.S[k],A=e.A||actNew(e);
    const inS=cast&&H[k]<Math.min(hc,S.instanceMatrix.count)&&!(vr&&e.def.fly)&&(e.pos.x-sx)*(e.pos.x-sx)+(e.pos.z-sz)*(e.pos.z-sz)<(sr+(vr?0:R*.6))**2;let vis=d<far;
    if(vis){if(vr)vis=steep||d<R||dx*fx+dz*fz>d*.34-R*.6;else{const p=e.cq?e.cp:e.pos;_enB.center.set(p.x,p.y+(e.cq?0:1.6*s),p.z);_enB.radius=R;vis=_enF.intersectsSphere(_enB);}}
    A.ad+=dt;if((EN.f+no++&(d<(vr?30:22)?0:vis&&d<(vr?60:48)?1:3))===0){actStep(e,A,A.ad,time,vis&&d<(vr?40:70));A.ad=0;} // 身ぶりの計算は、近くは毎コマ、少し遠くは 2 コマに 1 回、遠くと見えていない敵は 4 コマに 1 回
    if(!vis&&!inS)continue;const o=A.o,g2=(e.gait||0)*O.K+A.gp;
    // 脚の動き（a0=足並み、a1=大きさ）
    const ph=e.phase||0,air=e.type==='spider'&&!e.dead&&!e.onGround&&!e.climb&&!(e.down>0);let a0=g2+ph,a1,rz=0,by=0;
    if(k===1&&!e.dead)A.ja=air?Math.min(1,(A.ja||0)+dt*16):Math.max(0,(A.ja||0)-dt*18);
    if(e.dead){a0=k===4?A.a0+2.4*(1-Math.exp(-A.td*1.9)):ph;a1=e.def.mech?0:-2;}
    else if(k===1&&A.ja>.02){a0=e.jp==null?1:e.jp;a1=-A.ja;}
    else{a1=e.down>0||e.tum?0:k===2?.7:k===4?1:(e.climb||e.charging>0?1:Math.min(1,e.moving*1.4));if(k===2)a0=time*2.6+ph;else{if(e.type==='acid')a1*=.8;if(!e.def.fly){a1=Math.max(a1,Math.min(.6,A.tr*.35));if(e.stag>.15)a1=Math.max(a1,Math.min(.55,e.stag));}}}
    if(k===4&&!e.dead)A.a0=a0;if(a1>=0){const t=e.ea;a1=e.ea=t>=0?t+(a1-t)*ka:a1;}else e.ea=-1; // 足並みの大きさは急に変えない（脚が飛んで見えないように）
    if(e.cq)actLie(e,A);
    else{const w=(e.dead||e.def.fly)?0:Math.max(0,a1);
      if(mi===5){by=A.by=-2.64*(1-Math.cos(O.st*w*Math.sin(a0)));rz=Math.cos(a0)*.035*w;actPose(A,Math.sin(a0*2)*.012*w,0,0);} // ロボット：足が前後に開くと腰が下がり、支える脚の側へ傾く
      else if(w>0){const u=O.w*w;actPose(A,Math.sin(a0*2+1)*.018*u,Math.sin(a0)*.030*u,Math.abs(Math.sin(a0))*.05*u);}else actPose(A,0,0,0);
      _e.set(e.pitch,e.yaw,e.roll+rz,'YXZ');_q.setFromEuler(_e);_p.set(e.pos.x+e.vo.a,e.pos.y+e.vo.b+1.2*s+(e.def.fly?0:tumLift(e)*s)+by*s,e.pos.z+e.vo.c);}
    _s.setScalar(s);if(!e.dead&&e.jst>.02){const t=e.jst;_s.x*=1-.035*t;_s.y*=1-.035*t;_s.z*=1+.09*t;}
    _m.compose(_p,_q,_s);_m2.copy(_m).multiply(TL);
    EP[0]=a0;EP[1]=a1;EP[2]=e.dead?A.td:time+ph*9;EP[3]=Math.round((clamp(o[11],-.9,3)+1)*100)+clamp(o[10],0,.98);EP[4]=A.q.x;EP[5]=A.q.y;EP[6]=A.q.z;EP[7]=A.T.y;EP[8]=o[6];EP[9]=o[7];EP[10]=o[8];EP[11]=A.T.z;EP[12]=e.gone||0;EP[13]=A.T.x;EP[14]=o[9];EP[15]=e.dead&&k!==5?A.sw>.01?A.sw:-A.bk:o[12];if(!e.dead)hmKeep(A,k);if(k===5){EP[2]=A.dm;mchKeep(A);}
    const t=e.tint||e.def.tint,z=(e.dead?A.bn?.7:k===5?.9:.55:1)*(.93+.14*((ph*7.31)%1)),r=t[0]*z,g=t[1]*z,b=t[2]*z;
    if(inS)enSet(S,H[k]++,1,1,1);
    if(vis){const L=EN.L[k],c=C[k],dn=d/Math.max(1,s*.8)*(e.dead?1.35:1);let dd=dn*zf,l=dd<D[0]*q*kd[0]?0:dd<D[1]*q*kd[1]?1:dd<D[2]*q*kd[2]?2:3;
      if(l>1&&EZ.on&&EZ.n<3e4){const y=e.pos.y+1.6*s-cp.y,a=dx*EZ.d.x+y*EZ.d.y+dz*EZ.d.z,w=a*EZ.t+R;if(a>0&&d*d+y*y-a*a<w*w){dd=dn*EZ.k;const m=dd<D[1]*q*kd[1]?1:dd<D[2]*q*kd[2]?2:3;if(m<l){EZ.n+=L[m].geometry.index.count-L[l].geometry.index.count;l=m;}}}
      while(l<3&&c[l]>=Math.min(cap[l],L[l].instanceMatrix.count)){EN.ov[l]=1;l++;}const m=L[l],i=c[l];if(i<m.instanceMatrix.count){c[l]++;enSet(m,i,r,g,b);
        if(k===2){const n=dd<D[1]*q&&w0<EN.W[0].instanceMatrix.count,M=EN.W[n?0:1],j=n?w0++:w1++,W=M.geometry.attributes.aAnim.array,f=M.instanceColor.array,y=e.dead?.5:1;_enM.compose(A.T,A.q,_s.set(1,1,1)).premultiply(_m).multiply(TL).toArray(M.instanceMatrix.array,j*16);W[j*4]=time*e.def.legSpeed*1.15+ph*9;W[j*4+1]=!e.dead||e.sl&&e.sl.fl&&e.sl.t<e.sl.T?1:A.td<7&&Math.sin(A.td*2.7+ph*9)>.86?.55:0;f[j*3]=f[j*3+1]=f[j*3+2]=y;}}} // 羽は胸に付いて動く
    if(disc&&(vis||!vr)&&!(vr&&inS)&&sh<(vr?200:600)&&(!vr||d<90)&&!(e.dead&&e.deathT<.8)){const h=e.pos.y-e.floor;if(h<25&&!e.climb){_p.set(e.pos.x+e.vo.a,e.floor+(vr?.06:.04),e.pos.z+e.vo.c);_s.setScalar(e.r*1.15*(1-h/30));_q.identity();_m.compose(_p,_q,_s);shadowMesh.setMatrixAt(sh++,_m);}}}
  // 近い段の数が上限を超えたら、その段の距離を少しずつ縮める（手前の敵が粗くならないように）
  for(let l=0;l<3;l++){kd[l]=EN.ov[l]?Math.max(.35,kd[l]*.94):Math.min(1,kd[l]*1.02);EN.ov[l]=0;}
  for(let k=0;k<ENS.length;k++){for(let l=0;l<4;l++)enUp(EN.L[k][l],C[k][l],true);EN.S[k].castShadow=!vr;enUp(EN.S[k],H[k],!vr);}enUp(EN.W[0],w0,true);enUp(EN.W[1],w1,true);
  shadowMesh.count=sh;shadowMesh.visible=sh>0;shadowMesh.instanceMatrix.needsUpdate=sh>0;}
EN.L=[];EN.S=[];EN.U=[];EN.h=[];EN.W=[];EN.wq=null;EN.pk=null;EN.ok=false;EN.c=ENS.map(()=>[0,0,0,0]);EN.n=ENS.map(()=>0);EN.kd=[1,1,1];EN.ov=[0,0,0];EN.z=new M4().makeScale(0,0,0);EN.sm=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
(function enGo(n){const r=document.body.classList.contains('ready');r&&(document.readyState==='complete'||n>60)?enLoad():setTimeout(enGo,150,n+(r?1:0));})(0); // 起動が全部すんでから読む（途中で読むと、その分だけ起動が遅れる）。それより早く出撃したら、そのとき読む
