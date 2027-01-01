// ---- 途中で初めて出る物（敵の近い形、煙と火、薬きょう、弾の跡、がれき、ほかの武器など）の計算式と形を、出撃の読み込みの終わりに用意しておく。遊んでいる途中で用意すると、その間だけ画面が止まる
const VWU={b:[],f:[],g:null,t:0,t2:0,z:new M4().makeScale(0,0,0)};
// rk はロケット弾：渓谷のように、同じ計算式の物が無い地図で、最初の 1 発が飛んだ瞬間に止まっていた
function vwmExtra(){const g=VWU.g=new THREE.Group();g.visible=false;g.scale.setScalar(1e-5);scene.add(g);const rk=makeRocket();rk.traverse(o=>{o.frustumCulled=false;});g.add(rk);const cl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),vrPic(VSC.rt.texture));cl.frustumCulled=false;g.add(cl);const q=new THREE.PlaneGeometry(1,1);q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(12).fill(1),3));q.deleteAttribute('uv');
  if(!RUBM){RUBM=concMat().clone();RUBM.vertexColors=true;RUBM.color=new THREE.Color(1,1,1);}vrRub(RUBM,true);debrisMesh.material=vrRub(debrisMesh.material.clone(),false);const m=new THREE.Mesh(q,RUBM);m.frustumCulled=false;const l=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3)),boltMat);l.frustumCulled=false;g.add(m,l);}
// 戦車と車両：読み込みが遅れると、操作できるようになってから、初めて視界に入ったコマで計算式と 100MB 近い絵の用意が重なって止まる。そろうまで読み込み画面で待ち、向きに関係なく 1 回描いておく
function vwmCars(){return EN.ld===1||TK.ld===1||VKA.ld===1||VKA.q.length>0||ARM.q>0||VEH.list.some(v=>!VTanks.has(v)&&vkReady(v));}
// 街灯や標識などは、折れて初めて「折れた物」の形（距離別の粗い形も）と計算式が作られる。爆発のコマで作ると止まるので、この地図にある種類を先に作る
function vwmBreak(){const g=VWU.g,s=new Set();for(let i=g.children.length-1;i>=0;i--)if(g.children[i].userData.vwK)g.remove(g.children[i]);
  const add=(q,mt)=>{vwPropSet(q,mt);const k=vwMats(mt).map(m=>m.uuid).join();if(s.has(k))return;s.add(k);const m=shade(new THREE.Mesh(q,mt),true,true);m.userData.vwK=true;m.frustumCulled=false;g.add(m);};
  for(const n in BK){const d=BK[n];if(d.items.length&&d.ctr)add(d.ctr,d.mat);}const c=props.find(p=>p.kind==='car');if(c)add(c.mesh.geometry,burntMat);} // 最後は、爆発して焼けた車
function vwmOn(){const B=VWU.b;B.length=0;if(!VWU.g)vwmExtra();if(!VS.m)vsInit();vkrMake();if(VR.warm===3)vwmBreak();
  for(let i=0;i<3&&VKA.q.length;i++)renderer.initTexture(VKA.q.shift());
  for(const T of VTanks.values()){VWU.f.push([T.root,T.root.frustumCulled,T.root.visible]);T.root.visible=true;T.root.traverse(o=>{if(o.isMesh){VWU.f.push([o,o.frustumCulled,o.visible]);o.frustumCulled=false;o.visible=true;}});}
  const tiny=o=>{if(!o.visible){B.push([o,false,undefined,null,0,o.scale.x]);o.visible=true;o.scale.setScalar(1e-5);}};tiny(VRhd);
  const show=o=>{if(o&&!o.visible){B.push([o,0,o.count,null,0,null]);o.visible=true;}};
  const inst=m=>{if(!m||!m.isInstancedMesh||(m.visible&&m.count>0))return;B.push([m,m.visible,m.count,null,0,null]);m.setMatrixAt(0,VWU.z);m.instanceMatrix.needsUpdate=true;m.count=1;m.visible=true;};
  const igeo=(m,k)=>{if(!m||(m.visible&&m.geometry.instanceCount>0))return;const g=m.geometry;B.push([m,m.visible,m.count,g,g.instanceCount,null]);for(const a of k){const q=g.attributes[a];q.setXYZW(0,0,0,0,0);q.needsUpdate=true;}g.instanceCount=1;m.visible=true;};
  VWU.g.position.copy(camera.position);show(VWU.g);show(VRvig);VWU.g.updateMatrixWorld(true);
  for(const L of VE.L)for(const m of L)inst(m);for(const m of VE.sh)inst(m);inst(VE.wing);for(const L of EN.L)L.forEach(inst);EN.S.forEach(inst);EN.W.forEach(inst);inst(VS.m);inst(VKR.m);inst(VKR.f);inst(debrisMesh);inst(rebarMesh);inst(VH.c);igeo(VH.g,['ip','iq','ib']);igeo(XF.m,['A','B','C'].map(k=>'i'+k));
  for(const s of VW.sets)for(const q of s.ims)if(q!==s.im)inst(q);for(const S of VP.by.values())S.ims.forEach(inst);
  inst(REALP.carFloorM());airWarm(inst,B);for(const c of FPR.cache.values())if(c.ok&&c.g&&!c.g.visible){B.push([c.g,false,undefined,null,0,c.g.scale.x]);c.g.visible=true;c.g.scale.setScalar(1e-5);}
  scene.updateMatrixWorld();}
