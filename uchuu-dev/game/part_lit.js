// ---- VR の光：共通の値、影の絵、奥まりの絵、映り込み
const GLX=renderer.getContext(),VL={ok:!!(renderer.capabilities.isWebGL2&&renderer.vrObjects),on:false,dirty:null,stK:0,dynR:26,cast:[],dyn:[]};
const VLU={vrSun:new V3(0,1,0),vrSunC:new V3(),vrSkyC:new V3(),vrGndC:new V3(),vrFogA:new THREE.Vector4(),vrFogB:new THREE.Vector4(),vrFogC:new THREE.Vector4(),vrFogN:new THREE.Vector4(),vrEx:new THREE.Vector4(1,1,1,0),vrGr:new THREE.Vector4(1,1,.0245786,0),vrBn:new V3(),
  vrShM:new M4(),vrDhM:new M4(),vrShK:new THREE.Vector4(4096,.12,1024,0),vrAOk:new THREE.Vector4(1/512,64,0,5),vrAOo:new THREE.Vector2(.5,.5),vrPL:new Float32Array(16),vrPC:new Float32Array(12),vrPN:0,vrSpP:new THREE.Vector4(),vrSpD:new THREE.Vector4(0,0,1,0),vrSpC:new V3(),vrLp:new THREE.Vector4()};
const VLT={vrTS:12,vrTD:13,vrTA:14,vrTE:15,vrTT:11,vrTN:10};
renderer.vrGlobals=(prog,map,gl)=>{if(!prog.vrInit){prog.vrInit=true;for(const k in VLT)if(map[k])gl.uniform1i(map[k].addr,VLT[k]);}for(const k in VLU){const u=map[k];if(u!==undefined)u.setValue(gl,VLU[k]);}};
// 深さだけの描き込み先（比較つきの読み出しができる）
function vlDepth(n,bits){const g=GLX,st=renderer.state,rt=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});renderer.setRenderTarget(rt);const t=g.createTexture();st.activeTexture(g.TEXTURE0+9);st.bindTexture(g.TEXTURE_2D,t);
  g.texStorage2D(g.TEXTURE_2D,1,bits===16?g.DEPTH_COMPONENT16:g.DEPTH_COMPONENT24,n,n);const P=(a,b)=>g.texParameteri(g.TEXTURE_2D,a,b);P(g.TEXTURE_MIN_FILTER,g.LINEAR);P(g.TEXTURE_MAG_FILTER,g.LINEAR);P(g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);P(g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);P(g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);P(g.TEXTURE_COMPARE_FUNC,g.LEQUAL);
  g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,null,0);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);const ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;
  rt.viewport.set(0,0,n,n);rt.scissor.set(0,0,n,n);st.activeTexture(g.TEXTURE0);renderer.setRenderTarget(null);return {rt,t,n,ok,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1)};}
// 影を描くときの材質。形の動き（脚・骨・風）や抜きの絵は元の物に合わせる
const VDM={std:new THREE.MeshDepthMaterial({side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:2.2,polygonOffsetUnits:6}),skin:null,cut:new Map()};VDM.skin=VDM.std.clone();VDM.skin.skinning=true;VDM.inst=VDM.std.clone();
function vlDepthMat(o,m){if(o.customDepthMaterial){const c=o.customDepthMaterial;c.side=THREE.DoubleSide;return c;}if(m&&m.alphaTest>0&&m.map){let c=VDM.cut.get(m.map);if(!c){c=new THREE.MeshDepthMaterial({map:m.map,alphaTest:Math.min(.5,m.alphaTest),side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:2.2,polygonOffsetUnits:6});VDM.cut.set(m.map,c);}return c;}return o.isSkinnedMesh?VDM.skin:o.isInstancedMesh?VDM.inst:VDM.std;}
const _vlf=new THREE.Frustum(),_vls=new THREE.Sphere();
function vlCast(cam,o,test){const g0=o.geometry,g=o.userData.shG||g0;if(!g||!g.attributes.position||(o.isInstancedMesh&&!o.count))return;
  if(test&&!o.isInstancedMesh&&!o.isSkinnedMesh){if(!g.boundingSphere)g.computeBoundingSphere();if(!_vlf.intersectsSphere(_vls.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)))return;}
  if(g!==g0)o.geometry=g;const b=renderer.vrObjects().update(o);if(g!==g0)o.geometry=g0;o.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);
  if(Array.isArray(o.material)){for(const q of g.groups){const m=o.material[q.materialIndex];if(m&&m.visible&&!m.transparent)renderer.renderBufferDirect(cam,null,b,vlDepthMat(o,m),o,q);}}else if(!o.material.transparent)renderer.renderBufferDirect(cam,null,b,vlDepthMat(o,o.material),o,null);}
