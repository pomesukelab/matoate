// 車両の組み立て（部品の並べ方と、動く所）。見本のページと、ゲームでの試し撮りで共通に使う
const VDEF={
  scout:{name:'偵察車',body:'SCB',glass:1,wheel:{k:0,x:.88,r:.46,z:[1.5,-1.5]},spare:[0,1.17,-2.44],mg:[0,1.71,-1.15]},
  apc:{name:'8輪装甲車',body:'APH',tur:'APT',at:[0,2.04,.10],wheel:{k:1,x:1.17,r:.565,z:[2.42,1.12,-.72,-2.02]},mg:[0,2.02,-2.05],mgYaw:Math.PI},
  mlrs:{name:'ロケット砲車',body:'MLH',tur:'MLT',at:[0,1.36,-2.02],wheel:{k:1,x:1.02,r:.565,z:[2.62,-1.38,-2.68]},mg:[0,2.66,2.62]}};
async function vehMake(E,key){const {THREE,load,split,glass}=E,D=VDEF[key],root=new THREE.Group(),V={root,key,def:D,wheels:[]};
  const mk=(g,m,p)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
  const B=await load(D.body);V.body=new THREE.Group();root.add(V.body);mk(split(B.g,0),B.mat,V.body);if(D.glass){const w=mk(split(B.g,6),glass,V.body);w.castShadow=false;w.renderOrder=3;V.glass=w;}
  if(D.tur){const T=await load(D.tur),t=V.tur=new THREE.Group();t.position.set(...D.at);V.body.add(t);mk(split(T.g,0),T.mat,t);const p=T.h.meta.part.gun,G=V.gun=new THREE.Group();G.position.set(...p);t.add(G);
    const cy=T.h.meta.part.cylA;for(const k of cy?[1,3]:[1,2,3]){const g=split(T.g,k);if(!g.index.count)continue;const o=mk(g,T.mat,G);o.position.set(-p[0],-p[1],-p[2]);if(k===2)V.barrel=o;if(k===3)V.rockets=o;}
    // 発射筒を起こす油圧の筒：下の軸 A と、発射筒といっしょに動く上の軸 B を、いつも向き合わせる
    if(cy){const A=cy,B=T.h.meta.part.cylB,H=[A,B].map((c,i)=>{const q=new THREE.Group();q.position.set(0,c[1],c[2]);t.add(q);const o=mk(split(T.g,i?4:2),T.mat,q);o.position.set(0,-c[1],-c[2]);return q;}),r0=Math.atan2(B[1]-A[1],B[2]-A[2]);
      V.raise=a=>{G.rotation.x=-a;const y=B[1]-p[1],z=B[2]-p[2],c=Math.cos(a),s=Math.sin(a),by=p[1]+y*c+z*s,bz=p[2]+z*c-y*s,r=-(Math.atan2(by-A[1],bz-A[2])-r0);H[1].position.set(0,by,bz);H[0].rotation.x=H[1].rotation.x=r;};V.raise(0);}}
  const W=await load('VHW'),c=W.h.meta.centers,wg=E.wg||(E.wg=[0,1].map(k=>{const g=split(W.g,k),A=g.attributes.position.array;for(let i=0;i<A.length;i++)A[i]-=c[k][i%3];g.computeBoundingBox();g.computeBoundingSphere();return g;})),w=D.wheel;
  for(const z of w.z)for(const s of [1,-1]){const q=new THREE.Group();q.position.set(s*w.x,w.r,z);const o=mk(wg[w.k],W.mat,q);o.rotation.y=s>0?0:Math.PI;V.body.parent.add(q);V.wheels.push({q,o,s,r:w.r,z});}
  if(D.spare){const o=mk(wg[w.k],W.mat,V.body);o.position.set(...D.spare);o.rotation.set(0,Math.PI/2,0);}
  if(D.mg&&E.mg){const M=await E.mg(),y=V.mgY=new THREE.Group(),pv=M.h.meta.part.piv,P=V.mgP=new THREE.Group();y.position.set(...D.mg);y.rotation.y=D.mgYaw||0;V.body.add(y);P.position.set(...pv);y.add(P);mk(split(M.g,0),M.mat,y);for(const k of [1,2,3,4])mk(split(M.g,k),M.mat,P).position.set(-pv[0],-pv[1],-pv[2]);P.rotation.x=-.04;}
  return V;}
