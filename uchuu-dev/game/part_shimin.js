// ================= 避難する人たち（市民） =================
// 形は fp/hito/shimin.bin（作り方は asset/hito/shimin/README.md）。隊員と同じ服のしわの絵（fuku_n）を使い、色は 1 人ずつ変える
// 本人の決まり（人の顔はある程度覆い、目は見せない）に合わせて、全員が布のマスクをかけ、目もとは前髪・ぼうし・フード・色の付いためがねのかげに入れる
// 骨は使わない。頂点の計算で、足首 → ひざ → 股、ひじ → 肩、頭、胸の順に、前後へ曲げる。まとめて描くので、何百人いても、描画は細かさごとに 1 回
// 1 人ずつの値：i0 場所と向き、i1 左右の股とひざ、i2 左右の肩とひじ、i3 胸の前かがみ・ねじれ・頭の向き・うつむき、i4 部品の印・色 2 つ・大きさ
const SM={ok:0,ld:null,L:null,sh:null,fl:null,cap:[14,56,260],shN:26,n:[0,0,0],ns:0,nf:0,vs:0,MS:[]};
// 部品の印（shimin.py の PART と同じ）
const SMP={hairS:2,hairL:4,cap:8,knit:16,hood:32,coat:64,pack:128,tote:256,megane:512,cart:1024,stroller:2048};
// 色：上着 16、ズボン 8、ぼうし 8、かばん 8、髪 6、肌 4、マスク 4、くつ 4、金物・めがね 2、えり巻き 4。くすんだ色だけ
const SMC=(()=>{const h=`3a4048 23272d 5b5a4a 7d745f 4a4f53 39473f 55443a 5a3236 a39d90 6b6a5c 435263 1b1d21 8b8478 4d3f4f 73604a 2f3b4e
 3c4c68 262f44 1d1f23 383b40 6c6350 4b3f35 5a5f64 2a3240
 2b3446 1f2226 5c5548 463a33 5e2f2f 3f4a42 767a7c 30343a
 4a2f26 24282e 3b4238 5b4a35 2c3550 54292b 6b6964 1f2124
 14110f 1a1512 2b1f18 3c2b1f 6f6c68 b5b1aa
 c79a80 b98a70 a97c62 d3a88e
 d9dcde b9ccd8 c3c3c0 2c2e31
 222326 8c8a86 3e2f26 4c5057
 8d9094 1a1918
 6d6a66 8a7f6e 434a55 5b3b3b`.trim().split(/\s+/).map(x=>x.padStart(6,'0'));const a=new Float32Array(h.length*3);h.forEach((c,i)=>{const n=parseInt(c,16);[n>>16,n>>8&255,n&255].forEach((v,k)=>{v/=255;a[i*3+k]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});});return a;})();
