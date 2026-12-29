// ================= 人（自分・隊員・相方）の体、服、装備、顔 =================
// 骨組みと動きは前からの物（soldier_glb.wasm と part_sq.js）のまま、着せる形と絵だけを替える。作り方は asset/hito/README.md
// 体と装備（fuku）は全員で同じ 1 つ、頭（kao）は 8 人分の点の場所を同じ面の並びで持つ。描画は 1 人 2 回（体、頭）で、前と同じ
const HT={ok:0,ld:null,B:{},H:{},t:0,ix:{}};
// 名前 → [顔の形, 顔の絵, 体つき（n ふつう、s 細め、b がっしり）, 背の高さ, ゴーグル]
const HTW={'佐伯':['saeki','saeki','n',1,0],'マルコ':['marco','marco','b',1.035,1],'東':['azuma','azuma','n',.975,1],'リン':['lin','lin','s',.945,0],me:['me','me','n',1,1],mate:['marco','me','b',1.01,0]},
// ほかの分隊と増援：形と絵を組み合わせて、同じ顔が並ばないようにする
HTN=[['g1','g1','b',.98,1],['g2','g2','b',1.03,0],['g3','g3','s',.95,1],['saeki','me','n',1.015,1],['g1','saeki','n',.97,0],['me','g2','n',1,1],['lin','g3','s',.96,0],['g2','me','n',1.02,1],['me','g1','n',.985,0],['azuma','g2','n',.98,1]],
// 色：[赤, 緑, 青, 色の濃さ]。自分は灰色がかった迷彩、相方は青みの灰色（前からの見分け方のまま）
HTC={player:[1.12,1.12,1.10,.42],squad:[1,1,1,1],mate:[.84,.99,1.22,.26],skin:[1,1,1,1]},
// 体つき：骨のまわりの太さ
HTB={s:{spine_01:.93,spine_02:.92,spine_03:.93,clavicle:.92,upperarm:.87,lowerarm:.89,hand:.92,thigh:.95,calf:.92,foot:.95,ball:.95},b:{spine_01:1.05,spine_02:1.05,spine_03:1.04,clavicle:1.04,upperarm:1.10,lowerarm:1.06,hand:1.03,thigh:1.05,calf:1.04}};
function htGeo(buf){const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,B=h.b,v=h.v,A=(k,T)=>new T(buf,o+B[k][0],B[k][1]),at=(a,s,z)=>new THREE.BufferAttribute(a,s,z),q=A('p',Int16Array),N=A('n',Int8Array),S=h.s/32767,I=A('i',Uint16Array),P=[],R=[];
  for(let k=0;k<h.per;k++){const p=new Float32Array(v*3);for(let i=0;i<v;i++)for(let c=0;c<3;c++)p[i*3+c]=q[(k*v+i)*4+c]*S+h.c[c];P.push(at(p,3));R.push(at(N.slice(k*v*4,(k+1)*v*4),4,true));}
  return {h,P,N:R,U:A('u',Uint16Array).slice(),j:at(A('j',Uint8Array).slice(),4),w:at(A('w',Uint8Array).slice(),4,true),a:at(A('a',Uint8Array).slice(),4,true),I:h.lod.map(([a,c])=>at(I.slice(a,a+c),1))};}
