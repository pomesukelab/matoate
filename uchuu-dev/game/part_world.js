// ---- 街（写実版の配置）を VR 向けに組み直す：材質を 1 つにまとめ、64m の区画ごとに 1 回で描く
const VW={cells:new Map(),far:null,sets:[],parts:[],shops:[],casters:[],arr:null,lay:new Map(),up:[],NR:132,t:0,x:1e9,z:0,yaw:9,fk:'',bk:null};
const VWL=56,VWS=512,_wn=new THREE.Matrix3(),_wc=new THREE.Color(),_wmx=new M4(),_wqt=new THREE.Quaternion(),_wpv=new V3(),_wsc=new V3();
// 壁や舗装の絵を 1 つの重ね絵（層）に入れる
function vwArr(){if(VW.arr)return;const g=GLX,st=renderer.state,t=VW.arr=g.createTexture(),A=g.TEXTURE_2D_ARRAY;st.activeTexture(g.TEXTURE0+11);st.bindTexture(A,t);g.texStorage3D(A,10,g.SRGB8_ALPHA8,VWS,VWS,VWL);g.texParameteri(A,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(A,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(A,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(A,g.TEXTURE_WRAP_T,g.REPEAT);
  const ex=GLX.getExtension('EXT_texture_filter_anisotropic');if(ex)g.texParameterf(A,ex.TEXTURE_MAX_ANISOTROPY_EXT,4);const c=document.createElement('canvas');c.width=c.height=VWS;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,VWS,VWS);VW.up.push([c,0,null]);VW.cv=c;st.activeTexture(g.TEXTURE0);}
function vwLayer(t,em){const im=t&&t.image;if(!im||!im.width)return 0;let L=VW.lay.get(im);if(L!==undefined)return L;if(VW.lay.size>=VWL-1)return -1;L=VW.lay.size+1;VW.lay.set(im,L);VW.up.push([im,L,em||null,t.flipY!==false]);return L;}
function vwUpload(){if(!VW.up.length)return;const g=GLX,st=renderer.state,A=g.TEXTURE_2D_ARRAY,c=document.createElement('canvas');c.width=c.height=VWS;const x=c.getContext('2d',{willReadFrequently:true});st.activeTexture(g.TEXTURE0+11);st.bindTexture(A,VW.arr);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  for(const [im,L,em,fy] of VW.up){let src=im;g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,fy);   // 上下の向きは、元の絵の決まり（flipY）に合わせる
    if(im.width!==VWS||im.height!==VWS||em||!(im instanceof HTMLCanvasElement)){x.globalCompositeOperation='source-over';x.clearRect(0,0,VWS,VWS);x.drawImage(im,0,0,VWS,VWS);src=c;
      if(em){const a=x.getImageData(0,0,VWS,VWS);x.drawImage(em,0,0,VWS,VWS);const b=x.getImageData(0,0,VWS,VWS).data,d=a.data;for(let i=0;i<d.length;i+=4)d[i+3]=Math.max(8,Math.max(b[i],b[i+1],b[i+2]));x.putImageData(a,0,0);src=a;}}
    g.texSubImage3D(A,0,0,0,L,VWS,VWS,1,g.RGBA,g.UNSIGNED_BYTE,src);}
  g.generateMipmap(A);VW.up.length=0;st.activeTexture(g.TEXTURE0);}
// 近くで見たときの細かな凹凸（0 アスファルト 1 コンクリート 2 芝 3 土 4 塗り壁 5 鉄板 6 布 7 葉）
const VDT={t:null,n:0};
function vdLoad(){if(VDT.t)return;const g=GLX,st=renderer.state,A=g.TEXTURE_2D_ARRAY,t=VDT.t=g.createTexture();st.activeTexture(g.TEXTURE0+9);st.bindTexture(A,t);g.texStorage3D(A,11,g.RGBA8,1024,1024,8);for(const [a,b] of [[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.REPEAT]])g.texParameteri(A,a,b);
  const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='rgb(128,128,128)';x.fillRect(0,0,1024,1024);for(let i=0;i<8;i++)g.texSubImage3D(A,0,0,0,i,1024,1024,1,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(A);st.activeTexture(g.TEXTURE0);
  for(let i=0;i<8;i++){const im=new Image();im.onload=()=>{st.activeTexture(g.TEXTURE0+9);st.bindTexture(A,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texSubImage3D(A,0,0,0,i,1024,1024,1,g.RGBA,g.UNSIGNED_BYTE,im);if(++VDT.n===8)g.generateMipmap(A);st.activeTexture(g.TEXTURE0);};im.src='fp/w/d'+i+'.jpg';}}
VLT.vrDT=9;VLU.vrEm=0;
const VD_GLSL=`uniform highp sampler2DArray vrDT;
void vrDet(float L,vec3 P,float k,float s,inout vec3 al,inout vec3 n){vec3 w=(vec4(n,0.)*viewMatrix).xyz,a=abs(w),T,B;vec2 u;if(a.y>.6){u=P.xz;T=vec3(1.,0.,0.);B=vec3(0.,0.,1.);}else if(a.x>a.z){u=vec2(P.z,-P.y);T=vec3(0.,0.,1.);B=vec3(0.,-1.,0.);}else{u=vec2(P.x,-P.y);T=vec3(1.,0.,0.);B=vec3(0.,-1.,0.);}
 float z=L<.5?1.6:L<1.5?2.:L<2.5?1.2:L<3.5?2.:L<4.5?1.6:L<5.5?1.:L<6.5?.4:1.4;vec3 V=cameraPosition-P;float D=length(V),nv=max(abs(dot(V,w))/D,.16);
 vec3 d=textureLod(vrDT,vec3(u/z,L),log2(max(1.,D*.72/(z*sqrt(nv))))).rgb;al*=mix(1.,d.b*2.,k);vec2 q=(d.rg*2.-1.004)*(k*s);n=normalize(n+(viewMatrix*vec4(T*q.x+B*q.y,0.)).xyz);}
`;
const VWM=new THREE.MeshStandardMaterial({roughness:1,metalness:1});VWM.defines.VRDET=1;VWM.defines.VRDETR='24.';
VWM.onBeforeCompile=sh=>{sh.vertexShader='attribute vec4 vm;attribute vec4 vc;varying vec4 vVM;varying vec3 vVC;varying vec2 vVU;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvVM=vm*255.;vVC=vc.rgb*vc.rgb*2.;vVU=uv;');
  sh.fragmentShader='uniform highp sampler2DArray vrTT;uniform sampler2D vrTN;uniform float vrEm;varying vec4 vVM;varying vec3 vVC;varying vec2 vVU;\n'+VD_GLSL+'void vrDetail(vec3 P,float k,inout vec3 al,inout vec3 n,inout float ro){float L=mod(floor(vVM.w+.5),16.);if(L<7.5)vrDet(L,P,k,1.,al,n);}\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`vec4 vwT=texture(vrTT,vec3(vVU,floor(vVM.x+.5)));diffuseColor.rgb=vVC*vwT.rgb;
 if(vVM.w>127.5){float st=texture2D(vrTN,vec2((vVR.x+vVR.z)*2.3,vVR.y*.11)*.015625).r*texture2D(vrTN,vec2((vVR.x-vVR.z)*.37,vVR.y*.05+3.)*.015625).r,bg=texture2D(vrTN,vec2(vVR.x+vVR.z,vVR.y)*.0009375).r;diffuseColor.rgb*=(1.-st*.36)*(.9+bg*.2)*mix(.8,1.,smoothstep(0.,1.2,vVR.y));}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vVM.y*.00392157;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vVM.z*.00392157;')
    .replace('#include <emissivemap_fragment>','if(vrEm>0.&&mod(vVM.w,128.)>63.5)totalEmissiveRadiance+=vec3(1.5,1.2,.82)*(max(0.,vwT.a-.06)*vrEm);');};
VWM.customProgramCacheKey=()=>'vwm';
// 地面：色から、アスファルト・舗装・草・土を見分けて細かな質感を足す
function vwGround(m,mode){if(m.userData.vwG)return;m.userData.vwG=true;m.defines=Object.assign({},m.defines,{VRDET:2,VRDETR:mode===3?'30.':'26.'});const prev=m.onBeforeCompile,pk=m.customProgramCacheKey();m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);
    const L=mode===3?'float g=al.g-max(al.r,al.b);float L=g>.004?2.:3.;float s=.9;':mode===4?'float L=3.;float s=1.;':mode===5?'float L=3.;float s=.5;':'float g=al.g*1.02-max(al.r,al.b),l=dot(al,vec3(.33));float L=g>.006?2.:al.r>al.b*1.55&&l<.12?3.:l<.125?0.:1.;float s=L<.5?1.:.9;';
    sh.fragmentShader='#ifdef VRLIT\n'+VD_GLSL+'void vrDetail(vec3 P,float k,inout vec3 al,inout vec3 n,inout float ro){'+L+'vrDet(L,P,k,s,al,n);}\n#endif\n'+sh.fragmentShader.replace(/void\s+main\s*\(\)/,'void main()');};m.customProgramCacheKey=()=>'vwg'+mode+'|'+pk;m.needsUpdate=true;}