const SM_V=(P,o)=>`attribute vec4 aJ,aK,aR,i0,i1,i2,i3,i4;${o?'attribute vec4 aN;varying vec4 vSm;varying vec3 vSu;uniform vec3 smC[64];':''}
vec2 smR(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(c*q.x+s*q.y,c*q.y-s*q.x);}
vec3 smN_;vec3 smPos(vec3 p,vec3 n){
 float pt=floor(aR.z+.5);if(pt>.5&&mod(floor(i4.x/exp2(pt)+.001),2.)<.5){smN_=vec3(0.,1.,0.);return vec3(0.,-60.,0.)+i0.xyz;}
 float l=p.x>0.?1.:0.,lg=aJ.x>aJ.y?1.:0.,h=i1.x*aJ.x+i1.y*aJ.y,hh=mix(i1.y,i1.x,lg),k=mix(i1.w,i1.z,lg);
 float a=-.45*(hh-k)*aJ.w;k*=-aJ.z;
 p.yz=smR(p.yz-vec2(${P.ankle[1]},${P.ankle[2]}),a)+vec2(${P.ankle[1]},${P.ankle[2]});n.yz=smR(n.yz,a);
 p.yz=smR(p.yz-vec2(${P.knee[1]},${P.knee[2]}),k)+vec2(${P.knee[1]},${P.knee[2]});n.yz=smR(n.yz,k);
 float dw=clamp((${P.el[1]}-p.y)*3.2,0.,1.)*aK.z*smoothstep(1.1,1.95,mix(i2.y,i2.x,l));
 a=mix(i2.w,i2.z,l)*aK.z;p.yz=smR(p.yz-vec2(${P.el[1]},${P.el[2]}),a)+vec2(${P.el[1]},${P.el[2]});n.yz=smR(n.yz,a);
 a=mix(i2.y,i2.x,l)*aK.y;p.yz=smR(p.yz-vec2(${P.sh[1]},${P.sh[2]}),a)+vec2(${P.sh[1]},${P.sh[2]});n.yz=smR(n.yz,a);
 p.x*=1.-.80*dw;
 {float cs=max(0.,1.-i4.w),q=1.+cs*.62*aK.w;vec3 c=vec3(0.,${P.neck[1]},${P.neck[2]});p=(p-c)*q+c;a=-i3.w*aK.w;p.yz=smR(p.yz-c.yz,a)+c.yz;n.yz=smR(n.yz,a);a=i3.z*aK.w;p.zx=smR(p.zx-c.zx,-a)+c.zx;n.zx=smR(n.zx,-a);}
 a=i3.y*aK.x;p.zx=smR(p.zx,-a);n.zx=smR(n.zx,-a);
 a=-i3.x*aK.x;p.yz=smR(p.yz-vec2(${P.sp[1]},${P.sp[2]}),a)+vec2(${P.sp[1]},${P.sp[2]});n.yz=smR(n.yz,a);
 p.yz=smR(p.yz-vec2(${P.hip[1]},${P.hip[2]}),h)+vec2(${P.hip[1]},${P.hip[2]});n.yz=smR(n.yz,h);
 {float g=fract(i4.y*.0837+i4.z*.0211),w=.90+.20*g,f=1.-.13*step(.5,fract(i4.z*.5))*aK.x*(1.-aK.w);p.x*=w*f;p.z*=.5+.5*w;}
 a=-i0.w;p.zx=smR(p.zx,a);n.zx=smR(n.zx,a);smN_=n;return p*i4.w+i0.xyz;}
`;
const SM_COL=`{float r=floor(aR.y+.5),t=i4.y,b=i4.z,k=0.,f=.84+.30*fract(i4.y*.317+i4.z*.071);
 if(r<.5){k=46.+mod(floor(b/256.),4.);f=1.;}else if(r<1.5){k=50.+mod(floor(b/1024.),4.);f=1.;}else if(r<2.5)k=mod(t,16.);else if(r<3.5)k=16.+mod(floor(t/16.),8.);else if(r<4.5)k=54.+mod(floor(b/4096.),4.);
 else if(r<5.5){k=40.+mod(floor(b/32.),8.);f=1.;}else if(r<6.5)k=24.+mod(floor(t/128.),8.);else if(r<7.5)k=32.+mod(floor(b/4.),8.);else if(r<8.5){k=59.;f=1.;}else if(r<9.5)k=60.+mod(floor(b/16384.),4.);else k=58.;
 vSm=vec4(smC[int(k+.5)]*f,aR.x/255.);vSu=vec3(uv,aN.w);}`;
