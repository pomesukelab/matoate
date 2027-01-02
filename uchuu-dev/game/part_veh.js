// ================= 車両：偵察車、8 輪装甲車、ロケット砲車（戦車の形と機銃は part_tank.js） =================
// 場所は車体の座標（x=左+, y=上+, z=前+、m。原点は車体の中心の真下の地面）。
// a＝運転と主な武器の席、b＝機銃の席。y はハッチや輪の高さで、立つ人の目はその .76 上。g:1 は砲塔といっしょに回る席、sit は座る席
// cam＝スマホの視点（後ろへ、上へ）、zf＝ズームの画角。ロケット砲車は、落とす地面が見えるように高くする
// 機銃は、前を向けておく。装甲車とロケット砲車では、運転する人の頭と砲塔の上を銃身が通るように、高い台（up）に載せ、運転する人は少し低く立つ（前も後ろも撃てる）
// hw,hl＝幅と長さの半分、ca,cr＝ぶつかる判定の円 2 つ（前後の位置と半径）、L＝軸の間、ra＝後ろの軸、sa＝かじの最大、lat＝曲がるときの横の力の上限
const VKD={
 tank:{name:'戦車',gun:'主砲',hw:1.84,hl:3.6,ca:1.4,cr:1.9,ar:.55,ex:3.6,cam:[15,4.6],zf:28},
 scout:{name:'偵察車',gun:'運転席',body:'SCB',parts:{SCB:17.6},wh:{k:0,x:.88,r:.46,z:[1.5,-1.5],st:[1,0]},spare:[0,1.17,-2.44],
  L:3,ra:-1.5,spd:21,rev:8,acc:6.6,brk:12,lat:8,sa:.60,hw:1.08,hl:2.52,ca:1.42,cr:1.14,push:12,run:.40,hit:.30,hp:1500,ar:.85,ex:2.2,cam:[9.8,1.75],zf:45,
  mg0:1,a:{x:-.42,y:.94,z:-.22,sit:1},b:{x:0,y:1.71,z:-1.15},mgs:[{x:0,y:1.71,z:-1.15,k:1,s:0}],sway:[.0062,.0068,70,7],snd:[40,66],exh:[-.74,.54,-2.4]},
 apc:{cb:[1.6,1.30,.50],up:-3.45,name:'8輪装甲車',gun:'機関砲',body:'APH',tur:'APT',parts:{APH:20.4,APT:10.6,MLH:21.1},at:[0,2.04,.10],wh:{k:1,x:1.17,r:.565,z:[2.42,1.12,-.72,-2.02],st:[1,.62,0,0]},
  L:3.35,ra:-1.37,spd:15,rev:6,acc:4,brk:8.5,lat:5.2,sa:.52,hw:1.42,hl:3.75,ca:2.25,cr:1.48,push:30,run:.85,hit:.8,crush:1,hp:2900,ar:.60,ex:2.7,cam:[15.5,4.2],zf:30,
  a:{g:1,x:0,y:.33,z:-.38},b:{x:0,y:3.02,z:-2.05},mgs:[{x:0,y:3.02,z:-2.05,k:.9,s:0}],sway:[.0052,.0048,58,6],snd:[30,46],exh:[-1.29,2.05,-.15],
  tm:2.3,ta:9,pm:[-.13,.85],pr:1.7,mag:40,ammo:400,rof:4.6,rl:3.2,wn:'35mm機関砲'},
 mlrs:{cb:[1.6,1.30,.50],name:'ロケット砲車',gun:'ロケット',body:'MLH',tur:'MLT',parts:{MLH:21.1,MLT:18},at:[0,1.36,-2.02],wh:{k:1,x:1.02,r:.565,z:[2.62,-1.38,-2.68],st:[1,0,0]},
  L:4.65,ra:-2.03,spd:14.5,rev:5.5,acc:3.6,brk:8,lat:4.6,sa:.60,hw:1.30,hl:4.0,ca:2.5,cr:1.40,push:22,run:.60,hit:.55,hp:1900,ar:.75,ex:2.5,cam:[17,8.5],zf:42,
  a:{x:0,y:2.41,z:2.62},b:{x:0,y:3.02,z:1.40},mgs:[{x:0,y:3.02,z:1.40,k:.9,s:0}],sway:[.0060,.0064,50,5.4],snd:[29,44],exh:[-1.09,2.6,1.3],
  tm:1.0,ta:4,pr:.75,mag:12,ammo:72,rof:4.4,rl:9,wn:'ロケット弾'}};
const vkD=v=>VKD[v.kind]||VKD.tank;
// ---- 模型の読み込み（Quest は fp/veh、スマホと PC は小さい fp/veh/p）。形は asset/work/veh_lod.mjs、絵は veh_tex.py で作る
const VKA={ld:0,m:new Map(),q:[],ok:new Set(),man:null,pk:new Map(),job:0};
function vkGeo(buf){const n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o=4+n;const v=h.v,P=new Int16Array(buf,o,v*4);o+=v*8;const N=new Int8Array(buf,o,v*4);o+=v*4;const T=new Int8Array(buf,o,v*4);o+=v*4;const U=new Uint16Array(buf,o,v*2);o+=v*4;const I=new Uint16Array(buf,o,h.i),p=new Float32Array(v*3);
  for(let i=0;i<v;i++)for(let k=0;k<3;k++)p[i*3+k]=P[i*4+k]/32767*h.s+h.c[k];
  const A={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(N,4,true),tg:new THREE.BufferAttribute(T,4,true),uv:new THREE.BufferAttribute(U,2,true)},parts=new Map();
  for(const q of h.parts){let sp=null;parts.set(q.id,q.l.map(([s,c])=>{const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);g.setIndex(new THREE.BufferAttribute(I.slice(s,s+c),1));g.userData.keep=true;
    if(!sp){const b=new THREE.Box3(),t=new V3();for(let i=s;i<s+c;i++)b.expandByPoint(t.fromArray(p,I[i]*3));sp=b.getBoundingSphere(new THREE.Sphere());}g.boundingSphere=sp;return g;}));}
  return {h,parts};}
async function vkLoad(){if(VKA.ld)return;VKA.ld=1;const B='fp/veh/'+(QUEST||VR.on?'':'p/')+'v_';
  const one=async(k,K)=>{if(VKA.m.has(k))return;const [b,c,n,m]=await Promise.all([fetch(B+k+'.bin').then(r=>{if(!r.ok)throw new Error(k);return r.arrayBuffer();}),fpTex(B+k+'_c.jpg',8),fpTex(B+k+'_n.jpg',4),fpTex(B+k+'_m.jpg',2)]),a=vkGeo(b);a.mat=tkMat({c,n,m},K);if(k==='MLT')vkTubes(a);if(k==='MLH')vkFuse(a);VKA.m.set(k,a);VKA.q.push(c,n,m);};
  try{await one('VHW',6.1);for(const k of ['scout','apc','mlrs']){for(const q in VKD[k].parts)await one(q,VKD[k].parts[q]);if(k==='scout')VKA.man=await vkMan().catch(()=>null);VKA.ok.add(k);}VKA.ld=2;}
  catch(e){VKA.ld=0;console.warn('車両の模型を読めませんでした',e);}}
