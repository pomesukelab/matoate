// ================= 街の動かない小さな形をまとめる（スマホと PC） =================
// 橋脚、手すり、縁石、路面の板、東京タワーや神社の部品など、1 つずつ描いていた壊れない形を、128m の区画と材質ごとに 1 つにする。
// 元の形は街から外すが、当たり判定（buildings・bridges・blocked）はそのまま使う。VR は part_world.js が自分で組み直すので、ここではしない
const twV=new THREE.Vector3(),twN=new THREE.Matrix3();
// 絵のない無地の材質は、見た目が同じなら 1 つとみなす。絵のある材質は、同じ物だけ
function twKey(m){if(m.map||m.normalMap||m.emissiveMap||m.alphaMap||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial)||m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile)return m.uuid;
  const c=q=>q?[q.r,q.g,q.b].map(v=>v.toFixed(3)).join():'';return[m.type,c(m.color),c(m.emissive),m.emissiveIntensity,m.roughness,m.metalness,m.envMapIntensity,m.side,m.vertexColors,m.flatShading,m.fog,m.toneMapped,m.polygonOffset&&m.polygonOffsetFactor,m.depthWrite].join('|');}
function twMerge(){if(VR.on||QUEST||!GRIDMAP[MAPTYPE])return;
  const own=new Set();for(const b of buildings)if(b.mesh&&b.hp!==Infinity)own.add(b.mesh);for(const b of bridges)if(b.mesh&&!(b.fixed&&b.hp===Infinity))own.add(b.mesh);
  const G_=new Map(),gone=new Set(),P0=THREE.Object3D.prototype;
  for(const o of worldGroup.children){const m=o.material,g=o.geometry;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||o.children.length||o.renderOrder||!o.frustumCulled||!o.matrixAutoUpdate||o.layers.mask!==1||o.scale.x*o.scale.y*o.scale.z<=0||own.has(o)||o===groundMesh||Array.isArray(m)||m.transparent||m.isShaderMaterial||o.onBeforeRender!==P0.onBeforeRender||!g||g.userData.keep)continue;
    const A=g.attributes;if(!A.position||!A.normal||!A.uv||A.position.isInterleavedBufferAttribute||A.normal.normalized||g.groups.length>1&&g.drawRange.count!==Infinity)continue;
    const n=(g.index?g.index.count:A.position.count)/3;if(n>900)continue;if(!g.boundingSphere)g.computeBoundingSphere();o.updateMatrix();
    const r=g.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z),big=r>42;twV.copy(g.boundingSphere.center).applyMatrix4(o.matrix);
    const k=[twKey(m),o.castShadow?1:0,o.receiveShadow?1:0,A.color?A.color.itemSize:0,big?'B':Math.floor(twV.x/128)+','+Math.floor(twV.z/128)].join('/');let L=G_.get(k);if(!L)G_.set(k,L=[]);L.push(o);}
  let a=0,z=0;for(const L of G_.values()){if(L.length<2)continue;a+=L.length;z++;let nv=0,ni=0;for(const o of L){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
    const col=!!L[0].geometry.attributes.color,cs=col?L[0].geometry.attributes.color.itemSize:0,P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=col?new Float32Array(nv*cs):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,i=0;
    for(const o of L){const g=o.geometry,A=g.attributes,c=A.position.count,x=g.index;twN.getNormalMatrix(o.matrix);
      for(let q=0;q<c;q++){const w=(v+q)*3;twV.fromBufferAttribute(A.position,q).applyMatrix4(o.matrix);P[w]=twV.x;P[w+1]=twV.y;P[w+2]=twV.z;twV.fromBufferAttribute(A.normal,q).applyMatrix3(twN).normalize();N[w]=twV.x;N[w+1]=twV.y;N[w+2]=twV.z;U[(v+q)*2]=A.uv.getX(q);U[(v+q)*2+1]=A.uv.getY(q);
        if(col)for(let e=0;e<cs;e++)C[(v+q)*cs+e]=A.color.array[q*cs+e]/(A.color.normalized?255:1);}
      if(x)for(let q=0;q<x.count;q++)I[i+q]=x.array[q]+v;else for(let q=0;q<c;q++)I[i+q]=v+q;i+=x?x.count:c;v+=c;gone.add(o);g.dispose();}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(col)g.setAttribute('color',new THREE.BufferAttribute(C,cs));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,L[0].material);m.castShadow=L[0].castShadow;m.receiveShadow=L[0].receiveShadow;worldGroup.add(m);}
  if(gone.size){worldGroup.children=worldGroup.children.filter(o=>{if(!gone.has(o))return true;o.parent=null;return false;});}TWN=[a,z];}