// 材質の見分け。W=壁など（1 つにまとめる） G=ガラス A=そのほか（元の材質のまま、同じ材質どうしをまとめる） null=まとめない
function vwKind(m,o){if(m.vwK!==undefined)return m.vwK;return m.vwK=(()=>{if(!m||m.visible===false||m.transparent||m.isShaderMaterial||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial))return null;
  const RM=REALB.mats;if(m===RM.glassMat)return {k:'G',m:VGM};if(m.isMeshBasicMaterial)return {k:'A',m};
  const wall=Object.values(RM.MW).indexOf(m),plain=m.userData.vrPlain!==undefined?m.userData.vrPlain:m.onBeforeCompile===THREE.Material.prototype.onBeforeCompile;
  if((wall<0&&!plain)||m.alphaTest>0||m.polygonOffset)return {k:'A',m};
  const fac=facSet().has(m);if(shopSet().has(m))return {k:'A',m,shop:true};if(m.emissiveMap&&!fac)return {k:'A',m};if(m.emissive&&m.emissive.getHex()&&!fac)return {k:'A',m};
  const L=m.map?vwLayer(m.map,fac&&m.emissiveMap&&m.emissiveMap.image):0;if(L<0)return {k:'A',m};const ro=m.isMeshLambertMaterial?.9:m.roughness,me=m.isMeshLambertMaterial?0:m.metalness;
  let det=me>.3?5:ro>.55?1:15;if(wall===1)det=4;else if(m===RM.roofM||(typeof roofMat!=='undefined'&&m===roofMat))det=1;if(fac)det=15;const lw=m===lawnMat;if(lw)det=2;
  const minor=m===RM.frameMat||m===RM.darkMat||m===RM.awnMat||m===RM.MW.trim||m===RM.MW.trimG||!!m.userData.vwMinor;
  return {k:'W',minor,m,L,ro:Math.round(clamp(ro,0,1)*255),me:Math.round(clamp(me,0,1)*255),w:det+(fac?64:0)+(wall>=0?128:0),col:(c=>lw?[c[0]*.62,c[1]*.47,c[2]*.72]:c)(_wc.copy(m.color).convertSRGBToLinear().toArray()),rep:m.map?[m.map.repeat.x,m.map.repeat.y,m.map.offset.x,m.map.offset.y]:null,two:m.side===THREE.DoubleSide};})();}