// 機銃の席から走らせている間、運転席に座らせておく隊員（動かない形）。点の色は sRGB のまま渡す（線形にするのは、写実版の color_fragment。ここでも直すと、2 回かかってまっ黒になる）
async function vkMan(){const b=await fetch('fp/veh/man_driver.bin').then(r=>{if(!r.ok)throw new Error('man');return r.arrayBuffer();}),d=new DataView(b),v=d.getUint32(0,true),n=d.getUint32(4,true),P=new Int16Array(b.slice(8,8+v*6)),p=new Float32Array(v*3),q=new Float32Array(v*3),c=new Float32Array(v*3);let o=8+v*6;const N=new Int8Array(b,o,v*3);o+=v*3;const C=new Uint8Array(b,o,v*3);o+=v*3;
  for(let i=0;i<v*3;i++){p[i]=P[i]/8000;q[i]=N[i]/127;c[i]=C[i]/255;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+n*2)),1));g.computeBoundingSphere();g.userData.keep=true;
  return {g,m:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0})};}
// 機銃の台（部品 1）を、砲車の車体（部品 0）と同じ 1 つの形にまとめる。頂点は共有しているので、面の並びをつなぐだけ
function vkFuse(a){const A=a.parts.get(0),B=a.parts.get(1);if(!A||!B)return;const sp=new THREE.Box3(new V3(-1.6,.3,-4),new V3(1.6,3.2,4.2)).getBoundingSphere(new THREE.Sphere());a.parts.set(0,A.map((g,i)=>{const q=B[Math.min(i,B.length-1)].index.array,I=new Uint16Array(g.index.count+q.length),h=new THREE.BufferGeometry();I.set(g.index.array);I.set(q,g.index.count);for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(new THREE.BufferAttribute(I,1));h.userData.keep=true;h.boundingSphere=sp;return h;}));}
// ロケット弾の面を、筒ごとに、撃つ順に並べ直す（先頭から描かないようにするだけで、撃った分が消える）
const MLO=[8,11,9,10,4,7,5,6,0,3,1,2];
function vkTubes(a){const C=a.h.meta.tubes;a.off=a.parts.get(3).map(g=>{const p=g.attributes.position.array,I=g.index.array,B=C.map(()=>[]);for(let i=0;i<I.length;i+=3){const x=(p[I[i]*3]+p[I[i+1]*3]+p[I[i+2]*3])/3,y=(p[I[i]*3+1]+p[I[i+1]*3+1]+p[I[i+2]*3+1])/3;let k=0,d=1e9;C.forEach((c,j)=>{const q=(c[0]-x)**2+(c[1]-y)**2;if(q<d){d=q;k=j;}});B[k].push(I[i],I[i+1],I[i+2]);}
  const o=[0],J=[];for(const k of MLO){J.push(...B[k]);o.push(J.length);}I.set(J);g.userData.off=o;return o;});}