let TWN=null;
// 起伏のある地面（森と渓谷。16.6 万面を、いつも全部描いていた）：VR と同じ分け方（vwTerr）で、遠い区画は粗い形にし、うしろの区画は描かない
const TWT={g:null,n:0,x:0,z:0,a:0,b:0,w:0};
function twTerr(){if(VR.on||QUEST||!VW.mok)return;if(!TERR.on||!groundMesh){if(TWT.g)TWT.g=VW.terr=null;return;}const g=groundMesh.geometry;if(TWT.g!==g){TWT.g=g;TWT.n=0;TWT.x=1e9;vwTerr();}if(!VW.terr||VW.terr.g!==g)return;
  const e=camera.matrixWorld.elements,p=camera.position;let x=-e[8],z=-e[10];const h=Math.sqrt(x*x+z*z);if(h>.5){x/=h;z/=h;}else x=z=0;
  // ふだんは 4 コマに 1 回。速くふり向いたときは待たずに直し、うしろの区画も広めに残す（画面の端で地面が抜けないように）
  const t=Math.abs(x-TWT.a)+Math.abs(z-TWT.b);if(TWT.n-->0&&t<.2)return;TWT.n=3;if(Math.abs(p.x-TWT.x)+Math.abs(p.z-TWT.z)<1.5&&t<.06&&!TWT.w)return;const w=Math.min(.6,t*1.2);if(t<.06&&TWT.w>w)TWT.w=0;else TWT.w=w;TWT.x=p.x;TWT.z=p.z;TWT.a=x;TWT.b=z;VW.dq=MOB?1.1:2;vwTerrUpd(p.x,p.z,x,z,false,.30-TWT.w);}
// 描く順番（スマホと PC）：ほかの物にかくれやすい広い面を、あとに描く（道と歩道 → 地面 → 外の景色 → 空）。かくれた所の色を計算しなくなるだけで、見た目は同じ
const _twb=new THREE.Box3(),_tws=new V3();
function twOrder(){if(VR.on||QUEST)return;if(groundMesh&&!groundMesh.renderOrder)groundMesh.renderOrder=2;for(const o of FAR.g.children){const m=o.material;if(o.isMesh&&!o.renderOrder&&!m.transparent)o.renderOrder=2.5;}
  for(const o of worldGroup.children){const m=o.material;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.renderOrder||!m||Array.isArray(m)||m.transparent)continue;_twb.setFromObject(o).getSize(_tws);if(_tws.y<.8&&_tws.x*_tws.z>400)o.renderOrder=1;}}

// 交差点の板：真ん中（出撃の場所）から斜めにまっすぐ見ると、板の角がちょうどカメラの真横に来て、試験の環境では絵の位置の計算がつぶれ、
// 板の全部が灰色一色になっていた。左右のそろわない所で分けておき、大きな三角形の角が真横に来ないようにする
function twPlate(g){const p=g.attributes.position,u=g.attributes.uv,X=[-10,-5.3,-1.1,4.6,10],Y=[-10,-6.1,-1.8,3.7,10];for(let i=0;i<p.count;i++){const x=X[Math.round((p.getX(i)+10)/5)],y=Y[Math.round((p.getY(i)+10)/5)];p.setXY(i,x,y);u.setXY(i,(x+10)/20,(y+10)/20);}return g;}