let _facS=null,_shpS=null;const facSet=()=>_facS||(_facS=new Set(Object.values(facMats).flat())),shopSet=()=>_shpS||(_shpS=new Set(shopMats));
const _l1=c=>c<=.04045?c/12.92:c<1?Math.pow((c+.055)/1.055,2.4):1+(c-1)*.6;const _LUT=new Float32Array(1025);for(let i=0;i<1025;i++)_LUT[i]=_l1(i/512);const vwLin=c=>_LUT[c<=0?0:c>=2?1024:c*512+.5|0];
const vwDiv=a=>!a.normalized?1:a.array instanceof Uint8Array?255:a.array instanceof Uint16Array?65535:a.array instanceof Int8Array?127:32767;
// 部品の一覧を 1 つの形にする
function vwMerge(E,k,mat){if(k==='W')E.sort((a,b)=>(a.K.minor?1:0)-(b.K.minor?1:0));let mid=-1;let NV=0,NI=0;for(const p of E){const g=p.g,I=g.index&&g.index.array;if(I){let lo=1e9,hi=-1;for(let q=p.s;q<p.s+p.n;q++){const v=I[q];if(v<lo)lo=v;if(v>hi)hi=v;}p.v0=lo;p.vn=hi-lo+1;}else{p.v0=p.s;p.vn=p.n;}NV+=p.vn;NI+=p.n*(p.K.two?2:1);}
  const W=k==='W',P=new Float32Array(NV*3),N=new Int8Array(NV*4),U=new Float32Array(NV*2),C=new Uint8Array(NV*4),M=W?new Uint8Array(NV*4):null,ax=k==='G'?new Float32Array(NV*4):null,I=NV>65535?new Uint32Array(NI):new Uint16Array(NI);let vo=0,io=0,hasC=W||k==='G',hasU=true;
  if(!W)for(const p of E){if(p.K.m.vertexColors&&p.g.attributes.color)hasC=true;}
  for(const p of E){const A=p.g.attributes,e=p.mw.elements,pa=A.position.array,na=A.normal&&A.normal.array,nd=na?vwDiv(A.normal):1,ns=A.normal&&A.normal.isInterleavedBufferAttribute?0:A.normal?A.normal.itemSize:0,ua=A.uv&&A.uv.array,ud=ua?vwDiv(A.uv):1,vc=p.K.m.vertexColors&&A.color,ca=vc&&A.color.array,cd=vc?vwDiv(A.color):1,cs=vc?A.color.itemSize:3,xa=ax&&A.aux&&A.aux.array;
    const r=_wn.getNormalMatrix(p.mw).elements,flip=p.mw.determinant()<0,K=p.K,R=K.rep,kc=K.col,ox=p.ox||0,oz=p.oz||0;
    for(let q=0;q<p.vn;q++){const s=p.v0+q,d=vo+q,x=pa[s*3],y=pa[s*3+1],z=pa[s*3+2];P[d*3]=e[0]*x+e[4]*y+e[8]*z+e[12]-ox;P[d*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[d*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]-oz;
      if(ns){const a=na[s*ns],b=na[s*ns+1],c=na[s*ns+2];let X=r[0]*a+r[3]*b+r[6]*c,Y=r[1]*a+r[4]*b+r[7]*c,Z=r[2]*a+r[5]*b+r[8]*c;const l=127/(Math.sqrt(X*X+Y*Y+Z*Z)||1);N[d*4]=X*l;N[d*4+1]=Y*l;N[d*4+2]=Z*l;}else N[d*4+1]=127;
      if(ua){const a=ua[s*2]/ud,b=ua[s*2+1]/ud;if(R){U[d*2]=a*R[0]+R[2];U[d*2+1]=b*R[1]+R[3];}else{U[d*2]=a;U[d*2+1]=b;}}
      if(W){const c0=ca?vwLin(ca[s*cs]/cd):1,c1=ca?vwLin(ca[s*cs+1]/cd):1,c2=ca?vwLin(ca[s*cs+2]/cd):1;C[d*4]=Math.min(255,Math.sqrt(c0*kc[0]*.5)*255+.5);C[d*4+1]=Math.min(255,Math.sqrt(c1*kc[1]*.5)*255+.5);C[d*4+2]=Math.min(255,Math.sqrt(c2*kc[2]*.5)*255+.5);C[d*4+3]=255;M[d*4]=K.L;M[d*4+1]=K.ro;M[d*4+2]=K.me;M[d*4+3]=K.w;}
      else if(hasC){C[d*4]=ca?Math.min(255,ca[s*cs]/cd*255):255;C[d*4+1]=ca?Math.min(255,ca[s*cs+1]/cd*255):255;C[d*4+2]=ca?Math.min(255,ca[s*cs+2]/cd*255):255;C[d*4+3]=255;}
      if(xa)for(let c=0;c<4;c++)ax[d*4+c]=xa[s*4+c];}
    const ix=p.g.index&&p.g.index.array,v=q=>(ix?ix[p.s+q]-p.v0:q)+vo;for(let q=0;q<p.n;q+=3){const a=v(q),b=v(q+1),c=v(q+2);I[io]=a;I[io+1]=flip?c:b;I[io+2]=flip?b:c;io+=3;}
    p.base=vo;vo+=p.vn;if(!K.minor)mid=io;
    if(K.two){ // 両面の物は、裏向きの面も入れておく（材質を分けずに済む）
      for(let q=0;q<p.n;q+=3){const a=v0i(p,q,ix),b=v0i(p,q+1,ix),c=v0i(p,q+2,ix);I[io]=a;I[io+1]=flip?b:c;I[io+2]=flip?c:b;io+=3;}if(!K.minor)mid=io;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));if(W){g.setAttribute('vc',new THREE.BufferAttribute(C,4,true));g.setAttribute('vm',new THREE.BufferAttribute(M,4,true));}else if(hasC)g.setAttribute('color',new THREE.BufferAttribute(C,4,true));if(ax)g.setAttribute('aux',new THREE.BufferAttribute(ax,4));g.setIndex(new THREE.BufferAttribute(I,1));if(k==='G')wnAttr(g,E);
  g.computeBoundingBox();g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.matrixAutoUpdate=false;m.vrId=true;m.userData.mid=mid;m.userData.all=io;for(const p of E)p.rec.push([m,p.base,p.v0,p.vn]);return m;}
const v0i=(p,q,ix)=>(ix?ix[p.s+q]-p.v0:q)+p.base;
function vwEraseR(m,a,n){const p=m.geometry.attributes.position;p.array.fill(0,a*3,(a+n)*3);const u=p.updateRange,e=u.count<0?(a+n)*3:Math.max(u.offset+u.count,(a+n)*3);u.offset=u.count<0?a*3:Math.min(u.offset,a*3);u.count=e-u.offset;p.needsUpdate=true;}
function vwErase(rec){for(const [m,b,,n] of rec)vwEraseR(m,b,n);}
// 崩れる建物の部分だけを、まとめた形から写し取る（見た目を変えずに沈ませるため）。L: [まとめた形, 頂点の始まり, 数]
function vwCut(b,L){const FM=VW.far&&VW.far.m,near=L.some(([m])=>m!==FM&&m.visible),by=new Map();for(const [m,a,n] of L){if(m===FM?near:!near||!m.visible)continue;let q=by.get(m);if(!q)by.set(m,q=[]);q.push([a,n]);}
  if(!by.size)return false;b.mesh.updateWorldMatrix(true,false);const inv=b.mesh.matrixWorld.clone().invert(),out=[];
  for(const [m,R] of by){const g=m.geometry,nv=g.attributes.position.count,map=new Int32Array(nv).fill(-1);let k=0;for(const [a,n] of R)for(let i=a;i<a+n;i++)if(map[i]<0)map[i]=k++;
    const src=m===FM?VW.far.src:g.index.array,ix=[];for(let i=0;i<src.length;i+=3){const a=map[src[i]];if(a>=0)ix.push(a,map[src[i+1]],map[src[i+2]]);}if(!ix.length)continue;
    const h=new THREE.BufferGeometry();for(const s in g.attributes){const A=g.attributes[s],z=A.itemSize,o=new A.array.constructor(k*z);for(const [a,n] of R)for(let i=a;i<a+n;i++){const d=map[i];for(let c=0;c<z;c++)o[d*z+c]=A.array[i*z+c];}h.setAttribute(s,new THREE.BufferAttribute(o,z,A.normalized));}
    h.setIndex(k>65535?new THREE.BufferAttribute(new Uint32Array(ix),1):new THREE.BufferAttribute(new Uint16Array(ix),1));h.computeBoundingSphere();const q=new THREE.Mesh(h,m.material);q.matrixAutoUpdate=false;q.matrix.copy(inv);q.matrixWorldNeedsUpdate=true;q.renderOrder=m.renderOrder;q.userData.vrOwn=true;b.mesh.add(q);out.push(q);}
  if(out.length)VW.fall.push({b,ms:out});return out.length>0;}
// 崩れる建物を、まとめた形から切り取る（写実版の unbatchB から呼ばれる）
function vwUnbatch(b){if(!VR.on)return;const L=[];for(const [mm,o,c] of b.bt||[]){const R=mm.userData.vwR;if(R)for(const [m,base,v0,vn] of R){const a=Math.max(o,v0),z=Math.min(o+c,v0+vn);if(z>a)L.push([m,base+a-v0,z-a]);}}
  if(b.vwR){for(const [m,a,,n] of b.vwR)L.push([m,a,n]);b.vwR=null;}const ok=vwCut(b,L);for(const [m,a,n] of L)vwEraseR(m,a,n);if(b.lod)b.lod.visible=!ok;
  if(b.stairs){const Q=[];for(const e of VW.parts)if(!e.out&&b.stairs.ms.includes(e.m)){e.out=true;for(const [m,a,,n] of e.rec)Q.push([m,a,n]);}if(Q.length){if(b.state!==2)vwCut(b,Q);for(const [m,a,n] of Q)vwEraseR(m,a,n);}} // 区画に 1 棟だけの建物は、階段が別の形に入っている（part_stair.js の vstFall と同じで、いっしょに沈む）
  vlHurt(b.minX-6,b.maxX+6,b.minZ-6,b.maxZ+6,b.h+4);VW.aoT=.5;}
// ---- 遠くの物を粗い形にする（meshoptimizer）
const VSM=new Map();
function vwSimp(g,ratio,err){const key=g.uuid+'|'+ratio;if(VSM.has(key))return VSM.get(key);let out=g;const S=window.MOPT&&MOPT.MeshoptSimplifier,A=g.attributes;
  if(S&&VW.mok&&A.position.array){const n=A.position.count,P=A.position.array instanceof Float32Array?A.position.array:Float32Array.from(A.position.array),ix=g.index?g.index.array:null,at=new Float32Array(n*6),no=A.normal,nd=no?vwDiv(no):1,co=A.color,cd=co?vwDiv(co):1;
    for(let i=0;i<n;i++){if(no)for(let c=0;c<3;c++)at[i*6+c]=no.array[i*no.itemSize+c]/nd;if(co)for(let c=0;c<3;c++)at[i*6+3+c]=co.array[i*co.itemSize+c]/cd;}
    const grs=g.groups.length?g.groups:[{start:0,count:ix?ix.length:n,materialIndex:0}],I=[],G=[];let same=false;const tk=g.userData.vkey&&g.userData.vkey+'|'+ratio+'|'+n;if(tk&&VSM.has(tk)){const q=VSM.get(tk);out=new THREE.BufferGeometry();for(const a in A)out.setAttribute(a,A[a]);out.setIndex(q.index);out.boundingSphere=q.boundingSphere;out.userData.keep=true;VSM.set(key,out);return out;}
    for(const q of grs){const src=new Uint32Array(q.count);for(let i=0;i<q.count;i++)src[i]=ix?ix[q.start+i]:q.start+i;let r=src;const T=Math.max(12,Math.floor(q.count*ratio/3)*3);try{r=S.simplifyWithAttributes(src,P,3,at,6,[.25,.25,.25,.7,.7,.7],null,T,err,['Permissive','Prune'])[0];}catch(e){try{r=S.simplify(src,P,3,T,err,['Prune'])[0];}catch(f){}}
      G.push([I.length,r.length,q.materialIndex]);for(let i=0;i<r.length;i++)I.push(r[i]);}
    out=new THREE.BufferGeometry();for(const a in A)out.setAttribute(a,A[a]);out.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(I),1):new THREE.BufferAttribute(new Uint16Array(I),1));if(g.groups.length)for(const q of G)out.addGroup(q[0],q[1],q[2]);if(!g.boundingSphere)g.computeBoundingSphere();out.boundingSphere=g.boundingSphere;out.userData.keep=true;if(tk)VSM.set(tk,out);}
  VSM.set(key,out);return out;}