const vkGlass=()=>VKA.glass||(VKA.glass=new THREE.MeshStandardMaterial({color:0x2a3d42,transparent:true,opacity:.26,roughness:.06,metalness:0,depthWrite:false}));
const _w1=new V3(),_w2=new V3(),_w3=new V3(),_w4=new V3(),_wq=new Q(),_wq2=new Q(),_wq3=new Q(),_wm=new M4(),_wm2=new M4(),_wx=new V3(1,0,0),_wy=new V3(0,1,0),_wz=new V3(0,0,1),_w11=new V3(1,1,1);
class VCar{constructor(v){const D=this.D=VKD[v.kind];this.v=v;const R=this.root=new THREE.Group(),B=this.body=new THREE.Group();R.add(B);this.Lo=[];this.mk=(g,m,p)=>{const o=new THREE.Mesh(g,m);p.add(o);return o;};
    const mk=(k,id,p,c)=>{const a=VKA.m.get(k),g=a.parts.get(id);if(!g)return null;const o=this.mk(g[0],id===6?vkGlass():a.mat,p);if(c)o.position.set(-c[0],-c[1],-c[2]);this.Lo.push([o,g]);return o;};
    mk(D.body,0,B);this.tur=new THREE.Group();this.gun=new THREE.Group();this.tur.add(this.gun);B.add(this.tur);this.mgp=B;this.mgs=D.mgs;const M=VKA.m.get(D.body).h.meta;
    if(v.kind==='scout'){this.gl=mk('SCB',6,B);if(this.gl)this.gl.renderOrder=3;const c=M.part.wheel,O=new THREE.Group(),S=this.whl=new THREE.Group();O.position.set(c[0],c[1],c[2]);O.rotation.x=M.wa;O.add(S);B.add(O);const w=mk('SCB',1,S);O.updateMatrix();w.matrixAutoUpdate=false;w.matrix.copy(O.matrix).invert();if(VKA.man){this.man=this.mk(VKA.man.g,VKA.man.m,B);this.man.position.set(D.a.x,0,0);this.man.scale.setScalar(1e-4);this.man.frustumCulled=false;this.mw=4;}}
    if(D.up){this.up=mk('MLH',1,B);if(this.up)this.up.position.z=D.up;}
    if(D.tur){const k=D.tur,T=VKA.m.get(k).h.meta,p=T.part.gun;this.tur.position.set(...D.at);this.gun.position.set(...p);mk(k,0,this.tur);
      if(v.kind==='apc'){mk(k,1,this.gun,p);this.brl=mk(k,2,this.gun,p);this.bz0=-p[2];this.mz=new V3(T.mz[0]-p[0],T.mz[1]-p[1],T.mz[2]-p[2]);}
      else{mk(k,1,this.gun,p);this.rk=mk(k,3,this.gun,p);this.tb=T.tubes.map(c=>new V3(c[0]-p[0],c[1]-p[1],T.z[1]-p[2]));const A=T.part.cylA,C=T.part.cylB,H=[A,C].map((c,i)=>{const q=new THREE.Group();q.position.set(0,c[1],c[2]);this.tur.add(q);mk(k,i?4:2,q,[0,c[1],c[2]]);return q;}),r0=Math.atan2(C[1]-A[1],C[2]-A[2]);
        this.raise=a=>{this.gun.rotation.x=-a;const y=C[1]-p[1],z=C[2]-p[2],c=Math.cos(a),s=Math.sin(a),by=p[1]+y*c+z*s,bz=p[2]+z*c-y*s,r=-(Math.atan2(by-A[1],bz-A[2])-r0);H[1].position.set(0,by,bz);H[0].rotation.x=H[1].rotation.x=r;};this.fp=new V3();}}
    this.G=[];mgMake(this,this.mk,0);const W=D.wh,a=VKA.m.get('VHW'),n=W.z.length*2+(D.spare?1:0),g=a.parts.get(W.k),im=this.w=new THREE.InstancedMesh(g[0],a.mat,n);this.wc=a.h.meta.centers[W.k];im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);R.add(im);this.Lo.push([im,g]);D.wg=g;this.dy=new Float32Array(n);this.sp=0;
    this.p=this.pv=this.ro=this.rv=this.h=this.hv=this.tp=this.tr=this.rec=this.sp0=0;this.fired=-1;for(const [o,q] of this.Lo)o.userData.shG=q[q.length-1];scene.add(R);this.mark(R);if(this.gl)this.gl.castShadow=false;this.wheels(true);}
  mark(R){VTank.prototype.mark.call(this,R);}
  floor(x,z){return VTank.prototype.floor.call(this,x,z);}
  mgi(){return 0;}
  mgW(){return this.v.yaw;}
  get my(){return this.G[this.mgi()]||this.G[0];}get mgP(){return this.my.P;}get mgY(){return this.my.Y;}
  detail(l,f){const w=l&&f?l+1:l;if(w!==this.lw){this.lw=w;const g=this.D.wg;this.w.geometry=g[Math.min(w,g.length-1)];}if(l===this.lod)return;this.lod=l;const s=!PH.on||VR.on||l<2;for(const [o,g] of this.Lo){if(o===this.w)continue;o.geometry=g[Math.min(l,g.length-1)];if(o!==this.gl&&!o.isInstancedMesh)o.castShadow=s||o.geometry.index.count>540;}this.fired=-1;} // スマホで離れているときは、小さい部品の影を描かない
  wheels(f){const W=this.D.wh,c=this.wc,v=this.v,im=this.w,a=this.sp;let j=0;W.z.forEach((z,i)=>{for(const s of [1,-1]){_wq.setFromAxisAngle(_wy,(v.st||0)*W.st[i]+(s>0?0:Math.PI));_wq.multiply(_wq2.setFromAxisAngle(_wx,s*a));_wm.compose(_w1.set(s*W.x,W.r+this.dy[j],z),_wq,_w11);im.setMatrixAt(j++,_wm.multiply(_wm2.makeTranslation(-c[0],-c[1],-c[2])));}});
    if(this.D.spare&&f){const q=this.D.spare;_wm.compose(_w1.set(q[0],q[1],q[2]),_wq.setFromAxisAngle(_wy,Math.PI/2),_w11);im.setMatrixAt(j,_wm.multiply(_wm2.makeTranslation(-c[0],-c[1],-c[2])));}im.instanceMatrix.needsUpdate=true;}
  // 壊れたとき：傾けて、黒くこげた色にする
  burn(){this.unpark();const v=this.v;v.spd=v.wy=0;v.pitch=v.kind==='apc'?-.10:.05;this.root.traverse(o=>{if(o.isMesh&&o.material.userData.tk)o.material=tkBurnt(o.material);});this.tur.rotation.z=.06;for(const m of this.G)m.P.rotation.x=-.42;if(this.gl)this.gl.visible=false;if(this.man)this.man.visible=false;this.bk=v.kind==='scout'?-.10:-.13;}
  update(dt){const v=this.v,D=this.D,W=D.wh,me=VEH.cur===v,on=me||coAboard(v),hx=Math.sin(v.yaw),hz=Math.cos(v.yaw),lx=hz,lz=-hx,sp=Math.abs(v.spd),mv=sp>.03||Math.abs(v.pos.x-this.px)+Math.abs(v.pos.z-this.pz)>.002;this.px=v.pos.x;this.pz=v.pos.z;
    const F=(a,b)=>this.floor(v.pos.x+hx*a+lx*b,v.pos.z+hz*a+lz*b),z0=W.z[0],z1=W.z[W.z.length-1];
    if(mv||on||this.first!==false){this.first=false;const cl=q=>clamp(q,v.pos.y-1.2,v.pos.y+1.0),fl=cl(F(z0,W.x)),fr=cl(F(z0,-W.x)),bl=cl(F(z1,W.x)),br=cl(F(z1,-W.x)),t=(fl+fr-bl-br)/2/(z0-z1);this.gh=(fl+fr+bl+br)/4-t*(z0+z1)/2;this.gp=Math.atan(t);this.gr=Math.atan2((fl+bl-fr-br)/2,W.x*2);}
    const kt=this.fs?Math.min(1,dt*9):1;this.fs=1;this.tp+=(this.gp-this.tp)*kt;this.tr+=(this.gr-this.tr)*kt;
    // 車体のばね：加減速で前後に、曲がると外側に傾く
    const S=D.sway,ac=dt>0?clamp((v.spd-this.sp0)/dt,-16,16):0;this.sp0=v.spd;const wy=v.wy||0;this.pv+=(-S[2]*(this.p-ac*S[0])-S[3]*this.pv)*dt;this.rv+=(-S[2]*(this.ro-wy*v.spd*S[1])-S[3]*this.rv)*dt;const bump=sp>.5?(Math.sin(this.sp*W.r*2.3)*.5+Math.sin(this.sp*W.r*1.31+1))*Math.min(1,sp/10)*1.1:0;this.hv+=(-90*this.h-8*this.hv+bump)*dt;
    this.p=clamp(this.p+this.pv*dt,-.12,.12);this.ro=clamp(this.ro+this.rv*dt,-.10,.10);this.h=clamp(this.h+this.hv*dt,-.12,.12);const idle=on&&!v.dead?Math.sin(time*61)*.0009+Math.sin(time*43)*.0007:0;this.rec=Math.max(0,this.rec-dt*(this.rec>.7?16:5));
    const R=this.root;R.position.copy(v.pos);R.rotation.set(-this.tp,v.yaw,this.tr,'YXZ');R.updateMatrix();this.body.position.set(0,this.h+idle+(this.bk||0),0);this.body.rotation.set(-this.p,0,this.ro);
    if(D.pm)sgHold(this,v,me,D.pm[0],D.pm[1]);if(D.tur){this.tur.rotation.y=v.turYaw-v.yaw;if(this.raise)this.raise(v.pitch);else this.gun.rotation.x=-v.pitch;if(this.brl){const e=this.rec;this.brl.position.z=this.bz0-.17*(e>.7?(1-e)/.3:Math.pow(e/.7,1.5));}
      if(this.rk){const n=v.mag===undefined?12:v.rl>0?Math.floor(12*clamp(1-v.rl/D.rl,0,1)):v.mag,f=12-clamp(n,0,12);if(f!==this.fired){this.fired=f;const g=this.rk.geometry,o=g.userData.off;this.rk.visible=f<12&&!this.pk;for(const q of new Set([g,this.rk.userData.shG]))if(q.userData.off)q.setDrawRange(q.userData.off[f],q.userData.off[12]-q.userData.off[f]);}}}
    if(this.whl)this.whl.rotation.z=-(v.st||0)*3.2;if(this.man){if(this.mw>0){if(!--this.mw){this.man.scale.setScalar(1);this.man.frustumCulled=true;}}else this.man.visible=!v.dead&&on&&!vkDriver(v);}if(!v.dead)mgPose(this,dt,me);
    const c=camera.position,dx=v.pos.x-c.x,dz=v.pos.z-c.z,d=Math.hypot(dx,dz);R.visible=d<300;if(!R.visible)return;const near=PH.on&&!VR.on?me&&FPV:me&&(VR.on||FPV);const ph=PH.on&&!VR.on,q=VR.on?VW.lq||1:1,l=near||d<(ph?4.5:6)?0:d<(ph?9:13)*q?1:d<(ph?20:30)*q?2:3;this.detail(l,d>9);this.mgLod(near&&v.mg||nzUp(v,me)?0:ph?(d<9?1:2):near||d<7?0:d<14*q?1:2);this.park(l);
    if(this.gl)this.gl.material.opacity=me&&!v.mg&&(VR.on||FPV)?.13:.26;
    if(mv||this.st0!==v.st||!this.set){this.set=true;this.st0=v.st;this.sp+=v.spd*dt/W.r;let j=0;const tt=Math.tan(this.tp),rr=Math.tan(this.tr);for(const z of W.z)for(const s of [1,-1]){const f=v.dead?0:F(z,s*W.x)-(v.pos.y+tt*z+rr*s*W.x),t=clamp(f,-.13,.15)+(sp>1?Math.sin(this.sp*2.3+z*3+s)*.010:0);this.dy[j]+=((v.dead?-.05:t)-this.dy[j])*Math.min(1,dt*18);j++;}this.wheels(!this.sset);this.sset=1;}}
  // 止まっていて、だれも乗っていない間：砲塔まわり（偵察車は車体とハンドル）を、1 つにまとめた形で描く
  park(l){const v=this.v,D=this.D,B=D.tur?this.tur:this.body,ok=l>0&&!v.dead&&VEH.cur!==v&&!coAboard(v)&&!v.pitch&&!this.rec&&!(v.st||0)&&(v.mag||0)===(D.mag||0)&&!(this.fired>0);
    if(ok){const k=v.kind+l;let g=VKA.pk.get(k);if(!g){if(VKA.job)return this.unpark();VKA.job=1;const L=this.pl||(this.pl=this.Lo.map(x=>x[0]).filter(o=>o!==this.w&&o!==this.gl&&o!==this.up&&(!D.tur||vkIn(o,B))));this.root.updateMatrixWorld(true);const V=new M4().copy(B.matrixWorld).invert();
        const mk=n=>{const k=v.kind+n;let h=VKA.pk.get(k);if(!h){h=vkJoin(L.map(o=>{const q=this.Lo.find(x=>x[0]===o)[1];return [q[Math.min(n,q.length-1)],new M4().multiplyMatrices(V,o.matrixWorld)];}));VKA.pk.set(k,h);}return h;};g=mk(l);mk(3);}
      if(!this.pl)this.pl=this.Lo.map(x=>x[0]).filter(o=>o!==this.w&&o!==this.gl&&o!==this.up&&(!D.tur||vkIn(o,B)));
      if(!this.pm){const m=this.pm=this.mk(g,this.pl[0].material,B);m.castShadow=true;m.receiveShadow=!VR.on;m.userData.tk=true;m.userData.shG=VKA.pk.get(v.kind+3);}this.pm.geometry=g;if(!this.pk){this.pk=true;this.pm.visible=true;for(const o of this.pl)o.visible=false;}}
    else this.unpark();}
  unpark(){if(!this.pk)return;this.pk=false;this.pm.visible=false;for(const o of this.pl)o.visible=true;this.fired=-1;}
  mgLod(l){const Q=tkLods();if(!Q||l===this.lmg&&this.nmg===this.G.length&&this.nv===VR.on)return;this.lmg=l;this.nmg=this.G.length;this.nv=VR.on;const F=nzLod(Q);const s=!PH.on||VR.on||l<2;for(const m of this.G)m.M.forEach((o,i)=>{o.userData.shG=F[i][2];o.geometry=F[i][l];o.castShadow=s||!i;});}}