function smMat(P,nt){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.smC={value:SM.C};sh.uniforms.smT={value:nt};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SM_V(P,1)).replace('#include <beginnormal_vertex>','vec3 smQ=smPos(position,aN.xyz),objectNormal=smN_;').replace('#include <begin_vertex>','vec3 transformed=smQ;\n'+SM_COL);
    sh.fragmentShader='uniform sampler2D smT;varying vec4 vSm;varying vec3 vSu;vec3 smQ;\n'+sh.fragmentShader
      .replace('#include <map_fragment>','smQ=texture2D(smT,vSu.xy).rgb;{vec2 q=(smQ.rg*2.-1.004)*vSu.z;diffuseColor.rgb=vSm.rgb*(1.-.55*min(1.,dot(q,q)*3.))*(gl_FrontFacing?1.:.3);}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.86,clamp(smQ.b*1.1,.5,1.),vSu.z);')
      .replace('#include <normal_fragment_maps>','{vec2 q=(smQ.rg*2.-1.004)*vSu.z*(gl_FrontFacing?1.:-1.);vec3 e=-vViewPosition,q0=dFdx(e),q1=dFdy(e);vec2 s0=dFdx(vSu.xy),s1=dFdy(vSu.xy);vec3 a=cross(q1,normal),b=cross(normal,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),s=d<1e-16?0.:inversesqrt(d);normal=normalize(T*(q.x*s)+B*(q.y*s)+normal*sqrt(max(.04,1.-dot(q,q))));}')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n#ifdef VRLIT\nreflectedLight.directDiffuse*=mix(1.,vSm.a,.75);reflectedLight.directSpecular*=vSm.a;\n#else\nreflectedLight.directDiffuse*=mix(1.,vSm.a,.30);reflectedLight.directSpecular*=vSm.a*.6;\n#endif\n')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n#ifndef VRLIT\nreflectedLight.indirectDiffuse*=vSm.a;reflectedLight.indirectSpecular*=vSm.a*vSm.a*.6;\n#endif\n');};
  m.customProgramCacheKey=()=>'shimin';return m;}
function smGeo(buf){const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,at=(a,s,z)=>new THREE.BufferAttribute(a,s,z);
  return {h,L:h.lod.map((B,l)=>{const v=h.v[l],A=(k,T)=>new T(buf.slice(o+B[k][0],o+B[k][0]+B[k][1]*T.BYTES_PER_ELEMENT)),q=A('p',Int16Array),p=new Float32Array(v*3),S=h.s/32767;for(let i=0;i<v;i++)for(let c=0;c<3;c++)p[i*3+c]=q[i*4+c]*S;const N=A('n',Int8Array);
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',at(p,3));g.setAttribute('aN',at(N,4,true));g.setAttribute('uv',at(A('u',Uint16Array),2,true));g.setAttribute('aJ',at(A('j',Uint8Array),4,true));g.setAttribute('aK',at(A('k',Uint8Array),4,true));g.setAttribute('aR',at(A('a',Uint8Array),4));g.setIndex(at(A('i',Uint16Array),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);return g;})};}
function smInst(g,n){const A=[];for(let k=0;k<5;k++){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('i'+k,a);A.push(a);}return A;}
// 読みこみ。読めないときは null（人の列は出ない。作戦は進む）
function smLoad(){return SM.ld||(SM.ld=(async()=>{const [D]=await Promise.all([enBin('fp/hito/shimin.bin').then(smGeo),htLoad()]);let nt=HT.T&&HT.T[1];if(!nt)nt=await fpTex('fp/hito/fuku_n.jpg',4);SM.D=D;SM.nt=nt;SM.ok=1;return SM;})().catch(e=>{console.warn('避難する人の形を読めませんでした',e);return null;}));}
// 場面に出す（出撃ごとに 1 回）
function smStart(){if(!SM.ok)return false;if(SM.L&&SM.L[0].m.parent===scene)return true;const D=SM.D,P=D.h.piv;SM.C=SM.C||Array.from({length:64},(_,i)=>new THREE.Vector3(SMC[i*3]||0,SMC[i*3+1]||0,SMC[i*3+2]||0));
  const mt=SM.mt||(SM.mt=smMat(P,SM.nt));if(!SM.dm){const d=SM.dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});d.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SM_V(P,0)).replace('#include <begin_vertex>','vec3 transformed=smPos(position,vec3(0.,1.,0.));');};d.customProgramCacheKey=()=>'shiminD';}
  const mk=(g,n,mat)=>{const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.receiveShadow=true;m.visible=false;m.name='shimin';m.raycast=()=>{};m.userData.keep=true;scene.add(m);return {m,A:smInst(g,n),N:n,n:0};};
  const cl=g=>{const q=new THREE.InstancedBufferGeometry();for(const k in g.attributes)if(!/^i\d$/.test(k))q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.boundingSphere=g.boundingSphere;return q;};
  SM.L=D.L.map((g,l)=>mk(cl(g),SM.cap[l],mt));
  const s=SM.sh=mk(cl(D.L[2]),SM.shN,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));s.m.receiveShadow=false;s.m.castShadow=true;s.m.customDepthMaterial=SM.dm;s.m.onBeforeRender=()=>{s.q=s.m.geometry.drawRange.count;s.m.geometry.drawRange.count=0;};s.m.onAfterRender=()=>{s.m.geometry.drawRange.count=s.q;};
  // 足もとの暗さ
  const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const f=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,vertexShader:'varying vec2 v;void main(){v=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=dot(v,v);if(d>1.)discard;gl_FragColor=vec4(0.,0.,0.,.52*(1.-d)*(1.-d));}'}),SM.cap[2]);
  f.instanceMatrix.setUsage(THREE.DynamicDrawUsage);f.frustumCulled=false;f.matrixAutoUpdate=false;f.renderOrder=5;f.count=0;f.visible=false;f.name='shiminFl';f.raycast=()=>{};scene.add(f);SM.fl=f;return true;}
