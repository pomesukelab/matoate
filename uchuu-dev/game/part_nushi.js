// ---- 山の主（ヌシ）：背中に森のある、高さ約 130m の生き物。形（fp/nu/nushi.bin）と絵を読み、骨の動きは毎コマ 30 本だけ計算する
// 座標は敵の模型と同じ：x=左、y=上、z=前。原点は体の真下の地面
const NU={ld:0,on:false,t:0,ev:[],E:new Float32Array(96),K:{glow:{value:1},eye:{value:1},sun:{value:new THREE.Vector3(0,1,0)},time:{value:0},sway:{value:new THREE.Vector4()},gaze:{value:new THREE.Vector4(0,0,0,0)},halo:{value:1},sky:{value:new THREE.Vector4(0,0,0,0)}}}; // sky：夜に、体の形が空から浮かぶための光（色と、ふちの強さ）
const nuS=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);},nuL=(a,b,t)=>a+(b-a)*t,nuC=(x,a,b)=>x<a?a:x>b?b:x,nuVec=(x,y,z)=>new THREE.Vector3(x,y,z);
// ---- 読み込み
async function nuTexA(u){const r=await fetch(u);if(!r.ok)throw new Error(u);const i=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new THREE.Texture(i);t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;return txFree(t);}
function nuGeo(buf){const n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),v=h.v;let o=4+n;const S=h.s/32767,ar=(T,k)=>{const a=new T(buf,o,v*k);o+=a.byteLength;return a;};
  const Q=ar(Int16Array,4),N=ar(Int8Array,4),T=ar(Int8Array,4),U=ar(Uint16Array,2),A=ar(Uint8Array,4),C=ar(Int8Array,4),BI=ar(Uint8Array,4),BW=ar(Uint8Array,4),I=new Uint32Array(buf,o,h.i),P=new Float32Array(v*3);
  for(let i=0;i<v;i++)for(let c=0;c<3;c++)P[i*3+c]=Q[i*4+c]*S+h.c[c];
  const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,4,true),tg:new THREE.BufferAttribute(T,4,true),uv:new THREE.BufferAttribute(U,2,true),aL:new THREE.BufferAttribute(A,4),aC:new THREE.BufferAttribute(C,4,true),nI:new THREE.BufferAttribute(BI,4),nW:new THREE.BufferAttribute(BW,4,true)};
  const lod=h.lod.map(([a,c])=>{const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(new THREE.BufferAttribute(I.slice(a,a+c),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,60,-20),220);g.userData.keep=true;return g;});return {h,lod};}
// ---- 頂点の計算：骨 4 本まで
const NU_VS=`attribute vec4 nI,nW;uniform vec4 nB[NU_NB];uniform vec4 nE[24];
#define NE(i) nE[(i)>>2][(i)&3]
void nuM(out vec4 a,out vec4 b,out vec4 c){ivec4 k=ivec4(nI+.5)*3;a=nB[k.x]*nW.x+nB[k.y]*nW.y+nB[k.z]*nW.z+nB[k.w]*nW.w;b=nB[k.x+1]*nW.x+nB[k.y+1]*nW.y+nB[k.z+1]*nW.z+nB[k.w+1]*nW.w;c=nB[k.x+2]*nW.x+nB[k.y+2]*nW.y+nB[k.z+2]*nW.z+nB[k.w+2]*nW.w;}
`;
const NU_BN='{if(!(dot(normal,normal)>.5))normal=normalize(vViewPosition);vec3 n0=normal,t0=vTg-n0*dot(vTg,n0);t0=dot(t0,t0)>1e-6?normalize(t0):normalize(vec3(n0.y,-n0.x,.001));vec3 b0=cross(n0,t0)*(vEn.x<0.?-1.:1.);vec2 q=nuQ.xy*2.-1.004+(nuD.xy*2.-1.004)*nuK*.9;normal=normalize(t0*q.x+b0*q.y+n0*sqrt(max(.04,1.-dot(q,q))));}';
function nuBodyMat(T,U){const m=new THREE.MeshStandardMaterial({map:T.c,roughness:1,metalness:0});T.c.encoding=THREE.sRGBEncoding;m.defines=Object.assign(m.defines||{},{NU_NB:U.nB.value.length/4});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{nN:{value:T.n},nD:{value:T.d},nGl:NU.K.glow,nSn:NU.K.sun,nSk:NU.K.sky});
    sh.vertexShader='attribute vec4 tg,aL,aC;varying vec3 vTg,vBn;varying vec4 vEn;varying float vAp;\n'+NU_VS+sh.vertexShader
      .replace('#include <beginnormal_vertex>','vec4 nA,nBb,nCc;nuM(nA,nBb,nCc);vec3 objectNormal=vec3(dot(nA.xyz,normal),dot(nBb.xyz,normal),dot(nCc.xyz,normal));')
      .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvTg=normalMatrix*vec3(dot(nA.xyz,tg.xyz),dot(nBb.xyz,tg.xyz),dot(nCc.xyz,tg.xyz));vBn=normalMatrix*vec3(dot(nA.xyz,aC.xyz),dot(nBb.xyz,aC.xyz),dot(nCc.xyz,aC.xyz));vEn=vec4(tg.w,aL.x/255.,aL.y/255.,aL.z/255.*NE(int(aL.w+.5)));vAp=aC.w;if(aL.w>94.5){float mo=clamp(NE(95)*2.5,0.,1.);vEn.y*=.04+.96*mo;vAp=mix(1.4,vAp,mo);}')
      .replace('#include <begin_vertex>','vec4 nP=vec4(position,1.);vec3 transformed=vec3(dot(nA,nP),dot(nBb,nP),dot(nCc,nP));');
    sh.fragmentShader='uniform sampler2D nN,nD;uniform float nGl;uniform vec3 nSn;uniform vec4 nSk;varying vec3 vTg,vBn;varying vec4 vEn;varying float vAp;vec3 nuQ,nuD;float nuK;\n'+sh.fragmentShader
      .replace('#include <roughnessmap_fragment>','nuQ=texture2D(nN,vUv).rgb;nuD=texture2D(nD,vUv*NU_DT).rgb;nuK=smoothstep(330.,36.,length(vViewPosition));diffuseColor.rgb*=mix(1.,nuD.b*1.72,nuK*.8);float nuG=dot(diffuseColor.rgb,vec3(.3,.6,.1));float roughnessFactor=clamp(vEn.z+(.5-nuD.b)*.2*nuK,.2,1.);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=(diffuseColor.rgb*1.15+.012)*vec3(1.,.60,.25)*(vEn.w*nGl);')
      .replace('#include <normal_fragment_maps>',NU_BN)
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n{float ao=nuQ.b,cv=smoothstep(vAp-.34,vAp+.20,dot(vBn,(viewMatrix*vec4(nSn,0.)).xyz)/max(length(vBn),.05));reflectedLight.directDiffuse*=cv*mix(1.,ao,.45);reflectedLight.directSpecular*=cv*ao;\n#ifndef VRLIT\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(3.));if(nSk.r>0.){vec3 d=reflectedLight.directDiffuse;float l=max(max(d.r,d.g),d.b)-.15;if(l>0.)reflectedLight.directDiffuse=d*(.15+l/(1.+l*3.))/(l+.15);}\n#endif\n}')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float ao=vEn.y*mix(1.,nuQ.b,.8);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao*.6;vec3 uv=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float up=.5+.5*dot(normal,uv),nv=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));reflectedLight.indirectDiffuse+=nSk.rgb*mix(.30,1.,ao)*(diffuseColor.rgb*(.42+.58*up)+nSk.w*nv*nv*nv*nv*(.25+.75*up));}\n');};
  m.defines.NU_DT='46.';m.customProgramCacheKey=()=>'nuB';return m;}