// 運転席に人が座っているか（座っていれば、動かない隊員は出さない）
function vkDriver(v){const me=VEH.cur===v&&!v.mg,ma=NET.on&&coMaV()===v&&(coMate()?coMaR()===1:!CO.mg.on);return me||ma;}
// ---- 席：場所と、いっしょに動く部品。mine＝自分、role＝1 運転と主な武器・2 機銃、mg＝機銃についているか
const _seat={};
function vkSeat(T,mine,role,mg){const D=T.D,S=_seat,k=T.v.kind;S.sit=0;S.i=-1;
  if(k==='tank'){const i=mine?mgMe():1-mgMe(),q=MGS[i];S.par=T.tur;S.x=q.x;S.y=2.22;S.z=q.z;S.i=i;return S;}
  const q=mg?D.b:D.a;S.par=q.g?T.tur:T.body;S.x=q.x;S.y=q.y;S.z=q.z;S.sit=q.sit&&!mg?1:0;S.i=mg?0:-1;return S;}
const vkMine=T=>vkSeat(T,true,coMe()||1,!!T.v.mg);
// ---- 置く場所：地図ごとに、近くの空いている所をさがす（二人プレイでも同じ答えになるよう、乱数は使わない）
function vkFree(x,z,yaw,D,L){const s=Math.sin(yaw),c=Math.cos(yaw),r=D.hw+.45;let y0=1e9,y1=-1e9;if(isBlocked(x,z,r))return false;
  for(const a of [-D.hl+D.hw*.6,-D.hl*.3,D.hl*.3,D.hl-D.hw*.6]){const X=x+s*a,Z=z+c*a,y=groundY(X,Z);y0=Math.min(y0,y);y1=Math.max(y1,y);if(Math.abs(X)>MAP-6||Math.abs(Z)>MAP-6||isBlocked(X,Z,r*.8))return false;
    for(const b of buildings)if(b.state===0&&X>b.minX-r&&X<b.maxX+r&&Z>b.minZ-r&&Z<b.maxZ+r)return false;for(const p of props){const q=propPos(p);if(Math.hypot(q.x-X,q.z-Z)<r+p.r)return false;}
    let bad=false;bkNear(X,Z,r-.2,()=>{bad=true;});if(bad)return false;for(const o of L){const E=vkD(o),S=Math.sin(o.yaw),C=Math.cos(o.yaw);for(const b of [-E.hl+E.hw,0,E.hl-E.hw])if(Math.hypot(o.pos.x+S*b-X,o.pos.z+C*b-Z)<r+E.hw+.9)return false;}}
  return y1-y0<1.5;}
function vkSpawn(){const G_=GRIDMAP[MAPTYPE],t=VEH.list[0],W=G_?{scout:[14.4,24.5,0],apc:[5.4,25.5,0],mlrs:[29.5,13.6,Math.PI/2]}:{scout:[t.pos.x-9,t.pos.z-5,0],apc:[t.pos.x-7,t.pos.z+5,0],mlrs:[t.pos.x+8,t.pos.z+3,0]};
  for(const k of ['scout','apc','mlrs']){const D=VKD[k],[x0,z0,w0]=W[k];let f=null;for(let r=0;r<34&&!f;r+=1.5)for(let i=0,n=r?Math.ceil(r*2.2):1;i<n&&!f;i++){const a=i/n*6.2832,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r;if(Math.hypot(x-SPAWN.x,z-SPAWN.z)<7)continue;if(G_&&r<16){const q=w0?z:x;if(q<2.6+D.hw||q>RW-2.6-D.hw)continue;}if(vkFree(x,z,w0,D,VEH.list))f=[x,z];}
    if(!f)continue;const e=()=>new THREE.Group(),g={root:e(),tur:e(),bar:e()};g.root.add(g.tur);g.tur.add(g.bar);g.root.visible=false;scene.add(g.root);const hp=D.hp*(DF.allyHp||1),v={kind:k,name:D.name,g,pos:new V3(f[0],0,f[1]),yaw:w0,turYaw:w0,pitch:0,spd:0,st:0,wy:0,hp,maxhp:hp,rl:0,ammo:D.ammo||0,mag:D.mag||0,cd:0,dead:false};v.pos.y=floorAt(f[0],f[1]);VEH.list.push(v);placeVeh(v);}}