function vwmOff(){for(const [o,c,v] of VWU.f){o.frustumCulled=c;o.visible=v;}VWU.f.length=0;for(const [o,v,n,g,k,s] of VWU.b){o.visible=!!v;if(n!==undefined)o.count=n;if(g)g.instanceCount=k;if(s!==null)o.scale.setScalar(s);}VWU.b.length=0;
  if(VR.warm===1&&performance.now()<VWU.t&&!W.st.every(w=>{const k=fpKey(w);return !k||(FPR.cache.get(k)||{}).ok;}))return; // 持っていく武器がそろうまで、少しだけ待つ
  if(!VWU.t2){VWU.t2=performance.now()+(NET.on?3000:8000);VWU.n=0;}VWU.n++; // 計算式を作る重い最初のコマが終わってから数える
  if(VR.warm===1&&(performance.now()<VWU.t2||VWU.n<200)&&vwmCars())return; // 戦車と車両の形と絵がそろうまで待つ
  if(--VR.warm<=0){VR.warm=0;VR.loading=false;}}
// ---- がれき：割れた面は砂利まじりの断面と鉄筋、もとの面はコンクリートの肌。塊といっしょに動く座標で貼る
function vrRub(m,st){if(m.userData.vrRb)return m;m.userData.vrRb=true;const prev=m.onBeforeCompile,pk=m.customProgramCacheKey();m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);if(!renderer.vrLit)return;
    sh.vertexShader=(st?'attribute vec4 rl;':'')+'varying vec4 vRP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(st?'vRP=rl;':'vec3 rS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));int rI=gl_VertexID%36;vRP=vec4(position*rS,rI>=12&&rI<24?0.:1.);vRP.xz+=fract(rS.xz*vec2(7.31,3.77))*4.;'));
    sh.fragmentShader='uniform highp sampler2DArray vrDT;uniform sampler2D vrTN;varying vec4 vRP;vec3 rD;vec2 rU;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 vec3 rL=abs(normalize(cross(dFdx(vRP.xyz),dFdy(vRP.xyz))));float rB=step(.5,vRP.w);rU=rB<.5?vRP.xz:rL.x>rL.z?vRP.zy:vRP.xy;rD=texture(vrDT,vec3(rU/(rB<.5?2.:.62),rB<.5?1.:3.)).rgb;`).replace('#include <color_fragment>',`
 {vec3 c=vColor.rgb*.5;c=min(c,vec3(.27));float g=dot(c,vec3(.333)),n1=texture2D(vrTN,rU*.011+vRP.w*.37).r,n2=texture2D(vrTN,rU*.0037+.2).r;
  if(rB>.5){c=mix(c,g*vec3(1.12,1.02,.90),.75)*(.72+.56*n1);float hx=rU.x+.07,hi=floor(hx/.26);vec2 h=vec2(mod(hx,.26)-.13,rU.y+(fract(hi*.618)-.5)*.05);float q=length(h)+step(fract(hi*.7548+.11),.38);c*=mix(.5,1.,smoothstep(.011,.045,q));c=mix(c,vec3(.10,.042,.02),smoothstep(.014,.010,q));}
  else{float w=fwidth(n1)+.004,k=1.-smoothstep(w*.6,w*1.8,abs(n1-.5));c*=(.74+.5*n2)*(1.-.62*k*smoothstep(.40,.56,n2));}
  vec3 e=texture(vrDT,vec3(rU*.23+.31,4.)).rgb;diffuseColor.rgb*=c*rD.b*2.*(.5+e.b);}`).replace('#include <normal_fragment_maps>',`
 {vec3 a=dFdx(vVR),b=dFdy(vVR);vec2 s0=dFdx(rU),s1=dFdy(rU);float d=sign(s0.x*s1.y-s1.x*s0.y);vec3 T=(a*s1.y-b*s0.y)*d,B=(b*s0.x-a*s1.x)*d;float k=max(dot(T,T),dot(B,B));k=k>0.?inversesqrt(k):0.;vec2 q=(rD.rg*2.-1.004)*(rB>.5?1.5:1.1);normal=normalize(normal+(viewMatrix*vec4((T*q.x+B*q.y)*k,0.)).xyz);
  float u=(vec4(normal,0.)*viewMatrix).y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.215,.20,.178),smoothstep(.45,1.,u)*.35);}`);};
  m.customProgramCacheKey=()=>(renderer.vrLit?'rub1':'rub0')+(st?'s':'i')+pk;m.needsUpdate=true;return m;}