const vwTri=g=>(g.index?g.index.count:g.attributes.position.count)/3;
// ---- 同じ形をたくさん並べる物。毎回、見える分だけを、距離に応じた細かさの束へ振り分ける
function vwIM(g,mat,n,ro){const im=new THREE.InstancedMesh(g,mat,Math.max(1,n));im.frustumCulled=false;im.matrixAutoUpdate=false;im.count=0;im.visible=false;im.renderOrder=ro||0;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*3).fill(1),3);im.instanceColor.setUsage(THREE.DynamicDrawUsage);im.userData.vrOwn=true;im.vrId=true;CULL.grp.add(im);return im;}
function vwSet(o){ // o: {n,M,C,r,mat,geos:[[形,この距離まで]...],far,alive,ro}
  o.fb=o.n>3&&o.geos.length<5&&tfOn(o.mat);if(o.fb&&!o.ro)o.ro=.5;
  o.ims=o.geos.map(([g])=>vwIM(g,o.mat,o.cap||o.n,o.ro));o.k=new Int32Array(o.ims.length);VW.sets.push(o);return o;}
const vwMats=m=>[].concat(m);
function vwPrepMat(m){for(const x of vwMats(m))if(x)x.needsUpdate=true;} // r128 は、束の色つき・色なしで材質を作り直させる必要がある
function vwBkSets(){for(const n in BK){const d=BK[n],L=d.items;if(!L.length)continue;const N=L.length,M=new Float32Array(N*16),C=new Float32Array(N*3),R=new Float32Array(N),b=d.base.boundingSphere||(d.base.computeBoundingSphere(),d.base.boundingSphere),br=b.radius+b.center.length();
    L.forEach((it,i)=>{_wqt.setFromAxisAngle(_wpv.set(0,1,0),it.yaw);_wpv.set(it.x,it.gy==null?(it.gy=groundY(it.x,it.z)):it.gy,it.z);_wmx.compose(_wpv,_wqt,_wsc.setScalar(it.s));_wmx.toArray(M,i*16);const t=it.tint;C[i*3]=t?t.r:1;C[i*3+1]=t?t.g:1;C[i*3+2]=t?t.b:1;R[i]=br*it.s;});
    const tr=vwTri(d.base),geos=[];let far=br>5?230:br>2?170:br>1?90:60;
    if(d.lodT)geos.push([d.base,16],[d.lodT,1e9]);
    else if(d.baseLo){geos.push([d.base,15],[d.baseLo,46]);if(d.baseLo2)geos.push([vwSimp2(d.baseLo2),1e9]);}
    else{geos.push([d.base,tr>600?16:tr>200?24:40]);if(tr>200)geos.push([vwSimp(d.base,tr>1500?.22:.35,.02),tr>600?48:70]);if(tr>500)geos.push([vwSimp(d.base,tr>1500?.05:.12,.08),1e9]);else geos[geos.length-1][1]=1e9;}
    const s=vwSet({name:n,n:N,M,C,R,mat:d.mat,geos,far,items:L});vwPrepMat(d.mat);
    if(!(MOB&&br<1.1)&&d.solid!==false||d.baseLo||br>1.4){const sg=d.baseSh||d.baseLo||geos[Math.min(1,geos.length-1)][0],sh=new THREE.InstancedMesh(sg,d.mat,N);sh.instanceMatrix.array.set(M);sh.count=N;sh.matrixAutoUpdate=false;const im=L[0].im||d.inst;if(im&&im.customDepthMaterial)sh.customDepthMaterial=im.customDepthMaterial;s.sh=sh;VW.casters.push(sh);}}}
// 遠くの木：幹だけを粗くする（葉の板はもともと少ない）
function vwSimp2(g){const key=g.uuid+'|t';if(VSM.has(key))return VSM.get(key);const S=window.MOPT&&MOPT.MeshoptSimplifier;let out=g;if(S&&VW.mok&&g.groups.length>1){const a=g.groups[0],b=g.groups[1],I=g.index.array,src=new Uint32Array(I.slice(a.start,a.start+a.count));let r=src;try{r=S.simplify(src,g.attributes.position.array,3,Math.max(30,Math.floor(a.count*.10/3)*3),.2,['Prune'])[0];}catch(e){}
    const J=new Uint32Array(r.length+b.count);J.set(r);for(let i=0;i<b.count;i++)J[r.length+i]=I[b.start+i];out=new THREE.BufferGeometry();for(const k in g.attributes)out.setAttribute(k,g.attributes[k]);out.setIndex(new THREE.BufferAttribute(J,1));out.addGroup(0,r.length,0);out.addGroup(r.length,b.count,1);out.boundingSphere=g.boundingSphere;out.userData.keep=true;}
  VSM.set(key,out);return out;}
