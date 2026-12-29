// ---- 軽くする：描く回数を減らす。元の街や車はそのまま残して隠し、同じ材質どうしを 1 つの形にまとめて描く
const CULL={live:[],nc:0,full:true,src:[],parts:[],prop:[],mg:[],by:null,grp:null,yaw:9,x:0,z:0,t:0,ver:0,pi:0};
const VRHID=31,VRM=new Map(),_nm=new THREE.Matrix3(),_wgu=THREE.Object3D.prototype.updateMatrixWorld;
// 色だけが違う材質は、色を頂点に焼き付ければ 1 つにまとめられる。そうできない材質は null
function vrMatOf(m){const t=m.isMeshLambertMaterial||(m.isMeshStandardMaterial&&!m.normalMap&&!m.roughnessMap&&!m.metalnessMap)?'L':m.isMeshBasicMaterial?'B':null;
  if(!t||m.transparent||m.alphaMap||m.lightMap||m.aoMap||(m.envMap&&t==='B')||m.onBeforeCompile.toString().includes('shader'))return null;
  const em=t==='L'&&m.emissive.getHex()&&m.emissiveIntensity,key=[t,m.map?m.map.uuid:'',em&&m.emissiveMap?m.emissiveMap.uuid:'',em?m.emissive.getHex()+'*'+m.emissiveIntensity:'',m.side,m.alphaTest,m.fog,m.polygonOffset?m.polygonOffsetFactor+'/'+m.polygonOffsetUnits:''].join();
  let M=VRM.get(key);if(!M){const o={map:m.map,side:m.side,alphaTest:m.alphaTest,fog:m.fog,vertexColors:true,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits};
    M=t==='L'?new THREE.MeshLambertMaterial(Object.assign(o,em?{emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,emissiveMap:m.emissiveMap}:{})):new THREE.MeshBasicMaterial(o);VRM.set(key,M);}
  return {key,M};}
// 形 1 つを、材質ごとの入れ物に足す。戻り値は [入れ物, 始まり, 終わり] の一覧（あとで消すため）
function vrAdd(by,g,mw,mats,tint,cell){const A=g.attributes,ix=g.index,tot=ix?ix.count:A.position.count,at=[],flip=mw.determinant()<0;_nm.getNormalMatrix(mw);
  for(const q of (mats.length>1&&g.groups.length?g.groups:[{start:0,count:tot,materialIndex:0}])){const m=mats[q.materialIndex]||mats[0];if(!m||m.visible===false)continue;const R=vrMatOf(m),vc=m.vertexColors&&A.color,wu=!!(m.map||m.emissiveMap);
    const key=(R?R.key:m.uuid+(vc?'c':''))+(wu?'':cell||'');let B=by.get(key);if(!B)by.set(key,B={mat:R?R.M:m,pos:[],nor:[],uv:wu?[]:null,col:R||vc?[]:null});
    const s0=B.pos.length/3,cr=R?m.color.r*(tint?tint.r:1):1,cg=R?m.color.g*(tint?tint.g:1):1,cb=R?m.color.b*(tint?tint.b:1):1;
    for(let a=q.start,n=Math.min(q.start+q.count,tot);a<n;a++){let c=a;if(flip){const t=(a-q.start)%3;c=t===1?a+1:t===2?a-1:a;}const i=ix?ix.getX(c):c;
      _vo.fromBufferAttribute(A.position,i).applyMatrix4(mw);B.pos.push(_vo.x,_vo.y,_vo.z);_vo.fromBufferAttribute(A.normal,i).applyMatrix3(_nm).normalize();B.nor.push(_vo.x,_vo.y,_vo.z);
      if(B.uv)A.uv?B.uv.push(A.uv.getX(i),A.uv.getY(i)):B.uv.push(0,0);if(B.col)B.col.push(cr*(vc?A.color.getX(i):1),cg*(vc?A.color.getY(i):1),cb*(vc?A.color.getZ(i):1));}
    at.push([B,s0,B.pos.length/3]);}
  return at;}
