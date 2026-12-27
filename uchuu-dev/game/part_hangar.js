// ---- 作戦室を格納庫にする。部屋の光はあらかじめ計算して 1 枚の絵に焼き付けてある（自作）。戦車は本物の形を置く
const HG={ld:0,ok:false,g:null,tk:[],yaw:0,h:null,cast:[]};
async function hgLoad(){if(HG.ld)return;HG.ld=1;try{
    const T=async(u,srgb,mip)=>{const i=await createImageBitmap(await (await fetch(u)).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new THREE.Texture(i);t.flipY=false;t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return t;};
    const [b,t,o]=await Promise.all([fetch('fp/x/hg.bin').then(r=>{if(!r.ok)throw new Error('hg');return r.arrayBuffer();}),T('fp/x/hg.webp'),T('fp/x/hgout.jpg',true).catch(()=>null)]);
    const n=new DataView(b).getUint32(0,true),h=HG.h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),s=new THREE.InterleavedBuffer(new Float32Array(b,4+n,h.nv*10),10),g=new THREE.BufferGeometry();
    for(const [k,z,q] of [['position',3,0],['normal',3,3],['uv',2,6],['rl',2,8]])g.setAttribute(k,new THREE.InterleavedBufferAttribute(s,z,q));const I=4+n+h.nv*40;g.setIndex(new THREE.BufferAttribute(h.i32?new Uint32Array(b,I,h.ni):new Uint16Array(b,I,h.ni),1));g.computeBoundingSphere();
    const m=new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughness:1,metalness:0});m.defines=Object.assign({},m.defines,{VRDET:2,VRDETR:'9.'});
    m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec2 rl;varying vec2 vRL;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRL=rl;');
      sh.fragmentShader='varying vec2 vRL;\n'+VD_GLSL+'void vrDetail(vec3 P,float k,inout vec3 al,inout vec3 n,inout float ro){if(vRL.y>.5)vrDet(vRL.y,P,k,.8,al,n);}\n'+sh.fragmentShader.replace('#include <map_fragment>','vec3 hB=texture2D(map,vUv).rgb;hB*=hB*4.;diffuseColor.rgb=vec3(.2);').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRL.x;')
        .replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n#ifdef VRLIT\n {float o=clamp(dot(hB,vec3(.33))*9.,0.,1.),f=1.-vrNV;f*=f;f=.035+.5*f*f*f*(1.-vrR);reflectedLight.directDiffuse=hB*(diffuseColor.rgb*5.);reflectedLight.directSpecular=vrEnv(reflect(-vrV,vrN),vrR)*f*o;}\n#endif\n');};
    m.customProgramCacheKey=()=>'hangar1';
    const G_=HG.g=new THREE.Group(),me=new THREE.Mesh(g,m);G_.add(me);const flat=c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,fog:false,side:THREE.DoubleSide}),[ws,ww,wy,wh,x0,x1]=h.win;
    // 外の景色と、高い窓の空
    const out=new THREE.Mesh(new THREE.PlaneGeometry(44,22),o?new THREE.MeshBasicMaterial({map:o,toneMapped:false,fog:false}):flat(0xcfe2f2));if(o){const u=out.geometry.attributes.uv;for(let i=0;i<4;i++)u.setY(i,1-u.getY(i));}out.position.set(0,7.6,-40);G_.add(out);
    for(const z of ws)for(const x of [x0-.12,x1+.12]){const w=new THREE.Mesh(new THREE.PlaneGeometry(ww+.3,wh+.3),flat(0xdcebf7));w.rotation.y=x<0?Math.PI/2:-Math.PI/2;w.position.set(x,wy+wh/2,z);G_.add(w);}
    HG.ok=true;HG.ld=2;if(VR.room)hgPlace();}catch(e){HG.ld=0;console.warn('格納庫を読めませんでした',e);}}
function hgPlace(){if(!HG.ok||!VR.room||HG.in)return;HG.in=true;for(const o of VR.room.children.slice())o.visible=false;VR.room.add(HG.g);if(VR.lobby)hgEnter();}
function hgEnter(){if(!HG.ok)return;hgPlace();vlInit();vdLoad();wnLoad();hdLoad();vdhLoad();VL.on=true;HG.set=HG.ys=false;HG.envT=.25;}
function hgTanks(){if(HG.tk.length||TK.ld!==2)return;for(const q of HG.h.tank){const v={pos:new V3(),yaw:0,turYaw:0,pitch:.03,spd:0,wy:0},T=new VTank(v);T.floor=()=>600;HG.tk.push({T,v,q});}HG.set=false;HG.envT=.1;}
const hgShow=on=>{for(const k of HG.tk)k.T.root.visible=on;};
function hgFrame(dt){if(!HG.ok)return;if(!VR.cal||!HG.ys){const y=VR.yaw+UI.yaw-Math.PI-.63;if(VR.cal)HG.ys=true;if(Math.abs(y-HG.yaw)>.01){HG.yaw=y;HG.set=false;}}hgTanks();
  if(!HG.set){HG.set=true;HG.g.rotation.y=HG.yaw;const c=Math.cos(HG.yaw),s=Math.sin(HG.yaw);for(const {T,v,q} of HG.tk){const [x,z]=q.p;v.pos.set(x*c+z*s,600,-x*s+z*c);v.yaw=q.yaw+HG.yaw;v.turYaw=q.tur+HG.yaw;T.first=true;T.set=false;for(let i=0;i<30;i++)T.update(1/30);}HG.g.updateMatrixWorld(true);}
  for(const {T} of HG.tk){T.update(dt);T.root.visible=true;}if(HG.envT>0&&(HG.envT-=dt)<=0&&VR.cal)fpEnv(new V3(P.pos.x,P.pos.y+1.6,P.pos.z));else if(HG.envT>0&&!VR.cal)HG.envT=.1;}
function hgCast(){const L=HG.cast;L.length=0;for(const {T} of HG.tk)T.root.traverse(m=>{if(m.isMesh&&m.visible)L.push(m);});return L;}
function hgLight(U){const c=Math.cos(HG.yaw),s=Math.sin(HG.yaw),x=.32,z=.42;U.vrSun.set(x*c+z*s,.85,-x*s+z*c).normalize();U.vrSunC.set(.95,.86,.70);U.vrSkyC.set(.30,.32,.33);U.vrGndC.set(.20,.19,.17);U.vrEx.multiplyScalar(1.65);U.vrEx.w=0;U.vrAOk.z=0;U.vrLp.w=0;U.vrEm=0;U.vrFogA.x=0;U.vrFogN.set(1e4,2e4,0,0);U.vrShM.set(0,0,0,9,0,0,0,9,0,0,0,9,0,0,0,1);
  // 扉から入る外の光と、手前の灯り
  const L=[[0,3.2,-19,26,1.3,1.6,2.1],[-5.4,5.6,-6.9,11,.9,.8,.62],[5.4,5.6,-11.9,11,.9,.8,.62],[-5.4,5.6,-1.9,10,.7,.62,.48]];L.forEach((l,i)=>{U.vrPL[i*4]=l[0]*c+l[2]*s;U.vrPL[i*4+1]=600+l[1];U.vrPL[i*4+2]=-l[0]*s+l[2]*c;U.vrPL[i*4+3]=l[3];U.vrPC[i*3]=l[4];U.vrPC[i*3+1]=l[5];U.vrPC[i*3+2]=l[6];});U.vrPN=4;}