function vwGenSet(im){const g=im.geometry,n=im.count,mt=wnMats(g,im.material),mats=vwMats(mt);if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingSphere,br=b.radius+b.center.length(),tr=vwTri(g),tp=mats.some(m=>m.transparent),U=g.userData.vr||{},geos=[[g,1e9]]; // U：住宅地の家や庭のように、数が多くて細かい形の、切りかえる距離（d0・d1）と描く遠さ（far）
  if(tr>260&&!tp&&mats.every(m=>!m.alphaTest)){geos[0][1]=U.d0||(br>6?55:26);geos.push([vwSimp(g,U.tr||.3,U.te||.03),U.d1||(br>6?1e9:60)]);if(U.d1)geos.push([vwSimp(g,.16,.07),1e9]);else if(br<=6)geos.push([vwSimp(g,.08,.1),1e9]);}
  const s=vwSet({name:'gen',n,im,M:null,C:null,R:null,br,mat:mt,geos,far:U.far||(br>9?1e9:br>4?230:br>1.5?120:br>.7?60:34),ro:im.renderOrder});vwPrepMat(mt);im.layers.set(VRHID);
  if(im.castShadow&&!tp&&br>.9){im.matrixWorld.identity();VW.casters.push(im);s.sh=im;}}
// ---- 車や自販機など、押せば動く物
const VP={by:new Map(),list:[],sh:null},PPN={n:0,x:new Float32Array(1024),z:new Float32Array(1024),r:new Float32Array(1024)};
function vwPropPos(){const n=Math.min(1024,props.length);PPN.n=n;for(let i=0;i<n;i++){const p=props[i],q=propPos(p);PPN.x[i]=q.x;PPN.z[i]=q.z;PPN.r[i]=p.r+1.6;}}
function vwPropSet(g,mt){const key=g.uuid+'|'+(Array.isArray(mt)?mt.map(q=>q.uuid).join():mt.uuid);let S=VP.by.get(key);if(!S){if(!g.boundingSphere)g.computeBoundingSphere();const tr=vwTri(g),big=g.boundingSphere.radius>1.4,geos=[[g,tr>400?(big?15:9):1e9]];
          if(tr>400)geos.push([vwSimp(g,.2,.02),big?44:22],[vwSimp(g,.045,.09),1e9]);S={g,mat:mt,geos,br:g.boundingSphere.radius+g.boundingSphere.center.length(),far:big?200:70,k:new Int32Array(geos.length),cap:big?14:24};S.ims=geos.map(([q])=>vwIM(q,mt,S.cap));VP.by.set(key,S);vwPrepMat(mt);}return S;}
function vwProps(cx,cz,see){for(const S of VP.by.values())S.k.fill(0);
  for(const p of props){const m=p.mesh;if(!m||!m.visible)continue;if(m.layers.mask===1){m.layers.set(VRHID);}const g=m.geometry,mt=m.material;let S=p.vS;
    if(!S||S.g!==g||S.mat!==mt){S=vwPropSet(g,mt);p.vS=S;}
    const e=m.matrixWorld.elements,dx=e[12]-cx,dz=e[14]-cz,d=see(dx,dz,S.br,S.far);if(d<0)continue;let l=0;while(l<S.geos.length-1&&d>S.geos[l][1]*VW.lq)l++;const im=S.ims[l],k=S.k[l];if(k>=im.instanceMatrix.count){S.ims[l]=vwGrow(im);continue;}im.instanceMatrix.array.set(e,k*16);S.k[l]=k+1;}
  for(const S of VP.by.values())for(let l=0;l<S.ims.length;l++){const im=S.ims[l],k=S.k[l];im.count=k;im.visible=k>0;if(k){im.instanceMatrix.updateRange.count=k*16;im.instanceMatrix.needsUpdate=true;}}}
function vwGrow(im){const n=im.instanceMatrix.count*2,q=vwIM(im.geometry,im.material,n,im.renderOrder);CULL.grp.remove(im);im.dispose&&im.dispose();return q;}
// ---- 組み立て
// 起伏のある地面（森・川辺）：32 マスごとに区切り、遠い区画は粗い形にする。境目の点は動かさないので、すき間は出ない
function vwTerr(){VW.terr=null;const S=window.MOPT&&MOPT.MeshoptSimplifier,g=groundMesh&&groundMesh.geometry;if(!TERR.on||!S||!VW.mok||!g||!g.index)return;const n=Math.round(Math.sqrt(g.index.count/6));if(n*n*6!==g.index.count||n<64)return;
  const I=g.index.array,P=g.attributes.position.array,L=[],C=32;let tot=0;for(let cj=0;cj<n;cj+=C)for(let ci=0;ci<n;ci+=C){const w=Math.min(C,n-ci),h=Math.min(C,n-cj),f=new Uint32Array(w*h*6);let k=0;for(let j=0;j<h;j++){const o=((cj+j)*n+ci)*6;f.set(I.subarray(o,o+w*6),k);k+=w*6;}
      const v=I[(cj*n+ci)*6]*3,e=I[((cj+h-1)*n+ci+w-1)*6+4]*3,x0=P[v],z0=P[v+2],x1=P[e],z1=P[e+2],lod=[f];
      // 区画の点だけを抜き出して簡単にする（地面の全部の点を渡すと、1 区画ごとに全部を調べて遅い）
      const w1=w+1,n1=n+1,Q=new Float32Array(w1*(h+1)*3);for(let j=0;j<=h;j++){const o=((cj+j)*n1+ci)*3;Q.set(P.subarray(o,o+w1*3),j*w1*3);}const F=f.map(i=>(Math.floor(i/n1)-cj)*w1+i%n1-ci);
      for(const [r,er] of [[.22,.10],[.05,.45]]){let q=f;try{q=S.simplify(F,Q,3,Math.floor(F.length*r/3)*3,er,['LockBorder','ErrorAbsolute'])[0].map(i=>(cj+Math.floor(i/w1))*n1+ci+i%w1);}catch(e){}lod.push(new Uint32Array(q));}
      L.push({x:(x0+x1)/2,z:(z0+z1)/2,r:Math.hypot(x1-x0,z1-z0)/2,lod,n:-1});tot+=f.length;}
  const ix=new THREE.BufferAttribute(new Uint32Array(tot),1);ix.setUsage(THREE.DynamicDrawUsage);VW.terr={g,I0:g.index,L,ix};g.setIndex(ix);vwTerrUpd(1e9,1e9,0,0,true);}
