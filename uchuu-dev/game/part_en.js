// ---- 敵の新しい模型：形（fp/en/*.bin）と絵を読み、脚の関節・触角・大あご・腹・羽・回転翼の動きを頂点の計算で付ける
const EN={ld:0,tex:[]};
// 形のファイルは gzip で縮めてある（配る側が縮めないので、読んだあとに自分で戻す）
async function enBin(u){const r=await fetch(u);if(!r.ok)throw new Error(u);const b=await r.arrayBuffer(),h=new Uint8Array(b,0,2);return h[0]===31&&h[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}
// 形：位置(16bit×4)・法線・接線・絵の座標・部位（番号、ひざから先、毛）。細かさ 4 段の面の並びは 1 本につながっている
function enGeo(buf){const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),v=h.v;let o=4+n;const S=h.s/32767,Q=new Int16Array(buf,o,v*4);o+=v*8;const N=new Int8Array(buf,o,v*4);o+=v*4;const T=new Int8Array(buf,o,v*4);o+=v*4;const U=new Uint16Array(buf,o,v*2);o+=v*4;const A=new Uint8Array(buf,o,v*4);o+=v*4;const I=h.i32?new Uint32Array(buf,o,h.i):new Uint16Array(buf,o,h.i);
  const P=new Float32Array(v*3);for(let i=0;i<v;i++)for(let c=0;c<3;c++)P[i*3+c]=Q[i*4+c]*S+h.c[c];const at={position:new THREE.BufferAttribute(P,3),normal:new THREE.BufferAttribute(N,4,true),tg:new THREE.BufferAttribute(T,4,true),uv:new THREE.BufferAttribute(U,2,true),aL:new THREE.BufferAttribute(A,4)};
  const bs=new THREE.Sphere(new THREE.Vector3(0,1.5,0),6),lod=h.lod.map(([a,c])=>{const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);let mx=0;for(let i=a;i<a+c;i++)if(I[i]>mx)mx=I[i];g.setIndex(new THREE.BufferAttribute(I.slice(a,a+c),1));g.boundingSphere=bs;g.userData.keep=true;return g;});return {h,lod};}
