// ---- 敵：頂点をまとめ直し、4 段階の細かさで描く。見えていない敵は描かない
const VE={ok:false,L:[],sh:[],D:[9,24,52,1e9],n:null};
function veWeld(g){ // 同じ頂点を 1 つにまとめて、番号で参照する形にする（頂点の計算が 1/4 ほどになる）
  const A=g.attributes,n=A.position.count,keep=['position','normal','color','aLeg','aLw','aMat','aPart'].filter(k=>A[k]),map=new Map(),ix=new Uint32Array(g.index?g.index.count:n),src=[],q=Math.round;
  const get=(k,i,c)=>{const a=A[k];return a.array[i*a.itemSize+c]/vwDiv(a);};
  for(let j=0;j<ix.length;j++){const i=g.index?g.index.getX(j):j;let k=q(get('position',i,0)*4096)+'_'+q(get('position',i,1)*4096)+'_'+q(get('position',i,2)*4096)+'_'+q(get('normal',i,0)*24)+'_'+q(get('normal',i,1)*24)+'_'+q(get('normal',i,2)*24);if(A.color)k+='_'+q(get('color',i,0)*40)+'_'+q(get('color',i,1)*40)+'_'+q(get('color',i,2)*40);if(A.aLw)k+='_'+q(get('aLw',i,0)*50)+'_'+q(get('aLeg',i,0)*200)+'_'+q(get('aLeg',i,2)*200);if(A.aMat)k+='_'+get('aMat',i,0);
    let v=map.get(k);if(v===undefined){v=src.length;map.set(k,v);src.push(i);}ix[j]=v;}
  const o=new THREE.BufferGeometry(),N=src.length;for(const k of keep){const s=A[k].itemSize;if(k==='normal'){const a=new Int8Array(N*4);for(let v=0;v<N;v++)for(let c=0;c<3;c++)a[v*4+c]=q(clamp(get(k,src[v],c),-1,1)*127);o.setAttribute(k,new THREE.BufferAttribute(a,4,true));}
    else if(k==='color'){let mx=1;const a=new Uint8Array(N*4);for(let v=0;v<N;v++){for(let c=0;c<3;c++)a[v*4+c]=q(clamp(get(k,src[v],c),0,1)*255);a[v*4+3]=255;}const f=new THREE.BufferAttribute(a,4,true);o.setAttribute(k,f);o.userData.c4=true;}
    else{const a=new Float32Array(N*s);for(let v=0;v<N;v++)for(let c=0;c<s;c++)a[v*s+c]=get(k,src[v],c);o.setAttribute(k,new THREE.BufferAttribute(a,s));}}
  o.setIndex(N>65535?new THREE.BufferAttribute(ix,1):new THREE.BufferAttribute(new Uint16Array(ix),1));o.userData.keep=true;o.boundingSphere=new THREE.Sphere(new V3(),4);return o;}
function veSimp(g,ratio,err){const S=window.MOPT&&MOPT.MeshoptSimplifier;if(!S||!VW.mok)return g;const A=g.attributes,n=A.position.count,at=new Float32Array(n*6);for(let i=0;i<n;i++)for(let c=0;c<3;c++){at[i*6+c]=A.normal.array[i*4+c]/127;at[i*6+3+c]=A.color?A.color.array[i*4+c]/255:1;}
  const src=new Uint32Array(g.index.array),T=Math.floor(src.length*ratio/3)*3;let r=src;try{r=S.simplifyWithAttributes(src,A.position.array,3,at,6,[.3,.3,.3,.4,.4,.4],null,T,err,['Permissive','Prune'])[0];}catch(e){try{r=S.simplify(src,A.position.array,3,T,err,['Prune'])[0];}catch(f){}}
  const o=new THREE.BufferGeometry();for(const k in A)o.setAttribute(k,A[k]);o.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(r),1):new THREE.BufferAttribute(new Uint16Array(r),1));o.boundingSphere=g.boundingSphere;o.userData.keep=true;return o;}