// ---- 車両のまわり：点から車体の箱までの、近さと押し出し
function vkBox(v,p,o){const D=vkD(v),s=Math.sin(v.yaw),c=Math.cos(v.yaw),dx=p.x-v.pos.x,dz=p.z-v.pos.z;o[0]=dx*c-dz*s;o[1]=dx*s+dz*c;return Math.hypot(Math.max(0,Math.abs(o[0])-D.hw),Math.max(0,Math.abs(o[1])-D.hl));}
const _vb2=[0,0];function vkDist(v,p){return vkBox(v,p,_vb2);}
// 歩く人が、止まっている車両をすり抜けないようにする
function vkWalls(p,r){for(const v of VEH.list){if(v===VEH.cur||!VTanks.has(v)||p.y>v.pos.y+1.7||p.y<v.pos.y-2.5)continue;const D=vkD(v),dx=p.x-v.pos.x,dz=p.z-v.pos.z;if(dx*dx+dz*dz>(D.hl+D.hw+r)**2)continue;vkBox(v,p,_vb2);const a=D.hw+r-Math.abs(_vb2[0]),b=D.hl+r-Math.abs(_vb2[1]);if(a<=0||b<=0)continue;const s=Math.sin(v.yaw),c=Math.cos(v.yaw);let u=0,w=0;if(a<b)u=(_vb2[0]<0?-1:1)*a;else w=(_vb2[1]<0?-1:1)*b;p.x+=u*c+w*s;p.z+=-u*s+w*c;}}
// 走っている車両が、ほかの車両に当たったら押し戻す
function vkPark(v){const D=vkD(v);let hit=0;for(const o of VEH.list){if(o===v||!VTanks.has(o))continue;const E=vkD(o);if((o.pos.x-v.pos.x)**2+(o.pos.z-v.pos.z)**2>(D.hl+E.hl+2)**2)continue;
    for(const a of [D.ca,-D.ca])for(const b of [E.ca,0,-E.ca]){const x=v.pos.x+Math.sin(v.yaw)*a-o.pos.x-Math.sin(o.yaw)*b,z=v.pos.z+Math.cos(v.yaw)*a-o.pos.z-Math.cos(o.yaw)*b,d=Math.hypot(x,z)||1,q=D.cr*.94+E.cr*.94-d;if(q>0){v.pos.x+=x/d*q;v.pos.z+=z/d*q;hit=Math.max(hit,q);}}}
  if(hit>.02){if(Math.abs(v.spd)>3&&!(v.hitT>0)){v.hitT=.6;vkBang(v,.8);}v.spd*=.6;}}
function vkBang(v,k){const T=VTanks.get(v);if(T)T.pv-=v.spd*.10*k;vrBuzz('gun',1,160);vrBuzz('sup',1,160);playS('boom1',{gain:.5*k,rate:1.2+.3*(1-k)});playS('swRL',{gain:.6*k,rate:.5});nz({f:700,f2:90,vol:.35*k,dur:.35});}
// 降りる場所：左右のうち、空いている側
function vkExit(v,s){const D=vkD(v),c=Math.cos(v.yaw),n=Math.sin(v.yaw),d=v.kind==='tank'?3.6:D.hw+1.0;for(const q of [s,-s,s]){P.pos.set(v.pos.x+q*c*d,v.pos.y,v.pos.z-q*n*d);if(!buildings.some(b=>b.state===0&&P.pos.x>b.minX-.4&&P.pos.x<b.maxX+.4&&P.pos.z>b.minZ-.4&&P.pos.z<b.maxZ+.4&&v.pos.y<b.top-.4&&v.pos.y>(b.y0||0)-2))break;}P.pos.y=Math.max(P.pos.y,groundY(P.pos.x,P.pos.z));P.vel.set(0,0,0);P.invuln=Math.max(P.invuln,.6);}
// ---- 運転：前の車輪でかじを切る。速いほど、かじは浅くなる
const _vp=new V3();
function vkDrive(v,dt){const D=VKD[v.kind],T=VTanks.get(v),[st,th]=coStick(),mx=th>=0?D.spd:D.rev,tg=th*mx*(1-Math.abs(st)*.16);v.thr=th;
  const op=tg*v.spd<-.2,up=!op&&Math.abs(tg)>Math.abs(v.spd),a=up?D.acc*(1-Math.abs(v.spd)/mx*.62):Math.abs(th)<.08?3.4:D.brk;v.spd+=clamp(tg-v.spd,-a*dt,a*dt);
  const s=Math.abs(v.spd),lim=Math.min(D.sa,Math.atan(D.lat*D.L/Math.max(4,s*s))),q=-st*lim,rt=(s<5?2.6:1.9)*dt;v.st=(v.st||0)+clamp(q-(v.st||0),-rt,rt);v.wy=v.spd/D.L*Math.tan(v.st);
  let hx=Math.sin(v.yaw),hz=Math.cos(v.yaw);const y0=v.yaw,rx=v.pos.x+hx*D.ra+hx*v.spd*dt,rz=v.pos.z+hz*D.ra+hz*v.spd*dt;v.yaw+=v.wy*dt;hx=Math.sin(v.yaw);hz=Math.cos(v.yaw);v.pos.x=rx-hx*D.ra;v.pos.z=rz-hz*D.ra; // 後ろの軸を中心に回る
  let hit=null,fl=-1e9;const lx=hz,lz=-hx;for(const e of [D.ca,-D.ca]){_vp.set(v.pos.x+hx*e,v.pos.y,v.pos.z+hz*e);const x=_vp.x,z=_vp.z,c=collide(_vp,D.cr,D.cr*.7),p=pushFromProps(_vp,D.cr,D.push);if(c.hit)hit=c.hit;fl=Math.max(fl,c.floor,p);const ex=_vp.x-x,ez=_vp.z-z;if(ex||ez){v.pos.x+=ex;v.pos.z+=ez;v.yaw+=clamp((ex*lx+ez*lz)/e*.45,-1.6*dt,1.6*dt);if(c.hit===null&&Math.hypot(ex,ez)>.01&&s>4)v.spd*=1-Math.min(.5,dt*3);}}
  if(hit){if(s>3.5&&!(v.hitT>0)){v.hitT=.6;vkBang(v,Math.min(1,.5+D.hit*.6));const e=(60+s*26)*D.hit;if(NET.guest)guestEv('tkb',buildings.indexOf(hit),Math.round(e));else damageBuilding(hit,e);}v.spd*=Math.max(0,1-dt*(v.spd*th>0?6:2));}v.hitT=Math.max(0,(v.hitT||0)-dt);vkPark(v);
  const f=Math.sign(v.spd)*(D.hl-.5);if(s>.5)bkNear(v.pos.x+hx*f,v.pos.z+hz*f,D.hw+.25,(it,dx,dz)=>{const d=Math.hypot(dx,dz)||1;breakBk(it,hx*v.spd*.55+dx/d*1.6,1.8,hz*v.spd*.55+dz/d*1.6);const m=it.d.mass>3;v.spd*=m?(D.crush?.88:.74):.96;if(T)T.pv-=(m?.35:.08)*Math.sign(v.spd);vrBuzz('sup',m?.8:.4,70);vrBuzz('gun',m?.8:.4,70);});
  if(D.crush)tkCrush(v,dt);
  // 上下：地面に沿い、段差やがけでは落ちる
  if(T&&T.gh!==undefined)fl=Math.max(fl,T.gh);const y=v.pos.y;if(y>fl+.06){v.vy=(v.vy||0)-17*dt;v.pos.y=Math.max(fl,y+v.vy*dt);if(v.pos.y===fl){if(T&&v.vy<-2.5){T.hv+=v.vy*.16;vkThud(-v.vy);}v.vy=0;}}else{v.vy=0;v.pos.y+=(fl-y)*Math.min(1,dt*15);}clampB(v.pos,3);
  if(s>2.5)for(const e of enemies){if(e.dead||e.def.fly)continue;const u=Math.sign(v.spd)*D.ca,dx=e.pos.x-v.pos.x-hx*u,dz=e.pos.z-v.pos.z-hz*u,d=Math.hypot(dx,dz);if(d<e.r+D.cr+.25&&(dx*hx+dz*hz)*v.spd>-1){hurtEnemy(e,s*46*dt*10*D.run,tmpC.set(dx/(d||1),0,dz/(d||1)),s*.5);if(!e.rh||time-e.rh>.35){e.rh=time;v.spd*=1-.12*(1-D.run*.6);if(T)T.pv-=.25*Math.sign(v.spd);vrBuzz('sup',.8,90);vrBuzz('gun',.8,90);}}}
  const dy=wrapPi(v.yaw-y0);if(vkMine(T).sit)vkTurn(v,dy,dt);vkAim(v,T,dt,dy);
  if(v.cd>0)v.cd-=dt;if(D.mag){if(v.rl>0){const r0=v.rl;v.rl-=dt;if(v.kind==='mlrs'&&Math.floor(r0/.75)!==Math.floor(v.rl/.75))tkClank();if(v.rl<=0){v.rl=0;v.mag=Math.min(D.mag,v.ammo);tkClank();vrBuzz('gun',.5,50);}}else if(v.mag<=0&&v.ammo>0)v.rl=D.rl;}
  placeVeh(v);P.pos.copy(v.pos);P.vel.set(hx*v.spd,0,hz*v.spd);P.onGround=true;}