const _vlB=new M4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function vlAim(S,c,R,up,dn,out){const d=VLU.vrSun,k=S.cam;k.left=k.bottom=-R;k.right=k.top=R;k.near=0;k.far=up+dn;k.position.copy(c).addScaledVector(d,up);k.up.set(0,1,0);if(Math.abs(d.y)>.98)k.up.set(1,0,0);k.lookAt(c);k.updateMatrixWorld(true);
  // 描く画素の升目に合わせて、影のふちが揺れないようにする
  k.updateProjectionMatrix();out.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse);const e=out.elements,h=S.n/2,x=e[12]*h,y=e[13]*h;k.projectionMatrix.elements[12]+=(Math.round(x)-x)/h;k.projectionMatrix.elements[13]+=(Math.round(y)-y)/h;out.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse).premultiply(_vlB);}
function vlPass(S,list,box,test){const g=GLX,st=renderer.state;renderer.setRenderTarget(S.rt);st.buffers.depth.setMask(true);st.buffers.depth.setTest(true);
  if(box){st.setScissorTest(true);g.scissor(box[0],box[1],box[2],box[3]);}g.clearDepth(1);g.clear(g.DEPTH_BUFFER_BIT);_vlf.setFromProjectionMatrix(new M4().multiplyMatrices(S.cam.projectionMatrix,S.cam.matrixWorldInverse));
  for(const o of list)vlCast(S.cam,o,test);if(box){st.setScissorTest(false);}}
function vlInit(){if(VL.st)return;const mx=renderer.capabilities.maxTextureSize;VL.st=vlDepth(Math.min(4096,mx),16);VL.dy=vlDepth(1024,16);VL.ok=VL.ok&&VL.st.ok&&VL.dy.ok;
  VL.ao=new THREE.DataTexture(new Uint8Array(512*512*4),512,512,THREE.RGBAFormat);VL.ao.minFilter=VL.ao.magFilter=THREE.LinearFilter;VL.ao.generateMipmaps=false;
  const N=64,d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++)d[i*4]=d[i*4+1]=d[i*4+2]=Math.random()*256,d[i*4+3]=255;VL.nz=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);VL.nz.wrapS=VL.nz.wrapT=THREE.RepeatWrapping;VL.nz.magFilter=THREE.LinearFilter;VL.nz.minFilter=THREE.LinearMipmapLinearFilter;VL.nz.generateMipmaps=true;}