function nuDepthMat(U,tree){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.defines=Object.assign(m.defines||{},{NU_NB:U.nB.value.length/4});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=NU_VS+sh.vertexShader.replace('#include <begin_vertex>','vec4 nA,nBb,nCc;nuM(nA,nBb,nCc);vec4 nP=vec4(position-normal*.35,1.);vec3 transformed=vec3(dot(nA,nP),dot(nBb,nP),dot(nCc,nP));');};m.customProgramCacheKey=()=>'nuD';return m;}
// ---- 背中の木：遠くの森と同じ絵（向きつき）を、根もとの骨に付けて十字に立てる
const NU_HT=[15,15,15,12,12,12,13,13],NU_TC=[[.16,.28,.14],[.19,.31,.14],[.14,.25,.15],[.21,.31,.13]],NU_TB=[[.26,.41,.13],[.32,.44,.13],[.22,.36,.13],[.37,.42,.13],[.25,.36,.14]];
function nuTrees(h,U,tex){const L=h.trees,n=L.length,q=n*8,P=new Float32Array(q*3),N=new Int8Array(q*4),A=new Float32Array(q*4),C=new Uint8Array(q*4),BI=new Uint8Array(q*4),BW=new Uint8Array(q*4),I=new Uint16Array(n*12);let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
  L.forEach((t,i)=>{const k=t[4],H=NU_HT[k]*t[3],c=(k<4?NU_TC:NU_TB)[rn()*(k<4?4:5)|0],b=.80+.42*rn(),m=rn()<.5?-1:1;for(let f=0;f<2;f++)for(let e=0;e<4;e++){const o=i*8+f*4+e,x=e&1?1:-1,y=e&2?1:0,a=t[5]+f*1.5708;P.set([t[0],t[1],t[2]],o*3);N.set([0,127,0,0],o*4);A.set([x*H*.5,y*H,a,((k&3)+.5+.5*x*m)*.25],o*4);C.set([nuC(c[0]*b,0,1)*255,nuC(c[1]*b,0,1)*255,nuC(c[2]*b,0,1)*255,((k>>2)*2+(m<0?1:0))*32+y*8],o*4);for(let j=0;j<4;j++){BI[o*4+j]=t[6+j];BW[o*4+j]=t[10+j];}}
    for(let f=0;f<2;f++){const o=i*8+f*4;I.set([o,o+1,o+3,o,o+3,o+2],i*12+f*6);}});
  const g=new THREE.BufferGeometry(),B=(k,a,c,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,c,z));B('position',P,3);B('normal',N,4,true);B('aT',A,4);B('aK',C,4);B('nI',BI,4);B('nW',BW,4,true);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,60,-20),220);g.userData.keep=true;
  const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0,side:THREE.DoubleSide});m.defines=Object.assign(m.defines||{},{NU_NB:U.nB.value.length/4});
  const VX='vec4 nA,nBb,nCc;nuM(nA,nBb,nCc);vec3 oR=vec3(cos(aT.z),0.,-sin(aT.z)),oF=vec3(sin(aT.z),0.,cos(aT.z));vec4 nP=vec4(position+oR*aT.x+vec3(0.,aT.y,0.),1.);vec3 nTp=vec3(dot(nA,nP),dot(nBb,nP),dot(nCc,nP));{float y=aT.y*.08,w=sin(nTm*1.7+position.x*.13+position.z*.09)+.6*sin(nTm*2.9+position.z*.2);nTp.xz+=(nSw.xy*sin(nTm*nSw.w+position.z*.31+position.x*.17)*nSw.z+vec2(w*.10,w*.07))*y*y;}';
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{nTr:tex,nTm:NU.K.time,nSw:NU.K.sway,nSn:NU.K.sun});sh.vertexShader='attribute vec4 aT,aK;uniform float nTm;uniform vec4 nSw;varying vec2 vU;varying vec4 vK;varying vec3 vR,vF,vP;\n'+NU_VS+sh.vertexShader.replace('#include <beginnormal_vertex>',VX+'vec3 oU=vec3(nA.y,nBb.y,nCc.y);vec3 objectNormal=oU;vR=normalMatrix*vec3(dot(nA.xyz,oR),dot(nBb.xyz,oR),dot(nCc.xyz,oR));vF=normalMatrix*vec3(dot(nA.xyz,oF),dot(nBb.xyz,oF),dot(nCc.xyz,oF));float kf=floor(aK.w/64.),mr=floor(mod(aK.w,64.)/32.);vU=vec2(aT.w,(kf+1.-step(4.,mod(aK.w,32.)))/2.);vK=vec4(aK.rgb/255.,step(4.,mod(aK.w,32.)));vR*=1.-2.*mr;').replace('#include <begin_vertex>','vec3 transformed=nTp;').replace('#include <project_vertex>','#include <project_vertex>\nvP=-mvPosition.xyz;');
    sh.fragmentShader='uniform sampler2D nTr;uniform vec3 nSn;varying vec2 vU;varying vec4 vK;varying vec3 vR,vF,vP;vec4 nuQ;\n'+sh.fragmentShader
      .replace('#include <map_fragment>','nuQ=texture2D(nTr,vU);{vec2 z=vU*vec2(1024.,512.),a=dFdx(z),b=dFdy(z);float l=max(0.,.5*log2(max(dot(a,a),dot(b,b))));if(nuQ.a*(1.+l*.22)<.46)discard;}diffuseColor.rgb=vK.rgb*nuQ.r*nuQ.r*1.25*mix(.62,1.,vK.w);')
      .replace('#include <normal_fragment_maps>','{vec2 q=nuQ.gb*2.-1.;vec3 up=normalize(vNormal*(gl_FrontFacing?1.:1.));vec3 f=vF*(dot(vF,vP)<0.?-1.:1.),r=vR*1.;normal=normalize(r*q.x+up*(q.y+.12)+f*sqrt(max(.04,1.-dot(q,q))));}')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=mix(.45,1.,vK.w);reflectedLight.indirectSpecular*=.15;');};
  m.extensions={derivatives:true};m.customProgramCacheKey=()=>'nuT';const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}
// ---- 垂れ苔、根、あごひげ：まっすぐ下がる。体が動くと、遅れて振れる
function nuMoss(h,U,tex){const L=h.moss,n=L.length,q=n*6,P=new Float32Array(q*3),N=new Float32Array(q*3),A=new Float32Array(q*4),V=new Float32Array(q*2),BI=new Uint8Array(q*4),BW=new Uint8Array(q*4),I=new Uint16Array(n*12);let s=11;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
  L.forEach((t,i)=>{const a=t[3],cx=Math.cos(a),sx=Math.sin(a),k=t[6],m=rn()<.5?-1:1,br=.75+.5*rn();for(let e=0;e<6;e++){const o=i*6+e,x=e&1?1:-1,y=(e>>1)/2;P.set([t[0],t[1],t[2]],o*3);const c=.75*x;N.set([sx+cx*c,.25,cx-sx*c],o*3);A.set([x*t[4]*.5*cx,x*-t[4]*.5*sx,y*t[5],br],o*4);V.set([(k+.5+.492*x*m)/4,y*.985+.008],o*2);for(let j=0;j<4;j++){BI[o*4+j]=t[7+j];BW[o*4+j]=t[11+j];}}const o=i*6;I.set([o,o+2,o+1,o+1,o+2,o+3,o+2,o+4,o+3,o+3,o+4,o+5],i*12);});
  const g=new THREE.BufferGeometry(),B=(k,a,c,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,c,z));B('position',P,3);B('normal',N,3);B('aT',A,4);B('uv',V,2);B('nI',BI,4);B('nW',BW,4,true);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,60,-20),220);g.userData.keep=true;
  tex.encoding=THREE.sRGBEncoding;const m=new THREE.MeshStandardMaterial({map:tex,roughness:1,metalness:0,side:THREE.DoubleSide});m.defines=Object.assign(m.defines||{},{NU_NB:U.nB.value.length/4,VRSX:'vMk.z'}); // VR には体の影が無いので、月と反対側へ垂れた苔には月の光を当てない
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{nTm:NU.K.time,nSw:NU.K.sway,nSn:NU.K.sun,nSk:NU.K.sky});sh.vertexShader='attribute vec4 aT;uniform float nTm;uniform vec4 nSw;uniform vec3 nSn;varying vec3 vMk;\n'+NU_VS+sh.vertexShader
      .replace('#include <beginnormal_vertex>','vec4 nA,nBb,nCc;nuM(nA,nBb,nCc);vec3 objectNormal=normalize(vec3(dot(nA.xyz,normal),dot(nBb.xyz,normal),dot(nCc.xyz,normal)));vec4 nP=vec4(position+vec3(aT.x,0.,aT.y),1.);vec3 nTp=vec3(dot(nA,nP),dot(nBb,nP),dot(nCc,nP)),dn=normalize(mix(-vec3(nA.y,nBb.y,nCc.y),vec3(0.,-1.,0.),.8));{float y=aT.z*.1,w=sin(nTm*1.1+position.x*.21+position.z*.17);nTp+=dn*aT.z;nTp.xz+=(nSw.xy*sin(nTm*nSw.w*.6+position.x*.2)*nSw.z*1.6+vec2(w*.35,w*.22))*y*y;}{vec2 h=normalize(aT.xy+1e-5);h=normal.xz-dot(normal.xz,h)*h;vec3 w=mat3(modelMatrix)*vec3(dot(nA.xz,h),dot(nBb.xz,h),dot(nCc.xz,h));vMk=vec3(aT.w,aT.z,smoothstep(.1,.9,dot(w.xz,nSn.xz)/max(length(w)*length(nSn.xz),.01))*.8);}').replace('#include <begin_vertex>','vec3 transformed=nTp;');
    sh.fragmentShader='varying vec3 vMk;uniform vec4 nSk;\n'+sh.fragmentShader.replace('#include <map_fragment>','{vec2 z=vUv*vec2(1024.,512.),a=dFdx(z),b=dFdy(z);float l=max(0.,.5*log2(max(dot(a,a),dot(b,b))));vec4 q=texture2D(map,vUv);if(q.a*(1.+l*.30)*smoothstep(2.,9.,length(vViewPosition))<.42)discard;diffuseColor.rgb*=mapTexelToLinear(q).rgb*vMk.x;}\n#ifdef VRLIT\ndiffuseColor.rgb*=.34+.22*vUv.y;\n#endif')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n#ifndef VRLIT\nif(nSk.r>0.){vec3 d=reflectedLight.directDiffuse;float l=max(max(d.r,d.g),d.b)-.05;if(l>0.)reflectedLight.directDiffuse=d*(.05+l/(1.+l*7.))/(l+.05);}\n#endif')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=mix(.45,1.,vUv.y);reflectedLight.indirectSpecular*=.15;\n#ifdef VRLIT\n#define NU_MV .7\n#else\n#define NU_MV 1.\n#endif\nreflectedLight.indirectDiffuse+=nSk.rgb*(diffuseColor.rgb*6.+.05)*(mix(.4,1.,vUv.y)*NU_MV);');};
  m.extensions={derivatives:true};m.customProgramCacheKey=()=>'nuM';const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}