// ================= 同じ形の物を、見えている分だけ描く（スマホと PC） =================
// 電柱・木・街灯・信号・塀・生け垣・家・コンテナなど。前は 160m の区画ごと、または地図の全部をまとめて描いていた。
// 種類ごとに全部の置き場所を持っておき、画面に入る物だけを前に詰めて描く。近くは細かい形、遠くは粗い形、影は影の届く所だけ。
// VR は part_world.js の vwSet が同じことをするので、ここは使わない
const TWS={L:[],g:new THREE.Group(),F:new THREE.Frustum(),m:new THREE.Matrix4(),x:1e9,y:0,z:0,q:new THREE.Quaternion(),e0:0,e5:0,sx:0,sz:0,dirty:true,warm:0,lo:0},twOn=()=>!VR.on&&!QUEST;
TWS.g.name='tw';TWS.g.matrixAutoUpdate=false;scene.add(TWS.g);
// 葉のように穴のあいた絵は、うしろの物まで色を計算してから捨てることになる。手前の物から順に並べると、うしろの葉は計算の前に捨てられる。
// 距離で 32 組に分けて、組の順に詰める（組の中は、もとの順のまま）。VR（part_world.js の vwSets）も同じ
const TFB={i:new Int32Array(4096),q:new Uint8Array(4096),k:new Int32Array(128)},tfOn=m=>[].concat(m).some(q=>q&&q.alphaTest>0),tfBin=d=>Math.min(31,Math.sqrt(d)*1.8|0);
function tfFit(n){if(TFB.i.length<n){TFB.i=new Int32Array(n*2);TFB.q=new Uint8Array(n*2);}TFB.k.fill(0);}
function tfSum(l){const K=TFB.k;let a=0;for(let q=l*32,e=q+32;q<e;q++){const c=K[q];K[q]=a;a+=c;}return a;}
// 葉の影：札の四角ではなく、葉の形で影を落とす。幹など切りぬかない所は uv.x を -9 にして見分ける（1 回の描画で済む）
const TWD=new Map(),twCut=mat=>{const L=[].concat(mat).filter(m=>m&&m.alphaTest>0&&m.map);return L.length&&L.every(m=>m.map===L[0].map)?L[0]:null;};
function twCutMat(m){let d=TWD.get(m.map);if(!d){d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:m.map,alphaTest:Math.min(.5,m.alphaTest)});d.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','if(vUv.x>-1.&&diffuseColor.a<ALPHATEST)discard;');};TWD.set(m.map,d);}return d;}
function twCutGeo(g,mat){let c=TWD.get(g);if(c)return c;const p=g.attributes.position,t=g.attributes.uv,ix=g.index;if(!t||t.normalized||p.normalized||p.isInterleavedBufferAttribute||t.isInterleavedBufferAttribute)return null;
  const n=p.count,P=new Float32Array(n*3),U=new Float32Array(n*2),A=[].concat(mat);for(let i=0;i<n;i++){P[i*3]=p.getX(i);P[i*3+1]=p.getY(i);P[i*3+2]=p.getZ(i);U[i*2]=t.getX(i);U[i*2+1]=t.getY(i);}
  if(Array.isArray(mat))for(const q of g.groups){const m=A[q.materialIndex];if(m&&m.alphaTest>0)continue;for(let k=q.start,e=Math.min(q.start+q.count,ix?ix.count:n);k<e;k++)U[(ix?ix.getX(k):k)*2]=-9;}
  c=new THREE.BufferGeometry();c.setAttribute('position',new THREE.BufferAttribute(P,3));c.setAttribute('uv',new THREE.BufferAttribute(U,2));if(ix)c.setIndex(ix.clone());c.boundingSphere=g.boundingSphere;TWD.set(g,c);g.addEventListener('dispose',()=>{if(TWD.get(g)===c){TWD.delete(g);c.dispose();}});return c;}
