// ================= スマホを軽くする =================
// 遠い隊員と車を粗い形に替える（1 人 7.5 万面のまま描いていた）。Quest 側と同じ考え方。粗い形は、1 コマに 1 つずつ作る
const PH={t:0,job:0,on:PHONE&&!QUEST},phSim=(g,k,e)=>{if(!VSM.has(g.uuid+'|'+k)){if(PH.job)return null;PH.job=1;}return vwSimp(g,k,e);};
function phSkin(sk,d,arm){if(!sk)return;const k=!PH.on||!VW.mok?1:d<2.5?.42:d<6?.22:d<16?.1:d<34?.045:.02,K=arm?k+10:k;if(sk.phK===K||sk.phK===undefined&&K===1)return;const L=[];for(const m of [sk.body,sk.gear]){const g=m.userData.g0||(m.userData.g0=m.geometry),q=k===1?g:phSim(g,k,k<.05?.12:k<.2?.05:.02);if(!q)return;L.push(arm?phArm(q,sk):q);}sk.body.geometry=L[0];sk.gear.geometry=L[1];sk.phK=K;if(sk===TP.sk)phShade(sk,arm);}
// 自分の一人称では、腕だけを描く（胸や脚の面を除いた形）。影は、描かない全身の形に落とさせる
const ARMG=new Map();
function phArm(g,sk){let h=ARMG.get(g.uuid);if(h)return h;const ok=sk.body.skeleton.bones.map(b=>/^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)/.test(b.name)),J=g.attributes.skinIndex.array,Q=g.attributes.skinWeight.array,n=g.attributes.position.count,a=new Uint8Array(n);
  for(let i=0;i<n;i++){let s=0,t=0;for(let c=i*4;c<i*4+4;c++){t+=Q[c];if(ok[J[c]])s+=Q[c];}a[i]=s>t*.86?1:0;}
  const I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if(a[I[i]]&&a[I[i+1]]&&a[I[i+2]])o.push(I[i],I[i+1],I[i+2]);h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(o),1):new THREE.BufferAttribute(new Uint16Array(o),1));h.boundingSphere=g.boundingSphere;h.userData.keep=true;ARMG.set(g.uuid,h);return h;}
function phShade(sk,arm){const b=sk.body;if(arm&&!sk.sh){sk.shC=b.castShadow;const g=b.userData.g0,s=sk.sh=new THREE.SkinnedMesh(VW.mok?vwSimp(g,.045,.12):g,new THREE.MeshBasicMaterial({skinning:true,colorWrite:false,depthWrite:false}));s.frustumCulled=false;s.castShadow=sk.shC;b.parent.add(s);s.bind(b.skeleton,b.bindMatrix);}if(!sk.sh)return;sk.sh.visible=!!arm;b.castShadow=sk.gear.castShadow=!arm&&sk.shC;}
function phOwn(){const sk=TP.sk;if(!sk||VR.on||G.state==='title')return;const arm=FP.on&&!(NA.k>0&&!FPV)||!!(FPV&&VEH.cur&&VTanks.has(VEH.cur)),c=camera.position;phSkin(sk,arm?0:Math.hypot(P.pos.x-c.x,P.pos.y+1-c.y,P.pos.z-c.z),arm);}
// 何も付いていない骨には印を付け、描く物を集めるときにたどらない（0.2 秒ごとに付け直す）
function phBone(){const f=o=>{let k=!!(o.isMesh||o.isSprite||o.isLight||o.isPoints||o.isLine||o.isLOD);const C=o.children;for(let i=0;i<C.length;i++)if(f(C[i]))k=true;if(o.isBone)o.vrND=!k;return k;};for(const n of npcs)if(n.m&&n.m.T&&n.m.T.sk&&n.m.root.visible)f(n.m.T.sk.root);if(TP.sk)f(TP.sk.root);if(RP&&RP.m.T.sk)f(RP.m.T.sk.root);}
function phLod(dt){phOwn();if(!PH.on||VR.on||!VW.mok||G.state==='title')return;const more=PH.job;PH.job=0;if((PH.t-=dt)>0&&!more)return;PH.t=.2;phBone();const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,D=p=>Math.hypot(p.x-cx,p.y+1-cy,p.z-cz);
  if(RP&&RP.m.T.sk)phSkin(RP.m.T.sk,D(RP.pos));for(const n of npcs)if(n.m&&n.m.T&&n.m.T.sk)phSkin(n.m.T.sk,D(n.m.root.position));
  for(const p of props){const m=p.mesh;if(!m||!m.visible)continue;const U=m.userData;if(m.geometry!==U.g0&&m.geometry!==U.gl){U.g0=m.geometry;U.gl=null;U.big=vwTri(m.geometry)>400;}if(!U.big)continue;const d=D(m.position),k=d<11?0:d<32?.2:.045,q=k?phSim(U.g0,k,k>.1?.02:.09):U.g0;if(q&&m.geometry!==q){m.geometry=q;U.gl=q;}}}