function vkThud(k){vrBuzz('gun',.7,90);vrBuzz('sup',.7,90);playS('boom1',{gain:Math.min(.4,k*.05),rate:1.7});}
// 運転席では、目線も車といっしょに回る。スマホは、しばらく触らなければ前へ戻る
function vkTurn(v,dy,dt){if(VR.on){VR.yaw+=dy;P.yaw=wrapPi(P.yaw+dy);return;}P.yaw=wrapPi(P.yaw+dy);const lk0=(lk&&lk.id!=null)||Math.abs(P.yaw-(CO.ly===undefined?P.yaw:CO.ly)-dy)>.004;CO.lt=lk0?1.1:(CO.lt||0)-dt;if(CO.lt<=0&&v.spd>2.5){const k=Math.min(1,dt*1.8);P.yaw=wrapPi(P.yaw+wrapPi(v.yaw-P.yaw)*k);P.pitch+=(-.10-P.pitch)*k;}CO.ly=P.yaw;}
// ---- 狙い：装甲車は砲塔と機関砲、ロケット砲車は発射筒の向きと、落とす場所
function vkAim(v,T,dt,dy){const D=VKD[v.kind];if(!D.tur)return;if(v.mg){v.tv=0;v.turYaw+=dy;v.pitch-=clamp(v.pitch,-.9*dt,.9*dt);return;}let wy,wp;
  if(D.pm){const q=sgWant(T,T.gun,SGD.apc);wy=q.y;wp=clamp(q.p,D.pm[0],D.pm[1]);}
  else{if((T.at^=1))sgLand(v);
    if(v.wd===undefined)return;wy=v.wya;wp=.34+v.wd/190*.46;v.fd=(v.fd||v.wd)+(v.wd-(v.fd||v.wd))*Math.min(1,dt*9);const c=Math.cos(v.turYaw),s=Math.sin(v.turYaw);const y0=T.fp.y;T.fp.set(v.pos.x+s*v.fd,0,v.pos.z+c*v.fd);const y=floorAt(T.fp.x,T.fp.z);T.fp.y=T.fs?y0+(y-y0)*Math.min(1,dt*12):y;}
  const e=wrapPi(wy-v.turYaw);v.te=Math.abs(e)+Math.abs(wp-v.pitch);v.tv=(v.tv||0)+clamp(clamp(e*6,-D.tm,D.tm)-(v.tv||0),-D.ta*dt,D.ta*dt);v.turYaw=wrapPi(v.turYaw+v.tv*dt);v.pitch+=clamp((wp-v.pitch)*Math.min(1,dt*12),-D.pr*dt,D.pr*dt);}
// ---- 撃つ
const vkLv=()=>1+.05*Math.max(0,...W.st.map(w=>w.lv||0));
function vkFire(v){const D=VKD[v.kind],T=VTanks.get(v);if(!T||v.cd>0)return;if(!D.mag){if(!v.hn){v.hn=1;vkHorn();}return;}if(v.rl>0||v.mag<=0){if(v.ammo<=0&&!(v.nt>time)){v.nt=time+1.2;toastSafe(D.wn+'の弾切れ');tkClank();}return;}
  if(v.kind==='mlrs'&&v.te>.16)return;v.cd=1/D.rof;const k=D.mag-v.mag;v.mag--;v.ammo--;if(v.kind==='apc')vkCannon(v,T,true);else vkSalvo(v,T,clamp(k,0,11));}
// 機関砲：小さく破裂する弾を続けて撃つ
function vkCannon(v,T,own){const m=new V3(),d=new V3();T.root.position.copy(v.pos);T.root.updateMatrixWorld(true);m.copy(T.mz).applyMatrix4(T.gun.matrixWorld);d.set(0,0,1).transformDirection(T.gun.matrixWorld);if(own)sgShot(m,d);else sgMate(d,SGK.apc);const s=own?.0045:0;d.x+=rand(-s,s);d.y+=rand(-s,s);d.z+=rand(-s,s);d.normalize();
  const h=rayAim(m,d,.3,340),hp=m.clone().addScaledVector(d,h.t),L=vkLv();if(own)trAim(m,hp,0);if(SNIPES.length<70)SNIPES.push({a:m.clone(),b:hp,t:0,dur:Math.max(.03,h.t/430),L:h.t,col:0xffb84a,big:true,acts:own&&h.kind?[()=>{if(h.kind==='enemy'&&!h.obj.dead){hurtEnemy(h.obj,70*L,d,9);G.hitT=.08;}explode(hp.addScaledVector(d,-.15),2.4,80*L);}]:[]});
  if(own)CO.nf++;T.rec=1;T.pv+=.10*Math.cos(v.turYaw-v.yaw);T.rv+=.08*Math.sin(v.turYaw-v.yaw);muzzleLight.position.copy(m);muzzleLight.intensity=4.5;muzzleFlash(m,d,!VR.on);cannonSmoke(m,d);
  const g=own?1:.6*clamp(1-v.pos.distanceTo(P.pos)/140,.05,1);playS('boom1',{gain:.42*g,rate:rand(1.9,2.1)});playS('ar'+(RND$()*4|0),{gain:1.1*g,rate:rand(.46,.50)});nz({f:1500,f2:240,vol:.16*g,dur:.12});if(own){vrBuzz('gun',.8,55);vrBuzz('sup',.8,55);G.shake=Math.max(G.shake,.07);}}
