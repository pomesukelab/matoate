// ---- 敵の新しい模型：形（fp/en/*.bin）と絵を読み、脚の関節・触角・大あご・腹・羽・回転翼の動きを頂点の計算で付ける
const EN={ld:0,K:{},tex:[]};
// 形：位置(16bit×4)・法線・接線・絵の座標・部位（番号、ひざから先、毛）。細かさ 4 段の面の並びは 1 本につながっている
function enGeo(buf){const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),v=h.v;let o=4+n;const S=h.s/32767,Q=new Int16Array(buf,o,v*4);o+=v*8;const N=new Int8Array(buf,o,v*4);o+=v*4;const T=new Int8Array(buf,o,v*4);o+=v*4;const U=new Uint16Array(buf,o,v*2);o+=v*4;const A=new Uint8Array(buf,o,v*4);o+=v*4;const I=h.i32?new Uint32Array(buf,o,h.i):new Uint16Array(buf,o,h.i);
  const P=new Float32Array(v*3);for(let i=0;i<v;i++)for(let c=0;c<3;c++)P[i*3+c]=Q[i*4+c]*S+h.c[c];const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,4,true),tg:new THREE.BufferAttribute(T,4,true),uv:new THREE.BufferAttribute(U,2,true),aL:new THREE.BufferAttribute(A,4)};
  const bs=new THREE.Sphere(new THREE.Vector3(0,1.5,0),6),lod=h.lod.map(([a,c])=>{const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);let mx=0;for(let i=a;i<a+c;i++)if(I[i]>mx)mx=I[i];g.setIndex(new THREE.BufferAttribute(I.slice(a,a+c),1));g.boundingSphere=bs;g.userData.keep=true;return g;});return {h,lod};}
const EN_VS=`attribute vec4 tg,aL,aAnim;attribute float aGone;uniform vec4 eH[16],eK[16];varying vec3 vTg;varying vec2 vEn;
vec3 enR(vec3 v,vec3 a,float t){float c=cos(t),s=sin(t);return v*c+cross(a,v)*s+a*(dot(a,v)*(1.-c));}
vec3 enY(vec3 v,float t){float c=cos(t),s=sin(t);return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x);}
void enPose(inout vec3 p,inout vec3 n,inout vec3 t){int i=int(aL.x+.5);if(i==0)return;vec4 H=eH[i],K=eK[i];float m=K.w,am=aAnim.y,y=0.,l=0.,k=0.,sd=H.x<0.?-1.:1.,ph=aAnim.x+H.w;vec2 d=K.xz-H.xz;d/=max(length(d),1e-4);vec3 A=vec3(-d.y,0.,d.x);
 if(m<1.5){if(mod(floor(aGone/exp2(float(i-1))+.01),2.)>.5){p=H.xyz;return;}
#ifdef EN_MECH
  l=sin(ph)*.5*am*aL.w*.01;A=vec3(-1.,0.,0.);k=max(0.,cos(ph))*.5*am;
#else
  if(am<-1.5){float q=fract(H.w*3.7+float(i)*.37+aAnim.x);l=-.30+.25*q;k=1.25+.45*q;y=sd*(q-.5)*.5;}
  else if(am<0.){float e=-am,a=clamp(aAnim.x,0.,1.),b=clamp(aAnim.x-1.,0.,1.);y=sd*mix(mix(.5,.1,a),-.18,b)*e;l=-mix(mix(.5,-.10,a),.38,b)*e;k=-mix(mix(.30,-.45,a),.40,b)*e;}
  else{float f=fract(ph*.15915494),z,u;if(f<.56){z=1.-2.*f/.56;}else{u=(f-.56)/.44;z=-cos(3.14159*u);l=sin(3.14159*u);}y=-sd*z*EN_STEP*am;l*=EN_LIFT*am;k=l*1.25;}
#endif
 }else if(m<2.5){float q=aAnim.z+H.w,e=am<-1.5?0.:1.;y=sin(q*1.3)*.16*e;l=sin(q*1.9+1.)*.09*e-(1.-e)*.5;k=(sin(q*2.7)*.20+.05)*e+(1.-e)*.7;}
 else if(m<3.5)y=sd*aAnim.w;
 else if(m<4.5){A=vec3(1.,0.,0.);l=K.x*aAnim.w+sin(aAnim.x*2.+.6)*.035*max(am,0.)+sin(aAnim.z*1.1)*.018;}
 else if(m<5.5){y=aAnim.x*14.*K.x;}
 vec3 r=p;if(aL.y>127.&&k!=0.){r-=K.xyz;r=enR(r,A,-k)+K.xyz;n=enR(n,A,-k);t=enR(t,A,-k);}
 r-=H.xyz;if(l!=0.){r=enR(r,A,l);n=enR(n,A,l);t=enR(t,A,l);}if(y!=0.){r=enY(r,y);n=enY(n,y);t=enY(t,y);}p=r+H.xyz;}
`;
function enUni(h){const a=[],b=[];for(let i=0;i<16;i++){const q=h.piv[i];a.push(q?new THREE.Vector4(q.h[0],q.h[1],q.h[2],q.ph):new THREE.Vector4());b.push(q?new THREE.Vector4(q.k[0],q.k[1],q.k[2],q.m):new THREE.Vector4());}return {eH:{value:a},eK:{value:b}};}
function enVert(sh,U,nm){Object.assign(sh.uniforms,U);sh.vertexShader=EN_VS+sh.vertexShader.replace('#include <begin_vertex>',(nm?'':'vec3 enN=vec3(0.,1.,0.),enT=vec3(1.,0.,0.),enP=position;enPose(enP,enN,enT);')+'vec3 transformed=enP;');
  if(nm)sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 enN=normal,enT=tg.xyz,enP=position;enPose(enP,enN,enT);vec3 objectNormal=enN;').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n{vec3 q=enT;\n#ifdef USE_INSTANCING\nq=mat3(instanceMatrix)*q;\n#endif\nvTg=normalMatrix*q;vEn=vec2(tg.w,aL.z);}');}