function veInit(){if(VE.ok||!VW.mok)return;VE.ok=true;const mk=(g,mt,n,dm)=>{const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(g.index);h.boundingSphere=g.boundingSphere;h.setAttribute('aAnim',new THREE.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(THREE.DynamicDrawUsage));h.setAttribute('aGone',new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
    const m=new THREE.InstancedMesh(h,mt,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.customDepthMaterial=dm;scene.add(m);return m;};
  for(let i=0;i<6;i++){const a=veWeld(meshes[i][0].geometry),b=veWeld(LODM[i].geometry),mt=(i<4?BUG_MATS[i]:MECH_MATS[i-4]).clone(),dm=(i<4?bugDepth:mechDepth);const pm=i<4?BUG_MATS[i]:MECH_MATS[i-4];mt.onBeforeCompile=pm.onBeforeCompile;mt.extensions=pm.extensions;
    // 近い 1 段目は元の形、2 段目から粗くする
    const G_=[a,veSimp(a,.38,.006),veSimp(b,.24,.02),veSimp(b,.07,.08)],cap=[6,28,70,MAXN[i]];VE.L.push(G_.map((g,l)=>mk(g,mt,cap[l],dm)));const s=mk(G_[2],mt,40,dm);scene.remove(s);VE.sh.push(s);}
  VE.wing=(()=>{const m=new THREE.InstancedMesh(waspWings,meshes[2][1].material,MAXN[2]);m.count=0;m.frustumCulled=false;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(MAXN[2]*3).fill(1),3);m.visible=false;m.matrixAutoUpdate=false;scene.add(m);return m;})();
  VE.tri=VE.L.map(L=>L.map(m=>m.geometry.index.count/3));}
const VEc=Array.from({length:6},()=>[0,0,0,0]),VEs=[0,0,0,0,0,0];
// 写実版の syncEnemyMeshes と同じ動きを、見える敵だけ・細かさ別に入れる
function vrEnemies(time){const cp=camera.position;_vd.set(0,0,-1).applyQuaternion(camera.quaternion);const yaw=Math.atan2(_vd.x,_vd.z),fx=Math.sin(yaw),fz=Math.cos(yaw),steep=Math.abs(_vd.y)>.72,q=VRC.q*VRC.lod/24,far=scene.fog.far+20,sr=VL.dynR+4,scx=cp.x+fx*VL.dynR*.55,scz=cp.z+fz*VL.dynR*.55;let sh=0,wi=0;
  for(const c of VEc)c.fill(0);VEs.fill(0);
  for(const e of enemies){if(e.hidden)continue;const mi=e.def.mesh,dx=e.pos.x-cp.x,dz=e.pos.z-cp.z,d=Math.sqrt(dx*dx+dz*dz),R=2.6*e.s+1,inS=!e.def.fly&&Math.hypot(e.pos.x-scx,e.pos.z-scz)<sr&&VEs[mi]<40,vis=d<far&&(steep||d<R+5||dx*fx+dz*fz>d*.34-R);if(!vis&&!inS)continue;
    if(e.cq){_q.copy(e.cq);_p.copy(e.cp);}
    else{const gw=(e.dead||e.def.fly)?0:(e.moving||0),g2=(e.gait||0),hv=mi===5?2.2:mi===3?1.3:1;
      _e.set(e.pitch-(e.rec||0)*.32+(e.vp||0)+Math.sin(g2*2+1)*.025*gw*hv,e.yaw,e.roll+Math.sin(g2)*.045*gw*hv,'YXZ');_q.setFromEuler(_e);_p.set(e.pos.x,e.pos.y+1.2*e.s+(e.def.fly?0:(1-Math.cos(e.roll))*.35*e.s)+Math.abs(Math.sin(g2))*.07*e.s*gw*hv,e.pos.z);}
    {const c=e.crouch||0;if(c>.01){_p.y-=c*.42*e.s;_s.set(e.s*(1+.07*c),e.s*(1-.24*c),e.s*(1+.07*c));}else _s.setScalar(e.s);if(e.jst>.02){const t=e.jst;_s.x*=1-.035*t;_s.y*=1-.035*t;_s.z*=1+.09*t;}}
    _m.compose(_p,_q,_s);_m2.copy(_m).multiply(TL);let a0,a1;
    if(e.dead){a0=e.phase;a1=e.def.mech?0:-2;}else if(e.type==='spider'&&e.je>.02&&!(e.down>0)&&!(e.wwind>0)){a0=e.jp;a1=-e.je;}
    else{a1=e.down>0?1.4:(e.jwind>0||e.hopW>0)?0:(e.wwind>0)?1.2:e.bwind>0?.9:mi===2?.6:mi===4?1:(e.climb||e.charging>0?1:Math.min(1,e.moving*1.4));a0=(e.gait||0)+e.phase;}
    if(inS){const m=VE.sh[mi],i=VEs[mi]++;_m2.toArray(m.instanceMatrix.array,i*16);const A=m.geometry.attributes.aAnim.array;A[i*2]=a0;A[i*2+1]=a1;m.geometry.attributes.aGone.array[i]=e.gone||0;}
    if(!vis)continue;
    const L=VE.L[mi],C=VEc[mi],dd=d/Math.max(1,e.s*.8);let l=dd<VE.D[0]*q?0:dd<VE.D[1]*q?1:dd<VE.D[2]*q?2:3;while(l<3&&C[l]>=L[l].instanceMatrix.count)l++;const m=L[l],i=C[l];if(i>=m.instanceMatrix.count)continue;C[l]++;_m2.toArray(m.instanceMatrix.array,i*16);
    {const A=m.geometry.attributes.aAnim.array;A[i*2]=a0;A[i*2+1]=a1;m.geometry.attributes.aGone.array[i]=e.gone||0;}
    const t=e.tint||e.def.tint,k=m.instanceColor.array;if(e.dead){k[i*3]=t[0]*.36;k[i*3+1]=t[1]*.34;k[i*3+2]=t[2]*.34;}else{k[i*3]=t[0];k[i*3+1]=t[1];k[i*3+2]=t[2];}
    if(mi===2){const f=e.dead?.6:.22+.78*Math.abs(Math.sin(time*e.def.legSpeed+e.phase));_rot.makeScale(f,1,1);_m2.copy(_m).multiply(_rot).multiply(TL);if(wi<MAXN[2])_m2.toArray(VE.wing.instanceMatrix.array,(wi++)*16);}
    if(!inS&&sh<200&&d<90&&!(e.dead&&e.deathT<.8)){const h=e.pos.y-e.floor;if(h<25&&!e.climb){_p.set(e.pos.x,e.floor+.06,e.pos.z);_s.setScalar(e.r*1.15*(1-h/30));_q.identity();_m.compose(_p,_q,_s);shadowMesh.setMatrixAt(sh++,_m);}}}
  const up=(m,n)=>{m.count=n;m.visible=n>0;if(!n)return;const I=m.instanceMatrix,c=m.instanceColor,A=m.geometry.attributes.aAnim,B=m.geometry.attributes.aGone;I.updateRange.count=n*16;I.needsUpdate=true;if(c){c.updateRange.count=n*3;c.needsUpdate=true;}if(A){A.updateRange.count=n*2;A.needsUpdate=true;B.updateRange.count=n;B.needsUpdate=true;}};
  for(let i=0;i<6;i++){for(let l=0;l<4;l++)up(VE.L[i][l],VEc[i][l]);up(VE.sh[i],VEs[i]);}up(VE.wing,wi);
  shadowMesh.count=sh;shadowMesh.visible=sh>0;shadowMesh.instanceMatrix.needsUpdate=sh>0;
  for(const L of meshes)for(const m of L){m.count=0;m.visible=false;}for(const m of LODM){m.count=0;m.visible=false;}}
function veOff(){if(!VE.ok)return;for(const L of VE.L)for(const m of L){m.count=0;m.visible=false;}VE.wing.count=0;VE.wing.visible=false;shadowMesh.visible=false;for(const L of meshes)for(const m of L)m.visible=true;for(const m of LODM)m.visible=true;}