// 建物の高さを上から見た絵にして、2 種類の広さでぼかす。谷間や壁ぎわほど空が見えないので暗くする
function vlAO(){const S=512,H=new Float32Array(S*S),W=256,ox=VL.ox||0;let any=false,n=0;VLU.vrAOo.x=.5-ox/S; // ox：絵を東へずらす m（作戦 33 だけ）
  const put=(x0,x1,z0,z1,t,add)=>{const a=clamp(Math.round(x0+W-ox),0,S),b=clamp(Math.round(x1+W-ox),0,S),c=clamp(Math.round(z0+W),0,S),d=clamp(Math.round(z1+W),0,S);for(let j=c;j<d;j++)for(let i=a;i<b;i++)if(H[j*S+i]<t)H[j*S+i]=t;};
  for(const b of buildings){if(b.state||b.h>400||b.maxX-b.minX<1.5||b.maxZ-b.minZ<1.5)continue;const y=groundY((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2);if(b.y0&&b.y0>3)continue;any=true;put(b.minX,b.maxX,b.minZ,b.maxZ,b.top);}
  for(const s of SLABS)if(s.maxX-s.minX>6||s.maxZ-s.minZ>12){any=true;put(s.minX,s.maxX,s.minZ,s.maxZ,s.top*.8);}
  if(!any){VLU.vrAOk.z=0;VL.lamps=0;return;}
  const box=(A,r)=>{const T=new Float32Array(S*S),O=new Float32Array(S*S),k=1/(2*r+1);for(let j=0;j<S;j++){let s=0;for(let i=-r;i<=r;i++)s+=A[j*S+clamp(i,0,S-1)];for(let i=0;i<S;i++){T[j*S+i]=s*k;s+=A[j*S+Math.min(S-1,i+r+1)]-A[j*S+Math.max(0,i-r)];}}
    for(let i=0;i<S;i++){let s=0;for(let j=-r;j<=r;j++)s+=T[clamp(j,0,S-1)*S+i];for(let j=0;j<S;j++){O[j*S+i]=s*k;s+=T[Math.min(S-1,j+r+1)*S+i]-T[Math.max(0,j-r)*S+i];}}return O;};
  const a=box(box(H,3),3),b=box(box(H,11),11),D=VL.ao.image.data;for(let i=0;i<S*S;i++){D[i*4]=Math.min(255,a[i]*4);D[i*4+1]=Math.min(255,b[i]*4);D[i*4+3]=255;}
  vlLamps(D,S,W);VL.ao.needsUpdate=true;VLU.vrAOk.set(1/S,63.75,.64,5);}
// 街灯：足元の光だまりを、奥まりの絵の 3 つめの色に入れておく（描く手間が増えない）。灯りのまわりの光のにじみは板で足す
function vlLamps(D,S,W){const L=(BK.lamp?BK.lamp.items:[]).filter(i=>i.alive),E=new Float32Array(S*S),R=21;VL.lamps=0;const P=[];
  for(const it of L){const x=it.x+Math.sin(it.yaw)*1.55,z=it.z+Math.cos(it.yaw)*1.55,cx=x+W,cz=z+W;P.push(x,(it.gy||0)+6.95,z);for(let j=Math.max(0,Math.floor(cz-R));j<Math.min(S,cz+R);j++)for(let i=Math.max(0,Math.floor(cx-R));i<Math.min(S,cx+R);i++){const r2=((i+.5-cx)**2+(j+.5-cz)**2)/49,c=Math.max(0,1-Math.sqrt(r2)*7/R);if(c>0)E[j*S+i]+=Math.pow(1+r2,-1.35)*c;}}
  for(let i=0;i<S*S;i++)D[i*4+2]=Math.min(255,Math.sqrt(E[i]/1.4)*255);VL.lamps=L.length;VL.lampP=P;VL.hx=1e9;vlHalo();}
function vlHalo(){const P=VL.lampP||[];let H=VL.halo;if(!H){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(200*3),3));
    H=VL.halo=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{hc:{value:new THREE.Color()}},toneMapped:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec3 iP;varying vec2 q;varying float f;void main(){vec4 v=viewMatrix*vec4(iP,1.);float d=-v.z;f=clamp(1.3-d/110.,0.,1.);q=position.xy;v.xy+=position.xy*(1.25+d*.012);v.z+=.45;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform vec3 hc;varying vec2 q;varying float f;void main(){float r=max(0.,1.-length(q));gl_FragColor=vec4(hc*(r*r*r*.55+pow(r,14.)*1.6)*f,1.);}`}));H.frustumCulled=false;H.renderOrder=6;H.visible=false;scene.add(H);}
  const c=camera.position,A=H.geometry.attributes.iP;VL.hx=c.x;VL.hz=c.z;let m=0;for(const R of [70,140])for(let i=0;i<P.length&&m<200;i+=3){const d=Math.hypot(P[i]-c.x,P[i+2]-c.z);if(d<R&&(R===70||d>=70)){A.array[m*3]=P[i];A.array[m*3+1]=P[i+1];A.array[m*3+2]=P[i+2];m++;}}A.needsUpdate=true;H.geometry.instanceCount=m;}
// 街全体の影。始めに 1 回、あとは壊れた所だけ描き直す
// 動かない影。向きは、ここで太陽に合わせる（合わせないと、直前にいた作戦室の明かりの向きのままになり、動く物の影と向きがちがう）
function vlStatic(){const S=VL.st,B=BOUNDS,R=Math.min(330,(B.circle?B.r*1.1:Math.max(B.x1-B.x0,B.z1-B.z0)*.5*1.2)+24),c=new V3(B.circle?0:(B.x0+B.x1)/2,0,B.circle?0:(B.z0+B.z1)/2),d=VLU.vrSun.copy(SUN_OFF).normalize();vlAim(S,c,R,340,Math.max(220,R*Math.hypot(d.x,d.z)+8),VLU.vrShM);VLU.vrShK.x=S.n;VLU.vrShK.y=Math.max(.06,R*2/S.n*1.1);VL.stR=R;VL.dirty=null;VL.full=true;}
function vlHurt(x0,x1,z0,z1,h){const q=VL.dirty||(VL.dirty=[1e9,1e9,-1e9,-1e9]),v=new V3(),n=VL.st.n;for(const x of [x0,x1])for(const z of [z0,z1])for(const y of [0,h]){v.set(x,y,z).applyMatrix4(VLU.vrShM);q[0]=Math.min(q[0],v.x*n);q[1]=Math.min(q[1],v.y*n);q[2]=Math.max(q[2],v.x*n);q[3]=Math.max(q[3],v.y*n);}VL.dt=.25;}
const _vlC=new V3();
renderer.vrPre=cam=>{if(!VL.on||VL.env)return;const x=renderer.xr.enabled;renderer.xr.enabled=false;const rt=renderer.getRenderTarget(),st=renderer.state;
  if(VLU.vrSunC.y>.001){
    if(VL.full){VL.full=false;VL.dirty=null;vlPass(VL.st,vwCasters(null),null,false);}
    else if(VL.dirty&&VL.dt<=0){const n=VL.st.n,q=VL.dirty,a=clamp(Math.floor(q[0])-4,0,n),b=clamp(Math.floor(q[1])-4,0,n),c=clamp(Math.ceil(q[2])+4,0,n),d=clamp(Math.ceil(q[3])+4,0,n);VL.dirty=null;if(c>a&&d>b)vlPass(VL.st,vwCasters(VL.dirtyAt),[a,b,c-a,d-b],true);}
    _vd.set(0,0,-1).applyQuaternion(camera.quaternion);_vd.y=0;_vd.normalize();const R=VL.dynR;_vlC.copy(camera.position).addScaledVector(_vd,R*.55);vlAim(VL.dy,_vlC,R,90,60,VLU.vrDhM);VLU.vrShK.z=VL.dy.n;VLU.vrShK.w=R;vlPass(VL.dy,vwDyn(_vlC,R),null,true);}
  renderer.setRenderTarget(rt);renderer.xr.enabled=x;};
// 毎コマ：太陽・空・かすみ・近くの光を、影の計算と同じ共通の値にまとめる
const VLPT=[];
function vlFrame(){const U=VLU,g=GLX,st=renderer.state,G8=REALX.grade;
  U.vrSun.copy(SUN_OFF).normalize();const si=sun.intensity,hi=hemi.intensity;U.vrSunC.set(sun.color.r*si,sun.color.g*si,sun.color.b*si);U.vrSkyC.set(hemi.color.r*hi,hemi.color.g*hi,hemi.color.b*hi);U.vrGndC.set(hemi.groundColor.r*hi,hemi.groundColor.g*hi,hemi.groundColor.b*hi);
  const A=REALU.fogA,B=REALU.fogB,C=REALU.fogC;U.vrFogA.set(A.x,Math.max(A.y,1e-4),Math.exp(-clamp((camera.position.y-A.z)*Math.max(A.y,1e-4),-30,30)),A.w);U.vrFogB.set(B.x,B.y,B.z,B.w);U.vrFogC.set(C.x,C.y,C.z,0);U.vrFogN.set(scene.fog.near,scene.fog.far,0,0);
  const e=G8.ex*(VL.expo||1)/.6;U.vrEx.set(e*G8.wb[0],e*G8.wb[1],e*G8.wb[2],0);U.vrGr.set(G8.sat,1+(G8.con-1)*.6,G8.toe,headlamp.decay<1.05?.85:0);U.vrBn.set(G8.bn[0],G8.bn[1],G8.bn[2]);
  // 夜・夕方：空のほの明るさ、街灯、窓明かり
  const N=REALU.night.x,nt=N>.9;if(nt){U.vrSunC.multiplyScalar(.62);U.vrSkyC.x+=.030;U.vrSkyC.y+=.046;U.vrSkyC.z+=.088;U.vrGndC.x+=.022;U.vrGndC.y+=.022;U.vrGndC.z+=.028;}
  const lp=VL.lamps&&N>.25?(nt?.8:N>.4?1.3:1):0;U.vrLp.set(lp,lp*.74,lp*.44,lp?8.6:0);U.vrEm=N>.9?.34:N>.4?.62:N>.25?.4:0;if(VL.halo){VL.halo.visible=lp>0&&!VR.lobby;if(lp>0&&Math.hypot(camera.position.x-VL.hx,camera.position.z-VL.hz)>9)vlHalo();const k=nt?1:N>.4?.55:.6;VL.halo.material.uniforms.hc.value.setRGB(k,k*.82,k*.56);}
  let n=0;if(!VLPT.length||(VL.lt=(VL.lt||0)+1)%60===0){VLPT.length=0;scene.traverse(o=>{if(o.isPointLight)VLPT.push(o);});}
  for(const L of VLPT){if(n>3||L.intensity<.02||!L.visible)continue;_vlC.setFromMatrixPosition(L.matrixWorld);const D=L.distance||40;if(_vlC.distanceTo(camera.position)>D+60)continue;U.vrPL[n*4]=_vlC.x;U.vrPL[n*4+1]=_vlC.y;U.vrPL[n*4+2]=_vlC.z;U.vrPL[n*4+3]=D;const c=L.color,k=L.intensity;U.vrPC[n*3]=c.r*k;U.vrPC[n*3+1]=c.g*k;U.vrPC[n*3+2]=c.b*k;n++;}U.vrPN=n;
  if(headlamp.intensity>0){_vlC.setFromMatrixPosition(headlamp.matrixWorld);U.vrSpP.set(_vlC.x,_vlC.y,_vlC.z,headlamp.distance||60);_vd.setFromMatrixPosition(headlamp.target.matrixWorld).sub(_vlC).normalize();U.vrSpD.set(_vd.x,_vd.y,_vd.z,Math.cos(headlamp.angle));U.vrSpC.set(headlamp.color.r,headlamp.color.g,headlamp.color.b).multiplyScalar(headlamp.intensity);}else U.vrSpD.w=0;if(CAVE&&!VR.lobby){U.vrSkyC.multiplyScalar(1.7);U.vrGndC.multiplyScalar(2.8);if(U.vrSpD.w>0){U.vrSpC.multiplyScalar(1.4);U.vrSpD.w=.835;}}if(VR.lobby&&HG.ok)hgLight(U);}
function vlBind(){const g=GLX,st=renderer.state,B=(u,t,ty)=>{st.activeTexture(g.TEXTURE0+u);st.bindTexture(ty||g.TEXTURE_2D,t);};
  const T=t=>{const p=renderer.properties.get(t);return p&&p.__webglTexture;};
  if(!VL.st)vlInit();for(const [t,u] of [[VL.ao,14],[VL.nz,10]]){if(t.version>0&&renderer.properties.get(t).__version===t.version)B(u,T(t));else{t.needsUpdate=true;renderer.initTexture(t);B(u,T(t));}}
  if(VW.arr)B(11,VW.arr,g.TEXTURE_2D_ARRAY);if(VDT.t)B(9,VDT.t,g.TEXTURE_2D_ARRAY);B(12,VL.st.t);B(13,VL.dy.t);{let c=FPCUBE&&FPCUBE.rt&&T(FPCUBE.rt.texture);if(!c){if(!VL.c0){VL.c0=g.createTexture();st.activeTexture(g.TEXTURE0+15);st.bindTexture(g.TEXTURE_CUBE_MAP,VL.c0);for(let i=0;i<6;i++)g.texImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([70,78,88,255]));g.texParameteri(g.TEXTURE_CUBE_MAP,g.TEXTURE_MIN_FILTER,g.LINEAR);}c=VL.c0;}B(15,c,g.TEXTURE_CUBE_MAP);}st.activeTexture(g.TEXTURE0);}
function vlDraw(cam){renderer.vrStamp++;GLX.vrF=renderer.vrStamp;vlFrame();vlBind();renderer.vrLit=true;GLX.vrA2C=!VL.env;try{renderer.render(scene,cam);}finally{renderer.vrLit=false;GLX.vrA2C=false;GLX.vrF=undefined;}}