function vwTerrUpd(cx,cz,fx,fz,all,bk){if(bk==null)bk=.30;const T=VW.terr;if(!T)return;let ch=false;for(const c of T.L){const dx=c.x-cx,dz=c.z-cz,d=Math.sqrt(dx*dx+dz*dz),l=all?1:d-c.r>c.r+24&&dx*fx+dz*fz<d*bk-c.r?3:d<c.r+22*VW.dq?0:d<c.r+95*VW.dq?1:2;if(l!==c.n){c.n=l;ch=true;}}if(!ch)return;let n=0;for(const c of T.L)if(c.n<3){T.ix.array.set(c.lod[c.n],n);n+=c.lod[c.n].length;}T.g.setDrawRange(0,n);T.ix.updateRange.offset=0;T.ix.updateRange.count=n;T.ix.needsUpdate=true;}
function vrCullOff(){if(VW.terr){const q=VW.terr;VW.terr=null;q.g.setIndex(q.I0);q.g.setDrawRange(0,Infinity);}if(GLX.vrFreeIM)GLX.vrFreeIM();for(const s of VW.sets)if(s.im)s.im.layers.set(0);for(const p of props)if(p.mesh)p.mesh.layers.set(0);for(const p of props)p.vS=null;if(CULL.grp)while(CULL.grp.children.length){const o=CULL.grp.children.pop();o.parent=null;if(o.isInstancedMesh){o.instanceMatrix.array=o.instanceMatrix.array;o.dispose();}else if(o.geometry)o.geometry.dispose();}
  for(const m of VW.casters)if(m.isInstancedMesh&&m.dispose&&!m.parent)m.dispose();VW.cells.clear();VW.sets=[];VW.parts=[];VW.casters=[];VW.far=null;VW.nears=[];VW.fk='';VW.fall=[];VP.by.clear();CULL.live=[];CULL.first=null;scene.traverse(o=>{if(o.isMesh&&o.userData.vrHid){o.userData.vrHid=false;o.layers.set(0);}});}
function vrCullOn(){vrCullOff();if(!CULL.grp){CULL.grp=new THREE.Group();scene.add(CULL.grp);}vwArr();vdLoad();wnLoad();hdLoad();vdhLoad();if(RAILM)RAILM.userData.vwRail=true;const live=[],farE=[],bkim=new Set();
  for(const n in BK){if(BK[n].inst)bkim.add(BK[n].inst);for(const it of BK[n].items){if(it.im)bkim.add(it.im);if(it.imLo)bkim.add(it.imLo);}}
  const cellOf=(x,z,s,t)=>{const i=Math.floor(x/s),j=Math.floor(z/s),k=t+i+','+j;let c=VW.cells.get(k);if(!c)VW.cells.set(k,c={k,t,x:(i+.5)*s,z:(j+.5)*s,h:s*.7071,by:new Map(),ms:[],near:true});return c;};
  const put=(c,p)=>{const K=p.K,key=K.k==='W'?'W':K.k==='G'?'G':K.m.uuid;let L=c.by.get(key);if(!L)c.by.set(key,L={K,E:[]});L.E.push(p);};
  // 1 つの物を区画に入れる。tier: 'N' 近くだけ 'F' いつも / far: 遠くの箱
  const take=(o,cell,far,ox,oz)=>{const g=o.geometry,A=g&&g.attributes;if(!A||!A.position||!A.position.array||o.isInstancedMesh||o.isSkinnedMesh||o.renderOrder)return null;const mats=vwMats(o.material),tot=g.index?g.index.count:A.position.count,grs=mats.length>1&&g.groups.length?g.groups:[{start:0,count:tot,materialIndex:0}],Ks=grs.map(q=>vwKind(mats[q.materialIndex]||mats[0],o));if(Ks.some(K=>!K))return null;
    o.updateWorldMatrix(true,false);const mw=o.matrixWorld.clone(),rec=[];if(!cell&&!far){if(!g.boundingSphere)g.computeBoundingSphere();_vls.copy(g.boundingSphere).applyMatrix4(mw);cell=_vls.radius>90?cellOf(0,0,1e5,'B'):_vls.radius>9?cellOf(_vls.center.x,_vls.center.z,128,'F'):cellOf(_vls.center.x,_vls.center.z,64,'N');}
    grs.forEach((q,i)=>{const n=Math.min(q.count,tot-q.start);if(n<3)return;const K=Ks[i],p={g,s:q.start,n,mw,K,rec,wn:K.k==='G'?o.userData.wn||[[0,1e9,mats[0],mats[6]]]:null};if(far){p.cell=far;farE.push(p);}else put(K.shop?cellOf(0,0,1e5,'S'):cell,p);});return rec;};
  const loose=(o,top)=>{let any=false;const walk=m=>{if(!m.visible)return;if(m.isInstancedMesh){if(!bkim.has(m)&&m.count>0&&m.parent===worldGroup){vwGenSet(m);return;}if(!bkim.has(m))any=true;return;}
      if(m.isMesh){const r=take(m,null,null);if(r)VW.parts.push({m,rec:r,mat:m.material,ps:vrPose(m)});else any=true;}else if(m.isLine||m.isPoints||m.isSprite)any=true;for(const c of m.children)walk(c);};walk(o);if(any){live.push(o);VW.parts.forEach(e=>{let p=e.m;while(p&&p!==o)p=p.parent;if(p===o&&!e.hid){e.hid=true;e.m.layers.set(VRHID);}});}};
  const bOf=new Map();for(const b of buildings)if(b.mesh)bOf.set(b.mesh,b);
  for(const o of worldGroup.children.slice()){
    if(o.isLOD){const L0=o.levels[0]&&o.levels[0].object,L1=o.levels[1]&&o.levels[1].object;if(!L0||L0.isInstancedMesh)continue;const c=cellOf(o.position.x,o.position.z,64,'N');
      for(const [G_,far] of [[L0,null],[L1,c]]){if(!G_)continue;for(const m of (G_.isMesh?[G_]:G_.children)){const r=take(m,c,far);if(r)m.userData.vwR=r;}}continue;}
    const b=bOf.get(o);if(b&&b.lod){if(!b.lod.visible)continue;const L=b.lod.levels,x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2;
      if(L.length>1){const c=cellOf(x,z,64,'N'),a=take(L[0].object,c,null),f=take(L[1].object,c,c);b.vwR=[...(a||[]),...(f||[])];b.vwRa=[a,f];}else{const a=take(L[0].object,cellOf(x,z,128,'F'),null);b.vwRa=[a];}continue;}
    if(o===groundMesh){vwFlat(o);live.push(o);continue;}if(vwFlat(o)){const K=vwRoad(o.material);const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count;o.updateWorldMatrix(true,false);put(cellOf(0,0,1e5,'R'),{g,s:0,n,mw:o.matrixWorld.clone(),K,rec:[]});continue;}
    loose(o);}
  vrT('並ぶ物');vwBkSets();vwPits(cellOf,put);vrT('まとめ');
  // 区画ごとに 1 つの形へ
  for(const c of VW.cells.values()){for(const {K,E} of c.by.values()){const m=vwMerge(E,K.k,K.k==='W'?VWM:K.m);m.userData.cell=c;if(K.k==='A'&&m.geometry.boundingBox.max.y-m.geometry.boundingBox.min.y<.5)m.renderOrder=1;CULL.grp.add(m);c.ms.push(m);if(K.k!=='G'&&!K.m.isMeshBasicMaterial&&c.t!=='S')VW.casters.push(m);}c.by=null;}
  if(farE.length){farE.sort((a,b)=>a.cell.k<b.cell.k?-1:1);const m=vwMerge(farE,'W',VWM);m.frustumCulled=false;const src=m.geometry.index.array.slice(),R=new Map();let io=0;for(const p of farE){const n=p.n*(p.K.two?2:1);let r=R.get(p.cell);if(!r)R.set(p.cell,r=[io,io]);r[1]=io+n;io+=n;}m.geometry.index.setUsage(THREE.DynamicDrawUsage);CULL.grp.add(m);VW.far={m,src,R};}
  for(const b of buildings)if(b.vwRa){b.vwR=[];for(const r of b.vwRa)if(r)b.vwR.push(...r);b.vwRa=null;}
  vrT('層');vwUpload();vrT('街');VW.live0=live;VW.nCh=worldGroup.children.length;VW.seen=new Set(worldGroup.children);CULL.live=live;CULL.full=true;
  for(const v of VEH.list){if(v.kind!=='tank')continue;vrBake(v.g.tur.children.includes(v.g.bar)?v.g.bar:null);const T=v.g.tur,B=v.g.bar;T.remove(B);vrBake(T);T.add(B);v.g.root.remove(T);vrBake(v.g.root);v.g.root.add(T);}
  vwTerr();tkLods();vrBake(spireGroup,true);CULL.first=worldGroup.children[0];VW.t=0;VW.x=1e9;for(const o of live)o.traverse(q=>{if(q.isMesh&&q.material&&!Array.isArray(q.material))vwFlat(q);});}