function vrMesh(B){const g=new THREE.BufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',f(B.pos,3));g.setAttribute('normal',f(B.nor,3));if(B.uv)g.setAttribute('uv',f(B.uv,2));if(B.col)g.setAttribute('color',f(B.col,3));
  g.computeBoundingBox();g.computeBoundingSphere();const m=new THREE.Mesh(g,B.mat);if(g.boundingBox.max.y-g.boundingBox.min.y<.5)m.renderOrder=2;B.g=g;B.pos=B.nor=B.uv=B.col=null;return m;} // 平らな地面は、建物に隠れる分を描かずに済むよう後で描く
function vrErase(at){for(const [B,a,z] of at){const p=B.g.attributes.position;p.array.fill(0,a*3,z*3);const u=p.updateRange,e=u.count<0?z*3:Math.max(u.offset+u.count,z*3);u.offset=u.count<0?a*3:Math.min(u.offset,a*3);u.count=e-u.offset;p.needsUpdate=true;}}
// 動かない部品の集まり（銃や戦車）を、その場でまとめて置き換える
function vrBake(node,keep){if(!node||node.userData.vrBk)return;node.userData.vrBk=true;node.updateWorldMatrix(true,true);const inv=node.matrixWorld.clone().invert(),by=new Map(),take=[],mw=new M4();
  (function visit(o){for(const c of o.children){if(!c.visible||c.isBone)continue;if(c.isMesh&&!c.isSkinnedMesh&&!c.isInstancedMesh&&!c.material.transparent&&c.geometry.attributes.normal)take.push(c);visit(c);}})(node);if(take.length<2)return;
  if(keep){const B={mat:take[0].material,pos:[],nor:[],uv:null,col:null};for(const c of take){const t=new Map();vrAdd(t,c.geometry,mw.multiplyMatrices(inv,c.matrixWorld),[c.material]);for(const q of t.values()){for(const v of q.pos)B.pos.push(v);for(const v of q.nor)B.nor.push(v);}c.parent.remove(c);}node.add(vrMesh(B));return;}
  for(const c of take){vrAdd(by,c.geometry,mw.multiplyMatrices(inv,c.matrixWorld),Array.isArray(c.material)?c.material:[c.material]);}
  for(const c of take)if(c.parent)c.parent.remove(c);for(const B of by.values()){const m=vrMesh(B);m.renderOrder=0;m.userData.vrOwn=true;if(B.mat.vertexColors&&[...VRM.values()].includes(B.mat)){m.material=B.mat.clone();}node.add(m);}}
// ---- 隊員：見えない部品を外し、銃をまとめ、遠いほど粗い形・粗い動きにする
const VLOD=new Map();
function vrLod(g,k){const K=g.uuid+k;if(VLOD.has(K))return VLOD.get(K);if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingBox,c=Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)*k,p=g.attributes.position,ix=g.index,rep=new Map(),to=new Uint32Array(p.count);
  for(let i=0;i<p.count;i++){const q=Math.round(p.getX(i)/c)+','+Math.round(p.getY(i)/c)+','+Math.round(p.getZ(i)/c);let r=rep.get(q);if(r===undefined)rep.set(q,r=i);to[i]=r;}
  const out=[],n=ix?ix.count:p.count,G=a=>to[ix?ix.getX(a):a];for(let a=0;a<n;a+=3){const i=G(a),j=G(a+1),l=G(a+2);if(i!==j&&j!==l&&i!==l)out.push(i,j,l);}
  const h=new THREE.BufferGeometry();for(const t in g.attributes)h.setAttribute(t,g.attributes[t]);h.setIndex(out);h.boundingBox=g.boundingBox;h.boundingSphere=g.boundingSphere;VLOD.set(K,h);return h;}