const EN_VS=`attribute vec4 tg,aL,aAnim;attribute float aGone;uniform vec4 eH[16],eK[16],eG[16],enS;varying vec3 vTg;varying vec2 vEn;
vec3 enR(vec3 v,vec3 a,float t){float c=cos(t),s=sin(t);return v*c+cross(a,v)*s+a*(dot(a,v)*(1.-c));}
vec3 enY(vec3 v,float t){float c=cos(t),s=sin(t);return vec3(c*v.x+s*v.z,v.y,c*v.z-s*v.x);}
void enPose(inout vec3 p,inout vec3 n,inout vec3 t){int i=int(aL.x+.5);if(i==0)return;vec4 H=eH[i],K=eK[i];float m=K.w,am=aAnim.y,y=0.,l=0.,k=0.,sd=H.x<0.?-1.:1.,ph=aAnim.x+H.w;vec2 d=K.xz-H.xz;d/=max(length(d),1e-4);vec3 A=vec3(-d.y,0.,d.x);
 if(m<1.5){if(mod(floor(aGone/exp2(float(i-1))+.01),2.)>.5){if(aL.w<.5)p=H.xyz;return;}
#ifdef EN_MECH
  l=sin(ph)*enS.x*am*aL.w*.01;A=vec3(-1.,0.,0.);k=-max(0.,cos(ph))*enS.y*am;if(aL.y>230.){vec3 a=eG[i].xyz;float w=(k-l)*.92;p=enR(p-a,A,w)+a;n=enR(n,A,w);t=enR(t,A,w);}
#else
  if(am<-1.5){float q=fract(H.w*3.7+float(i)*.37+aAnim.x);l=-.30+.25*q;k=1.25+.45*q;y=sd*(q-.5)*.5;}
  else if(am<0.){float e=-am,a=clamp(aAnim.x,0.,1.),b=clamp(aAnim.x-1.,0.,1.);y=sd*mix(mix(.5,.1,a),-.18,b)*e;l=-mix(mix(.5,-.10,a),.38,b)*e;k=-mix(mix(.30,-.45,a),.40,b)*e;}
  else{float f=fract(ph*.15915494),z,u;if(f<.56){z=1.-2.*f/.56;}else{u=(f-.56)/.44;z=-cos(3.14159*u);l=sin(3.14159*u);}l*=enS.y*am;k=l*1.25;vec4 G=eG[i];if(G.x!=0.){vec2 e=vec2(G.x,G.y+z*enS.x*am);y=atan(e.x*G.y-e.y*G.x,dot(e,G.xy));float q=clamp(length(e)/length(G.xy)-1.,-.4,.4);l+=G.z*q;k+=G.w*q;l-=am*enS.z*(sin(aAnim.x)*.030*(H.x+G.x)-sin(aAnim.x*2.+1.)*.018*(H.z+G.y)+abs(sin(aAnim.x))*.05)/length(G.xy);}}
#endif
 }else if(m<2.5){float q=aAnim.z+H.w,e=am<-1.5?0.:1.;y=sin(q*1.3)*.16*e;l=sin(q*1.9+1.)*.09*e-(1.-e)*.5;k=(sin(q*2.7)*.20+.05)*e+(1.-e)*.7;}
 else if(m<3.5)y=sd*fract(aAnim.w);
 else if(m<4.5){A=vec3(1.,0.,0.);l=K.x*floor(aAnim.w)*.01+sin(aAnim.x*2.+.6)*.035*max(am,0.)+sin(aAnim.z*1.1)*.018;}
 else if(m<5.5){y=aAnim.x*enS.z*K.x;}
 vec3 r=p;if(aL.y>127.&&k!=0.){r-=K.xyz;r=enR(r,A,-k)+K.xyz;n=enR(n,A,-k);t=enR(t,A,-k);}
 r-=H.xyz;if(l!=0.){r=enR(r,A,l);n=enR(n,A,l);t=enR(t,A,l);}if(y!=0.){r=enY(r,y);n=enY(n,y);t=enY(t,y);}p=r+H.xyz;}
`;
// 体は歩くと少し揺れるが、足先は地面に付けたままにする（l から揺れのぶんを引く。揺れの式は enSync の rx・rz・by と同じ）
// 足先が地面をすべらないようにする値：足先の向き（付け根から）と、脚を伸ばし縮みさせるときの、付け根とひざの曲げの割合
function enLegG(q){if(q&&q.a)return new THREE.Vector4(q.a[0],q.a[1],q.a[2],0);if(!q||q.m!==1||!q.f)return new THREE.Vector4();const H=q.h,K=q.k,F=q.f,x=F[0]-H[0],z=F[2]-H[2];let a=K[0]-H[0],b=K[2]-H[2];const n=Math.hypot(a,b);a/=n;b/=n;const r1=x*a+z*b,r2=(F[0]-K[0])*a+(F[2]-K[2])*b,c=r1/(H[1]-F[1]-(K[1]-F[1])*r1/r2);return new THREE.Vector4(x,z,c,c*r1/r2);}
function enUni(h,o){const a=[],b=[],c=[];for(let i=0;i<16;i++){const q=h.piv[i];a.push(q?new THREE.Vector4(q.h[0],q.h[1],q.h[2],q.ph):new THREE.Vector4());b.push(q?new THREE.Vector4(q.k[0],q.k[1],q.k[2],q.m):new THREE.Vector4());c.push(enLegG(q));}return {eH:{value:a},eK:{value:b},eG:{value:c},enS:{value:new THREE.Vector4(o.st||0,o.li||0,o.rot||o.w||0,9)}};}
function enVert(sh,U,nm){Object.assign(sh.uniforms,U);sh.vertexShader=EN_VS+sh.vertexShader.replace('#include <begin_vertex>',(nm?'':'vec3 enN=normal,enT=vec3(1.,0.,0.),enP=position;enPose(enP,enN,enT);enP-=enN*EN_IN;')+'vec3 transformed=enP;');
  if(nm)sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 enN=normal,enT=tg.xyz,enP=position;enPose(enP,enN,enT);\n#ifdef USE_INSTANCING\nif(aL.z>127.&&distance(cameraPosition,instanceMatrix[3].xyz)-length(instanceMatrix[0].xyz)*1.5>enS.w*(.45+.55*fract(sin(dot(tg.xyz,vec3(12.9,78.2,37.7)))*437.585)))enP=vec3(0.,1.5,0.);\n#endif\nvec3 objectNormal=enN;').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n{vec3 q=enT;\n#ifdef USE_INSTANCING\nq=mat3(instanceMatrix)*q;\n#endif\nvTg=normalMatrix*q;vEn=vec2(tg.w,aL.z);}');}
function enMat(t,h,o){o=o||{};const U=enUni(h,o),df={};if(o.mech)df.EN_MECH=1;
  const m=new THREE.MeshStandardMaterial({map:t.c,vertexColors:false,roughness:1,metalness:o.mech?1:0});t.c.encoding=THREE.sRGBEncoding;m.defines=Object.assign(m.defines||{},df);
  m.onBeforeCompile=sh=>{sh.uniforms.enN={value:t.n};sh.uniforms.enM={value:t.m};enVert(sh,U,true);
    sh.fragmentShader='uniform sampler2D enN,enM;varying vec3 vTg;varying vec2 vEn;vec3 enQ,enA;\n'+sh.fragmentShader
      .replace('#include <roughnessmap_fragment>','enQ=texture2D(enN,vUv).rgb;enA=texture2D(enM,vUv).rgb;\n#ifdef VRLIT\nfloat roughnessFactor=clamp(enQ.b,.06,1.);\n#else\nfloat roughnessFactor=clamp(enQ.b,.12,1.);\n#endif\n').replace('#include <metalnessmap_fragment>',o.mech?'float metalnessFactor=enA.g;':'float metalnessFactor=0.;')
      .replace('#include <emissivemap_fragment>',o.mech?'{float eb=max(enA.b-.24,0.)*1.32;totalEmissiveRadiance+=eb*eb*vec3(2.2,.10,.045);}':'')
      .replace('#include <normal_fragment_maps>','{vec3 n0=normal,t0=vTg-n0*dot(vTg,n0);t0=dot(t0,t0)>1e-6?normalize(t0):normalize(vec3(n0.y,-n0.x,.001));vec3 b0=cross(n0,t0)*(vEn.x<0.?-1.:1.);vec2 q=(enQ.xy*2.-1.004)*EN_NK;normal=normalize(t0*q.x+b0*q.y+n0*sqrt(max(.04,1.-dot(q,q))));}')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n{float ao=mix(1.,enA.r,.85);reflectedLight.directDiffuse*=mix(1.,enA.r,.35);\n#ifdef VRLIT\nreflectedLight.directDiffuse*=ao;\n#endif\nreflectedLight.directSpecular*=mix(1.,enA.r,.7);\n#ifndef EN_MECH\nfloat fz=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);fz*=fz;reflectedLight.directDiffuse*=1.+enA.g*fz*2.2;\n#endif\n#ifndef VRLIT\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(3.));\n#endif\n}')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n#ifndef VRLIT\nreflectedLight.indirectDiffuse*=enA.r;{float hz=clamp(1.+1.2*dot(reflect(-normalize(vViewPosition),normal),normalize(vNormal)),0.,1.);reflectedLight.indirectSpecular*=enA.r*hz*hz*mix(.75,.42,smoothstep(20.,70.,vViewPosition.z));}\n#endif\n');};
  m.defines.EN_NK='1.';m.customProgramCacheKey=()=>'en'+(o.mech?1:0);m.userData.en=U;
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dm.defines=Object.assign(dm.defines||{},df,{EN_IN:o.mech?'.035':'.018'}); // 影の形は少しやせさせる：粗い形の影が、細かい形の表面にしま模様で落ちないように
  dm.onBeforeCompile=sh=>enVert(sh,U,false);dm.customProgramCacheKey=()=>'enD'+(o.mech?1:0);return {m,dm,U};}
// ---- 種類ごとの値。st=歩幅の半分（歩く速さと足並みから決めた、足が地面をすべらない大きさ。ロボットは脚を振る角度）、li=足の上がり、rot=回転翼の速さ、R=体を囲む球、K=足並みの速さの倍率、w=歩くときの体の揺れ、n=同時に出る数
const ENS=[{k:'ANT',st:1.022,li:.42,R:5.4,K:1,w:1},{k:'SPIDER',st:.782,li:.42,R:5.2,K:1,w:1},{k:'WASP',st:.22,li:.22,R:3.9,K:1},{k:'BEETLE',st:.586,li:.36,R:5.2,K:1,w:1.3},{k:'DRONE',mech:1,rot:10,R:2.7,K:1},{k:'ROBOT',mech:1,st:.38,li:.62,R:6,K:.8},{k:'QUEEN',t:1,st:.776,li:.34,R:6.2,K:.45,n:8,w:.8}];
// 細かさを替える距離（体の大きさでならした m）と、段ごとの数の上限、影の数の上限。p=スマホと PC、v=VR
const END={p:[20,50,100],v:[12,30,66]},ENM={p:[12,40,110],v:[7,28,70]},ENH={p:90,v:40};
async function enLoad(){if(EN.ld)return;EN.ld=1;const B='fp/en/',P_=B+(QUEST||VR.on?'':'p/'),bin=k=>enBin(B+k+'.bin'),tex=async u=>{const [c,n,m]=await Promise.all([fpTex(u+'c.jpg',4),fpTex(u+'n.jpg',4),fpTex(u+'m.jpg',2)]);return {c,n,m};};
  try{const wt=fpTex(B+'WING.jpg',4),T=await Promise.all(ENS.map(async O=>{const [b,t,l]=await Promise.all([bin(O.k),O.t?null:tex(P_+O.k+'_'),O.mech?tex(B+O.k+'_l'):null]);return {b,t,l};}));T[6].t=T[0].t; // 女王の絵はアリと同じ物

    T.forEach((q,i)=>{const O=ENS[i],{h,lod}=enGeo(q.b),A=enMat(q.t,h,O),A2=q.l?enMat(q.l,h,O):A,n=O.n||MAXN[i],lo=q.l?h.meta.lo:9;EN.h[i]=h;EN.U.push(A.U);
      EN.L[i]=lod.map((g,l)=>{const m=enInst(g,l<lo?A.m:A2.m,l<3?Math.min(n,Math.max(ENM.p[l],ENM.v[l])):n);m.receiveShadow=true;m.customDepthMaterial=A.dm;return m;});
      const s=EN.S[i]=enInst(lod[2],EN.sm,Math.min(n,ENH.p));s.customDepthMaterial=A.dm;s.onBeforeRender=()=>{s.userData.n=s.count;s.count=0;};s.onAfterRender=()=>{s.count=s.userData.n;}; // 影だけを落とす形。画面には描かない
      for(const x of [O.t?null:q.t,q.l])if(x)EN.tex.push(x.c,x.n,x.m);});
    EN.W=enWings(await wt);EN.tex.push(EN.W[0].material.map);enLegs();EN.ld=2;if(VR.on){VKA.q.push(...EN.tex);enOn();}else{EN.wq=EN.tex.map(t=>()=>renderer.initTexture(t));for(let i=0;i<ENS.length;i++)EN.wq.push(()=>enPeek([...EN.L[i],EN.S[i],...(i===2?EN.W:[])]));EN.wq.push(enOn);}
  }catch(e){EN.ld=3;console.warn('敵の模型を読めませんでした。前の形で続けます',e);}}
function enInst(g,mt,n){const h=new THREE.BufferGeometry(),dy=(a,k)=>new THREE.InstancedBufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage);for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(g.index);h.boundingSphere=g.boundingSphere;h.userData.keep=true;h.setAttribute('aAnim',dy(new Float32Array(n*4),4));h.setAttribute('aGone',dy(new Float32Array(n),1));
  const m=new THREE.InstancedMesh(h,mt,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=dy(new Float32Array(n*3).fill(1),3);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);return m;}
// 遊んでいる途中で初めて描くと、計算式と絵の用意で一瞬止まる。読み終えたら、1 コマに 1 つずつ、大きさ 0 で描いておく
function enPeek(L){for(const m of L){m.setMatrixAt(0,EN.z);m.instanceMatrix.needsUpdate=true;m.count=1;m.visible=true;if(m.material===EN.sm)m.castShadow=true;}EN.pk=L;}
function enWarm(){if(EN.pk){for(const m of EN.pk){m.count=0;m.visible=false;}EN.pk=null;}for(let i=G.state==='title'?1:4;i-->0&&EN.wq&&EN.wq.length&&!EN.pk;)EN.wq.shift()();} // 出撃したあとは急いで、敵が近づく前に切り替える
function enOn(){EN.ok=true;EN.wq=null;enHide();ENR.length=0;_lsOK=false;}
function enHide(){for(const m of [...meshes.flat(),...LODM,...VE.L.flat(),VE.wing])if(m){m.count=0;m.visible=false;}}
const SPHQ=[[0,2.15,1.45,1.35],[0,2.2,-2.45,2.15]],enSph=e=>e.type==='queen'&&EN.ok?SPHQ:SPH[e.def.mesh];
// 脚の付け根・ひざ・足先を、脚の当たり判定と、脚が取れる計算に渡す
function enLegs(){for(const i of [0,1,3]){const L=[];for(let k=1;k<9;k++){const q=EN.h[i].piv[k];if(q&&q.m===1&&q.f)L.push(q);}const u=meshes[i][0].geometry.userData;u.hips=L.map(q=>q.h);u.legs=L;}}
// ---- ハチの羽：付け根で上げ下げし、少し前の位置を薄く重ねて、速い羽ばたきのぶれに見せる
function enWings(t){t.encoding=THREE.LinearEncoding;const VSW=`attribute vec3 aW;attribute vec4 aAnim;attribute float aGone;varying float vWa;
vec3 enWg(vec3 p){float f=aAnim.y,w=aW.y,t=aAnim.x-aW.z*.34-w*.35,a=mix(-.16-w*.05,.16+sin(t)*.92,f),s=mix(1.18+w*.1,mix(.10,.52,w)+cos(t)*.16,f),q=cos(t)*.55*f,c,d;c=cos(q);d=sin(q);p=vec3(p.x,p.y*c-p.z*d,p.y*d+p.z*c);c=cos(s);d=sin(s);p=vec3(p.x*c+p.z*d,p.y,p.z*c-p.x*d);c=cos(a);d=sin(a);p=vec3(p.x*c-p.y*d,p.x*d+p.y*c,p.z);p.x*=aW.x;return p;}
`;const m=new THREE.MeshStandardMaterial({map:t,roughness:.34,metalness:0,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.vertexShader=VSW+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=enWg(position)+vec3(aW.x*mix(.50,.47,aW.y),mix(1.70,1.62,aW.y),mix(.24,-.10,aW.y));vWa=aAnim.y>.5?mix(.62,.26,min(1.,aW.z*.5)):(aW.z<.5?.9:0.);if(vWa<=0.)transformed=vec3(0.);');
    sh.fragmentShader='varying float vWa;\n'+sh.fragmentShader.replace('#include <map_fragment>','vec4 wq=texture2D(map,vUv);diffuseColor.rgb*=mix(vec3(.60,.33,.10)*(.65+.7*wq.b),vec3(.050,.022,.010),wq.r);diffuseColor.a*=clamp(wq.g*1.25,0.,1.)*vWa;')
      .replace('#include <normal_fragment_maps>','normal=normalize(normal*.35+(viewMatrix*vec4(0.,1.,0.,0.)).xyz);');};m.customProgramCacheKey=()=>'enW'; // 薄い膜なので、裏からも日が透ける：光は上から当たるものとして計算する
  return [[3,6,2],[1,2,1]].map(([G_,nu,nv])=>{const P=[],N=[],U=[],W=[],I=[];for(let g=G_-1;g>=0;g--)for(const w of [0,1])for(const s of [1,-1]){const o=P.length/3,L=w?1.8:2.6,C_=w?.66:.86;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv;P.push(u*L,Math.sin(v*Math.PI)*.05*u-(v-.25)*.05,-(v-.28)*C_);N.push(0,1,0);U.push(.012+u*.965,(w?.5:0)+(.05+v*.9)*.5);W.push(s,w,g);}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,c,b,b,c,d);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aW',new THREE.Float32BufferAttribute(W,3));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new V3(0,1.5,0),4);const q=enInst(g,m,G_>1?60:MAXN[2]);q.receiveShadow=false;return q;});}
// ---- 毎コマ：見えている敵を、距離ごとの細かさに分けて並べる（体の傾きは写実版と同じ式）
const _enF=new THREE.Frustum(),_enP=new M4(),_enB=new THREE.Sphere();
function enUp(m,n,vis){m.count=n;m.visible=vis&&n>0;if(!n)return;const up=(a,k)=>{a.updateRange.count=n*k;a.needsUpdate=true;},A=m.geometry.attributes;up(m.instanceMatrix,16);up(m.instanceColor,3);up(A.aAnim,4);up(A.aGone,1);}
function enSet(m,i,a0,a1,a2,a3,gone,r,g,b){_m2.toArray(m.instanceMatrix.array,i*16);const G_=m.geometry.attributes,A=G_.aAnim.array,c=m.instanceColor.array;i*=1;A[i*4]=a0;A[i*4+1]=a1;A[i*4+2]=a2;A[i*4+3]=a3;G_.aGone.array[i]=gone;c[i*3]=r;c[i*3+1]=g;c[i*3+2]=b;}
function enSync(time){const cp=camera.position,vr=VR.on,C=EN.c,H=EN.n,D=vr?END.v:END.p,cap=vr?ENM.v:ENM.p,hc=vr?ENH.v:ENH.p,kd=EN.kd;let sh=0,w0=0,w1=0;if(meshes[0][0].visible)enHide();
  _vd.set(0,0,-1).applyQuaternion(camera.quaternion);const yaw=Math.atan2(_vd.x,_vd.z),fx=Math.sin(yaw),fz=Math.cos(yaw),steep=Math.abs(_vd.y)>.72,q=vr?VRC.q*VRC.lod/24:1,far=vr?scene.fog.far+20:1e9,sr=vr?VL.dynR+4:(sun.shadow.camera.right||50)*1.1,sf=vr?VL.dynR*.55:sr*.5,sx=cp.x+fx*sf,sz=cp.z+fz*sf,cast=vr||meshes[0][0].castShadow&&sun.castShadow,disc=vr||!meshes[0][0].castShadow; // disc：足もとの丸い影。スマホと PC で本物の影が出るときは描かない（写実版と同じ）
  const zf=vr?1:Math.min(1,Math.tan(camera.fov*Math.PI/360)/.7);{const w=vr?15:clamp(renderer.domElement.height*.0155,5,20)/zf;for(const u of EN.U)u.enS.value.w=w;} // zf：のぞいて画角が狭いときは、そのぶん近くにいるものとして細かさを選ぶ
  if(!vr){camera.updateMatrixWorld();_enF.setFromProjectionMatrix(_enP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));}
  for(const c of C)c.fill(0);H.fill(0);const ka=1-Math.exp(-clamp(time-(EN.t||0),0,.1)*14);EN.t=time;
  for(const e of enemies){if(e.hidden)continue;const mi=e.def.mesh,k=e.type==='queen'?6:mi,O=ENS[k],s=e.s,R=O.R*s,dx=e.pos.x-cp.x,dz=e.pos.z-cp.z,d=Math.sqrt(dx*dx+dz*dz),S=EN.S[k];
    const inS=cast&&H[k]<Math.min(hc,S.instanceMatrix.count)&&!(vr&&e.def.fly)&&Math.hypot(e.pos.x-sx,e.pos.z-sz)<sr+(vr?0:R*.6);let vis=d<far;
    if(vis){if(vr)vis=steep||d<R||dx*fx+dz*fz>d*.34-R*.6;else{const p=e.cq?e.cp:e.pos;_enB.center.set(p.x,p.y+(e.cq?0:1.6*s),p.z);_enB.radius=R;vis=_enF.intersectsSphere(_enB);}}
    if(!vis&&!inS)continue;const g2=(e.gait||0)*O.K;
    // 脚の動き（a0=足並み、a1=大きさ）、あごの開き（jw）、腹の曲がり（cu）
    const ph=e.phase||0,idle=time+ph*9;let a0=g2+ph,a1,jw=.08+.07*Math.max(0,Math.sin(idle*1.7)),cu=0;
    if(e.dead){a0=ph;a1=e.def.mech?0:-2;jw=.34;cu=k===2?.5:.12;}
    else if(e.type==='spider'&&e.je>.02&&!(e.down>0)&&!(e.wwind>0)){a0=e.jp;a1=-e.je;}
    else{a1=e.down>0?1.4:(e.jwind>0||e.hopW>0)?0:e.wwind>0?1.2:e.bwind>0?.9:k===2?.7:k===4?1:(e.climb||e.charging>0?1:Math.min(1,e.moving*1.4));if(k===2)a0=time*2.6+ph;else if(e.type==='acid')a1*=.8;
      if(e.grab)jw=.22+Math.sin(time*16)*.07;else if(e.bwind>0)jw=.12+.62*Math.sin((1-e.bwind/BITE_WIND)*Math.PI*.5);else if(e.wind>0&&mi===0){const u=1-e.wind/ACID_WIND;jw=.1+.5*u;cu=.55*u;}else if(e.qwind>0){jw=.55;cu=.3;}else if(e.lunge>0){jw=e.type==='ant'?.02:.5;cu=mi===0&&e.type!=='ant'?Math.min(.5,e.lunge*1.2):0;}
      if(k===1&&e.wwind>0)cu=1-e.wwind/WEB_WIND;if(k===2)cu=(e.curl||0)*.75;}
    if(a1>=0){const t=e.ea;a1=e.ea=t>=0?t+(a1-t)*ka:a1;}else e.ea=-1; // 足並みの大きさは急に変えない（脚が飛んで見えないように）
    if(e.cq){_q.copy(e.cq);_p.copy(e.cp);}
    else{const w=(e.dead||e.def.fly)?0:Math.max(0,a1);let rx=0,rz=0,by=0;
      if(mi===5){by=-2.64*(1-Math.cos(O.st*w*Math.sin(a0)));rz=Math.cos(a0)*.035*w;rx=Math.sin(a0*2)*.012*w;} // ロボット：足が前後に開くと腰が下がり、支える脚の側へ傾く
      else if(w>0){const u=O.w*w;rx=Math.sin(a0*2+1)*.018*u;rz=Math.sin(a0)*.030*u;by=Math.abs(Math.sin(a0))*.05*u;}
      _e.set(e.pitch-(e.rec||0)*.32+(e.vp||0)+rx,e.yaw,e.roll+rz,'YXZ');_q.setFromEuler(_e);_p.set(e.pos.x,e.pos.y+1.2*s+(e.def.fly?0:tumLift(e)*s)+by*s,e.pos.z);}
    {const c=e.crouch||0;if(c>.01){_p.y-=c*.42*s;_s.set(s*(1+.07*c),s*(1-.24*c),s*(1+.07*c));}else _s.setScalar(s);if(e.jst>.02){const t=e.jst;_s.x*=1-.035*t;_s.y*=1-.035*t;_s.z*=1+.09*t;}}
    _m.compose(_p,_q,_s);_m2.copy(_m).multiply(TL);
    const a3=Math.round(clamp(cu,0,3)*100)+clamp(jw,0,.98),t=e.tint||e.def.tint,z=(e.dead?.55:1)*(.93+.14*((ph*7.31)%1)),r=t[0]*z,g=t[1]*z,b=t[2]*z,go=e.gone||0;
    if(inS)enSet(S,H[k]++,a0,a1,idle,a3,go,1,1,1);
    if(vis){const L=EN.L[k],c=C[k],dd=d*zf/Math.max(1,s*.8)*(e.dead?1.35:1);let l=dd<D[0]*q*kd[0]?0:dd<D[1]*q*kd[1]?1:dd<D[2]*q*kd[2]?2:3;while(l<3&&c[l]>=Math.min(cap[l],L[l].instanceMatrix.count)){EN.ov[l]=1;l++;}const m=L[l],i=c[l];if(i<m.instanceMatrix.count){c[l]++;enSet(m,i,a0,a1,idle,a3,go,r,g,b);
        if(k===2){const n=dd<D[1]*q&&w0<EN.W[0].instanceMatrix.count,f=e.dead?0:1,y=e.dead?.5:1;enSet(EN.W[n?0:1],n?w0++:w1++,time*e.def.legSpeed*1.15+ph*9,f,0,0,0,y,y,y);}}}
    if(disc&&(vis||!vr)&&!(vr&&inS)&&sh<(vr?200:600)&&(!vr||d<90)&&!(e.dead&&e.deathT<.8)){const h=e.pos.y-e.floor;if(h<25&&!e.climb){_p.set(e.pos.x,e.floor+(vr?.06:.04),e.pos.z);_s.setScalar(e.r*1.15*(1-h/30));_q.identity();_m.compose(_p,_q,_s);shadowMesh.setMatrixAt(sh++,_m);}}}
  // 近い段の数が上限を超えたら、その段の距離を少しずつ縮める（手前の敵が粗くならないように）
  for(let l=0;l<3;l++){kd[l]=EN.ov[l]?Math.max(.35,kd[l]*.94):Math.min(1,kd[l]*1.02);EN.ov[l]=0;}
  for(let k=0;k<ENS.length;k++){for(let l=0;l<4;l++)enUp(EN.L[k][l],C[k][l],true);EN.S[k].castShadow=!vr;enUp(EN.S[k],H[k],!vr);}enUp(EN.W[0],w0,true);enUp(EN.W[1],w1,true);
  shadowMesh.count=sh;shadowMesh.visible=sh>0;shadowMesh.instanceMatrix.needsUpdate=sh>0;}
EN.L=[];EN.S=[];EN.U=[];EN.h=[];EN.W=[];EN.wq=null;EN.pk=null;EN.ok=false;EN.c=ENS.map(()=>[0,0,0,0]);EN.n=ENS.map(()=>0);EN.kd=[1,1,1];EN.ov=[0,0,0];EN.z=new M4().makeScale(0,0,0);EN.sm=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
(function enGo(n){const r=document.body.classList.contains('ready');r&&(document.readyState==='complete'||n>60)?enLoad():setTimeout(enGo,150,n+(r?1:0));})(0); // 起動が全部すんでから読む（途中で読むと、その分だけ起動が遅れる）。それより早く出撃したら、そのとき読む