const VRD_=new Map();
function vwRoad(m){const im=m.map.image,key=im.uuid||(im.uuid=THREE.MathUtils.generateUUID()),k=key+'|'+(m.polygonOffset?m.polygonOffsetFactor:0);let c=VRD_.get(k);if(!c){let t=m.map;if(t.repeat.x!==1||t.repeat.y!==1||t.offset.x||t.offset.y||t.wrapS!==THREE.RepeatWrapping||t.wrapT!==THREE.RepeatWrapping||t.encoding!==THREE.sRGBEncoding){t=new THREE.CanvasTexture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=THREE.sRGBEncoding;}c=new THREE.MeshStandardMaterial({map:t,roughness:m.roughness,metalness:0,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});vwGround(c,2);VRD_.set(k,c);}
  if(WETU.value>0)wetify(c);return {k:'A',m:c,rep:[m.map.repeat.x,m.map.repeat.y,m.map.offset.x,m.map.offset.y]};}
// 地面と車道の板か
function vwFlat(o){if(!o.isMesh||Array.isArray(o.material)||!o.material.map||!o.material.map.image)return false;const im=o.material.map.image,G=[GT.city,GT.sub,ART_M&&ART_M.map,INT_M&&INT_M.map,INT_B&&INT_B.map].filter(Boolean);
  if(o===groundMesh){vwGround(o.material,MAPTYPE==='forest'?3:MAPTYPE==='gorge'?4:MAPTYPE==='underground'?5:2);return true;}if(G.some(t=>t.image===im)){vwGround(o.material,2);return true;}return false;}
// 新しくできた物（がれきなど）や、動いた・壊れた物の面倒を見る
function vwLive(){for(const o of worldGroup.children){if(VW.seen.has(o))continue;VW.seen.add(o);if(o.isInstancedMesh){vwGenSet(o);continue;}if(o.isGroup||o.children.length>3)vwBakeW(o);CULL.live.push(o);}
  if(CULL.live.some(o=>o.parent!==worldGroup))CULL.live=CULL.live.filter(o=>o.parent===worldGroup);VW.nCh=worldGroup.children.length;CULL.full=true;}
function vwBakeW(G_){G_.updateMatrixWorld(true);const E=[],del=[],rec=[];const inv=new M4();G_.traverse(o=>{if(!o.isMesh||!o.visible||Array.isArray(o.material)||!o.geometry.attributes.position.array)return;const K=vwKind(o.material,o);if(!K||K.k!=='W')return;const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count;E.push({g,s:0,n,mw:inv.multiplyMatrices(_wmx.copy(G_.matrixWorld).invert(),o.matrixWorld).clone(),K,rec});del.push(o);});if(E.length<2)return;const m=vwMerge(E,'W',VWM);m.vrId=false;for(const o of del)if(o!==G_)o.parent.remove(o);G_.add(m);vwUpload();}
function vrParts(){const L=VW.parts,n=Math.ceil(L.length/12);for(let i=0;i<n&&L.length;i++){VW.pi=((VW.pi|0)+1)%L.length;const e=L[VW.pi];if(e.out)continue;let ok=e.mat===e.m.material;const N=(a,b)=>Math.abs(a-b)<2e-3;
    if(ok)for(const [o,par,x,y,z,qx,qy,qz,qw,sx,sy,sz] of e.ps){const p=o.position,q=o.quaternion,c=o.scale;if(o.parent!==par||!o.visible||!N(p.x,x)||!N(p.y,y)||!N(p.z,z)||!N(q.x,qx)||!N(q.y,qy)||!N(q.z,qz)||!N(q.w,qw)||!N(c.x,sx)||!N(c.y,sy)||!N(c.z,sz)){ok=false;break;}}
    if(!ok){e.out=true;vwErase(e.rec);if(e.hid)e.m.layers.set(0);let o=e.m;while(o.parent&&o.parent!==worldGroup)o=o.parent;if(o.parent===worldGroup&&!CULL.live.includes(o))CULL.live.push(o);const s=e.m.geometry.boundingSphere;if(s){_wpv.copy(s.center).applyMatrix4(e.m.matrixWorld);vlHurt(_wpv.x-s.radius,_wpv.x+s.radius,_wpv.z-s.radius,_wpv.z+s.radius,_wpv.y+s.radius);}CULL.full=true;}}}
