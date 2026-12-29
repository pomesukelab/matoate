// ---- 銃と腕をゲームにつなぐ
const FPR={g:new THREE.Group(),gun:new THREE.Group(),inn:new THREE.Group(),cache:new Map(),cur:null,key:null,arm:null,R:null,L:null,two:0,free:0,rcl:0,bolt:1,pump:1,drum:0,drT:0,trg:0,by:null,sun:1,sunT:0,pmag:-1,q0:new THREE.Quaternion(0,1,0,0),shot:0};
VR.rig.add(FPR.g);FPR.g.add(FPR.gun);FPR.gun.add(FPR.inn);FPR.inn.rotation.y=Math.PI;
const FPSH={rt:new THREE.WebGLRenderTarget(1024,1024,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),cam:new THREE.OrthographicCamera(-.62,.62,.62,-.62,.05,3)};FPSH.cam.layers.mask=6;
// のぞき窓の印（遠くに浮いて見える、本物と同じ見え方）
const FPHOLO=new THREE.ShaderMaterial({uniforms:{k:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec3 d;void main(){vec3 e=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;d=position-e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform float k;void main(){vec2 a=d.xy/max(abs(d.z),1e-4);float r=length(a),w=fwidth(r)*.9;float g=smoothstep(.0052+w,.0052-w,r)+smoothstep(.0021+w,.0021-w,abs(r-.030));vec2 b=abs(a);float t=min(b.x,b.y),l=max(b.x,b.y);g+=smoothstep(.0021+w,.0021-w,t)*step(.030,l)*step(l,.038);g=min(g,1.);float f=smoothstep(.25,.0,abs(a.x+a.y*.6-.12))*.05;gl_FragColor=vec4(mix(vec3(.55,.75,.72),vec3(1.,.16,.05),g),max(g*.95,.07+f)*k);}'});
async function fpArmLoad(){if(FPR.arm||FPR.armP)return FPR.armP;FPR.armP=(async()=>{const a=await fpLoad('fp/','arm',true);FPR.arm=a;for(const s of [1,-1]){const h=new FPArm(a,a.mat,s);h.g.traverse(o=>{o.layers.mask=6;});FPR.g.add(h.g);FPR[s>0?'R':'L']=h;}[a.mat.uniforms.tC,a.mat.uniforms.tN,a.mat.uniforms.tM].forEach(u=>renderer.initTexture(u.value));})().catch(e=>{console.warn('腕',e);FPR.armP=null;});return FPR.armP;}
function fpGun(key){ // 読み込み済みならすぐ返す。まだなら読み始める
  let c=FPR.cache.get(key);if(c){FPR.cache.delete(key);FPR.cache.set(key,c);return c.ok?c:null;}
  c={ok:false};FPR.cache.set(key,c);c.p=fpLoad('fp/',key).then(a=>{const g=new THREE.Group(),m=new THREE.Mesh(a.g,a.mat);m.frustumCulled=false;g.add(m);const H=a.h.meta;if(H.holo){const q=new THREE.Mesh(new THREE.PlaneGeometry(H.holo.w,H.holo.h),FPHOLO);q.position.set(0,H.holo.y,H.holo.z);q.rotation.y=Math.PI;q.renderOrder=7;q.frustumCulled=false;g.add(q);}
    g.traverse(o=>{o.layers.mask=6;});g.visible=false;c.g=g;c.m=m;c.h=a.h;c.mat=a.mat;FPR.inn.add(g);[a.mat.uniforms.tC,a.mat.uniforms.tN,a.mat.uniforms.tM].forEach(u=>renderer.initTexture(u.value));c.ok=true;
    for(const [k,o] of FPR.cache){if(FPR.cache.size<=5)break;if(o.ok&&o!==c&&o!==FPR.cur){FPR.inn.remove(o.g);o.m.geometry.dispose();for(const t of ['tC','tN','tM'])o.mat.uniforms[t].value.dispose();o.mat.dispose();FPR.cache.delete(k);}}}).catch(e=>{console.warn('銃',key,e);FPR.cache.delete(key);});return null;}
const fpKey=w=>w&&(w.series||null);
function fpPlace(){ // 右手の位置に銃を置く（反動・リロードの動きつき）
  const c=FPR.cur;FPR.gun.visible=!!c&&!FPR.hide&&!P.downed;if(!VR.R.visible){FPR.gun.visible=false;return;}
  const k=FPR.rcl,r=FPR.rl||0;FXV[0].set(0,-r*.015,k*.030).applyQuaternion(VR.R.quaternion);FPR.gun.position.copy(VR.R.position).add(FXV[0]);FPR.gun.quaternion.copy(VR.R.quaternion);FXQ[1].setFromEuler(FPR.eu||(FPR.eu=new THREE.Euler()));FPR.eu.set(k*.045+r*.16,0,r*.34*(VRS.lefty?-1:1),'YXZ');FPR.gun.quaternion.multiply(FXQ[1]);
}
const fpEase=t=>t*t*(3-2*t);
function fpAfter(dt){
  const w=W.st[W.cur],V=VEH.cur,key=V?null:fpKey(w);if(!FPR.arm)fpArmLoad();
  if(key!==FPR.key){const c=key?fpGun(key):null;if(!key||c){if(FPR.cur)FPR.cur.g.visible=false;FPR.cur=c;FPR.key=key;if(c){c.g.visible=true;FPR.pump=FPR.bolt=1;}}}
  const c=FPR.cur,ok=!!c&&key===FPR.key,H=c&&c.h.meta;gunPivot.visible=gunPivot.visible&&!ok&&!FPR.hide;
  // 撃った・引いた・込めている
  if(FPR.shotN!==NET.fireN){FPR.shotN=NET.fireN;const big=!(w&&w.kind==='gun'&&w.rof>4);FPR.rcl=Math.min(1.6,FPR.rcl*.6+(big?1.35:.42));FPR.bolt=0;FPR.pump=0;FPR.drum++;}
  FPR.rcl*=Math.exp(-dt*17);const s=VR.src&&VR.src.gun&&VR.src.gun.gamepad,tv=s&&s.buttons[0]?s.buttons[0].value:0;FPR.trg+=(tv-FPR.trg)*Math.min(1,dt*30);
  const rt=w&&!V?W.reloadT[W.cur]:0,rp=rt>0?1-rt/w.reload:-1;FPR.rl=rp>=0?fpEase(Math.min(1,Math.min(rp*5,(1-rp)*6))):0;
  if(ok){const U=c.mat.uniforms.uPart.value,sr=w.model==='sr',sg=w.model==='sg';FPR.bolt=Math.min(1,FPR.bolt+dt*(sr?2.2:14));FPR.pump=Math.min(1,FPR.pump+dt*3.2);
    let b=sr?(FPR.bolt>.18?Math.sin(Math.PI*Math.min(1,(FPR.bolt-.18)/.82)):0):Math.sin(Math.PI*FPR.bolt);if(rp>.86)b=Math.max(b,1-(rp-.86)/.14);else if(rp>=0)b=1;if(w.model==='rl'||w.model==='gl'||w.model==='ml')b=0;U[1].makeTranslation(0,0,-(sr?.085:.050)*b);
    const T=H.trigger||[0,.05,.048],an=FPR.trg*.30;U[2].makeTranslation(T[0],T[1],T[2]).multiply(FXM[0].makeRotationX(an)).multiply(FXM[0].makeTranslation(-T[0],-T[1],-T[2]));
    const am=W.ammo[W.cur],tube=w.model==='rl'||w.model==='ml'||w.model==='ft'||w.model==='lg';let md=0,mz=0,hid=false;if(rp>=0){if(tube&&w.model!=='rl'){md=-.02*Math.sin(Math.PI*rp);}else if(w.model==='rl'){hid=rp<.55;mz=rp<.55?0:.35*(1-fpEase(Math.min(1,(rp-.55)/.35)));}else if(rp<.30)md=-.42*Math.pow(rp/.30,2);else if(rp<.58)hid=true;else if(rp<.80)md=-.20*(1-fpEase((rp-.58)/.22));}else if(w.model==='rl'&&am<=0)hid=true;
    if(hid)U[3].makeScale(0,0,0);else U[3].makeTranslation(0,md,mz);
    const pp=sg?(FPR.pump<.2?0:Math.sin(Math.PI*Math.min(1,(FPR.pump-.2)/.8))):0;FPR.pp=pp;U[4].makeTranslation(0,0,-.075*pp);if(H.drum){FPR.drT+=(FPR.drum*Math.PI/3-FPR.drT)*Math.min(1,dt*18);U[5].makeTranslation(0,H.drum[1],0).multiply(FXM[0].makeRotationZ(FPR.drT)).multiply(FXM[0].makeTranslation(0,-H.drum[1],0));}
    if(H.throw)c.g.visible=am>0&&FPR.rcl<.35;else c.g.visible=true;c.mat.uniforms.uEmi.value=w.model==='lg'?1.6+1.4*Math.sin(G.time*9)+FPR.rcl*6:2.2;}
  fpPlace();fpArms(dt,ok,w,V);
  // 狙撃の照準器を、銃の照準器の位置に合わせる
  if(ok&&H.scope&&w.model==='sr'){const q=H.scope,k=q.r/.038;if(VSC.g.parent!==FPR.gun)FPR.gun.add(VSC.g);VSC.g.scale.setScalar(k);VSC.g.position.set(0,q.y,-q.z-.046*k+.0006);VSC.g.children[2].visible=false;}else if(VSC.g.parent!==VR.R){VR.R.add(VSC.g);VSC.g.scale.setScalar(1);VSC.g.position.set(0,.088,.05);VSC.g.children[2].visible=true;}
  // 日なたか日かげか
  if((FPR.sunT-=dt)<=0){FPR.sunT=.2;let b=1;if(!VR.lobby){const d=FXV[0].copy(sun.position).sub(sun.target.position).normalize(),o=FPR.gun.getWorldPosition(FXV[1]);for(const q of buildings){if(q.dead||q.top<o.y)continue;if(rayBox(o,d,q)>0){b=0;break;}}}FPR.sunG=b;}FPR.sun+=(FPR.sunG-FPR.sun)*Math.min(1,dt*7);
}
function fpArms(dt,ok,w,V){
  VRhand.visible=!FPR.arm;if(!FPR.arm)return;const R=FPR.R,L=FPR.L,H=ok&&FPR.cur.h.meta,Y=FPR.q0,lf=VRS.lefty,A=lf?L:R,B=lf?R:L; // A=銃を持つ手 B=支える手
  const show=!V&&P.downT<=0;A.g.visible=show&&VR.R.visible;B.g.visible=show&&VR.L.visible;if(!show)return;
  const comp=(g,p,q)=>{FXV[7].copy(g.position).applyQuaternion(Y).applyQuaternion(q).add(p);FXQ[2].copy(q).multiply(Y).multiply(g.quaternion);g.position.copy(FXV[7]);g.quaternion.copy(FXQ[2]);};
  const mir=(h,f)=>{ // 銃の座標での手の置き方。左手は鏡写し
    f(h.g);if(h.side<0){h.g.position.x*=-1;h.g.quaternion.y*=-1;h.g.quaternion.z*=-1;}};
  const mv=Math.min(1,dt*18),ui=!!UI.view||VR.lobby,ga=FPR.gripA||0,gb=FPR.gripB||0;
  if(A.g.visible){if(ga>.5){A.pose('hook',null,0,mv);mir(A,g=>fpGripHand(g,{p:[0,0,0]}));comp(A.g,VR.R.position,VR.R.quaternion);}
    else{const th=H&&H.throw;if(th)A.pose('ball',FPR.rcl>.3?'rest':null,FPR.rcl>.3?1:0,mv);else A.pose('grip','trig',FPR.trg,mv);mir(A,g=>fpGripHand(g,th?{h:[.036,-.004,.066],p:[0,0,0],th:.30}:null));comp(A.g,FPR.gun.position,FPR.gun.quaternion);}}
  if(B.g.visible){const sup=H&&H.sup,want=sup&&VR.two&&!ui&&gb<.5?1:0;FPR.two+=(want-FPR.two)*Math.min(1,dt*14);const s=VR.src&&VR.src.sup&&VR.src.sup.gamepad,gv=s&&s.buttons[1]?s.buttons[1].value:0,tv=s&&s.buttons[0]?s.buttons[0].value:0;
    if(gb>.5)B.pose('hook',null,0,mv);else if(FPR.two>.5&&sup)B.pose(sup.t==='vfg'?'grip':'cup',null,0,mv);else B.pose(ui?'point':'rest','fist',ui?0:Math.max(gv,tv*.6),mv);
    mir(B,g=>fpGripHand(g,{p:[0,0,0]}));comp(B.g,VR.L.position,VR.L.quaternion);
    if(FPR.two>.01&&sup){FXV[8].copy(B.g.position);const q=FXQ[0].copy(B.g.quaternion);const lz=FXV[0].copy(VR.L.position).sub(FPR.gun.position).applyQuaternion(FXQ[1].copy(FPR.gun.quaternion).conjugate()),z=clamp(-lz.z,sup.z0,sup.z1)-(sup.t==='pump'?.075*(FPR.pp||0):0);
      if(B.side>0){fpSupHand(B.g,sup,z);B.g.position.x*=-1;B.g.quaternion.y*=-1;B.g.quaternion.z*=-1;}else fpSupHand(B.g,sup,z);
      const px=B.g.position.clone(),pq=B.g.quaternion.clone();comp(B.g,FPR.gun.position,FPR.gun.quaternion);const k=fpEase(FPR.two);B.g.position.lerp(FXV[8],1-k);const tq=B.g.quaternion.clone();B.g.quaternion.copy(q).slerp(tq,k);}}
  fpShoulders(dt,R,L);
}
function fpShoulders(dt,R,L,mg){ // mg＝機銃に着いているときの、銃の向き（rig の中での角度）
  // 肩：頭の向きにゆっくり付いてくる。f＝体の前、r＝体の右
  const hy=mg!==undefined?mg:vrHeadYaw();if(FPR.by==null)FPR.by=hy;let d=wrapPi(hy-FPR.by);FPR.by=wrapPi(FPR.by+d*Math.min(1,dt*(mg!==undefined?16:Math.abs(d)>.6?9:2.2)));
  const nk=(FPR.nk||(FPR.nk=new THREE.Vector3())).set(0,-.10,.085).applyQuaternion(VR.hq); // ik() が FXV を使うので、別に持つ
  nk.x+=VR.hx;nk.y+=VR.hy-.115;nk.z+=VR.hz;const fx=Math.sin(FPR.by),fz=Math.cos(FPR.by),rx=-fz,rz=fx;FPR.g.updateMatrixWorld(true);
  const S=FPR.sh||(FPR.sh=new THREE.Vector3()),Pl=FPR.pl||(FPR.pl=new THREE.Vector3()),m=mg!==undefined,b=m?-.22:-.12,o=m?.95:.60,dn=m?-.45:-.75,k=m?-.35:-.25;
  for(const h of [R,L]){if(!h.g.visible)continue;const x=.185*h.side;S.set(nk.x+rx*x+fx*b,nk.y-(m?.05:.09),nk.z+rz*x+fz*b).applyMatrix4(VR.rig.matrixWorld);Pl.set(rx*h.side*o+fx*k,dn,rz*h.side*o+fz*k).transformDirection(VR.rig.matrixWorld);h.ik(S,Pl);}
}
// 明かりをゲームの光に合わせる。ゲーム側は明るさをそのまま足す方式なので、見た目が同じになるよう直す
const fpL=(c,k,o)=>o.setRGB(Math.pow(Math.max(0,c.r*k),2.2),Math.pow(Math.max(0,c.g*k),2.2),Math.pow(Math.max(0,c.b*k),2.2)),fpC=[new THREE.Color(),new THREE.Color()];
function fpLight(){
  const U=FPU;U.uSky.value.setRGB(VLU.vrSkyC.x,VLU.vrSkyC.y,VLU.vrSkyC.z);U.uGnd.value.setRGB(VLU.vrGndC.x,VLU.vrGndC.y,VLU.vrGndC.z);U.uSun.value.setRGB(VLU.vrSunC.x,VLU.vrSunC.y,VLU.vrSunC.z);U.uSh.value=1;
  U.uSunDir.value.copy(sun.position).sub(sun.target.position).normalize();
  const mi=muzzleLight.intensity,fi=flashLight.intensity,o=FXV[0];FPR.gun.getWorldPosition(o);if(mi>.05&&!VEH.cur){muzzle(U.uFlP.value);U.uFl.value.copy(muzzleLight.color).multiplyScalar(mi*.045);}else{const d=flashLight.position.distanceTo(o),k=fi/(1+d*d*.02);if(k>.05){U.uFlP.value.copy(flashLight.position).sub(o).normalize().multiplyScalar(1.2).add(o);U.uFl.value.copy(flashLight.color).multiplyScalar(k*.35);}else U.uFl.value.setRGB(0,0,0);}
}
function fpShadow(){ // 銃と腕だけの影
  const c=FPSH.cam,o=FXV[0];if(!FPR.arm&&!FPR.cur)return;fpLight();FPR.gun.getWorldPosition(o);o.y-=.04;const d=FPU.uSunDir.value;c.position.copy(o).addScaledVector(d,1.4);c.up.set(0,1,0);if(Math.abs(d.y)>.98)c.up.set(1,0,0);c.lookAt(o);c.updateMatrixWorld(true);FPU.uSM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  if(FPR.sun<.02&&FPR.sunG===0)return;FPR.g.updateMatrixWorld(true);const x=renderer.xr.enabled,cc=renderer.getClearColor(fpC[0]).clone(),ca=renderer.getClearAlpha();renderer.xr.enabled=false;FPU.uDepth.value=1;FPU.tS.value=null;renderer.setClearColor(0xffffff,1);renderer.setRenderTarget(FPSH.rt);renderer.clear();VL.env=true;renderer.vrLit=true;const hv=[];FPR.g.traverse(m=>{if(m.material===FPHOLO&&m.visible){m.visible=false;hv.push(m);}});const vg=VSC.g.visible;VSC.g.visible=false;renderer.render(FPR.g,c);renderer.vrLit=false;VL.env=false;VSC.g.visible=vg;hv.forEach(m=>{m.visible=true;});renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);FPU.uDepth.value=0;FPU.tS.value=FPSH.rt.texture;renderer.xr.enabled=x;
}
// まわりの景色を写し取り、金属に映り込ませる
let FPCUBE=null;function fpEnv(p){if(!FPCUBE){const mk=n=>new THREE.WebGLCubeRenderTarget(n,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});FPCUBE={rt:mk(256),a:mk(128)};FPCUBE.ca=new THREE.CubeCamera(.4,1200,FPCUBE.a);FPCUBE.cb=new THREE.CubeCamera(.4,900,FPCUBE.rt);}
  const w=worldGroup.children,F=FPCUBE,B=F.rt,dg=CULL.grp&&CULL.grp.visible;VL.env=true;const hid=[];const hide=o=>{if(o&&o.visible){o.visible=false;hid.push(o);}};
  // 1) 空だけ → 2) その空を映した街、の順に写す
  if(CAVE&&!VR.lobby){hide(skyMesh);for(const o of w)if(o.userData.vrGlow)hide(o);}
  try{F.ca.position.copy(p);F.cb.position.copy(p);skyMesh.position.copy(p);skyMesh.updateMatrixWorld(true);F.rt=null;const only=new THREE.Scene();only.fog=null;const par=skyMesh.parent;only.add(skyMesh);FPCUBE.sky=true;vlCube(F.ca,only);par.add(skyMesh);
    F.rt=F.a;hide(VR.rig);worldGroup.children=VR.lobby?[]:(CULL.live&&CULL.live.length?CULL.live:w);if(VR.lobby&&CULL.grp)CULL.grp.visible=false;vlCube(F.cb,scene);}finally{worldGroup.children=w;F.rt=B;VL.env=false;for(const o of hid)o.visible=true;if(CULL.grp)CULL.grp.visible=dg;}FPU.tE.value=B.texture;}
function vlCube(c,sc){renderer.vrStamp++;vlFrame();VLU.vrEx.w=.125;vlBind();renderer.vrLit=true;try{c.update(renderer,sc);}finally{renderer.vrLit=false;VLU.vrEx.w=0;}}
