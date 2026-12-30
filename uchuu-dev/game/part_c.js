// 銃は通常版では遠くからでも見えるよう大きめに作ってあるので、実物に近い長さに縮める
const VRgunK={},_vb=new THREE.Box3();
function vrGunScale(){let g=null,key=null;for(const k in WVAR)if(WVAR[k].visible){g=WVAR[k];key=k;break;}if(!g)return 1;
  if(!VRgunK[key]){const inv=new M4();gunPivot.updateMatrixWorld(true);inv.copy(gunPivot.matrixWorld).invert();_vb.makeEmpty();const v=new V3();g.traverse(m=>{if(!m.isMesh)return;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++)_vb.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).applyMatrix4(inv));});
    const L=_vb.max.z-_vb.min.z,cat=W.st[W.cur].model;VRgunK[key]=clamp((cat==='ml'?.7:cat==='rl'||cat==='sr'?1.05:.82)/L,.3,1);}
  return VRgunK[key];}
// ---- 照準の印（弾が当たる所）
const VRdot=(()=>{const m=vrFlat(new THREE.RingGeometry(.55,1,24),0xffffff,.9,50);const c=vrOnly(new THREE.Mesh(new THREE.CircleGeometry(.2,12),m.material));c.renderOrder=50;c.frustumCulled=false;m.add(c);scene.add(m);return m;})();
const _bo=new V3(),_bd=new V3();
function vrReticle(dt){sgVr(dt); // 車両の印は part_sight.js
  const show=G.state==='playing'&&P.downT<=0&&!VSC.on&&!VEH.cur;VRdot.visible=show;if(!show)return;muzzle(_vo);
  if((VR.rayT^=1)){const h=rayAim(_vo,VR.aim,.2,320);VR.rd=h.t;VRdot.material.color.setHex(G.hitT>0?0xff4b3a:h.kind==='enemy'?0xffc21a:0xffffff);}
  const d=Math.min(VR.rd||60,120);VRdot.position.copy(_vo).addScaledVector(VR.aim,d);VRdot.quaternion.copy(camera.quaternion);VRdot.scale.setScalar(Math.max(.012,VRdot.position.distanceTo(camera.position)*.011));
}
// ---- 視野の端：移動中は暗く、被弾で赤く
const VRvig=vrOnly(new THREE.Mesh(new THREE.SphereGeometry(.4,32,20),new THREE.ShaderMaterial({uniforms:{k:{value:0},r:{value:0}},transparent:true,depthTest:false,depthWrite:false,side:THREE.BackSide,fog:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float k,r;varying vec3 v;void main(){float a=acos(clamp(-normalize(v).z,-1.,1.));float e=smoothstep(.95-k*.42,1.2-k*.42,a)*min(1.,k*1.4);float f=smoothstep(.25,.95,a)*r;gl_FragColor=vec4(vec3(.6,.03,.01)*f,max(e,f*.8));}'})));
VRvig.renderOrder=55;VRvig.frustumCulled=false;VRvig.visible=false;VR.cam.add(VRvig);
// ---- 被弾した向き（赤い弧）と、見えていない敵の向き（三角）、遠い敵までの距離
const VRarc=vrFlat(new THREE.RingGeometry(.4,.45,24,1,Math.PI/2-.42,.84),0xff4b3a,.9,59),VRthr=vrFlat(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-.04,.41,0,.04,.41,0,0,.47,0],3)),0xffc21a,.95,59); // 59＝レーダー（56〜58）より手前
VRarc.position.z=VRthr.position.z=-1;VR.cam.add(VRarc,VRthr);
function vrHurt(){let b=null,bd=1e9;for(const e of enemies){if(e.dead)continue;const q=Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);if(q<bd){bd=q;b=e;}}if(b)VR.hurt={x:b.pos.x,z:b.pos.z,t:1.2};vrBuzz('gun',.7,90);vrBuzz('sup',.7,90);}
function vrThreat(dt){
  const pl=G.state==='playing',rel=(x,z)=>wrapPi(Math.atan2(x-P.pos.x,z-P.pos.z)-P.yaw);
  if(VR.hurt&&(VR.hurt.t-=dt)>0&&pl){VRarc.visible=true;VRarc.rotation.z=rel(VR.hurt.x,VR.hurt.z);VRarc.material.opacity=Math.min(.9,VR.hurt.t*1.4);}else VRarc.visible=false;
  if((VR.nearT-=dt)<=0){VR.nearT=.2;let b=null,bd=1e9;const D=[];for(const e of enemies){if(e.dead)continue;const dx=e.pos.x-P.pos.x,dz=e.pos.z-P.pos.z,q=Math.hypot(dx,dz);D.push(Math.abs(dx)+Math.abs(dz));if(q<bd){bd=q;b=e;}}VR.near=b;VR.nearD=bd;{let q=null,qd=9;if(P.pos.y<1.2)for(const s of VST.list){if(s.b.state!==0)continue;const d=Math.hypot(s.gate.x-P.pos.x,s.gate.z-P.pos.z);if(d<qd){qd=d;q=s;}}VST.near=q;}D.sort((p,q)=>p-q);VR.lodA=Math.min(VRC.lod,D.length>6?D[6]:1e9);} // 細かい形で描くのは近い 6 体まで
  const e=VR.near,r=e&&!e.dead?rel(e.pos.x,e.pos.z):0,out=pl&&e&&!e.dead&&Math.abs(r)>.72&&(VR.nearD<18||VR.nearD>45);VRthr.visible=!!out;if(out){VRthr.rotation.z=r;VRthr.material.color.setHex(VR.nearD<18?0xffc21a:0xefe6d2);VRthr.material.opacity=VR.nearD<18?.95:.5;}
  const far=pl&&e&&!e.dead&&VR.nearD>45;VRmk.m.visible=!!far;if(far){const d=Math.round(VR.nearD/5)*5;if(VRmk.key!==d){VRmk.key=d;const x=VRmk.x;x.clearRect(0,0,256,112);x.lineWidth=8;x.strokeStyle='rgba(20,17,14,.85)';x.font='900 46px '+VRF;x.textAlign='center';x.strokeText('敵 '+d+'m',128,50);x.fillStyle=UC.hz;x.fillText('敵 '+d+'m',128,50);x.beginPath();x.moveTo(104,68);x.lineTo(152,68);x.lineTo(128,100);x.closePath();x.stroke();x.fill();VRmk.t.needsUpdate=true;}
    const a=r+P.yaw;VRmk.m.position.set(camera.position.x+Math.sin(a)*14,camera.position.y+2.1,camera.position.z+Math.cos(a)*14);VRmk.m.rotation.set(0,a+Math.PI,0);}
}
// ---- 狙撃銃の照準器：のぞいたときだけ、拡大した景色をレンズに描く
// 小さく描いた景色の絵を貼る材質。絵にはもう画面用の色が入っているので、ふつうの材質で貼ると、もう一度変換されて白っぽくなる
const vrPic=t=>{const m=new THREE.ShaderMaterial({uniforms:{t:{value:t},k:{value:new THREE.Color(1,1,1)}},toneMapped:false,fog:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;uniform vec3 k;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,1.);}'});t.encoding=THREE.sRGBEncoding;m.color=m.uniforms.k.value;return m;};
// 小さな絵を描く間だけ、絵に入らない物を隠す。並んでいる物（InstancedMesh）は、数が 0 でも、全部が絵の外でも、描く用意に時間がかかる。隠した物は VHD に入るので、描いたあとで visible を戻す
const VHD=[],_vhf=new V3();
function vrHide(C){const L=VHD,p=C.position,f=C.getWorldDirection(_vhf),t=Math.tan(C.fov*Math.PI/360)*Math.hypot(1,C.aspect),c=Math.hypot(1,t);L.length=0;for(const o of scene.children)if(o.visible&&o.isInstancedMesh&&!o.count){o.visible=false;L.push(o);}
  if(CULL.grp&&CULL.grp.visible)for(const o of CULL.grp.children){if(!o.visible||!o.isInstancedMesh)continue;const A=o.instanceMatrix.array,b=o.geometry.boundingSphere;if(!b)continue;const R=b.radius+b.center.length()+.3;let s=false;
    for(let i=0,n=o.count*16;i<n&&!s;i+=16){const x=A[i+12]-p.x,y=A[i+13]-p.y,z=A[i+14]-p.z,a=x*f.x+y*f.y+z*f.z,r=R*Math.hypot(A[i],A[i+1],A[i+2]);if(a<-r)continue;const q=a*t+r*c;s=q>0&&x*x+y*y+z*z-a*a<q*q;}if(!s){o.visible=false;L.push(o);}}}
const VSC={rt:new THREE.WebGLRenderTarget(512,512,{stencilBuffer:true}),cam:new THREE.PerspectiveCamera(5,1,.4,3600),g:new THREE.Group(),on:false,lens:null};
{const bm=o=>new THREE.MeshBasicMaterial(Object.assign({fog:false},o));VSC.lens=new THREE.Mesh(new THREE.CircleGeometry(.038,40),vrPic(VSC.rt.texture));VSC.lens.position.z=.046;
  const [c,x]=cv(256,256);x.strokeStyle='rgba(10,12,10,.95)';x.lineWidth=2.5;x.beginPath();x.moveTo(0,128);x.lineTo(112,128);x.moveTo(144,128);x.lineTo(256,128);x.moveTo(128,144);x.lineTo(128,256);x.moveTo(128,0);x.lineTo(128,112);x.stroke();x.fillStyle='#ff3a2a';x.beginPath();x.arc(128,128,3,0,7);x.fill();const v=x.createRadialGradient(128,128,96,128,128,128);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.92)');x.fillStyle=v;x.fillRect(0,0,256,256);
  const r=new THREE.Mesh(VSC.lens.geometry,bm({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));r.position.z=.047;const t=new THREE.Mesh(new THREE.CylinderGeometry(.043,.04,.12,28,1,true),bm({color:0x15161a,side:THREE.DoubleSide}));t.rotation.x=Math.PI/2;t.position.z=-.012;VSC.g.add(VSC.lens,r,t);VSC.g.position.set(0,.088,.05);VSC.g.visible=false;vrOnly(VSC.g);VR.R.add(VSC.g);}
function vrScope(){ // メインの描画の前に呼ぶ。描いたら true
  const w=W.st[W.cur],sr=w&&w.model==='sr'&&!VEH.cur&&P.downT<=0&&(VR.lobby||G.state==='playing');VSC.g.visible=!!sr;VSC.on=false;if(!sr)return false;
  VSC.lens.getWorldPosition(_vo);_vd.copy(camera.position).sub(_vo);const d=_vd.length(),a=-_vd.dot(VR.aim)/d;VSC.on=d<.5&&a>.88&&!VR.lobby;VSC.lens.material.color.setHex(VSC.on?0xffffff:0x2c3230);if(!VSC.on)return false;
  const f=clamp((w.zoomFov||13)*.4,3.5,8);if(VSC.cam.fov!==f){VSC.cam.fov=f;VSC.cam.updateProjectionMatrix();}muzzle(VSC.cam.position);VR.R.getWorldQuaternion(VSC.cam.quaternion);
  vrHide(VSC.cam);renderer.xr.enabled=false;renderer.setRenderTarget(VSC.rt);VL.env=true;try{vlDraw(VSC.cam);}finally{VL.env=false;renderer.setRenderTarget(null);renderer.xr.enabled=true;for(const o of VHD)o.visible=true;}return true;}
if(window.MOPT)MOPT.MeshoptSimplifier.ready.then(()=>{VW.mok=true;});
function vrDraw(){VR.fn=(VR.fn||0)+1;REALX.up();const wm=VR.warm>0;if(wm)vwmOn();fpShadow();const w=worldGroup.children;worldGroup.children=VR.lobby?[]:CULL.live;if(CULL.grp)CULL.grp.visible=!VR.lobby;VR.mu=true;try{const s=vrScope();if(s)scene.autoUpdate=false;vlDraw(VR.cam);}finally{VR.mu=false;scene.autoUpdate=true;worldGroup.children=w;if(wm)vwmOff();}} // 描く間だけ、隠した元の街を外しておく

// ---- 毎フレーム：頭・手・ボタンを読む
function vrRot(x,z,o){const c=Math.cos(VR.yaw),s=Math.sin(VR.yaw);o[0]=x*c+z*s;o[1]=-x*s+z*c;return o;}
// 歩いているときは頭の真下が P.pos。座って見る場面（作戦室・一時停止・結果・戦車）では rig を止め、頭だけが動く
function vrMode(m){if(m===VR.mode)return;if(m==='walk'){vrRot(VR.hx-VR.ox,VR.hz-VR.oz,_r2);P.pos.x+=_r2[0];P.pos.z+=_r2[1];}VR.ox=VR.hx;VR.oz=VR.hz;VR.mode=m;}
function vrPlace(){
  fpPlace();  const w=VR.mode==='walk';vrRot(w?VR.hx:VR.ox,w?VR.hz:VR.oz,_r2);VR.rig.position.set(P.pos.x+(VR.sx||0)-_r2[0],VR.y+VR.hOff+VR.seat,P.pos.z+(VR.sz||0)-_r2[1]);VR.rig.rotation.set(0,VR.yaw,0);VR.rig.updateMatrixWorld(true);
  camera.position.set(VR.hx,VR.hy,VR.hz).applyMatrix4(VR.rig.matrixWorld);camera.quaternion.copy(VR.rig.quaternion).multiply(VR.hq);camera.updateMatrixWorld(true);
  VR.R.getWorldQuaternion(_vq);VR.aim.set(0,0,-1).applyQuaternion(_vq);
}
function vrPress(id,on){const was=VR.btn[id];VR.btn[id]=on;return on&&!was;}
function vrRead(xf,dt,raw){
  if(raw>0&&raw<.25){VR.iv+=(raw*1000-VR.iv)*Math.min(1,raw*1.5);VR.fps=1000/VR.iv;}
  const ref=renderer.xr.getReferenceSpace(),vp=ref&&xf.getViewerPose(ref);if(!vp)return;
  const o=vp.transform.position,q=vp.transform.orientation;VR.hq.set(q.x,q.y,q.z,q.w);if(!(VR.fn&31))vrEyes(vp);const hy=vrHeadYaw();
  if(!VR.cal){VR.cal=true;VR.hOff=clamp(VRC.eye-o.y,-.4,1.2);VR.yaw=P.yaw-hy;VR.lx=VR.ox=VR.hx=o.x;VR.lz=VR.oz=VR.hz=o.z;VR.hy=o.y;VR.y=P.pos.y;if(UI.view)uiPlace();}
  const dx=o.x-VR.lx,dz=o.z-VR.lz;VR.lx=VR.hx=o.x;VR.lz=VR.hz=o.z;VR.hy=o.y;
  vrMode(G.state==='playing'&&!VEH.cur&&!VR.loading?'walk':'seat');
  if(VR.mode==='walk'&&Math.hypot(dx,dz)<.4){vrRot(dx,dz,_r2);P.pos.x+=_r2[0];P.pos.z+=_r2[1];} // 体を傾けた・歩いた分は、そのまま動かす
  const S={};for(const s of VR.s.inputSources)if(s.gripSpace&&s.gamepad&&s.gamepad.axes.length>3&&(s.handedness==='left'||s.handedness==='right'))S[s.handedness]=s;
  const gs=S[VRS.lefty?'left':'right'],hs=S[VRS.lefty?'right':'left'];VR.src={gun:gs,sup:hs};VR.noPad=gs?0:VR.noPad+dt;
  const R=gs&&gs.gamepad,L=hs&&hs.gamepad,B=(g,i)=>!!(g&&g.buttons[i]&&g.buttons[i].pressed),ax=(g,i)=>{const v=g?g.axes[i]||0:0;return Math.abs(v)<.15?0:v;};
  const pose=s=>{const gp=s&&xf.getPose(s.gripSpace,ref),rp=s&&xf.getPose(s.targetRaySpace,ref);return gp&&rp?[gp.transform.position,rp.transform.orientation]:null;};
  const pl=pose(hs);VR.L.visible=!!pl;if(pl){VR.L.position.set(pl[0].x,pl[0].y,pl[0].z);VR.L.quaternion.set(pl[1].x,pl[1].y,pl[1].z,pl[1].w);}
  VR.two=!!pl&&B(L,1);
  const pr=pose(gs),was=VR.R.visible;VR.R.visible=!!pr;
  if(pr){VR.R.position.set(pr[0].x,pr[0].y,pr[0].z);_vq.set(pr[1].x,pr[1].y,pr[1].z,pr[1].w);
    if(B(L,1)&&pl&&G.state==='playing'&&!VEH.cur){_vd.copy(VR.L.position).sub(VR.R.position);const d=_vd.length();_vu.set(0,0,-1).applyQuaternion(_vq); // 支える手のグリップで、両手の向きに狙う
      if(d>.12&&_vd.dot(_vu)/d>.4){_vu.set(0,1,0).applyQuaternion(_vq);_vm.lookAt(VR.R.position,VR.L.position,_vu);_vq.setFromRotationMatrix(_vm);const sp=FPR.cur&&FPR.cur.h.meta.sup;if(sp)_vq.multiply(FXQ[1].setFromAxisAngle(FXV[9].set(1,0,0),-Math.asin(clamp((sp.y+.010)/d,-.4,.5))));}}
    const an=VR.R.quaternion.angleTo(_vq);if(!was)VR.R.quaternion.copy(_vq);else VR.R.quaternion.slerp(_vq,clamp((VSC.on?.1:.38)+an*(VSC.on?9:22),0,1));} // 小さな手ぶれだけをならす
  joy.vx=ax(L,2);joy.vy=ax(L,3);VR.sy=joy.vy;VR.ry=ax(R,3);const play=G.state==='playing'&&!UI.view&&!VR.loading;
  const tx=ax(R,2);if(!play)VR.turned=true;else if(!VRS.turn){VR.yaw-=tx*Math.abs(tx)*2.2*dt;}else if(Math.abs(tx)>.6){if(!VR.turned){VR.turned=true;VR.yaw-=Math.sign(tx)*VRS.turn*Math.PI/180;}}
  if(Math.abs(tx)<.3)VR.turned=false;
  P.yaw=wrapPi(hy+VR.yaw);vrPlace();P.pitch=Math.asin(clamp(VR.aim.y,-1,1));
  VR.eR=vrPress('TR',B(R,0));VR.eL=vrPress('TL',B(L,0));if(!B(R,0))VR.wait=false;
  const a=vrPress('A',B(R,4)),b=vrPress('B',B(R,5)),x=vrPress('X',B(L,4)),y=vrPress('Y',B(L,5)),rg=vrPress('RG',B(R,1)),ls=vrPress('LS',B(L,3));
  input.fire=play&&!VR.wait&&B(R,0);if(!play)joy.vx=joy.vy=0;
  if(VR.loading)return;
  if(VR.noPad>1.5&&G.state==='playing'){vrPause();return;} // コントローラーが見えない間は止める
  if(play){if(a)jump();if(b){if(VEH.cur)tkSeat();else swap();}if(x){if(VEH.cur||VEH.near)vehToggle();else roll();}if(rg){if(VEH.cur)mgReload();else startReload();}if(ls)sing();if(y)vrPause();}
  else if(y&&(G.state==='paused'||(NET.on&&G.state==='playing'&&(UI.view==='pause'||UI.view==='pset'))))vrResume();
  if((G.state==='win'||G.state==='over')&&UI.view!=='result'){VR.overT+=dt;if(VR.overT>2.2)uiOpen('result');}
  // 重さの自動調整：計算が間に合わないときは遠くの小物を減らし、描画が間に合わないときは画素を減らす
  if(G.state==='playing'&&(VR.qT=(VR.qT||0)+raw)>1.2){VR.qT=0;const T=1000/(VR.s.frameRate||72);
    if(VR.iv>T*1.1){const U=VR.tune||(VR.tune={n:0,iv:0,off:0});
      if(VR.js>T*.62||!VR.canPx||VR.px<=.66||U.off-->0)VRC.q=Math.max(.45,VRC.q-.12);
      else{if(!U.n)U.iv=VR.iv;VR.px-=.06;if(++U.n>=4){if(VR.iv>U.iv*.95){VR.px=Math.min(1,VR.px+.24);U.off=25;}U.n=0;}}} // 画素を減らしても速くならなければ、元の細かさに戻す
    else if(VR.iv<T*1.03){VR.px=Math.min(1,VR.px+.015);VRC.q=Math.min(1,VRC.q+.04);}}
  VR.canPx=false;for(const v of vp.views)if(v.requestViewportScale){VR.canPx=true;v.requestViewportScale(VR.lobby?1:VR.px);}
}
function vrPause(){if(G.state!=='playing')return;pause();uiOpen('pause');}
function vrResume(){uiClose();resume();}

