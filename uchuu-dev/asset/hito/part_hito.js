// ---- 人の模型（下見用。まだゲームには入れていない）：体と装備 fp/hito/fuku.bin、頭 kao.bin を読み、いまの骨に着せる
const HT={ld:0};
async function htBin(u){const r=await fetch(u),b=await r.arrayBuffer(),h=new Uint8Array(b,0,2);return h[0]===31&&h[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b;}
// 1 つのファイルに、人ごとの点の場所（per 組）と、細かさ 5 段の面の並び
function htGeo(buf){const dv=new DataView(buf),n=dv.getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,B=h.b,v=h.v,A=(k,T)=>new T(buf,o+B[k][0],B[k][1]),q=A('p',Int16Array),nn=A('n',Int8Array),S=h.s/32767,I=A('i',Uint16Array),
  uv=new THREE.BufferAttribute(A('u',Uint16Array),2,true),J=new THREE.BufferAttribute(A('j',Uint8Array),4),W=new THREE.BufferAttribute(A('w',Uint8Array),4,true),ix=h.lod.map(([a,c])=>new THREE.BufferAttribute(I.slice(a,a+c),1));
  return {h,g:Array.from({length:h.per},(_,k)=>{const P=new Float32Array(v*3);for(let i=0;i<v;i++)for(let c=0;c<3;c++)P[i*3+c]=q[(k*v+i)*4+c]*S+h.c[c];const p=new THREE.BufferAttribute(P,3),N=new THREE.BufferAttribute(nn.slice(k*v*4,(k+1)*v*4),4,true);
    return ix.map(i=>{const g=new THREE.BufferGeometry();g.setAttribute('position',p);g.setAttribute('normal',N);g.setAttribute('uv',uv);g.setAttribute('skinIndex',J);g.setAttribute('skinWeight',W);g.setIndex(i);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.4);return g;});})};}
const htTex=(u,s,a)=>new Promise((ok,ng)=>new THREE.TextureLoader().load(u,t=>{t.flipY=false;if(s)t.encoding=THREE.sRGBEncoding;t.anisotropy=a||4;ok(t);},undefined,ng));
function htMat(t,skin){const m=new THREE.MeshStandardMaterial({map:t.c,normalMap:t.n,roughness:1,metalness:1,skinning:true});
  m.onBeforeCompile=sh=>{sh.uniforms.htM={value:t.m};sh.uniforms.htO={value:m.userData.off||new THREE.Vector4(0,0,1,1)};
    if(skin)sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 htO;').replace('#include <uv_vertex>','vUv=uv*htO.zw+htO.xy;');
    sh.fragmentShader='uniform sampler2D htM;vec3 htQ;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','htQ=texture2D(htM,vUv).rgb;float roughnessFactor=max(.08,htQ.g);').replace('#include <metalnessmap_fragment>','float metalnessFactor='+(skin?'0.':'htQ.b')+';')
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=htQ.r;reflectedLight.indirectSpecular*=htQ.r*htQ.r;'+(skin?'':'reflectedLight.directDiffuse*=mix(1.,htQ.r,.30);'));
    if(skin)sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n'+(HT.sss||''));};
  m.customProgramCacheKey=()=>'hito'+(skin?1:0)+(HT.sss?HT.sss.length:0);return m;}
async function htLoad(B){if(HT.ld)return HT;HT.ld=1;const T=async n=>({c:await htTex(B+n+'_c.jpg',1,8),n:await htTex(B+n+'_n.jpg',0,4),m:await htTex(B+n+'_m.jpg',0,2)});
  const [a,b,ta,tb]=await Promise.all([htBin(B+'fuku.bin').then(htGeo),htBin(B+'kao.bin').then(htGeo),T('fuku'),T('kao')]);Object.assign(HT,{F:a,K:b,tf:ta,tk:tb,mf:htMat(ta,0),mk:b.h.names.map((n,k)=>{const m=htMat(tb,1);m.userData.off=new THREE.Vector4((k%4)*.25,(k>>2)*.5,.25,.5);return m;}),ld:2});return HT;}
// 顔の骨：あご、まぶた、両目。頭の骨の子で、向きは体の向きにそろえる
function htBones(sk,k){const S=sk.body.skeleton,hi=S.bones.indexOf(sk.head),inv=S.boneInverses[hi],q=new THREE.Quaternion().setFromRotationMatrix(inv),e=HT.K.h.eye[k],mid=[0,(e[0][1]+e[1][1])/2,(e[0][2]+e[1][2])/2],B=S.bones.slice(0,65),V=S.boneInverses.slice(0,65);sk.fb={};
  for(const [n,p] of [['jaw',HT.K.h.jaw],['lids',mid],['eye_l',e[0]],['eye_r',e[1]]]){const b=new THREE.Bone(),v=new THREE.Vector3(...p);b.name=n;b.position.copy(v).applyMatrix4(inv);b.quaternion.copy(q);sk.head.add(b);sk.fb[n]=b;b.userData.q=q.clone();B.push(b);V.push(new THREE.Matrix4().makeTranslation(-p[0],-p[1],-p[2]));}
  return new THREE.Skeleton(B,V);}
function htWear(sk,who){const k=Math.max(0,HT.K.h.names.indexOf(who)),S=htBones(sk,k),L=(m,G,mt)=>{const g=G[0];g.userData.lods=[G[0],G[2]];m.geometry=g;m.userData.g0=g;m.material=mt;m.bind(S,m.bindMatrix);};
  L(sk.body,HT.F.g[0],HT.mf);L(sk.gear,HT.K.g[k],HT.mk[k]);sk.phK=undefined;sk.who=who;return sk;}
const _hq=new THREE.Quaternion(),_he=new THREE.Euler();
function htFace(sk,o){const f=sk.fb;if(!f)return;const R=(b,x,y)=>b.quaternion.copy(b.userData.q).multiply(_hq.setFromEuler(_he.set(x,y,0)));R(f.lids,(o.blink||0)*HT.K.h.lid+Math.max(-.12,(o.gy||0)*.5),0);R(f.eye_l,o.gy||0,o.gx||0);R(f.eye_r,o.gy||0,o.gx||0);R(f.jaw,(o.jaw||0)*.194,0);}