// ロケット弾：筒の向きへ飛び出し、弧を描いて、狙った場所のまわりへ落ちる
function vkSalvo(v,T,k){T.root.position.copy(v.pos);T.root.updateMatrixWorld(true);const o=T.tb[MLO[k]].clone().applyMatrix4(T.gun.matrixWorld),d=new V3(0,0,1).transformDirection(T.gun.matrixWorld),r=(1.2+v.fd*.018)*Math.sqrt(RND$())*1.7,a=RND$()*6.283,t=new V3(T.fp.x+Math.sin(a)*r,0,T.fp.z+Math.cos(a)*r);t.y=floorAt(t.x,t.z);const A=[o.x,o.y,o.z,d.x,d.y,d.z,t.x,t.y,t.z,.75+v.fd/66].map(x=>+x.toFixed(2));vkRocket(A,false);if(NET.on){if(NET.host)hostEv('mr',...A);else guestEv('mr',...A);}T.pv+=.22*Math.cos(v.turYaw-v.yaw);T.rv+=.18*Math.sin(v.turYaw-v.yaw);T.hv-=.10;vrBuzz('gun',.9,110);vrBuzz('sup',.9,110);G.shake=Math.max(G.shake,.16);}
function vkRocket(a,vis){const p0=new V3(a[0],a[1],a[2]),d=new V3(a[3],a[4],a[5]),p3=new V3(a[6],a[7],a[8]),L=Math.hypot(p3.x-p0.x,p3.z-p0.z),hx=(p3.x-p0.x)/(L||1),hz=(p3.z-p0.z)/(L||1),p1=p0.clone().addScaledVector(d,L*.40+7),p2=new V3(p3.x-hx*L*.10,p3.y+L*.30+9,p3.z-hz*L*.10),m=new THREE.Object3D();for(let i=0;i<5;i++)m.add(new THREE.Object3D());m.position.copy(p0);scene.add(m);
  rockets.push({mesh:m,pos:p0.clone(),vel:d.clone().multiplyScalar(60),life:a[9]+1.5,R:6.6,dmg:vis?0:400*vkLv(),grav:0,home:false,tgt:null,spd:60,smoke:true,vis,path:[p0,p1,p2,p3],pu:0,pT:a[9]});
  const g=vis?.7*clamp(1-p0.distanceTo(P.pos)/160,.05,1):1;if(!playS('rl',{gain:.95*g,rate:rand(.82,.96)}))sfx.rocket();nz({f:900,f2:160,vol:.22*g,dur:.55});muzzleLight.position.copy(p0);muzzleLight.intensity=5;flashLight.position.copy(p0);flashLight.intensity=Math.max(flashLight.intensity,1.6);
  for(let i=0;i<7;i++){const s=rand(5,13);smoke.emit(p0.x-d.x*3.4,p0.y-d.y*3.4,p0.z-d.z*3.4,-d.x*s+rand(-1.6,1.6),-d.y*s*.6+rand(-.2,1),-d.z*s+rand(-1.6,1.6),rand(.7,1.5),.62,.60,.57);}}
function vkFly(r,dt){r.pu=Math.min(1,r.pu+dt/r.pT);const u=Math.pow(r.pu,1.12),q=1-u,[a,b,c,d]=r.path,k0=q*q*q,k1=3*q*q*u,k2=3*q*u*u,k3=u*u*u;r.vel.copy(r.pos);r.pos.set(a.x*k0+b.x*k1+c.x*k2+d.x*k3,a.y*k0+b.y*k1+c.y*k2+d.y*k3,a.z*k0+b.z*k1+c.z*k2+d.z*k3);r.vel.subVectors(r.pos,r.vel).divideScalar(Math.max(dt,1e-4));return r.pu>=1;}
// 飛んでいるロケット弾は、まとめて 1 回で描く
let VKR=null;
function vkrMake(){if(VKR)return;const lz=(p,s)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),s||12);g.rotateX(Math.PI/2);return g.toNonIndexed();},L=[[lz([[0,-.72],[.085,-.72],[.105,-.66],[.105,.40],[0,.40]]),[.20,.22,.15]],[lz([[.107,.18],[.107,.24]]),[.75,.52,.05]],[lz([[.105,.40],[.085,.62],[.045,.80],[0,.88]]),[.07,.07,.07]]];for(let i=0;i<4;i++){const g=new THREE.BoxGeometry(.012,.20,.26);g.translate(0,.17,-.58);g.rotateZ(i*Math.PI/2+.785);L.push([g.toNonIndexed(),[.13,.14,.10]]);}
    const P_=[],N_=[],C_=[];for(const [g,c] of L){P_.push(...g.attributes.position.array);N_.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C_.push(...c);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C_,3));
    const f=new THREE.ConeGeometry(.12,1.5,9,1,true);f.rotateX(-Math.PI/2);f.translate(0,0,-1.45);const mk=(g,m)=>{const o=new THREE.InstancedMesh(g,m,48);o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.castShadow=o.receiveShadow=false;scene.add(o);return o;};
    VKR={m:mk(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.15,side:THREE.DoubleSide})),f:mk(f,new THREE.MeshBasicMaterial({color:0xffa24a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}))};for(const o of [VKR.m,VKR.f]){o.count=0;o.visible=false;}}
function vkRocketsDraw(){let n=0;for(const r of rockets)if(r.path)n++;if(!n){if(VKR&&VKR.m.visible)VKR.m.visible=VKR.f.visible=false;return;}vkrMake();
  n=0;for(const r of rockets){if(!r.path||n>=48)continue;_w1.copy(r.vel).normalize();_wq.setFromUnitVectors(_wz,_w1);_wm.compose(r.pos,_wq,_w11);VKR.m.setMatrixAt(n,_wm);const s=.8+RND$()*.5;_wm.compose(r.pos,_wq,_w2.set(s,s,.7+RND$()*.7));VKR.f.setMatrixAt(n++,_wm);}for(const o of [VKR.m,VKR.f]){o.count=n;o.visible=true;o.instanceMatrix.needsUpdate=true;}}
function vkHorn(){if(!AC||!master)return;const T=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(.20,T+.02);g.gain.setValueAtTime(.20,T+.42);g.gain.exponentialRampToValueAtTime(.001,T+.55);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;f.connect(g);g.connect(master);for(const q of [392,494]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=q;o.connect(f);o.start(T);o.stop(T+.6);}}
// ---- 砲の印：主砲と機関砲は、砲が向いている所。ロケット弾は、落ちる場所。席に武器が無ければ出さない
// ---- 弾の表示：武器の名前、今の数、全体の数、交換中か、その進み
function vkAmmo(v){const D=vkD(v);if(v.mg)return {n:MGW.name,a:v.mgA===undefined?MGW.mag:v.mgA,b:MGW.mag,r:v.mgR>0,p:1-(v.mgR||0)/MGR,t:'弾帯交換'};if(v.kind==='tank')return {n:'戦車砲',a:v.ammo,b:TANK.ammo,r:v.rl>.05,p:1-v.rl/2.4,t:'装填'};if(!D.mag)return {n:'速さ',a:Math.round(Math.abs(v.spd)*3.6),b:'km/h',r:false,p:1,t:''};return {n:D.wn,a:v.mag,b:v.ammo,r:v.rl>0,p:1-v.rl/D.rl,t:'装填'};}
const vkReady=v=>(!VR.on||!VKA.q.length)&&(v.kind==='tank'?TK.ld===2:TK.ld===2&&VKA.ok.has(v.kind)&&VKA.m.has('VHW')); // VR では、絵を 1 枚ずつ送り終えてから出す（まとめて送ると止まる）
// ---- 部品をまとめる：[形, 行列] の並び → 1 つの形。使う頂点だけを集める
const vkIn=(o,p)=>{for(let q=o;q;q=q.parent)if(q===p)return true;return false;};
function vkJoin(L){let n=0,m=0;const S=L.map(([g,M])=>{const I=g.index.array,mp=new Int32Array(g.attributes.position.count).fill(-1),src=[];for(let i=0;i<I.length;i++)if(mp[I[i]]<0){mp[I[i]]=src.length;src.push(I[i]);}n+=src.length;m+=I.length;return {g,M,I,mp,src};}),P=new Float32Array(n*3),N=new Int8Array(n*4),T=new Int8Array(n*4),U=new Uint16Array(n*2),X=n>65535?new Uint32Array(m):new Uint16Array(m),v=new V3(),R=new THREE.Matrix3();let o=0,q=0;
  const put=(A,k)=>{const d=v.length()||1;A[k]=Math.round(v.x/d*127);A[k+1]=Math.round(v.y/d*127);A[k+2]=Math.round(v.z/d*127);};
  for(const {g,M,I,mp,src} of S){const A=g.attributes,p=A.position.array,a=A.normal.array,t=A.tg.array,u=A.uv.array;R.setFromMatrix4(M);src.forEach((s,i)=>{const k=o+i;v.set(p[s*3],p[s*3+1],p[s*3+2]).applyMatrix4(M).toArray(P,k*3);v.set(a[s*4],a[s*4+1],a[s*4+2]).applyMatrix3(R);put(N,k*4);v.set(t[s*4],t[s*4+1],t[s*4+2]).applyMatrix3(R);put(T,k*4);T[k*4+3]=t[s*4+3];U[k*2]=u[s*2];U[k*2+1]=u[s*2+1];});for(let i=0;i<I.length;i++)X[q++]=o+mp[I[i]];o+=src.length;}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(P,3));h.setAttribute('normal',new THREE.BufferAttribute(N,4,true));h.setAttribute('tg',new THREE.BufferAttribute(T,4,true));h.setAttribute('uv',new THREE.BufferAttribute(U,2,true));h.setIndex(new THREE.BufferAttribute(X,1));h.computeBoundingSphere();h.userData.keep=true;return h;}