function enMat(t,h,o){o=o||{};const U=enUni(h),df={EN_STEP:(o.step||.26).toFixed(3),EN_LIFT:(o.lift||.42).toFixed(3)};if(o.mech)df.EN_MECH=1;
  const m=new THREE.MeshStandardMaterial({map:t.c,vertexColors:false,roughness:1,metalness:o.mech?1:0});t.c.encoding=THREE.sRGBEncoding;m.defines=Object.assign(m.defines||{},df);
  m.onBeforeCompile=sh=>{sh.uniforms.enN={value:t.n};sh.uniforms.enM={value:t.m};enVert(sh,U,true);
    sh.fragmentShader='uniform sampler2D enN,enM;varying vec3 vTg;varying vec2 vEn;vec3 enQ,enA;\n'+sh.fragmentShader
      .replace('#include <roughnessmap_fragment>','enQ=texture2D(enN,vUv).rgb;enA=texture2D(enM,vUv).rgb;\n#ifdef VRLIT\nfloat roughnessFactor=clamp(enQ.b,.06,1.);\n#else\nfloat roughnessFactor=clamp(enQ.b,.12,1.);\n#endif\n').replace('#include <metalnessmap_fragment>',o.mech?'float metalnessFactor=enA.g;':'float metalnessFactor=0.;')
      .replace('#include <emissivemap_fragment>',o.mech?'totalEmissiveRadiance+=enA.b*enA.b*vec3(2.2,.10,.045);':'')
      .replace('#include <normal_fragment_maps>','{vec3 n0=normal,t0=vTg-n0*dot(vTg,n0);t0=dot(t0,t0)>1e-6?normalize(t0):normalize(vec3(n0.y,-n0.x,.001));vec3 b0=cross(n0,t0)*(vEn.x<0.?-1.:1.);vec2 q=(enQ.xy*2.-1.004)*EN_NK;normal=normalize(t0*q.x+b0*q.y+n0*sqrt(max(.04,1.-dot(q,q))));}')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n{float ao=mix(1.,enA.r,.85);reflectedLight.directDiffuse*=mix(1.,enA.r,.35);\n#ifdef VRLIT\nreflectedLight.directDiffuse*=ao;\n#endif\nreflectedLight.directSpecular*=mix(1.,enA.r,.7);\n#ifndef EN_MECH\nfloat fz=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);fz*=fz;reflectedLight.directDiffuse*=1.+enA.g*fz*2.2;\n#endif\n#ifndef VRLIT\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(3.));\n#endif\n}')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n#ifndef VRLIT\nreflectedLight.indirectDiffuse*=enA.r;reflectedLight.indirectSpecular*=enA.r;\n#endif\n');};
  m.defines.EN_NK='1.';m.customProgramCacheKey=()=>'en'+(o.mech?1:0);m.userData.en=U;
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.defines=Object.assign(dm.defines||{},df);dm.onBeforeCompile=sh=>enVert(sh,U,false);dm.customProgramCacheKey=()=>'enD'+(o.mech?1:0);return {m,dm,U};}