// 骨の行列は、見えていない隊員が休んでいるコマだけ、描くとき（VR.mu）の計算をとばす。弾を撃つときなど、ほかから頼まれたときは計算する
function vrNpcMat(f){const U=this.userData;if(VR.mu&&U.vrSkip&&U.vrOut)return;_wgu.call(this,f);}
const SQD=[1.5,4.5,10,22],SQK=[.42,.22,.1,.045,.02]; // 隊員の形の細かさが替わる距離と、細かさ
// 見えているかは毎コマ、形の細かさなどは 0.1 秒ごとに決める。どの境目にも幅を持たせて、行ったり来たりしないようにする
function vrSquad(dt){const sl=(CULL.st=(CULL.st||0)-dt)<=0;if(sl)CULL.st=.1;_vd.set(0,0,-1).applyQuaternion(camera.quaternion);const cx=camera.position.x,cz=camera.position.z,yaw=Math.atan2(_vd.x,_vd.z),fx=Math.sin(yaw),fz=Math.cos(yaw),steep=Math.abs(_vd.y)>.72;
  for(const n of npcs){const g=n.m&&n.m.root,T=n.m&&n.m.T;if(!g||!T||!T.sk)continue;const U=g.userData;
    if(!U.vrOK){U.vrOK=true;U.vf=Math.random()*8|0;const rm=[];g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.visible&&!o.userData.lampPart&&!(o.parent&&o.parent.isBone))rm.push(o);});rm.forEach(o=>o.parent.remove(o));vrBake(T.gun);U.sk=[];g.traverse(o=>{if(o.isSkinnedMesh)U.sk.push([o,o.geometry]);});g.updateMatrixWorld=vrNpcMat;U.vrOut=null;(function f(o){let k=!!(o.isMesh||o.isSprite||o.isLight||o.isPoints||o.isLine);for(const c of o.children)if(f(c))k=true;if(o.isBone)o.vrND=!k;return k;})(g);}
    const dx=g.position.x-cx,dz=g.position.z-cz,d=U.vd=Math.hypot(dx,dz),h=U.vrOut?d<.78||d>107||(!steep&&d>7.6&&dx*fx+dz*fz<d*.34-2.2):d<.66||d>110||(!steep&&d>8&&dx*fx+dz*fz<d*.3-2.2);
    if(h!==U.vrOut){U.vrOut=h;U.vf=-1;g.traverse(o=>{if(o.isMesh){o.userData.vrHid=h;o.layers.set(h?VRHID:0);}});}
    if(!sl&&U.lod!==undefined)continue;let i=U.lod===undefined?4:U.lod;while(i<4&&d>SQD[i]*1.06)i++;while(i>0&&d<SQD[i-1]*.94)i--;if(i!==U.lod){const k=SQK[U.lod=i];for(const [m,g0] of U.sk){m.geometry=vwSimp(g0,k,k<.05?.12:k<.2?.05:.02);m.userData.shG=vwSimp(g0,.045,.12);}}
    if(n.m.sh)n.m.sh.layers.set((U.bs=h||d<(U.bs?24.7:23.3)||d>(U.bs?58:62))?VRHID:0);if(n.m.hpBg){const b=(U.bh=h||d<(U.bh?5.3:4.7)||d>(U.bh?38.5:41.5))?VRHID:0;n.m.hpBg.layers.set(b);n.m.hpFill.layers.set(b);}}}