// ---- 使っていない機銃（5 部品 × 台数）は、休んでいる姿勢のまま、まとめて 1 回で描く
let VKM=null;
function vkRest(){const Q=TK.ld===2&&tkLods();if(!Q)return;if(VKM&&VKM.vr!==VR.on){for(const o of VKM){scene.remove(o);o.geometry.dispose();}VKM=null;}if(!VKM){const p=TK.M.meta.part.piv,A=new M4(),B=new M4().makeTranslation(p[0],p[1],p[2]).multiply(_wm.makeRotationX(-.10)).multiply(_wm2.makeTranslation(-p[0],-p[1],-p[2])),g=[1,2].map(l=>vkJoin(nzLod(Q).map((x,i)=>[x[l],i?B:A])));
    VKM=g.map(h=>{const o=new THREE.InstancedMesh(h,TK.M.mat,8);o.frustumCulled=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.castShadow=VR.on;o.receiveShadow=!VR.on;o.userData.tk=true;o.userData.shG=g[1];o.count=0;o.visible=false;scene.add(o);return o;});VKM.vr=VR.on;}
  const n=[0,0];for(const [v,T] of VTanks)for(const m of T.G){const r=!v.dead&&T.root.visible&&T.lmg>0&&!m.use&&Math.abs(wrapPi(m.y-m.S.s))<.004&&Math.abs(m.p-.10)<.004&&m.rc<.01;if(m.Y.visible===r)m.Y.visible=!r;if(r){const k=T.lmg-1;m.Y.updateWorldMatrix(true,false);if(n[k]<8)VKM[k].setMatrixAt(n[k]++,m.Y.matrixWorld);}}
  VKM.forEach((o,k)=>{o.count=n[k];o.visible=n[k]>0;if(n[k])o.instanceMatrix.needsUpdate=true;});}
// ---- 毎コマ：ロケット弾の絵、隊員の押し出し、絵を 1 枚ずつ GPU へ送る
function vkFrame(dt){VKA.job=0;vkRest();vkRocketsDraw();if(VKA.q.length&&(VR.on?!VR.lobby:VTanks.size))renderer.initTexture(VKA.q.shift());if(!input.fire)for(const v of VEH.list)v.hn=0;if(G.state==='playing')for(const n of npcs)if(n.alive&&n.pos)vkWalls(n.pos,.40);}
// 近くの車両の名前を、1 回だけ知らせる（スマホ）
let _vkN=null;function vkNear(){const v=VEH.near;if(v===_vkN)return;_vkN=v;if(v&&!VR.on&&!VEH.cur&&G.state==='playing')toast(v.name+'に乗れる');}
// ---- VR：席が替わったときは一瞬だけ暗くして、目の場所を移す
function vkBlink(){if(VR.on&&VRvig)VRvig.material.uniforms.k.value=2.7;}
function vkEye(V,dt){const T=V&&VTanks.get(V),n=T&&V.kind!=='tank';if(!n){if(VR.sk){VR.sk=null;VR.sx=VR.sz=0;VR.seat=0;vkBlink();}return false;}const S=vkMine(T),k=V.kind+(V.mg?'b':'a')+S.i+(S.y>3?'u':'');T.root.updateMatrixWorld(true);_w1.set(S.x,S.y+.76,S.z).applyMatrix4(S.par.matrixWorld);_w2.set(S.x,S.y+.76,S.z);if(S.par===T.tur)_w2.applyMatrix4(T.tur.matrix);_w2.applyMatrix4(T.root.matrixWorld);_w1.lerp(_w2,.45); // 揺れは半分だけ伝える
  VR.sx=_w1.x-P.pos.x;VR.sz=_w1.z-P.pos.z;const y=_w1.y-VR.y-VRC.eye;if(k!==VR.sk){VR.sk=k;VR.seat=y;VR.ox=VR.hx;VR.oz=VR.hz;vkBlink();if(S.sit)VR.yaw=V.yaw-vrHeadYaw();}else VR.seat=y;return true;}
// ハンドルを握る両手
function vkArms(dt){const V=VEH.cur,T=V&&VTanks.get(V),R=FPR.R,L=FPR.L;if(!T||!T.whl||V.mg||!FPR.arm||P.downT>0||VR.lobby||!vkMine(T).sit)return;T.root.updateMatrixWorld(true);const mv=Math.min(1,dt*18),a=clamp(T.whl.rotation.z,-1.15,1.15);
  for(const h of [R,L]){const g=h.g,s=-h.side;g.visible=true;h.pose('spade','press',0,mv);mgGrip(g,h.side,0,0,0);_wm.copy(VR.rig.matrixWorld).invert().multiply(T.whl.parent.matrixWorld).multiply(_wm2.makeRotationZ(a+s*.17)).multiply(_wm2.makeTranslation(s*.185,0,0));g.position.applyMatrix4(_wm);g.quaternion.premultiply(_wq.setFromRotationMatrix(_wm));}
  fpShoulders(dt,R,L,wrapPi(V.yaw-VR.yaw));}
// 座っている人の姿：腰を座席に合わせ、両手でハンドルを握る
function vkSit(T,S,root,sk,dt,fp){const W=T.whl;root.rotation.set(0,T.v.yaw,0);root.visible=true;if(!sk){root.position.set(S.x,.2,S.z).applyMatrix4(S.par.matrixWorld);return;}
  const a=clamp(W.rotation.z,-1.0,1.0),g=s=>new V3(s*.185*Math.cos(a+s*.62),s*.185*Math.sin(a+s*.62),0).applyMatrix4(W.parent.matrixWorld);_w3.set(0,-.10,.995).normalize().transformDirection(W.parent.matrixWorld);_w4.set(0,1,0).transformDirection(W.parent.matrixWorld);
  _w1.set(S.x,1.095,-.245).applyMatrix4(S.par.matrixWorld);root.position.copy(_w1).sub(sk.pvo||(sk.pvo=new V3(0,.95,0)));root.updateMatrixWorld(true);SKIN.update(sk,dt,{hs:0,rel:null,crew:true,sit:true,fp});sk.root.updateMatrixWorld(true);sk.pvo.setFromMatrixPosition(sk.byName.pelvis.matrixWorld).sub(root.position);root.position.copy(_w1).sub(sk.pvo);root.updateMatrixWorld(true);SKIN.arms(sk,{R:g(-1),L:g(1),f:_w3.clone(),u:_w4.clone()});}