const HTR=(()=>new THREE.Sphere(new THREE.Vector3(0,1,0),1.5))();
function htLods(D,p,n,u,I){const L=I.map(i=>{const g=new THREE.BufferGeometry();g.setAttribute('position',p);g.setAttribute('normal',n);g.setAttribute('uv',u);g.setAttribute('skinIndex',D.j);g.setAttribute('skinWeight',D.w);g.setAttribute('aH',D.a);g.setIndex(i);g.boundingSphere=HTR;g.userData.keep=true;return g;});for(const g of L)g.userData.lods=L;return L[0];} // 粗い形は 5 段とも作ってある（vwSimp が選ぶ）
// 体つきちがい：骨の線からの遠さだけを変える（骨の長さは変えない）。えりより上は、首と合わなくなるので変えない
function htBody(b,gog){const k=b+gog;if(HT.B[k])return HT.B[k];const D=HT.F;D.u=D.u||new THREE.BufferAttribute(D.U,2,true);let p=D.P[0];
  if(b!=='n'){p=HT.B['p'+b];if(!p){const K=HTB[b],s=D.P[0].array,o=s.slice(),J=D.j.array,W=D.w.array,A=HT.ax.map(x=>x&&K[x.k]?[x,K[x.k]-1]:null);
    for(let i=0,n=s.length/3;i<n;i++){const x=s[i*3],y=s[i*3+1],z=s[i*3+2],f=1-Math.min(1,Math.max(0,(y-1.40)/.07));for(let c=i*4;c<i*4+4;c++){const q=W[c]?A[J[c]]:null;if(!q)continue;const a=q[0],w=W[c]/255*q[1]*(a.t?f:1),X=x-a.x,Y=y-a.y,Z=z-a.z,d=X*a.dx+Y*a.dy+Z*a.dz;o[i*3]+=w*(X-d*a.dx);o[i*3+1]+=w*(Y-d*a.dy);o[i*3+2]+=w*(Z-d*a.dz);}}
    p=HT.B['p'+b]=new THREE.BufferAttribute(o,3);}}
  const I=gog?D.I:HT.B.i0||(HT.B.i0=D.I.map(i=>{const a=i.array,A=D.a.array,o=[];for(let t=0;t<a.length;t+=3)if(!A[a[t]*4+2])o.push(a[t],a[t+1],a[t+2]);return new THREE.BufferAttribute(new Uint16Array(o),1);}));return HT.B[k]=htLods(D,p,D.N[0],D.u,I);}