// ---- 目：玉と、上下のまぶた。開き具合 nE[番号] は 0..1。ひとみは、見ている相手の方へ寄る
function nuEyes(h,U){const P=[],N=[],X=[],K=[],LC=[],BI=[],BW=[],I=[],V=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
  h.eyes.forEach((e,i)=>{const c=e.slice(0,3),n=e.slice(3,6),t=e.slice(6,9),r=e[9],b=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]],bi=e.slice(11,15),bw=e.slice(15,19);
    const add=(R,nu,nv,f,k)=>{const o=P.length/3;for(let y=0;y<=nv;y++)for(let x=0;x<=nu;x++){const d=f(x/nu,y/nv),w=[0,1,2].map(j=>t[j]*d[0]+b[j]*d[1]+n[j]*d[2]);P.push(...c);N.push(...w);X.push(R*r,k,i,e[10]);K.push(...t);LC.push(...e.slice(19,22));BI.push(...bi);BW.push(...bw);}for(let y=0;y<nv;y++)for(let x=0;x<nu;x++){const a=o+y*(nu+1)+x,q=a+1,g=a+nu+1;k===2?I.push(a,g,q,q,g,g+1):I.push(a,q,g,q,g+1,g);}};
    const big=e[10],nu=big?16:8,nv=big?7:3;
    add(1,nu,nv,(u,v)=>{const a=u*6.28319,z=Math.cos(v*1.62),s=Math.sin(v*1.62);return [Math.cos(a)*s,Math.sin(a)*s,z];},0); // 玉（前の半分）
    for(const s of [1,2])add(s===1?1.085:1.07,big?14:6,big?5:2,(u,v)=>{const a=(u-.5)*3.1416,l=v*1.75,q=Math.cos(a);return [Math.sin(a),(s===1?Math.sin(l):-Math.sin(l))*q,Math.cos(l)*q];},s);}); // まぶた：閉じた所（ふちが真正面）の形で持つ
  const g=new THREE.BufferGeometry(),B=(k,a,c,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,c,z));B('position',new Float32Array(P),3);B('normal',new Float32Array(N),3);B('aX',new Float32Array(X),4);B('aK',new Float32Array(K),3);B('aLc',new Uint8Array(LC),3,true);B('nI',new Uint8Array(BI),4);B('nW',new Uint8Array(BW),4,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,60,-20),220);g.userData.keep=true;
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.2,metalness:0,side:THREE.DoubleSide});m.defines=Object.assign(m.defines||{},{NU_NB:U.nB.value.length/4});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{nEy:NU.K.eye,nGz:NU.K.gaze,nSn:NU.K.sun,nD:{value:U.tD}});sh.vertexShader='attribute vec4 aX;attribute vec3 aK;uniform vec4 nGz;varying vec3 vO,vGz,vAx;varying vec4 vX;\n'+NU_VS+sh.vertexShader
      .replace('#include <beginnormal_vertex>','vec4 nA,nBb,nCc;nuM(nA,nBb,nCc);vec3 nO=normal;float op=NE(int(aX.z+.5));if(aX.y>.5){float an=aX.y<1.5?mix(-.16,1.02,op):mix(.13,-.92,op);an=-an;float co=cos(an),si=sin(an);nO=nO*co+cross(aK,nO)*si+aK*(dot(aK,nO)*(1.-co));}vec3 objectNormal=vec3(dot(nA.xyz,nO),dot(nBb.xyz,nO),dot(nCc.xyz,nO));vO=objectNormal;vAx=vec3(dot(nA.xyz,aK),dot(nBb.xyz,aK),dot(nCc.xyz,aK));vec4 nP=vec4(position,1.);vec3 nCt=vec3(dot(nA,nP),dot(nBb,nP),dot(nCc,nP));vGz=nGz.xyz-nCt;vX=vec4(aX.y,op,aX.w,aX.x);')
      .replace('#include <begin_vertex>','vec3 transformed=nCt+objectNormal*aX.x;');
    sh.fragmentShader='uniform float nEy;uniform vec4 nGz;uniform vec3 nSn;uniform sampler2D nD;varying vec3 vO,vGz,vAx;varying vec4 vX;vec3 nuE;float nuL,nuH;\n'+sh.fragmentShader
      .replace('#include <map_fragment>',`{nuE=vec3(0.);nuH=0.;vec3 o=normalize(vO),ax=normalize(vAx);nuL=vX.x;
 if(vX.x<.5){vec3 fw=normalize(vNz0),g=normalize(mix(fw,normalize(vGz),nGz.w));float c=dot(g,fw);if(c<.86)g=normalize(fw*.86+normalize(g-fw*c)*.51);
  vec3 up=normalize(cross(g,ax)),rt=cross(up,g);vec2 p=vec2(dot(o,rt),dot(o,up));float r=length(p),a=atan(p.y,p.x),f=dot(o,g);
  float st=.5+.5*sin(a*23.+sin(a*7.)*2.),pu=1.-smoothstep(.0,.05,max(abs(p.y)-.125*(1.-smoothstep(.2,.62,abs(p.x))),abs(p.x)-.60)),rim=smoothstep(.74,.92,r)+step(f,0.);
  vec3 ir=mix(vec3(1.,.74,.34),vec3(1.,.36,.06),smoothstep(.12,.72,r));ir*=.72+.42*st*smoothstep(.12,.5,r);ir=mix(ir,vec3(.012,.005,.003),clamp(pu*.97,0.,1.));ir=mix(ir,vec3(.10,.035,.012),clamp(rim,0.,1.)*.92);
  diffuseColor.rgb=ir*.35;nuE=ir;}
 else{vec2 lu=vec2(dot(o,ax),dot(o,cross(ax,normalize(vNz0))))+vX.w;float d=texture2D(nD,lu*.31).b,e=texture2D(nD,lu*.97+.37).b,w=.5+.5*sin((o.y*1.+d*.55)*34.),q=dot(o,normalize(vNz0)),hd=step(.5,vX.z);diffuseColor.rgb=vLc*(.30+1.05*d*d+.75*e*e)*(.80+.20*w)*(.62+.38*smoothstep(-.2,.7,o.y));
  // 頭の目：開いているときのまぶたは、くぼみの岩と同じ暗さ。閉じきると、まわりの岩肌と同じ色の、しわのあるまぶたになる（合わせ目は下へたるんだ弧。しわは、合わせ目とまゆの間に沿う。nuH はしわの高さ）
  if(hd>.5){vec3 nz=normalize(vNz0);float cl=1.-smoothstep(.0,.22,vX.y),sx=dot(o,ax),sy=dot(o,cross(nz,ax)),s0=-.17+.30*sx*sx,dy=sy-s0,u=dy>0.?dy/(1.17-.80*sx*sx):-dy/(.83-.20*sx*sx);u+=.03*sin(sx*7.+sy*3.)*smoothstep(.0,.25,u);float uk=3.1416*(dy>0.?2.9:2.1),uw=pow(clamp(u,0.,1.2),.8),fh=abs(sin(uw*uk));
   float fr=abs(sin((uw+(d-.45)*.16*smoothstep(.0,.25,u))*uk)),cr=1.-smoothstep(.0,.62,fr),sl=1.-smoothstep(.012,.052,abs(dy+(d-.45)*.05)/(1.15-sx*sx*sx*sx)),sh=1.-smoothstep(.0,.20,abs(dy));
   vec3 A=diffuseColor.rgb*mix(.22,1.,smoothstep(.20,.92,q))*.21*(1.-.50*smoothstep(.05,.70,o.y))*(.55+.9*smoothstep(.25,.62,d)),C=vLc*mix(1.,mix(d,e,.35)*1.72,.8)*(1.-.24*cr*smoothstep(.95,.15,u)*smoothstep(75.,16.,length(vViewPosition)))*(1.-.9*sl)*(1.-.35*sh)*mix(1.,.40,smoothstep(.48,.92,u))*(1.-.42*smoothstep(-.1,.8,o.y));
   diffuseColor.rgb=mix(mix(C*.62,A,smoothstep(14.,42.,length(vViewPosition))),C,cl);nuH=cl*vX.w*.042*smoothstep(-.12,.95,fh)*(1.-.7*u)*smoothstep(110.,28.,length(vViewPosition));}
  else diffuseColor.rgb*=mix(1.,1.45,1.-smoothstep(.0,.22,vX.y));}}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=nuL<.5?.16:.92;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=nuE*nEy*smoothstep(.02,.35,vX.y)*(vX.z>.5?mix(mix(.05,.15,smoothstep(10.,45.,length(vViewPosition))),1.,smoothstep(70.,300.,length(vViewPosition))):1.);').replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectSpecular*=nuL<.5?NU_ES:.1;');
    sh.vertexShader=sh.vertexShader.replace('varying vec4 vX;','varying vec4 vX;attribute vec3 aF,aLc;varying vec3 vNz0,vLc,vNv;').replace('vX=vec4(aX.y,op,aX.w,aX.x);','vX=vec4(aX.y,op,aX.w,aX.x);vNz0=vec3(dot(nA.xyz,aF),dot(nBb.xyz,aF),dot(nCc.xyz,aF));vLc=aLc*aLc;vNv=normalMatrix*vNz0;').replace('nCt+objectNormal*aX.x;','nCt+objectNormal*aX.x;if(aX.w>.5){float c0=1.-smoothstep(.0,.30,vX.y),nq=dot(objectNormal,vNz0);vec3 rd=objectNormal-vNz0*nq;transformed+=c0*aX.x*(rd*(aX.y<.5?-.05:.28)+vNz0*((aX.y<.5?.08:.26)-.58*dot(rd,rd)-nq));}else transformed-=(1.-smoothstep(.0,.30,vX.y))*aX.x*(vNz0*.62+objectNormal*(aX.y<.5?.24:.0));');sh.fragmentShader='varying vec3 vNz0,vLc,vNv;\n'+sh.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nif(vX.x>.5&&vX.z>.5){float eK=smoothstep(-.05,.45,dot(normalize(vNv),(viewMatrix*vec4(nSn,0.)).xyz));reflectedLight.directDiffuse*=eK;reflectedLight.directSpecular*=eK*.3;}').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vX.x>.5&&vX.z>.5){vec3 eF=normalize(vNv),eN=normalize(eF+(normal-eF*dot(normal,eF))*.9);eN=normalize(mix(normal,eN,1.-smoothstep(.0,.30,vX.y)));vec3 eX=dFdx(vViewPosition),eY=dFdy(vViewPosition),eR=cross(eY,eN),eS=cross(eN,eX);float eT=dot(eX,eR);normal=normalize(abs(eT)*eN+sign(eT)*(dFdx(nuH)*eR+dFdy(nuH)*eS));}');};
  const F=[];h.eyes.forEach((e)=>{const big=e[10],c=big?17*8+2*15*6:9*4+2*7*3;for(let k=0;k<c;k++)F.push(e[3],e[4],e[5]);});B('aF',new Float32Array(F),3); // 目の向き
  m.defines.NU_ES='.16';m.customProgramCacheKey=()=>'nuE';const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}
// ---- 目のまわりのにじむ光。遠くからは、山の家の灯りに見える
function nuHalo(h,U){const n=h.eyes.length,P=new Float32Array(n*12),A=new Float32Array(n*16),F=new Float32Array(n*12),BI=new Uint8Array(n*16),BW=new Uint8Array(n*16),I=new Uint16Array(n*6);
  h.eyes.forEach((e,i)=>{for(let k=0;k<4;k++){const o=i*4+k;P.set([e[0]+e[3]*e[9]*1.25,e[1]+e[4]*e[9]*1.25,e[2]+e[5]*e[9]*1.25],o*3);F.set([e[3],e[4],e[5]],o*3);A.set([k&1?1:-1,k&2?1:-1,e[9],i],o*4);for(let j=0;j<4;j++){BI[o*4+j]=e[11+j];BW[o*4+j]=e[15+j];}}I.set([i*4,i*4+1,i*4+3,i*4,i*4+3,i*4+2],i*6);});
  const g=new THREE.BufferGeometry(),B=(k,a,c,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,c,z));B('position',P,3);B('aA',A,4);B('aF',F,3);B('nI',BI,4);B('nW',BW,4,true);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,60,-20),220);g.userData.keep=true;
  const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true});m.defines=Object.assign(m.defines||{},{NU_NB:U.nB.value.length/4});
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{nHl:NU.K.halo});sh.vertexShader='attribute vec4 aA;attribute vec3 aF;varying vec3 vH;\n'+NU_VS+sh.vertexShader.replace('#include <begin_vertex>','vec4 nA,nBb,nCc;nuM(nA,nBb,nCc);vec4 nP=vec4(position,1.);vec3 transformed=vec3(dot(nA,nP),dot(nBb,nP),dot(nCc,nP));')
      .replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);{float d=length(mvPosition.xyz),op=NE(int(aA.w+.5));vec3 f=normalMatrix*vec3(dot(nA.xyz,aF),dot(nBb.xyz,aF),dot(nCc.xyz,aF));float fc=smoothstep(-.25,.75,dot(f,-mvPosition.xyz/d));float R=(aA.z*2.7+d*.0062)*(.8+.5*fract(aA.w*.618));mvPosition.xyz*=1.-min(R*.8,d*.2)/d;mvPosition.xy+=aA.xy*R;vH=vec3(aA.xy,op*op*fc*(aA.w<7.5?mix(mix(.025,.34,smoothstep(8.,45.,d)),1.,smoothstep(60.,280.,d)):1.));}gl_Position=projectionMatrix*mvPosition;');
    sh.fragmentShader='uniform float nHl;varying vec3 vH;\n'+sh.fragmentShader.replace('#include <map_fragment>','{float r=length(vH.xy);if(r>1.)discard;float a=pow(1.-r,3.2)*.85+pow(max(0.,1.-r*2.6),2.)*1.1;diffuseColor=vec4(vec3(1.,.62,.27)*(a*vH.z*nHl),1.);}').replace('#include <fog_fragment>','');};
  m.customProgramCacheKey=()=>'nuH';const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;return o;}
// ---- 骨
function nuRig(h){const n=h.bn.length,ix={};h.bn.forEach((k,i)=>ix[k]=i);const R={n,ix,par:h.bp,c:h.bc.map(a=>nuVec(...a)),l:[],w:[],p:[],o:[],nB:{value:new Float32Array(n*12)},nE:{value:NU.E}};for(let i=0;i<n;i++){R.l.push(new THREE.Quaternion());R.w.push(new THREE.Quaternion());R.p.push(R.c[i].clone());R.o.push(nuVec(0,0,0));}return R;}
const _uV=[0,1,2,3,4,5,6,7,8,9].map(()=>nuVec(0,0,0)),_uQ=new THREE.Quaternion(),_uM=new THREE.Matrix4(),_uM2=new THREE.Matrix4(),_uE=new THREE.Euler(0,0,0,'YXZ');
const nuQ=(q,x,y,z)=>q.setFromEuler(_uE.set(x,y,z||0));
function nuFK(R,a,b){for(let i=a;i<b;i++){const p=R.par[i];if(p<0){R.w[i].copy(R.l[i]);R.p[i].copy(R.c[i]).add(R.o[i]);}else{R.w[i].copy(R.w[p]).multiply(R.l[i]);R.p[i].copy(R.c[i]).sub(R.c[p]).add(R.o[i]).applyQuaternion(R.w[p]).add(R.p[p]);}}}
function nuBasis(q,d,n,d0,n0){const a=_uV[5].copy(d).normalize(),b=_uV[6].copy(n).addScaledVector(a,-n.dot(a)).normalize(),c=_uV[7].crossVectors(a,b);_uM.makeBasis(a,b,c);const e=_uV[8].copy(d0).normalize(),f=_uV[9].copy(n0).addScaledVector(e,-n0.dot(e)).normalize();_uM2.makeBasis(e,f,_uV[7].crossVectors(e,f));return q.setFromRotationMatrix(_uM.multiply(_uM2.transpose()));}
// 脚：付け根と足首の場所から、ひじ・ひざの曲がりを決める。L={d 足先の骨の場所, q 足の向き, h かかとの上がり, t 指の曲げ, pole ひじの向き}
function nuLeg(R,s,front,L){const I=R.ix,A=I[(front?'ua':'th')+s],B=I[(front?'fa':'sh')+s],C=I[(front?'hd':'ft')+s],D=I[(front?'ht':'tt')+s],P=R.par[A],c=R.c,S=R.p[A].copy(c[A]).sub(c[P]).applyQuaternion(R.w[P]).add(R.p[P]);
  R.w[C].copy(L.q).multiply(nuQ(_uQ,L.h,0));const W=R.p[C].copy(c[C]).sub(c[D]).applyQuaternion(R.w[C]).add(L.d);
  const l1=c[A].distanceTo(c[B]),l2=c[B].distanceTo(c[C]),d=_uV[0].copy(W).sub(S),dm=(l1+l2)*.996;let r=d.length();if(r>dm){W.copy(S).addScaledVector(d,dm/r);r=dm;}r=Math.max(r,Math.abs(l1-l2)+2);d.normalize();
  const a=(l1*l1+r*r-l2*l2)/(2*r),h=Math.sqrt(Math.max(l1*l1-a*a,0)),e=_uV[1].copy(L.pole).addScaledVector(d,-L.pole.dot(d)).normalize(),K=R.p[B].copy(S).addScaledVector(d,a).addScaledVector(e,h),n=_uV[2].crossVectors(d,e);
  const d0=_uV[3].copy(c[C]).sub(c[A]),n0=_uV[4].copy(c[B]).sub(c[A]);n0.crossVectors(d0,n0);const u=nuVec(0,0,0).copy(c[B]).sub(c[A]),v=nuVec(0,0,0).copy(c[C]).sub(c[B]);
  nuBasis(R.w[A],_uV[3].copy(K).sub(S),n,u,n0);nuBasis(R.w[B],_uV[3].copy(W).sub(K),n,v,n0);
  R.w[D].copy(R.w[C]).multiply(nuQ(_uQ,L.t-L.h,0));R.p[D].copy(c[D]).sub(c[C]).applyQuaternion(R.w[C]).add(W);}
function nuPack(R){const o=R.nB.value;R.k=(R.k|0)+1;for(let i=0;i<R.n;i++){const q=R.w[i],p=R.p[i],c=R.c[i],x=q.x,y=q.y,z=q.z,w=q.w,k=i*12;const a=1-2*(y*y+z*z),b=2*(x*y-z*w),d=2*(x*z+y*w),e=2*(x*y+z*w),f=1-2*(x*x+z*z),g=2*(y*z-x*w),h=2*(x*z-y*w),j=2*(y*z+x*w),l=1-2*(x*x+y*y);
  o[k]=a;o[k+1]=b;o[k+2]=d;o[k+3]=p.x-(a*c.x+b*c.y+d*c.z);o[k+4]=e;o[k+5]=f;o[k+6]=g;o[k+7]=p.y-(e*c.x+f*c.y+g*c.z);o[k+8]=h;o[k+9]=j;o[k+10]=l;o[k+11]=p.z-(h*c.x+j*c.y+l*c.z);}}
// ---- 動き。体の高さ・首・足の運びを決め、足は地面の同じ所に付けたまま曲げる
// F：足 4 本。home=立ち姿での足先（体の座標）、w=地面での場所、y=向き、sw=運んでいる割合（0 は着地中）
const NU_F=[['L',0,.0],['L',1,.25],['R',0,.5],['R',1,.75]]; // 後ろ左 → 前左 → 後ろ右 → 前右 の順に出す
function nuMake(h){const R=nuRig(h),o={R,g:new THREE.Group(),pos:nuVec(0,0,0),yaw:0,v:0,tv:0,tyaw:0,ph:0,cr:[1,1],cv:[0,0],roll:0,rv:0,look:null,ly:0,lp:0,lk:0,jaw:0,roar:0,shake:0,br:0,hit:[0,0],hv:[0,0],open:.86,blink:[],eo:NU.E,gy:null,on:null,F:[],tw:0,ty:0,tt:0,hr:0,sleepK:1};
  for(const [s,f,p] of NU_F){const c=R.c[R.ix[(f?'ht':'tt')+s]];o.F.push({s,f,p,x:s==='L'?1:-1,home:nuVec(c.x,0,c.z),w:nuVec(c.x,0,c.z),a:nuVec(0,0,0),y:0,y0:0,sw:0,lift:0,h:0,t:0,down:true,cy:c.y});}
  for(let i=0;i<h.eyes.length;i++)o.blink.push({t:3+nuH(i*7.1)*9,k:0,on:1,g:1});return o;}
const nuH=x=>{x=Math.sin(x*127.1+311.7)*43758.5453;return x-Math.floor(x);};
function nuGround(o,x,z){return o.gy?o.gy(x,z):0;}
// 体の座標での、しゃがんで眠るときの足先（前足は前へ伸ばして、あごの横に置く）
function nuHome(o,f,c){const h=f.home;return f.f?_uV[3].set(nuL(h.x,f.x*47,c),nuL(0,-3.5,c),nuL(h.z,63,c)):_uV[3].set(nuL(h.x,f.x*46,c),nuL(0,-6,c),nuL(h.z,-38,c));}
function nuToW(o,v,out){const s=Math.sin(o.yaw),c=Math.cos(o.yaw);return out.set(o.pos.x+v.x*c+v.z*s,v.y,o.pos.z-v.x*s+v.z*c);}
function nuPlace(o,x,z,yaw,cr){o.pos.set(x,0,z);o.yaw=o.tyaw=yaw;o.cr=[cr,cr];o.cv=[0,0];o.v=o.tv=o.yr=0;o.hit=[0,0];o.hv=[0,0];for(const f of o.F){nuToW(o,nuHome(o,f,cr),f.w);f.y=yaw;f.sw=0;f.rise=null;f.near=0;f.lift=0;f.h=0;f.t=0;f.down=true;}}
// 1 コマ進める。o.tv=目ざす速さ、o.tyaw=目ざす向き、o.goal=[前, 後ろ] のしゃがみ具合（0 立つ、1 眠る）
function nuStep(o,dt,time){nuTrack(o,dt);const R=o.R,ix=R.ix,K=1-Math.exp(-dt*1.2);o.v+=nuC(o.tv-o.v,-1.6*dt,1.3*dt);
  let dy=o.tyaw-o.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const wr=nuC(dy*.6,-.10,.10)*nuS(.4,4,Math.abs(o.v)+(Math.abs(dy)>.25?3:0));o.yr=(o.yr||0)+(wr-(o.yr||0))*K;o.yaw+=o.yr*dt;
  o.pos.x+=Math.sin(o.yaw)*o.v*dt;o.pos.z+=Math.cos(o.yaw)*o.v*dt;
  // 足の運び：1 周 T 秒、そのうち duty の間は地面に付いている
  const mv=nuS(.3,2.5,Math.abs(o.v)+Math.abs(o.yr)*40),T=nuL(8.2,6.2,nuS(3,9,Math.abs(o.v)))-.7*nuS(9,11.5,Math.abs(o.v)),duty=.74;if(mv>.01||o.F.some(f=>f.sw>0))o.ph+=dt/T*Math.max(.55,mv);
  if(o.goal)for(let k=0;k<2;k++){const a=(o.goal[k]-o.cr[k])*.9-o.cv[k]*1.5;o.cv[k]+=a*dt*o.sleepK;o.cr[k]=nuC(o.cr[k]+o.cv[k]*dt,-.06,1.04);}
  const land=[0,0];
  for(const f of o.F){const c=o.cr[f.f?0:1],p=((o.ph-f.p)%1+1)%1;const hm=nuHome(o,f,nuC(c,0,1));let want;
    if(mv>.01||f.sw>0){if(f.sw===0&&p>duty&&p<duty+.2&&mv>.05){f.sw=1e-4;f.a.copy(f.w);f.y0=f.y;f.pw=p;f.ax=f.az=0;f.near=0;}
      if(f.sw>0){f.sw=nuC((p>=duty?(p-duty)/(1-duty):1),f.sw,1);const s=f.sw,L=o.v*T*duty*.5+o.v*T*(1-duty)*(1-s);hm.z+=L;hm.x+=o.yr*T*duty*.5*hm.z*.6;want=nuToW(o,hm,_uV[4]);if(o.av)o.av(f,want,s);const e=nuS(0,1,Math.min(1,s*1.06)),e2=s<.62?Math.sin(s/.62*1.5708):Math.cos((s-.62)/.38*1.5708);
        f.w.x=nuL(f.a.x,want.x,e);f.w.z=nuL(f.a.z,want.z,e);f.lift=Math.max(0,e2)*(f.f?15:11)*Math.min(1,.45+Math.abs(o.v)/8);f.y=f.y0+Math.atan2(Math.sin(o.yaw-f.y0),Math.cos(o.yaw-f.y0))*e;f.h=nuL(.55,-.12,nuS(.12,.85,s))*Math.min(1,s*9);f.t=.55*Math.sin(Math.min(1,s*1.25)*3.1416);
        if(s>=1){f.sw=0;f.lift=0;f.h=0;f.t=0;land[f.f?0:1]=1;f.down=true;o.on&&o.on('step',f);}}
      else{const q=nuS(duty-.16,duty,p);f.h=.42*q*mv;f.t=0;}}
    if(f.rise!=null){ // 眠りから起きるときの、手をつき直す動き
      f.rise=Math.min(1,f.rise+dt/f.rt);const s=f.rise;want=nuToW(o,nuHome(o,f,0),_uV[4]);const e=nuS(0,1,s);f.w.x=nuL(f.a.x,want.x,e);f.w.z=nuL(f.a.z,want.z,e);f.lift=Math.sin(Math.min(1,s*1.02)*3.1416)*f.rh;f.h=.35*Math.sin(s*3.1416);f.t=.6*Math.sin(s*3.1416);if(s>=1){f.rise=null;f.lift=0;f.h=0;f.t=0;land[f.f?0:1]=1;o.on&&o.on('step',f);}}
    f.gy=nuGround(o,f.w.x,f.w.z);f.hmY=nuHome(o,f,nuC(c,0,1)).y;}
  // 着地の重さ：ばねで体が沈んで戻る
  for(let k=0;k<2;k++){if(land[k])o.hv[k]-=5.5;o.hv[k]+=(-o.hit[k]*9-o.hv[k]*3.2)*dt;o.hit[k]+=o.hv[k]*dt;}
  const ph=o.ph*6.28319,w=mv,br=Math.sin(time*.72)*(.5+.9*nuC(o.cr[0],0,1)),gF=(o.F[1].gy+o.F[3].gy)*.5,gB=(o.F[0].gy+o.F[2].gy)*.5,gL=(o.F[0].gy+o.F[1].gy)*.5,gR=(o.F[2].gy+o.F[3].gy)*.5;
  const cF=nuS(0,1,nuC(o.cr[0],0,1))+Math.min(0,o.cr[0]),cB=nuS(0,1,nuC(o.cr[1],0,1))+Math.min(0,o.cr[1]),yF=gF-59.5*cF+o.hit[0]+br-1.5*w+Math.sin(ph*2+.6)*1.3*w+o.roar*3.,yB=gB-60*cB+o.hit[1]-1.5*w+Math.sin(ph*2+2.4)*1.3*w+br*.3;
  // 胴：腰と胸の高さから傾きを決め、背骨を左右にしならせる
  const sw=Math.sin(ph+.5)*w,pit=-Math.atan2(yF-yB,86),cv=o.yr*2.2,shk=o.shake*Math.sin(time*11.5);
  R.o[0].set(sw*2.4,yB,0);nuQ(R.l[0],pit,-sw*.045,Math.sin(ph+.9)*.05*w+Math.atan2(gL-gR,80)+shk*.16);
  nuQ(R.l[1],0,sw*.04+cv*.4,-shk*.08);nuQ(R.l[2],-.012*br,sw*.045+cv*.4,-shk*.18);nuQ(R.l[3],-.02*br-o.roar*.10,sw*.035+cv*.4-.0,-Math.sin(ph+.9)*.085*w-shk*.22);
  nuFK(R,0,4);
  // 首：見る相手の方へ、ゆっくり向ける。眠っているときは横を向いて、あごを地面に置く
  const hw=nuC(o.cr[0],0,1),sl=nuS(.25,1,hw)*(1-(o.wk||0));let ty=0,tp=0;if(o.look){const s=Math.sin(o.yaw),c=Math.cos(o.yaw),dx=o.look.x-o.pos.x,dz=o.look.z-o.pos.z,lx=dx*c-dz*s,lz=dx*s+dz*c-92,ly=o.look.y-(R.p[ix.head].y||60);ty=nuC(Math.atan2(lx,Math.max(lz,-40)),-1.15,1.15);tp=nuC(-Math.atan2(ly,Math.hypot(lx,lz)),-.75,.62);}
  const kl=1-Math.exp(-dt*(o.lookK||.9));o.ly+=(ty*(1-sl)-o.ly)*kl;o.lp+=(tp*(1-sl)-o.lp)*kl;
  const ny=o.ly*.34+sl*.42*o.side_,np=o.lp*.30-pit*.33,ro=o.roar,nd=Math.sin(ph*2+1.2)*.028*w;
  nuQ(R.l[4],np*.8+nd+sl*.05-ro*.20+.05*w+br*.01,ny*.9,-shk*.2);nuQ(R.l[5],np*.9+nd-ro*.24-sl*.05,ny,-shk*.25);nuQ(R.l[6],o.lp*.42-pit*.34-nd*1.6-ro*.12+sl*.02+.06*(o.nod||0),o.ly*.36+sl*.46*o.side_,o.ly*-.08+sl*.12*o.side_-shk*.3+(o.tilt||0));
  R.o[4].set(0,0,0);R.o[5].set(0,0,(o.nk||0)*.5);R.o[6].set(0,sl*4.5,(o.nk||0)*.5);nuQ(R.l[7],Math.max(0,o.jaw)*.50,0,0);nuFK(R,4,8);
  // 尾：遅れて付いてくる。眠るときは体に巻く
  const cb=nuC(o.cr[1],0,1);o.tw+=(o.yr*3.-o.tw)*(1-Math.exp(-dt*.8));for(let k=0;k<4;k++){const a=ph-1.-k*.75,y=Math.sin(a)*.085*w+Math.sin(time*.33+k*.8)*.03*(1-cb)-o.tw*.35+cb*o.side_*-.52,x=[-.02+pit*-.8+cb*.40,.02+cb*.02,.03-cb*.03,-.02+cb*-.10][k]+Math.sin(time*.27-k)*.02*(1-cb)+(o.ro2||0)*[-.16,-.10,.04,.10][k];nuQ(R.l[8+k],x,y,0);}
  nuFK(R,8,12);
  // 肩甲骨：体重の乗った側が持ち上がる
  for(const f of o.F)if(f.f){const i=ix['sc'+f.s],p=((o.ph-f.p)%1+1)%1,st=p<duty?Math.sin(p/duty*3.1416):0,fw=p<duty?1-2*p/duty:-Math.cos((p-duty)/(1-duty)*3.1416);R.o[i].set(0,(st*3.6-1.2)*w+hw*3,fw*3.5*w);nuQ(R.l[i],-fw*.06*w,0,0);const P=R.par[i];R.w[i].copy(R.w[P]).multiply(R.l[i]);R.p[i].copy(R.c[i]).sub(R.c[P]).add(R.o[i]).applyQuaternion(R.w[P]).add(R.p[P]);}
  const s=Math.sin(o.yaw),c=Math.cos(o.yaw);for(const f of o.F){const x=f.w.x-o.pos.x,z=f.w.z-o.pos.z,L=f.L||(f.L={d:nuVec(0,0,0),q:new THREE.Quaternion(),pole:nuVec(0,0,0)});L.d.set(x*c-z*s,f.cy+f.gy+f.lift+f.hmY,x*s+z*c);nuQ(L.q,0,f.y-o.yaw);L.h=f.h;L.t=f.t;const q=nuC(o.cr[f.f?0:1],0,1);
    if(f.f)L.pole.set(f.x*nuL(.34,.42,q),nuL(-.12,.30,q),-1);else L.pole.set(f.x*nuL(.42,.62,q),nuL(-.05,.34,q),1);nuLeg(R,f.s,f.f,L);}
  nuPack(R);if(o.tor)nuToriiStep(o);o.g.position.copy(o.pos);o.g.rotation.y=o.yaw;o.g.updateMatrix();o.g.updateMatrixWorld(true);
  // まばたき：体の目は、それぞれ勝手な時に。頭の目は、いつもそろって（0 番に合わせる。片方だけ閉じると、ウインクに見える）。o.nb の間は、頭は勝手にまばたきしない。o.bk<1 で、全部いっしょに閉じる（返事）
  let hx=1;for(let i=0;i<o.blink.length;i++){const b=o.blink[i],hd=o.h.eyes[i][10]&&i;if(!hd){b.t-=dt;if(!i&&o.nb)b.t=Math.max(b.t,1.5);if(b.t<0&&b.k<=0){b.k=1;b.t=4+nuH(i*3.3+time)*11;}if(b.k>0)b.k-=dt*(b.sp||2.6);}const x=hd?hx:b.k>0?Math.abs(b.k*2-1):1;if(!i)hx=x;const all=o.bk!=null?o.bk:1;b.g+=((b.on?1:0)-b.g)*(1-Math.exp(-dt*(b.on?2.2:3)));o.eo[i]=Math.min(nuS(0,1,x),all)*b.g*o.open;}
  o.eo[95]=(1.5*Math.max(0,o.roar)+.6*Math.max(0,o.jaw))*(o.gl===undefined?1:o.gl); // のどの奥の灯り
  const U=NU.K;U.time.value=time;U.sway.value.set(Math.cos(o.yaw)*.7+.3,-Math.sin(o.yaw)*.7+.2,.10+.55*Math.min(1,Math.abs(o.hv[0])*.10+Math.abs(o.hv[1])*.08)+o.shake*2.4,o.shake>.1?9.:3.1);
}
// 時刻と値の表。{wk:[[秒,値],…],…}、ev:[[秒,関数],…]。nuStep の前に毎コマ呼ぶ
function nuPlay(o,k){o.tr=Object.assign(o.tr||{},Object.fromEntries(Object.entries(k).filter(q=>q[0]!=='ev').map(q=>[q[0],{t:0,k:q[1]}])));if(k.ev)o.evq=(o.evq||[]).concat(k.ev.map(q=>({t:q[0],f:q[1]})));}
function nuTrack(o,dt){for(const n in o.tr||{}){const q=o.tr[n],k=q.k;q.t+=dt;let v=k[0][1];for(let i=0;i<k.length;i++){if(q.t>=k[i][0]){v=k[i][1];if(i+1<k.length)v=nuL(k[i][1],k[i+1][1],nuS(k[i][0],k[i+1][0],q.t));}}if(q.t>=k[0][0])o[n]=v;if(q.t>k[k.length-1][0])delete o.tr[n];}
  if(o.evq){for(const e of o.evq)e.t-=dt;const d=o.evq.filter(e=>e.t<=0);o.evq=o.evq.filter(e=>e.t>0);for(const e of d)e.f(o);}}
const nuPaw=(i,rt,rh)=>o=>{const f=o.F[i];f.a.copy(f.w);f.rise=0;f.rt=rt;f.rh=rh;};
function nuEyesOn(o,on,head){o.h.eyes.forEach((e,i)=>{if(head==null||!!e[10]===head)o.blink[i].on=on;});}
function nuBlink(o,n,t,s=1){const k=[[0,1]];for(let i=0;i<n;i++){const a=(t||0)+i*1.5*s;k.push([a,1],[a+.34*s,0],[a+.52*s,0],[a+1.05*s,1]);}nuPlay(o,{bk:k});} // 全部の目で、いっしょに n 回。s を大きくすると、ゆっくり
function nuSleep(o,x,z,yaw,side){nuPlace(o,x,z,yaw,1);o.ph=0;o.goal=[1,1];o.side_=side||1;o.wk=0;o.roar=o.jaw=o.shake=o.ly=o.lp=o.tw=0;o.bk=1;o.look=null;o.tr={};o.evq=null;o.st='sleep';nuEyesOn(o,1,false);nuEyesOn(o,0,true);for(let i=0;i<o.blink.length;i++)o.blink[i].g=o.blink[i].on;}
// 起き上がる（約 17 秒）：そろってまばたき 2 回 → 顔の目が開き、首をもたげる → 手をつく → 前、後ろの順に立つ → 体をゆする → ほえる
function nuWake(o){o.st='wake';nuBlink(o,2,.2);nuPlay(o,{wk:[[3.6,0],[7,1]],shake:[[0,0],[3.4,0],[4.4,.10],[9,.14],[11,.05],[13.4,.02],[14.0,.9],[14.9,.8],[15.8,0]],ev:[[3.4,o=>nuEyesOn(o,1,true)],[5.2,nuPaw(1,2.0,13)],[7.0,nuPaw(3,2.0,13)],[7.2,o=>{o.goal=[0,o.goal[1]];}],[9.2,nuPaw(0,1.8,8)],[10.6,nuPaw(2,1.8,8)],[10.2,o=>{o.goal=[0,0];}],[16.4,nuRoar],[22,o=>{o.st='stand';}]]});}
function nuRoar(o){nuPlay(o,{roar:[[0,0],[.9,-.35],[2.0,1],[4.6,.92],[6.2,0]],jaw:[[0,0],[1.1,.05],[1.9,1],[4.4,.9],[5.6,0]],shake:[[1.8,0],[2.2,.16],[4.4,.13],[5.2,0]]});o.on&&o.on('roar');}
// ---- 額の上の、古い鳥居。人がまだ山を「ヌシ」と呼んで、まつっていたころの物。頭の骨といっしょに動く
const NU_TR={x:.2,y:96.4,z:104.4,b:[6,5,0,0],w:[.89,.11,0,0]}; // 場所（立った姿の座標）と、骨の重み
function nuTorii(){const P=[],N=[],C=[],I=[];let sd=5;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,V=(x,y,z,n,c)=>{const k=.80+.36*rn(),m=nuC((n[1]-.45)*1.5,0,1)*(.35+.65*rn());P.push(x,y,z);N.push(...n);C.push(nuL(c[0]*k,.085,m),nuL(c[1]*k,.125,m),nuL(c[2]*k,.045,m));return P.length/3-1;}; // 上を向いた面には苔
  const RD=[.56,.112,.062],BK=[.055,.052,.05],GR=[.17,.145,.125],ST=[.55,.45,.27],W=[.74,.73,.68];
  // 柱：下は太く、すこし内へ倒す。根もとは黒く、雨ざらしの所は灰色
  for(const s of [1,-1]){const Y=[-7,.0,.95,.96,2.2,4,5.6,7.0],n=11,o=P.length/3;Y.forEach((y,j)=>{const t=nuC(y/7,0,1),x=s*(3.35-.30*t),q=j<3?.60:.46-.07*t,c=j<3?BK:[0,1,2].map(k=>nuL(GR[k],RD[k],nuC((y-.6)/2.4,.15,1)));for(let i=0;i<=n;i++){const a=i/n*6.28319;V(x+Math.cos(a)*q,y,Math.sin(a)*q,[Math.cos(a),0,Math.sin(a)],c);}});for(let j=0;j<Y.length-1;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1);}}
  // 横木：点をつないだ角材。端へ行くほど反り上がる
  const bar=(L,y,h,d,up,c,cap,dz)=>{const K=12,q=[];for(let k=0;k<=K;k++){const t=k/K*2-1,x=t*L,e=y+up*t*t*Math.abs(t),D=d*.5,H=h*.5;q.push([[x+(cap?.18*t:0),e+H,D],[x,e-H,D*.86],[x,e-H,-D*.86],[x+(cap?.18*t:0),e+H,-D]]);}
    const F=[[0,1,[0,.1,1]],[1,2,[0,-1,0]],[2,3,[0,.1,-1]],[3,0,[0,1,0]]];for(const [a,b,n] of F)for(let k=0;k<K;k++){const o=[V(...q[k][a],n,c),V(...q[k][b],n,c),V(...q[k+1][a],n,c),V(...q[k+1][b],n,c)];I.push(o[0],o[1],o[2],o[2],o[1],o[3]);}
    for(const [k,s] of [[0,-1],[K,1]]){const n=[s,0,0],o=q[k].map(p=>V(...p,n,BK));s>0?I.push(o[0],o[1],o[2],o[0],o[2],o[3]):I.push(o[0],o[2],o[1],o[0],o[3],o[2]);}};
  bar(4.35,5.45,.58,.40,0,RD);bar(4.75,7.12,.52,.74,.42,RD);bar(5.35,7.66,.56,1.06,.62,BK,1);
  // 中の束と、額
  const box=(x,y,z,a,b,c,k)=>{for(const [n,u,v] of [[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]]]){const o=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j])=>V(x+(n[0]+u[0]*i+v[0]*j)*a,y+(n[1]+u[1]*i+v[1]*j)*b,z+(n[2]+u[2]*i+v[2]*j)*c,n,k));I.push(o[0],o[1],o[2],o[2],o[1],o[3]);}};
  box(0,6.3,0,.24,.62,.15,RD);box(0,6.25,.30,.50,.68,.05,BK);box(0,6.25,.36,.38,.55,.02,[.30,.24,.13]);
  // しめ縄：まん中が太く、たれている。紙の飾りは 4 枚
  const n=8,K=20,o=P.length/3,ry=t=>4.72-.62*(1-t*t),rr=t=>.13+.20*(1-t*t);for(let k=0;k<=K;k++){const t=k/K*2-1;for(let i=0;i<=n;i++){const a=i/n*6.28319,b=.80+.30*Math.sin(a*2+k*1.9),q=rr(t)*(.90+.12*Math.sin(a*2+k*1.9));V(t*3.05,ry(t)+Math.cos(a)*q,.50+Math.sin(a)*q,[0,Math.cos(a)*.44,Math.sin(a)],ST.map(x=>x*b));}}for(let k=0;k<K;k++)for(let i=0;i<n;i++){const a=o+k*(n+1)+i,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1);}
  for(const t of [-.66,-.24,.24,.66]){let y=ry(t)-rr(t)*.8,x=t*3.05;for(let j=0;j<4;j++){const u=(j&1?.13:-.13)+.04*j,a=x+u-.17,b=x+u+.17;for(const f of [1,-1]){const e=[V(a,y,.52,[0,0,f],W),V(b,y-.05,.52,[0,0,f],W),V(a,y-.42,.54,[0,0,f],W),V(b,y-.47,.54,[0,0,f],W)];f>0?I.push(e[0],e[2],e[1],e[1],e[2],e[3]):I.push(e[0],e[1],e[2],e[1],e[3],e[2]);}y-=.36;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,envMapIntensity:.8,emissive:0x180a07}));m.frustumCulled=false;m.receiveShadow=true;m.userData.L=new THREE.Matrix4().compose(nuVec(NU_TR.x,NU_TR.y,NU_TR.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(.03,.05,-.045)),nuVec(1.06,1.06,1.06));return m;}
function nuToriiStep(o){const B=o.R.nB.value,e=[0,0,0,0,0,0,0,0,0,0,0,0];NU_TR.b.forEach((b,j)=>{const w=NU_TR.w[j];if(w)for(let k=0;k<12;k++)e[k]+=B[b*12+k]*w;});o.tor.matrix.set(e[0],e[1],e[2],e[3],e[4],e[5],e[6],e[7],e[8],e[9],e[10],e[11],0,0,0,1).multiply(o.tor.userData.L);}
// ---- 組み立て
async function nuLoad(B,o){o=o||{};const p=o.phone?'p/':'',q=o.q||'',[buf,c,n,d,a]=await Promise.all([enBin(B+'nushi.bin'+q),fpTex(B+p+'nu_c.jpg'+q,8),fpTex(B+p+'nu_n.jpg'+q,4),fpTex(B+'nu_d.jpg'+q,4),nuTexA(B+'nu_a.webp'+q)]);farTex();d.wrapS=d.wrapT=THREE.RepeatWrapping;
  const {h,lod}=nuGeo(buf),T_=NU_TR;h.trees=h.trees.filter(t=>!(t[1]>110&&Math.hypot(t[0]-3,t[2]-26)<5.8)).filter(t=>t[1]<78||t[2]<96||!(Math.hypot(t[0]-T_.x,t[2]-T_.z)<9||Math.abs(t[0]-T_.x)<5.2&&t[2]>T_.z&&t[2]<131)); // 鳥居のまわりと、その前の木はどける
  const N=nuMake(h),U={nB:N.R.nB,nE:N.R.nE};N.h=h;N.side_=1;N.wk=0;N.lod=lod;const bm=nuBodyMat({c,n,d},U);N.dm=nuDepthMat(U);
  const mk=(g,m)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.receiveShadow=true;return x;};N.body=lod.map((g,i)=>{const x=mk(g,bm);x.visible=i===0;N.g.add(x);return x;});
  N.trees=nuTrees(h,U,FTX.tr);N.trees.receiveShadow=true;N.moss=nuMoss(h,U,a);N.eyes=nuEyes(h,Object.defineProperty(Object.assign({},U),'tD',{value:d,enumerable:false}));N.halo=nuHalo(h,U);N.tor=nuTorii();for(const x of [N.trees,N.moss,N.eyes,N.halo,N.tor])N.g.add(x);
  // 影だけを落とす粗い形。画面には描かない
  const s=N.sh=mk(lod[2],new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));s.receiveShadow=false;s.castShadow=true;s.customDepthMaterial=N.dm;s.onBeforeRender=()=>{s.geometry.drawRange.count=0;};s.onAfterRender=()=>{s.geometry.drawRange.count=Infinity;};N.g.add(s);
  N.g.traverse(x=>{x.matrixAutoUpdate=false;});NU.o=N;NU.ld=2;return N;}