// 街の物の位置の計算（1.2 万個。毎コマの計算の 3 割）を、見えている物だけにする。隠れている物は、1 秒ほどで一回りするように少しずつ
let _phK=0;const phUp=o=>{if(o.updateMatrixWorld!==_wgu){o.updateMatrixWorld(true);return;}if(o.matrixAutoUpdate)o.updateMatrix();o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;const C=o.children;for(let i=0,n=C.length;i<n;i++)if(C[i].visible)phUp(C[i]);};
// 動いていない物は、場所・向き・大きさが前のコマと同じかを見るだけにする（同じなら、位置の計算も、画面に入るかの球の計算も、前の答えのまま）
// phC=前に計算したときの値、phN=計算した回数、phQ=そのときの親の回数。街を全部計算し直した後（PH.ep）は、おぼえた値を使わない
function phStill(o,W){const p=o.position,q=o.quaternion,s=o.scale,P_=o.parent,pn=P_===W?PH.wn:P_.phN;let c=o.phC;
  if(c===undefined)c=o.phC=new Float64Array(10);else if(o.phE===PH.ep&&o.phP===P_&&o.phQ===pn&&c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q.x&&c[4]===q.y&&c[5]===q.z&&c[6]===q.w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z)return;
  c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q.x;c[4]=q.y;c[5]=q.z;c[6]=q.w;c[7]=s.x;c[8]=s.y;c[9]=s.z;o.phE=PH.ep;o.phP=P_;o.phQ=pn;o.phN=(o.phN|0)+1;o.phS=null;o.updateMatrix();o.matrixWorld.multiplyMatrices(P_.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;}
const phOk=o=>o.matrixAutoUpdate&&o.updateMatrixWorld===_wgu&&!o.isLight&&!o.isLine;
function phTree(o,W){if(!phOk(o)||o.isGroup&&o.parent===W){phUp(o);return;}phStill(o,W);const C=o.children;for(let i=0,n=C.length;i<n;i++)if(C[i].visible){if(phOk(C[i]))phTree(C[i],W);else phUp(C[i]);}}
const phForget=o=>{o.phE=-1;};
// 描くときは、見えている物だけの一覧（PH.vis）をたどる。中身が全部隠れている入れ物は飛ばす
function phWorld(W){W.updateMatrix();const w=W.matrixWorld.elements,k0=PH.wm||(PH.wm=new Float64Array(16));W.matrixWorld.multiplyMatrices(W.parent.matrixWorld,W.matrix);W.matrixWorldNeedsUpdate=false;for(let i=0;i<16;i++)if(k0[i]!==w[i]){k0.set(w);PH.wn=(PH.wn|0)+1;break;}
  const C=W.children,n=C.length,V=PH.vis;let m=0;for(let i=0;i<n;i++){const c=C[i];if(!c.visible)continue;if(c.isGroup){const D=c.children;let a=false;for(let j=0;j<D.length;j++)if(D[j].visible){a=true;break;}if(!a)continue;}phTree(c,W);V[m++]=c;}V.length=m;PH.fast=true;
  for(let k=Math.ceil(n/90);k>0;k--){_phK=(_phK+1)%n;const c=C[_phK];if(c){_wgu.call(c,true);c.traverse(phForget);}}if(PH.ren){PH.all=C;W.children=V;}}
// 隊員と自分には、隠してある部品（昔の形の体、持っていない銃）が 1 人に 70〜130 個付いている。それは計算しないで、見えている物だけにする（16 コマに 1 回は全部）。
// 部品の場所を使う所（弾の出る所など）は、その場で計算し直してから読んでいるので、ずれない。入れ物ごと隠れているとき（倒れた隊員）は、今までどおり全部
function phScene(S){const C=S.children;S.updateMatrix();S.matrixWorld.copy(S.matrix);S.matrixWorldNeedsUpdate=false;for(let i=0,n=C.length;i<n;i++){const c=C[i];if(c.isGroup&&c.visible&&(c===player||c!==worldGroup&&c.updateMatrixWorld===_wgu)&&(PH.nu+i&15)!==0)phAll(c);else c.updateMatrixWorld(false);}}
const phAll=o=>{o.updateMatrix();o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);o.matrixWorldNeedsUpdate=false;const C=o.children;for(let i=0,n=C.length;i<n;i++)if(C[i].visible)phUp(C[i]);};
var phSeen;if(PH.on){PH.vis=phSeen=[];PH.ep=0;PH.wn=0;renderer.getContext().vrV=true;
  scene.updateMatrixWorld=function(f){PH.in=!f&&!VR.on&&!!VW.mok&&G.state!=='title'&&G.time>2.5;if(PH.in)phScene(this);else{PH.ep++;PH.fast=false;_wgu.call(this,f);}PH.in=false;PH.nu=(PH.nu|0)+1;};
  const ren=renderer.render;renderer.render=function(s,c){PH.ren=s===scene;try{ren.call(this,s,c);}finally{PH.ren=false;if(PH.all){worldGroup.children=PH.all;PH.all=null;}}};
  // 画面に入るか：動いていない物の球（世界での中心と半径）は、おぼえておく。形の球が変わったら計算し直す
  const FP_=THREE.Frustum.prototype,hit=FP_.intersectsObject,S_=new THREE.Sphere();FP_.intersectsObject=function(o){if(!PH.fast||o.phE!==PH.ep||!o.isMesh)return hit.call(this,o);const g=o.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();const b=g.boundingSphere,bc=b.center;let q=o.phS;
    if(!q||q[4]!==b.radius||q[5]!==bc.x||q[6]!==bc.y||q[7]!==bc.z){S_.copy(b).applyMatrix4(o.matrixWorld);q=q||(o.phS=new Float64Array(8));q[0]=S_.center.x;q[1]=S_.center.y;q[2]=S_.center.z;q[3]=S_.radius;q[4]=b.radius;q[5]=bc.x;q[6]=bc.y;q[7]=bc.z;}
    const L=this.planes,x=q[0],y=q[1],z=q[2],r=-q[3];for(let i=0;i<6;i++){const p=L[i],v=p.normal;if(v.x*x+v.y*y+v.z*z+p.constant<r)return false;}return true;};}