// 1 人の値を作る。i は番号（同じ番号なら、どの画面でも同じ人）。k：0 大人、1 子供
function smNew(i,k){const R=mulberry32(i*6151+977),r=()=>R(),q={i,x:0,y:0,z:0,yaw:0,ph:r(),v:0,pz:0,cr:0,bow:0,lk:0,lkT:0,lkN:r()*4,hp:0,hg:0,ch:null,pa:null,vis:0,l:9,hy:0,sc:1,bits:0,c1:0,c2:0,lean:0,arm:0,ho:0,dx:0,dz:0,off:0,rk:0,t:r()*9,
    a:new Float32Array(12)};
  const old=!k&&r()<.24,wo=r()<.5;q.sc=k?.60+.20*r():(wo?.915:.985)+(r()-.5)*.09-(old?.03:0);let b=wo||(k&&r()<.5)?(r()<.72?SMP.hairL:SMP.hairS):SMP.hairS;const h=r();
  if(h<.20)b|=SMP.cap;else if(h<.38)b|=SMP.knit;else if(h<.56){b=SMP.hairS|SMP.hood;}
  if(!k&&r()<.36)b|=SMP.coat;if(r()<(k?.55:.50))b|=SMP.pack;else if(!k&&r()<.45)b|=SMP.tote;if(!k&&r()<(h>=.56?.45:.16))b|=SMP.megane;
  if(!k){const c=r();if(c<.13)b|=SMP.cart;else if(c<.18){b|=SMP.stroller;b&=~SMP.pack;}}
  q.bits=b;q.lean=old?.20+.16*r():.02+.06*r();q.old=old?1:0;q.arm=b&SMP.stroller?3:b&SMP.cart?2:b&SMP.pack&&r()<.5?1:b&SMP.tote&&r()<.5?4:0;
  // 色：髪は、年よりなら白っぽく。c1＝上着 16・ズボン 8・ぼうし 8、c2＝体つき 1 bit・予備 1 bit・かばん 8・髪 8・肌 4・マスク 4・くつ 4・えり巻き 4
  const n=m=>r()*m|0;q.c1=n(16)+16*n(8)+128*n(8);q.c2=(wo?1:0)+2*n(2)+4*n(8)+32*(old?4+n(2):n(4))+256*n(4)+1024*(r()<.62?0:n(4))+4096*n(4)+16384*n(4);return q;}