function htHead(f,t){const key=f+t;if(HT.H[key])return HT.H[key];const D=HT.K,i=D.h.names.indexOf(f),j=D.h.names.indexOf(t);let u=HT.H['u'+j];if(!u){const a=D.U,o=new Uint16Array(a.length),x=j&3,y=j>>2;for(let k=0;k<a.length;k+=2){o[k]=x*16384+(a[k]>>2);o[k+1]=y*32768+(a[k+1]>>1);}u=HT.H['u'+j]=new THREE.BufferAttribute(o,2,true);}const I=D.I;return HT.H[key]=htLods(D,D.P[i],D.N[i],u,[I[0],I[0],I[1],I[2],I[3]]);} // 顔は、体より 1 段こまかい形を使う（合わせても、前の兵士より面は少ない）
// 絵は 1 枚の模型につき 2 枚：色と、向き（赤・緑）＋つや（青）。大きな陰と金物の所は、点ごとの値（aH）で持つ
// 顔（o=.32m）は、影を太陽の側へずらして読む：自分のヘルメットの影は、影の絵が粗いので黒いあざに見える。建物や体の影は入る
function htMat(t,c,o){const m=new THREE.MeshStandardMaterial({map:t[0],normalMap:t[1],roughness:1,metalness:1,skinning:true});m.onBeforeCompile=sh=>{sh.uniforms.htT={value:new THREE.Vector4(...c)};sh.uniforms.htO={value:o||0};sh.uniforms.realSunDirF={value:REALU.sunDir};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aH;varying vec2 vH;uniform float htO;uniform vec3 realSunDirF;')
      .replace('#include <shadowmap_vertex>','#ifdef USE_SHADOWMAP\nworldPosition.xyz+=realSunDirF*htO;\n#endif\n#include <shadowmap_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition.xyz-=realSunDirF*htO;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=aH.xy;');
    sh.fragmentShader='uniform vec4 htT;varying vec2 vH;vec3 htQ;\n'+sh.fragmentShader.replace('#include <map_fragment>','{vec3 c=mapTexelToLinear(texture2D(map,vUv)).rgb;diffuseColor.rgb*=mix(vec3(dot(c,vec3(.21,.72,.07))),c,htT.a)*htT.rgb;}')
      .replace('#include <roughnessmap_fragment>','htQ=texture2D(normalMap,vUv).rgb;float roughnessFactor=max(.08,htQ.b);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vH.y;')
      .replace('#include <normal_fragment_maps>','{vec3 q=vec3(htQ.rg*2.-1.004,0.);q.z=sqrt(max(.04,1.-dot(q.xy,q.xy)));normal=perturbNormal2Arb(-vViewPosition,normal,q,faceDirection);}')
      .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n#ifdef VRLIT\nreflectedLight.directDiffuse*=mix(1.,vH.x,.75);reflectedLight.directSpecular*=vH.x;\n#else\nreflectedLight.directDiffuse*=mix(1.,vH.x,.30);\n#endif\n')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n#ifndef VRLIT\nreflectedLight.indirectDiffuse*=vH.x;reflectedLight.indirectSpecular*=vH.x*vH.x;\n#endif\n');};
  m.customProgramCacheKey=()=>'hito';return m;}
// 読みこみ。読めないときは null（前の兵士のまま遊べる）
function htLoad(){return HT.ld||(HT.ld=(async()=>{const B='fp/hito/',p=QUEST||!PHONE?B:B+'p/',T=async n=>{const [c,m]=await Promise.all([fpTex(p+n+'_c.jpg',8),fpTex(p+n+'_n.jpg',4)]);c.encoding=THREE.sRGBEncoding;return [c,m];};
  const [f,k,tf,tk]=await Promise.all([enBin(B+'fuku.bin').then(htGeo),enBin(B+'kao.bin').then(htGeo),T('fuku'),T('kao')]);HT.F=f;HT.K=k;HT.T=[...tf,...tk];HT.mk=htMat(tk,HTC.skin,.32);HT.m={};for(const q of ['player','squad','mate'])HT.m[q]=htMat(tf,HTC[q]);for(const t of HT.T)renderer.initTexture(t);HT.ok=1;return HT;})().catch(e=>{console.warn('人の模型を読めませんでした。前の形で続けます',e);return null;}));}
// 骨ごとの線（体つきを変えるため）。骨組みを読んだあとに 1 回
function htAxes(G){const w=o=>new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);HT.ax=G.bones.map(b=>{const k=b.name.replace(/_[lr]$/,''),h=/^(thumb|index|middle|ring|pinky)/.test(k)?null:w(b),c=b.children.find(x=>x.isBone&&!/twist|thumb/.test(x.name));if(!h||!c)return null;const d=w(c).sub(h).normalize();return {k,x:h.x,y:h.y,z:h.z,dx:d.x,dy:d.y,dz:d.z,t:/^spine|clavicle/.test(k)};});}
// 1 人分：体、頭、骨（あご、まぶた、両目を頭の骨に足す）
function htDress(T,kind,bones,inv){const w=kind==='player'?HTW.me:kind==='mate'?HTW.mate:HTW[T.who]||HTN[(T.who|0)%HTN.length],hi=bones.findIndex(b=>b.name==='Head'),I=inv[hi],q=new THREE.Quaternion().setFromRotationMatrix(I),K=HT.K.h,e=K.eye[K.names.indexOf(w[0])],mid=[0,(e[0][1]+e[1][1])/2,(e[0][2]+e[1][2])/2],V=new THREE.Vector3(),fb={q,qi:q.clone().conjugate(),m:new THREE.Vector3(...mid).applyMatrix4(I),bt:Math.random()*4,bk:9,b2:false,gx:0,gy:0,tx:0,ty:0,gt:0,lk:0,lt:0,j:0,on:0,p:Math.random()*9};
  for(const [n,p] of [['jaw',K.jaw],['lids',mid],['eye_l',e[0]],['eye_r',e[1]]]){const b=new THREE.Bone();b.name=n;b.position.copy(V.set(...p)).applyMatrix4(I);b.quaternion.copy(q);bones[hi].add(b);b.updateMatrixWorld(true);fb[n]=b;bones.push(b);inv.push(new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]));}
  return {g:htBody(w[2],w[4]),h:htHead(w[0],w[1]),mb:HT.m[kind]||HT.m.squad,mh:HT.mk,s:w[3],fb};}