class TwSet{
  // n 個数, hi 近くの形, lo 遠くの形, d0 ここまで近くの形, d1 ここまで描く, mat 材質, cast 影を落とすか, sg 影の形, tr 粗い形を後で作るときの割合
  constructor(o){const n=o.n;Object.assign(this,{lo:null,d0:1e9,d1:1e9,cast:false,sg:null,tr:0,cw:true},o);const g=this.hi;if(!g.boundingSphere)g.computeBoundingSphere();this.bc=g.boundingSphere.center;this.br=g.boundingSphere.radius;
    this.M=new Float32Array(n*16);this.C=new Float32Array(n*3).fill(1);this.B=new Float32Array(n*4);this.instanceMatrix={array:this.M,version:0,set needsUpdate(v){this.version++;TWS.dirty=true;}};
    this.fb=tfOn(this.mat);this.a=this.mk(g);this.b=this.lo?this.mk(this.lo):null;this.s=this.cast?this.mkS(this.sg||this.lo||g):null;TWS.L.push(this);TWS.dirty=true;}
  mk(g){const m=new THREE.InstancedMesh(g,this.mat,this.n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(this.n*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.matrixAutoUpdate=false;m.count=0;m.visible=false;m.receiveShadow=HQ;m.renderOrder=this.fb?.5:0;TWS.g.add(m);return m;}
  // 影だけの形。葉の札は、葉の形に切りぬく
  mkS(g){const c=twCut(this.mat),q=c&&twCutGeo(g,this.mat);if(!q)return this.mk(g);const m=this.mk(q);m.material=c;m.customDepthMaterial=twCutMat(c);return m;}
  setMatrixAt(i,m){const e=m.elements,B=this.B,c=this.bc,j=i*4;this.M.set(e,i*16);const s=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]));
    B[j]=e[0]*c.x+e[4]*c.y+e[8]*c.z+e[12];B[j+1]=e[1]*c.x+e[5]*c.y+e[9]*c.z+e[13];B[j+2]=e[2]*c.x+e[6]*c.y+e[10]*c.z+e[14];B[j+3]=s*this.br;}
  setColorAt(i,c){c.toArray(this.C,i*3);if(c.r!==1||c.g!==1||c.b!==1)this.cw=false;}
  drop(){for(const m of [this.a,this.b,this.s])if(m){TWS.g.remove(m);m.dispose();}for(const g of [this.hi,this.lo,this.sg])if(g&&!g.userData.keep)g.dispose();}
}
function twClear(){for(const S of TWS.L)S.drop();TWS.L.length=0;TWS.dirty=true;TWS.lo=0;TWS.warm=3;}
// C が無いとき（どれも白、または影だけの形）は、色を写さない
const twPut=(m,k,M,C,i)=>{const a=m.instanceMatrix.array;let p=k*16,q=i*16;for(let e=0;e<16;e++)a[p+e]=M[q+e];if(!C)return;const c=m.instanceColor.array;p=k*3;q=i*3;c[p]=C[q];c[p+1]=C[q+1];c[p+2]=C[q+2];};
const twEnd=(m,k,C)=>{if(!m)return;m.count=k;m.visible=k>0;if(k){const a=m.instanceMatrix;a.updateRange.count=k*16;a.needsUpdate=true;if(!C)return;const c=m.instanceColor;c.updateRange.count=k*3;c.needsUpdate=true;}};
function twFrame(){const T=TWS,g=T.g,cam=camera;g.visible=twOn()&&worldGroup.visible;if(!g.visible||!T.L.length)return;cam.updateMatrixWorld();
  // 粗い形は、読み込みが済んでから 1 コマに 1 つずつ作る
  if(T.lo<T.L.length&&VW.mok){const S=T.L[T.lo++];if(!S.lo&&S.tr){const q=vwSimp(S.hi,S.tr,S.te||.05);if(q&&q!==S.hi){S.lo=q;S.b=S.mk(q);if(S.s){TWS.g.remove(S.s);S.s.dispose();S.s=S.mkS(q);}T.dirty=true;}}}
  const p=cam.position,e=cam.projectionMatrix.elements,sh=sun.castShadow,st=sun.target.position,mx=Math.abs(p.x-T.x)+Math.abs(p.y-T.y)+Math.abs(p.z-T.z),ms=Math.abs(st.x-T.sx)+Math.abs(st.z-T.sz);
  if(!T.dirty&&!T.warm&&mx<1.3&&ms<3&&Math.abs(cam.quaternion.dot(T.q))>.9996&&e[0]===T.e0&&e[5]===T.e5&&T.sl===SUN_OFF.x+SUN_OFF.y*3+SUN_OFF.z*7)return;
  T.dirty=false;const w=T.warm>0;if(w)T.warm--;T.x=p.x;T.y=p.y;T.z=p.z;T.q.copy(cam.quaternion);T.e0=e[0];T.e5=e[5];T.sx=st.x;T.sz=st.z;T.sl=SUN_OFF.x+SUN_OFF.y*3+SUN_OFF.z*7;
  const P=T.F.setFromProjectionMatrix(T.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).planes,a0=P[0].normal,a1=P[1].normal,a2=P[2].normal,a3=P[3].normal,c0=P[0].constant,c1=P[1].constant,c2=P[2].constant,c3=P[3].constant;
  // 影の届く四角（太陽から見た横と縦）
  const l=Math.hypot(SUN_OFF.x,SUN_OFF.y,SUN_OFF.z),lx=SUN_OFF.x/l,ly=SUN_OFF.y/l,lz=SUN_OFF.z/l,h=Math.hypot(lx,lz)||1e-6,ux=lz/h,uz=-lx/h,vx=ly*uz,vy=lz*ux-lx*uz,vz=-ly*ux,R=(sun.shadow.camera.right||50)+4;
  for(const S of T.L){const B=S.B,M=S.M,C=S.cw?null:S.C,n=S.n,A=S.a,L=S.b,H=sh?S.s:null,d0=S.d0,d1=S.d1,fb=S.fb&&n>3;let ka=0,kb=0,ks=0,nv=0;if(fb)tfFit(n);
    for(let i=0,j=0;i<n;i++,j+=4){const r=B[j+3];if(r<=0)continue;const x=B[j],y=B[j+1],z=B[j+2],dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
      if(d<d1){const q=-(r+1.5+.07*d);if(!(a0.x*x+a0.y*y+a0.z*z+c0<q||a1.x*x+a1.y*y+a1.z*z+c1<q||a2.x*x+a2.y*y+a2.z*z+c2<q||a3.x*x+a3.y*y+a3.z*z+c3<q)){if(fb){const q=tfBin(d)+(L&&d>d0?32:0);TFB.i[nv]=i;TFB.q[nv++]=q;TFB.k[q]++;}else if(L&&d>d0)twPut(L,kb++,M,C,i);else twPut(A,ka++,M,C,i);}}
      if(H){const sx=x-st.x,sy=y-st.y,sz=z-st.z,u=sx*ux+sz*uz,v=sx*vx+sy*vy+sz*vz,q=R+r;if(u<q&&u>-q&&v<q&&v>-q)twPut(H,ks++,M,null,i);}}
    if(fb){ka=tfSum(0);kb=tfSum(1);for(let j=0;j<nv;j++){const q=TFB.q[j];twPut(q<32?A:L,TFB.k[q]++,M,C,TFB.i[j]);}}
    if(w){if(!ka)twPut(A,ka++,M,C,0);if(L&&!kb)twPut(L,kb++,M,C,0);if(H&&!ks&&H.customDepthMaterial)twPut(H,ks++,M,null,0);}
    twEnd(A,ka,C);twEnd(L,kb,C);if(S.s){twEnd(S.s,ks);S.s.visible=false;}}}