// 歩き方：足並み u（0 かかとが着く）のときの、股とひざ（割合）。歩きと走り
const SMG=(()=>{const n=64,T=[new Float32Array(n+1),new Float32Array(n+1),new Float32Array(n+1),new Float32Array(n+1)],s=x=>x*x*(3-2*x);for(let i=0;i<=n;i++){const u=i/n%1;
    {const st=.60;if(u<st){const a=u/st;T[0][i]=1-2*a;T[1][i]=.06+.16*Math.sin(Math.min(1,a*2.6)*Math.PI)+.42*Math.pow(Math.max(0,(a-.62)/.38),1.6);}else{const a=(u-st)/(1-st);T[0][i]=-1+2.12*s(Math.min(1,a*1.12))-.12*Math.max(0,a*1.12-.9)*8;T[1][i]=.48+(1.05-.48)*Math.sin(Math.min(1,a*2.2)*Math.PI/2)-(a>.38?(1.05-.06)*s((a-.38)/.62):0);}}
    {const st=.36;if(u<st){const a=u/st;T[2][i]=.85-1.75*a;T[3][i]=.34+.28*Math.sin(a*Math.PI)+.05*a;}else{const a=(u-st)/(1-st);T[2][i]=-.9+1.95*s(Math.min(1,a*1.18))-(a>.85?.20*(a-.85)/.15:0);T[3][i]=.39+1.25*Math.sin(Math.min(1,a*1.06)*Math.PI)*(1-.25*a)-.05*a;}}}return T;})();
const smT=(T,u)=>{u=(u-Math.floor(u))*64;const i=u|0;return T[i]+(T[i+1]-T[i])*(u-i);};
// 姿の計算。q.v 速さ、q.cr しゃがむ（0〜1）、q.bow おじぎ（0〜1）、q.hp 手で頭をかばう（0〜1）、q.hw 頭の向き（体から見て）
const SMH=[.9321,.4001,.4293,.1027]; // 股の高さ、もも、すね、足首
function smPose(q,dt){const a=q.a,s=q.sc,v=q.v,rn=clamp((v-1.9)/1.2,0,1),mv=Math.min(1,v/.45),L=s*(.72+.52*v);q.ph+=v*dt/L;if(q.ph>64)q.ph-=64;q.t+=dt;
  const A=Math.asin(Math.min(.8,.285*L/(.83*s)))*mv,u=q.ph,u2=u+.5;let hl=smT(SMG[0],u)*A,hr=smT(SMG[0],u2)*A,kl=smT(SMG[1],u)*mv+.05*(1-mv),kr=smT(SMG[1],u2)*mv+.05*(1-mv);
  if(rn>0){const B=Math.min(.62,A*1.05);hl+=(smT(SMG[2],u)*B+.10-hl)*rn;hr+=(smT(SMG[2],u2)*B+.10-hr)*rn;kl+=(smT(SMG[3],u)-kl)*rn;kr+=(smT(SMG[3],u2)-kr)*rn;}
  if(q.old){hl=hl*.8+.06;hr=hr*.8+.06;kl=kl*.8+.14;kr=kr*.8+.14;}
  const sw=Math.sin(u*6.28318),c=q.cr;if(c>0){const k=c*c*(3-2*c);hl+=(1.52-hl)*k;hr+=(1.10-hr)*k;kl+=(2.28-kl)*k;kr+=(2.30-kr)*k;}
  // 腰の高さ：低い方の足の裏が、地面に着く
  const low=(h,k)=>{const sh=h-k,f=.55*sh;return SMH[1]*Math.cos(h)+SMH[2]*Math.cos(sh)+SMH[3]*Math.cos(f)+(f<0?.155*Math.sin(-f):.06*Math.sin(f));};
  let y=Math.max(low(hl,kl),low(hr,kr))-SMH[0];if(rn>0&&c<.5)y+=rn*.035*Math.abs(Math.sin((u-.18)*6.28318)); // 走るときは、少しはずむ
  let sl=-sw*(.30+.5*rn)*A*2.2*mv,sr=sw*(.30+.5*rn)*A*2.2*mv,el=.22+1.15*rn+.10*mv+.10*sw*mv,er=.22+1.15*rn+.10*mv-.10*sw*mv,ln=q.lean+.05*mv+.13*rn,tw=sw*.09*mv*(1+rn*.6),hw=q.lk,hp=.10+.10*mv-q.lean*.55;
  const am=q.arm;if(am===1){el=2.28;sl=.02+sw*.04*mv;if(q.i&1){er=2.28;sr=.02-sw*.04*mv;}}else if(am===2){sr=-.30+.05*sw*mv;er=.05;}else if(am===3){sl=sr=.34;el=er=.62;tw*=.2;}else if(am===4){el=2.2;sl=.0;}
  if(q.hp>0){const k=q.hp;sl+=(2.06-sl)*k;sr+=(1.98-sr)*k;el+=(2.12-el)*k;er+=(2.2-er)*k;hp+=(.42-hp)*k;hw*=1-k;}
  if(q.hg>0){const k=q.hg;sl+=(1.05-sl)*k;sr+=(1.2-sr)*k;el+=(.72-el)*k;er+=(.55-er)*k;hp+=(.5-hp)*k;hw*=1-k;}
  if(c>0){ln+=(.62-ln)*c;hp+=(.25-hp)*c*(1-q.hp);tw*=1-c;}
  if(v<.1&&c<.1){const w=Math.sin(q.t*.7+q.i);ln+=.012*w;tw+=.05*Math.sin(q.t*.43+q.i*1.7);}
  if(q.bow>0){const k=q.bow;ln+=.34*k;hp+=.28*k;}
  a[0]=hl;a[1]=hr;a[2]=kl;a[3]=kr;a[4]=sl;a[5]=sr;a[6]=el;a[7]=er;a[8]=ln;a[9]=tw;a[10]=hw;a[11]=hp;q.hy=y*s;}