// ---- 顔の動き：まばたき、目の向き、話すときの口。近くの人だけ
const _htq=new THREE.Quaternion(),_hte=new THREE.Euler(),_htm=new THREE.Matrix4(),_htv=new THREE.Vector3(),_htw=new THREE.Vector3(),htSet=(b,q,x,y)=>b.quaternion.copy(q).multiply(_htq.setFromEuler(_hte.set(x,y,0)));
function htPose(f,bl,gx,gy,j){htSet(f.lids,f.q,Math.max(-.14,Math.min(1,bl)*HT.K.h.lid+gy*.55*(1-Math.min(1,bl))),0);htSet(f.eye_l,f.q,gy,gx);htSet(f.eye_r,f.q,gy,gx);htSet(f.jaw,f.q,j*.194,0);}
function htFace(sk,dt,near,o){const f=sk.fb;if(!f)return;if(!near){if(f.on){f.on=0;htPose(f,o.dead?1:0,0,0,o.dead?.25:0);}return;}
  if(o.dead){if(f.on!==2){f.on=2;htPose(f,1,0,0,.25);}return;}f.on=1;f.p+=dt;
  // まばたき：2〜6 秒に 1 回。ときどき 2 回つづける
  if((f.bt-=dt)<0){f.b2=!f.b2&&Math.random()<.17;f.bt=f.b2?.26:1.7+Math.random()*4.2;f.bk=0;}f.bk+=dt;const k=f.bk,q=sk.sq,aim=q&&q.on&&q.I.aim;let bl=k<.06?k/.06:k<.09?1:k<.21?1-(k-.09)/.12:0;bl=Math.max(bl,o.down?.55:aim?.14:0);
  // 目：話す相手 → 近くにいる自分 → ときどき別の所
  let L=null;if(q&&q.gL&&q.gLw>.3){const g=q.gL,p=g.pos||g;L=_htw.set(p.x,p.y+(g.pos?g.s?g.s*.9:1.6:0),p.z);}
  else{if((f.lt-=dt)<0){f.lk=!f.lk&&Math.random()<.75?1:0;f.lt=f.lk?1.6+Math.random()*2.6:1.2+Math.random()*3;}if(f.lk&&!aim&&!o.me)L=VR.on?_htw.copy(camera.position):_htw.set(P.pos.x,P.pos.y+1.62*SOLDIER_S,P.pos.z);}
  let seen=false;if(L){_htv.copy(L).applyMatrix4(_htm.copy(sk.head.matrixWorld).invert()).sub(f.m).applyQuaternion(f.qi);const y=Math.atan2(_htv.x,_htv.z),p=-Math.atan2(_htv.y,Math.hypot(_htv.x,_htv.z));if(Math.abs(y)<.75&&Math.abs(p)<.6){f.tx=Math.max(-.45,Math.min(.45,y));f.ty=Math.max(-.28,Math.min(.34,p));seen=true;}}
  if((f.gt-=dt)<0){f.gt=.35+Math.random()*(aim?2.4:1.7);f.rx=(Math.random()-.5)*(seen?.03:aim?.08:.44);f.ry=(Math.random()-.5)*(seen?.02:aim?.04:.16)+(seen?0:.02);}
  const gx=seen?f.tx+f.rx:f.rx||0,gy=seen?f.ty+f.ry:f.ry||0,e=1-Math.exp(-dt*34);f.gx+=(gx-f.gx)*e;f.gy+=(gy-f.gy)*e;
  // 口：声が出ている間、音節の速さで開け閉めする
  const w=q?q.gTw||0:0,t=f.p,a=w>.02?w*(.10+.62*Math.abs(Math.sin(t*9.7+Math.sin(t*3.1)*1.4))*(.55+.45*Math.sin(t*2.3+1))):0,j=Math.max(a,o.down?.22:0);f.j+=(j-f.j)*(1-Math.exp(-dt*26));htPose(f,bl,f.gx,f.gy,f.j);}
function htTick(dt){if(!HT.ok||LITE2||G.state==='title'||G.state==='paused')return;const c=camera.position,R2=VR.on?64:PHONE?49:144;_htw.set(0,0,-1).applyQuaternion(camera.quaternion);const fx=_htw.x,fz=_htw.z;
  const on=p=>{const x=p.x-c.x,z=p.z-c.z;return x*x+z*z<R2&&x*fx+z*fz>-.5;};
  for(const n of npcs){const sk=n.m&&n.m.T&&n.m.T.sk;if(sk&&sk.fb)htFace(sk,dt,n.m.root.visible&&on(n.m.root.position),{dead:!n.alive,down:n.downT>0});}
  if(RP&&RP.m.T.sk&&RP.m.T.sk.fb)htFace(RP.m.T.sk,dt,RP.m.root.visible&&on(RP.m.root.position),{dead:false,down:!!RP.downed});
  if(TP.sk&&TP.sk.fb)htFace(TP.sk,dt,player.visible&&!FP.on&&on(player.position),{me:1,dead:false,down:P.downT>0||!!P.downed});}