const vrPose=m=>{const L=[];for(let o=m;o&&o!==worldGroup&&o!==scene;o=o.parent){const p=o.position,q=o.quaternion,c=o.scale;L.push([o,o.parent,p.x,p.y,p.z,q.x,q.y,q.z,q.w,c.x,c.y,c.z]);}return L;};
worldGroup.updateMatrixWorld=function(f){if(PH.in&&!CULL.full){phWorld(this);return;}if(!VR.on||f||CULL.full){CULL.full=false;return _wgu.call(this,f);}for(const m of CULL.live)if(m.parent)_wgu.call(m,false);};
player.updateMatrixWorld=function(f){if(!VR.on||f)_wgu.call(this,f);};
function vrCull(dt){
  vrParts();for(let i=VW.fall.length-1;i>=0;i--){const F=VW.fall[i];if(F.b.state===2){for(const m of F.ms){m.parent&&m.parent.remove(m);m.geometry.dispose();}VW.fall.splice(i,1);}}if(VW.nCh!==worldGroup.children.length)vwLive();if(VL.dt>0)VL.dt-=dt;if(VW.aoT>0&&(VW.aoT-=dt)<=0)vlAO();
  let ver=0,mv=false;if(VLU.vrLp.w>0){let q=0;const L=BK.lamp&&BK.lamp.items;if(L)for(const i of L)if(i.alive)q++;if(q!==VL.lamps&&!(VW.aoT>0))VW.aoT=.3;}for(const s of VW.sets){if(s.im){const v=s.im.instanceMatrix.version;ver+=v;if(s.v0!==undefined&&v!==s.v0&&s.sh)VW.shT=.3;s.v0=v;}}
  for(const p of props)if(p.body&&p.body.sleepState!==2){mv=true;break;}
  const cx=camera.position.x,cz=camera.position.z,cy=camera.position.y;_vd.set(0,0,-1).applyQuaternion(camera.quaternion);const yaw=Math.atan2(_vd.x,_vd.z),steep=Math.abs(_vd.y)>.72,fx=Math.sin(yaw),fz=Math.cos(yaw),lim=Math.min(1e9,scene.fog.far+40),turn=ver!==VW.ver||VW.steep!==steep||Math.abs(wrapPi(yaw-VW.yaw))>.12||Math.hypot(cx-VW.x,cz-VW.z)>1.6||VW.brk;
  const sy=Math.max(0,cy-2)*.35,see=(dx,dz,R,far)=>{const d=Math.sqrt(dx*dx+dz*dz);return d-R<far*VW.dq&&d-R<lim&&(steep||d<R+6||dx*fx+dz*fz>d*.36-R)?d:-1;};
  VW.t-=dt;if(!(turn&&VW.t<=0)&&!mv)return;
  if(mv&&!(turn&&VW.t<=0)){vwProps(cx,cz,see);return;}
  VW.t=.05;VW.ver=ver;VW.yaw=yaw;VW.x=cx;VW.z=cz;VW.steep=steep;VW.brk=false;if(VW.terr)vwTerrUpd(cx,cz,steep?0:fx,steep?0:fz,false);VW.lq=VRC.q*VRC.detail/70;VW.dq=clamp(VRC.q*(.4+.6*VRC.detail/70),.55,1.35);VLU.wFar=62*VW.dq;
  let fk='';for(const c of VW.cells.values()){if(c.t!=='N')continue;const d=Math.hypot(Math.max(0,Math.abs(cx-c.x)-32),Math.max(0,Math.abs(cz-c.z)-32)),nr=d<(c.near?VW.NR*VW.dq+6:VW.NR*VW.dq);if(nr!==c.near){c.near=nr;for(const m of c.ms)m.visible=nr;}if(!nr)fk+=c.k+';';else{const md=d>(c.mid?46:52)*VW.lq;if(md!==c.mid){c.mid=md;for(const m of c.ms){const u=m.userData;if(u.mid>0&&u.mid<u.all)m.geometry.setDrawRange(0,md?u.mid:Infinity);if(m.material.userData.vwRail)m.visible=!md;}}}}
  if(VW.far&&fk!==VW.fk){VW.fk=fk;const F=VW.far,I=F.m.geometry.index;let n=0;for(const [c,r] of F.R){if(c.near)continue;I.array.set(F.src.subarray(r[0],r[1]),n);n+=r[1]-r[0];}F.m.geometry.setDrawRange(0,n);F.m.visible=n>0;I.updateRange.offset=0;I.updateRange.count=n;I.needsUpdate=n>0;}
  for(const s of VW.sets){const im=s.im,A=im?im.instanceMatrix.array:s.M,C=im?im.instanceColor&&im.instanceColor.array:s.C,n=s.n,G_=s.geos,nl=G_.length,ims=s.ims,k=s.k,fb=s.fb,put=(l,a,i)=>{const q=ims[l],O=q.instanceMatrix.array,o=i*16,b=a*16;for(let j=0;j<16;j++)O[b+j]=A[o+j];if(C){const D=q.instanceColor.array;D[a*3]=C[i*3];D[a*3+1]=C[i*3+1];D[a*3+2]=C[i*3+2];}};let nv=0;k.fill(0);if(im&&!im.visible){for(const q of ims)q.visible=false;continue;}if(fb)tfFit(n);
    for(let i=0;i<n;i++){if(s.items&&!s.items[i].alive)continue;const o=i*16;let R;if(s.R)R=s.R[i];else{const q=A[o]*A[o]+A[o+1]*A[o+1]+A[o+2]*A[o+2],q2=A[o+4]*A[o+4]+A[o+5]*A[o+5]+A[o+6]*A[o+6];if(q<1e-8&&q2<1e-8)continue;R=Math.sqrt(Math.max(q,q2))*s.br;}
      const d=see(A[o+12]-cx,A[o+14]-cz,R,s.far);if(d<0)continue;const de=d+sy;let l=0;while(l<nl-1&&de>G_[l][1]*VW.lq)l++;if(fb){const q=l*32+tfBin(d);TFB.i[nv]=i;TFB.q[nv++]=q;TFB.k[q]++;}else put(l,k[l]++,i);}
    if(fb){for(let l=0;l<nl;l++)k[l]=tfSum(l);for(let j=0;j<nv;j++){const q=TFB.q[j];put(q>>5,TFB.k[q]++,TFB.i[j]);}}
    for(let l=0;l<nl;l++){const q=ims[l],c=k[l];q.count=c;q.visible=c>0;if(c){q.instanceMatrix.updateRange.count=c*16;q.instanceMatrix.needsUpdate=true;if(C){q.instanceColor.updateRange.count=c*3;q.instanceColor.needsUpdate=true;}}}}
  vwProps(cx,cz,see);
}
// ---- 影を落とす物の一覧
function vwCasters(){for(const s of VW.sets)if(s.sh&&s.items){const A=s.sh.instanceMatrix.array;s.items.forEach((it,i)=>{if(!it.alive&&A[i*16+5]!==0){A.fill(0,i*16,i*16+16);s.sh.instanceMatrix.needsUpdate=true;}});}
  const L=VW.casters.slice();for(const o of VW.live0)if(o.castShadow||o.isGroup)o.traverse(m=>{if(m.isMesh&&m.visible&&m.castShadow&&m.layers.mask===1&&!m.isInstancedMesh)L.push(m);});for(const S of VP.by.values())for(const im of S.ims)if(im.count&&!L.includes(im))L.push(im);return L;}
const _dyn=[];
function vwDyn(c,R){if(VR.lobby)return hgCast();_dyn.length=0;if(EN.ok||VE.ok){for(const m of EN.ok?EN.S:VE.sh)if(m.count)_dyn.push(m);}else for(const L of meshes)for(const m of L)if(m.visible&&m.count)_dyn.push(m);for(const n of RP&&NET.on?[...npcs,RP]:npcs){const g=n.m&&n.m.root;if(!g||!g.visible||Math.hypot(g.position.x-c.x,g.position.z-c.z)>R+2)continue;g.traverse(m=>{if(m.isMesh&&m.visible&&m.layers.mask===1&&!m.material.transparent&&m.castShadow!==undefined&&m!==n.m.sh)_dyn.push(m);});}
  for(const S of VP.by.values())for(let l=0;l<S.ims.length;l++)if(S.ims[l].count&&l<2)_dyn.push(S.ims[l]);for(const F of VW.fall)if(F.b.state===1&&Math.hypot((F.b.minX+F.b.maxX)/2-c.x,(F.b.minZ+F.b.maxZ)/2-c.z)<R+20)for(const m of F.ms)if(m.castShadow!==false&&!m.material.transparent)_dyn.push(m);for(const v of VEH.list)if(v.g&&Math.hypot(v.pos.x-c.x,v.pos.z-c.z)<R+8){const T=VTanks.get(v);(T&&T.root.visible?T.root:v.g.root).traverse(m=>{if(m.isMesh&&m.visible)_dyn.push(m);});}if(debrisMesh.visible&&debrisMesh.count)_dyn.push(debrisMesh);return _dyn;}