// 描く。Q は人の一覧（x, y 地面の高さ, z, yaw が入っていること）。見えていない人は、姿も作らない
const _smv=new THREE.Vector3();
function smDraw(Q,dt){if(!SM.ok||!SM.L||SM.L[0].m.parent!==scene)return;const c=camera.position,e=camera.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10],low=typeof nfxLow==='function'&&nfxLow(),d0=VR.on?6.5:MOB?low?6:8.5:12,d1=VR.on?18:MOB?low?17:24:36,dS=VR.on?15:MOB?low?0:20:34,L=SM.L,F=SM.fl.instanceMatrix.array;
  const tn=Math.tan(Math.min(1.45,(VR.on?52:camera.fov*.5*Math.max(1,camera.aspect)+7)*Math.PI/180));for(const l of L)l.n=0;let ns=0,nf=0;const S=SM.sh;
  for(const q of Q){if(q.hide)continue;const dx=q.x-c.x,dy=q.y+.9*q.sc-c.y,dz=q.z-c.z,f=dx*fx+dy*fy+dz*fz,d=Math.hypot(dx,dy,dz);if(d>7&&(f<0||Math.hypot(dx-fx*f,dz-fz*f)>f*tn+3)){q.vis=0;if(d>dS)continue;}else q.vis=1;
    // 遠い人は、2 コマに 1 回だけ姿を作る
    if(d>60&&(SM.fr+q.i&1))q.pdt=(q.pdt||0)+dt;else{smPose(q,dt+(q.pdt||0));q.pdt=0;}const a=q.a;
    const put=(l,n)=>{const o=n*4,A=l.A,X=A[0].array,Y=A[1].array,Z=A[2].array,W=A[3].array,V=A[4].array;X[o]=q.x;X[o+1]=q.y+q.hy;X[o+2]=q.z;X[o+3]=q.yaw;Y[o]=a[0];Y[o+1]=a[1];Y[o+2]=a[2];Y[o+3]=a[3];Z[o]=a[4];Z[o+1]=a[5];Z[o+2]=a[6];Z[o+3]=a[7];W[o]=a[8];W[o+1]=a[9];W[o+2]=a[10];W[o+3]=a[11];V[o]=q.bits;V[o+1]=q.c1;V[o+2]=q.c2;V[o+3]=q.sc;};
    if(d<dS&&ns<S.N)put(S,ns++);if(!q.vis)continue;
    let k=d<d0+(q.l===0?.6:0)?0:d<d1+(q.l===1?1.5:0)?1:2;while(k<2&&L[k].n>=(VR.on?k?34:9:L[k].N))k++;q.l=k;const l=L[k];if(l.n>=l.N)continue;put(l,l.n++);
    if(d<(low?26:55)&&nf<SM.cap[2]){const o=nf++*16,w=.86*q.sc,h=(1.0+.5*q.cr)*q.sc,s=Math.sin(q.yaw),n=Math.cos(q.yaw);F[o]=n*w;F[o+1]=0;F[o+2]=-s*w;F[o+3]=0;F[o+4]=0;F[o+5]=1;F[o+6]=0;F[o+7]=0;F[o+8]=s*h;F[o+9]=0;F[o+10]=n*h;F[o+11]=0;F[o+12]=q.x;F[o+13]=q.y+.02;F[o+14]=q.z;F[o+15]=1;}}
  SM.fr=(SM.fr||0)+1;
  // 出撃の用意の間に 1 回ずつ描いておく（初めて見えたときに止まらないように）
  if(VR.warm>0&&Q.length){const q=Q[0];smPose(q,0);for(const l of L)if(!l.n){const X=l.A[0].array;X[0]=c.x+fx*20;X[1]=c.y-60;X[2]=c.z+fz*20;X[3]=0;l.A[1].array.set(q.a.subarray(0,4));l.A[2].array.set(q.a.subarray(4,8));l.A[3].array.set(q.a.subarray(8,12));l.A[4].array.set([q.bits,q.c1,q.c2,q.sc]);l.n=1;}if(!ns){for(let k=0;k<5;k++)S.A[k].array.set(L[0].A[k].array.subarray(0,4));ns=1;}if(!nf){F.fill(0,0,16);F[0]=F[5]=F[10]=F[15]=1;F[12]=c.x+fx*20;F[13]=c.y-60;F[14]=c.z+fz*20;nf=1;}}
  for(const l of L){l.m.geometry.instanceCount=l.n;l.m.visible=l.n>0;if(l.n)for(const A of l.A){A.updateRange.offset=0;A.updateRange.count=l.n*4;A.needsUpdate=true;}}
  S.n=ns;S.m.geometry.instanceCount=ns;S.m.visible=ns>0;if(ns)for(const A of S.A){A.updateRange.offset=0;A.updateRange.count=ns*4;A.needsUpdate=true;}
  SM.fl.count=nf;SM.fl.visible=nf>0;SM.fl.instanceMatrix.updateRange.offset=0;SM.fl.instanceMatrix.updateRange.count=nf*16;SM.fl.instanceMatrix.needsUpdate=nf>0;}
function smHide(){if(!SM.L)return;for(const l of SM.L)l.m.visible=false;SM.sh.m.visible=SM.fl.visible=false;}
// 場面から外す（形と絵は残す。次の出撃で、また使う）
function smStop(){if(!SM.L)return;for(const l of [...SM.L,SM.sh]){scene.remove(l.m);l.m.geometry.dispose();}scene.remove(SM.fl);SM.fl.geometry.dispose();SM.fl.material.dispose();SM.L=SM.sh=SM.fl=null;}