// 影だけの形は、影を描くときにだけ見せる（画面には描かない）
{const sm=renderer.shadowMap,f=sm.render;sm.render=function(a,b,c){const L=TWS.g.visible?TWS.L:[];for(const S of L)if(S.s){S.s.castShadow=true;S.s.visible=S.s.count>0;}try{return f.call(this,a,b,c);}finally{for(const S of L)if(S.s)S.s.visible=false;}};}
// 壊れる物（BK）の 1 種類
function twBk(d){const n=d.items.length,br=(d.base.boundingSphere||(d.base.computeBoundingSphere(),d.base.boundingSphere)).radius,tree=!!d.baseLo,tri=(d.base.index?d.base.index.count:d.base.attributes.position.count)/3,lo=d.baseLo||d.lod||d.lodT||null;
  const S=new TwSet({n,hi:d.base,lo,sg:d.baseSh||null,mat:d.mat,name:d.name,cast:HQ&&(!MOB||br>=1.1),d0:tree?(MOB?32:95):lo?(MOB?17:50):br>2.5?(MOB?30:70):(MOB?14:40),d1:tree?1e9:br>4?(MOB?330:600):br>2?(MOB?230:420):br>1.1?(MOB?150:300):(MOB?85:200),tr:lo?0:tri>1000?.2:tri>420?.32:MOB&&tri>200?.45:0,te:.03});
  d.items.forEach((it,j)=>{it.im=S;it.j=j;it.imLo=null;_q.setFromAxisAngle(_v1.set(0,1,0),it.yaw);_p.set(it.x,groundY(it.x,it.z),it.z);_s.setScalar(it.s);_m.compose(_p,_q,_s);S.setMatrixAt(j,_m);S.setColorAt(j,it.tint||_white);const k=gk(it.x,it.z);let L=BKGRID.get(k);if(!L)BKGRID.set(k,L=[]);L.push(it);});}
// できあがった並び（生け垣、道ばたの小物、車止めなど）を引き取る
function twTake(im,o){if(!twOn()||!im||!im.count)return im;const n=im.count,S=new TwSet(Object.assign({n,hi:im.geometry,mat:im.material,cast:im.castShadow},o));for(let i=0;i<n;i++){im.getMatrixAt(i,_m);S.setMatrixAt(i,_m);}if(im.instanceColor){S.C.set(im.instanceColor.array.subarray(0,n*3));S.cw=false;}im.dispose();return null;}