// 隊員の動きを計算するコマか（休むコマは 0 を返す）。見えている近くの隊員は、必ず毎コマ動かす：休むと、銃と体がずれて、震えて見える（pub60 まで、5m より離れると 2〜4 コマに 1 回だった）。
// 休むのは、見えていない隊員と、40m より遠い隊員だけ。休むコマは、体も銃も最後の姿のまま、いっしょに運ぶ（向きと高さも替えない。updateNPCs）
function vrAnim(n,dt){const U=n.m.root.userData;U.vt=(U.vt||0)+dt;const k=!U.vrOK?1:U.vrOut?8:U.vd>70?3:U.vd>40?2:1;U.vf=(U.vf|0)+1;U.vrSkip=U.vf%k!==0;if(U.vrSkip)return 0;const t=U.vt;U.vt=0;return Math.min(t,.2);}
// ---- 空：雲の計算は重いので、始めに 1 回だけ絵に描き、あとはそれを貼る
const VSK={ck:{value:null},ckOn:{value:0},key:'',rt:null,mat:null,old:null,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc:new THREE.Scene()};
function vrSky(on){
  if(!on){if(VSK.old){skyMesh.material=VSK.old;VSK.old=null;}return;}
  if(!VSK.mat){const M=REALX.skyMat;VSK.rt=new THREE.WebGLRenderTarget(4096,1024,{depthBuffer:false,type:THREE.HalfFloatType});VSK.rt.texture.wrapS=THREE.RepeatWrapping;
    const vs=M.vertexShader.replace('vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;','vDir=vec3(uv,0.);gl_Position=vec4(position.xy,0.,1.);'),fs=M.fragmentShader.replace('vec3 d=normalize(vDir);','float th=(vDir.x-.5)*6.2831853,vs=vDir.y*2.-1.,ph=sign(vs)*pow(abs(vs),1.5)*1.5707963;vec3 d=vec3(sin(th)*cos(ph),sin(ph),cos(th)*cos(ph));')
      .replace('void main(){','uniform sampler2D ckT;uniform float ckOn;\nvoid main(){').replace('if(y>0.){vec2 uv','if(y>0.&&ckOn>.5){vec4 k=texture2D(ckT,vec2(vDir.x,1.-vs));vec3 cc=cSun*(k.r*2.35)+mix(vec3(dot(cAmb,vec3(.3,.5,.2))),cAmb,.62)*(k.g*1.28);if(night>0.)cc=mix(cc,vec3(.026,.032,.046)*k.r*1.7+vec3(.0040,.0052,.0084)*k.g,night);col=mix(col,cc,k.b);}\n else if(y>0.){vec2 uv')
      .replace('gl_FragColor=vec4(col,1.);','gl_FragColor=vec4(min(col,vec3(60.)),1.);');if(!fs.includes('ckOn>.5'))console.warn('空の式を差し替えられませんでした');
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:Object.assign({},M.uniforms,{ckT:VSK.ck,ckOn:VSK.ckOn}),depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader:fs,toneMapped:false}));q.frustumCulled=false;VSK.sc.add(q);
    VSK.mat=new THREE.ShaderMaterial({uniforms:{t:{value:VSK.rt.texture},flash:REALX.sky.flash},vertexShader:'varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}',fragmentShader:'uniform sampler2D t;uniform float flash;varying vec3 vDir;void main(){vec3 d=normalize(vDir);float e=asin(clamp(d.y,-1.,1.))*.63661977;vec2 u=vec2(atan(d.x,d.z)/6.2831853+.5,.5+.5*sign(e)*pow(abs(e),.6666667));gl_FragColor=vec4(textureLod(t,u,0.).rgb*(1.+flash*3.),1.);}',side:THREE.BackSide,depthWrite:false,fog:false});}
  if(!VSK.old){VSK.old=skyMesh.material;skyMesh.material=VSK.mat;}
  // 雲：立体のまま計算しておいた絵（自作）。太陽の向きは天気ごとに決まっている
  const cv=REALX.sky.cover.value,key=REALX.sky.night.value>.5?'night':cv<.25?'clear':cv<.45?'dusk':cv<.7?'cloudy':'';
  if(key!==VSK.key){VSK.key=key;VSK.ckOn.value=0;if(VSK.ck.value){VSK.ck.value.dispose();VSK.ck.value=null;}
    if(key)fetch('fp/x/sky_'+key+'.jpg').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(i=>{if(VSK.key!==key)return;const t=new THREE.Texture(i);t.flipY=false;t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;VSK.ck.value=t;VSK.ckOn.value=1;if(VSK.old)vrSkyDraw();}).catch(()=>{VSK.key='';});}
  vrSkyDraw();}
function vrSkyDraw(){const x=renderer.xr.enabled,L=renderer.vrLit,rt=renderer.getRenderTarget();renderer.vrLit=false;renderer.xr.enabled=false;renderer.setRenderTarget(VSK.rt);renderer.render(VSK.sc,VSK.cam);renderer.setRenderTarget(rt);renderer.xr.enabled=x;renderer.vrLit=L;}
