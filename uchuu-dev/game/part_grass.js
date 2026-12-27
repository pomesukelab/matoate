// ---- 足もとの芝：地面の絵から芝の所を読み取り、まわり約 9 m だけ本物の葉を立てる（色も地面から取るので、なじむ）
const GSS={ok:false,R:8.6,ST:.27,x:1e9,z:1e9,yaw:9,n:0};VLU.vrTm=0;VLU.gsR=8.6;
const GSM=new THREE.MeshStandardMaterial({roughness:.85,metalness:0,side:THREE.DoubleSide,envMapIntensity:.35});
GSM.onBeforeCompile=sh=>{if(!renderer.vrLit)return;
  sh.vertexShader='attribute vec4 gp;attribute vec4 gq;attribute vec4 bd;varying vec3 vGC;uniform float vrTm,gsR;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
 float gd=distance(gp.xz,cameraPosition.xz),gs=gp.w*(1.-smoothstep(gsR*.62,gsR*.98,gd)),ga=gq.w*6.2832,gt=uv.y,gL=bd.z*gs;vec2 gc=vec2(cos(ga),sin(ga)),gb=vec2(position.x*gc.x-position.z*gc.y,position.x*gc.y+position.z*gc.x),gv=vec2(bd.x*gc.x-bd.y*gc.y,bd.x*gc.y+bd.y*gc.x);
 float gw=sin(vrTm*1.35+gp.x*.7+gp.z*.5+bd.w)*.5+.5+.35*sin(vrTm*3.1+gp.x*2.3+bd.w*2.);float be=gL*(.30+.55*fract(bd.w*3.7)+gw*.16);
 vec3 transformed=gp.xyz+vec3(gb.x,0.,gb.y)*(.5+.5*gp.w)+vec3(gv.x,0.,gv.y)*(be*gt*gt)+vec3(0.,gL*gt*(1.-.18*gt),0.)+vec3(-gv.y,0.,gv.x)*(uv.x*(.0042+.0010*gd)*(gs>.01?.6+.4*gp.w:0.)*(1.-gt*.8));
 float gh=fract(bd.w*5.31+gq.w*7.7);vGC=gq.rgb*gq.rgb*mix(vec3(.42),mix(vec3(1.5,1.42,1.0),vec3(2.1,1.72,1.1),gh*gh),gt);`);
  sh.fragmentShader='varying vec3 vGC;\n'+sh.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=vGC;').replace('#include <normal_fragment_begin>','vec3 normal=(viewMatrix*vec4(0.,1.,0.,0.)).xyz,geometryNormal=normal;').replace('#include <normal_fragment_maps>','');};
GSM.customProgramCacheKey=()=>renderer.vrLit?'gsm1':'gsm0';
function gsGeo(){let sd=11;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},P=[],U=[],B=[],I=[];let o=0;for(let i=0;i<7;i++){const a=R()*6.283,r=Math.sqrt(R())*.17,x=Math.cos(a)*r,z=Math.sin(a)*r,q=R()*6.283,L=.095+.115*R(),w=R()*6.283,d=[Math.cos(q),Math.sin(q),L,w];
    for(const [s,t] of [[-1,0],[1,0],[-1,.55],[1,.55],[0,1]]){P.push(x,0,z);U.push(s,t);B.push(...d);}I.push(o,o+1,o+3,o,o+3,o+2,o+2,o+3,o+4);o+=5;}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('bd',new THREE.Float32BufferAttribute(B,4));g.setIndex(I);
  const N=GSS.N=2600;g.setAttribute('gp',new THREE.InstancedBufferAttribute(new Float32Array(N*4),4));g.setAttribute('gq',new THREE.InstancedBufferAttribute(new Uint8Array(N*4),4,true));g.attributes.gp.setUsage(THREE.DynamicDrawUsage);g.attributes.gq.setUsage(THREE.DynamicDrawUsage);g.instanceCount=0;return g;}
// 地面の絵 → 芝かどうかと色。area: 建物・車道・畑などを除く
function gsBuild(){GSS.ok=false;if(GSS.m)GSS.m.visible=false;GSS.terr=null;if(!groundMesh||(!groundMesh.material.map&&!NXG.on))return;if(MAPTYPE==='forest'||MAPTYPE==='gorge')return gsTerr();if(!GRIDMAP[MAPTYPE])return;GSS.R=8.6;GSS.ST=.27;const sub=MAPTYPE==='suburb';if(!sub&&!parks.length)return;
  const im=groundMesh.material.map.image;if(sub&&!(im.gsA)){const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,S,S);const d=x.getImageData(0,0,S,S).data,A=new Uint8Array(S*S*4);
    for(let i=0;i<S*S;i++){const r=_l1(d[i*4]/255),g=_l1(d[i*4+1]/255),b=_l1(d[i*4+2]/255),m=Math.max(r,b),k=clamp((g/m-1.10)/.22,0,1)*(g<.4?1:0);A[i*4]=Math.sqrt(r)*255;A[i*4+1]=Math.sqrt(g)*255;A[i*4+2]=Math.sqrt(b)*255;A[i*4+3]=k*255;}im.gsA={S,A};}
  GSS.tile=sub?im.gsA:null;const n=GN+2,W=n*PITCH,x0=ORG-PITCH,S=GSS.S=1344,k=S/W,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true}),R=(a,b,d,e,p=0)=>x.fillRect((a-p-x0)*k,(d-p-x0)*k,(b-a+p*2)*k,(e-d+p*2)*k);
  x.fillStyle=sub?'#f00':'#000';x.fillRect(0,0,S,S);if(sub){x.fillStyle='#000';for(let i=0;i<=GN;i++)if(art(i)){R(ORG+PITCH*i-.2,ORG+PITCH*i+RW+.2,x0,x0+W);R(x0,x0+W,ORG+PITCH*i-.2,ORG+PITCH*i+RW+.2);}}
  x.fillStyle='#0f0';for(const [a,b] of parks)R(a+.5,a+31.5,b+.5,b+31.5);x.fillStyle='#000';const bx=new THREE.Box3();
  for(const o of worldGroup.children)if(o.isMesh&&o!==groundMesh&&o.geometry.type==='PlaneGeometry'&&o.position.y<.09&&!Array.isArray(o.material)&&o.material!==lawnMat){bx.setFromObject(o);if(bx.max.y<.1&&bx.max.x-bx.min.x<60&&bx.max.z-bx.min.z<60)R(bx.min.x,bx.max.x,bx.min.z,bx.max.z,.1);}
  for(const b of buildings)if(b.state===0)R(b.minX,b.maxX,b.minZ,b.maxZ,.12);for(const L of PARKLOTS)for(const s of L.stalls)R(s.x-1.6,s.x+1.6,s.z-1.6,s.z+1.6,.6);for(const q of VST.list||[])if(q.p)for(const r of [q.p.r])R(r[0],r[1],r[2],r[3],.05);
  const d=x.getImageData(0,0,S,S).data,M=GSS.M=new Uint8Array(S*S);for(let i=0;i<S*S;i++)M[i]=d[i*4+1]>127?2:d[i*4]>127?1:0;GSS.k=k;GSS.x0=x0;
  gsMesh();}
function gsMesh(){if(!GSS.m){GSS.m=new THREE.Mesh(gsGeo(),GSM);GSS.m.frustumCulled=false;GSS.m.matrixAutoUpdate=false;GSS.m.userData.vrOwn=true;GSS.m.vrId=true;scene.add(GSS.m);}GSS.x=1e9;GSS.ok=true;}
// 森と川辺：起伏に沿わせて、背の高い草を生やす。色は地面の絵から取る
function gsTerr(){if(NXG.on){GSS.terr={nx:true,go:MAPTYPE==='gorge'};GSS.R=12.5;GSS.ST=.36;gsMesh();return;}const im=MAPTYPE==='gorge'&&GT.forest?GT.forest.image:groundMesh.material.map.image,g=groundMesh.geometry;if(!im.gsB){const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,S,S);const d=x.getImageData(0,0,S,S).data,A=new Uint8Array(S*S*3);for(let i=0;i<S*S;i++)for(let k=0;k<3;k++)A[i*3+k]=Math.sqrt(_l1(d[i*4+k]/255))*255;im.gsB={S,A};}
  if(!g.boundingBox)g.computeBoundingBox();const W=g.boundingBox.max.x-g.boundingBox.min.x,go=MAPTYPE==='gorge';GSS.terr={T:im.gsB,x0:g.boundingBox.min.x+groundMesh.position.x,z0:g.boundingBox.min.z,L:go?9:10,go};GSS.R=12.5;GSS.ST=.36;gsMesh();}
const gsN=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=gsH(i,j,7),b=gsH(i+1,j,7),c=gsH(i,j+1,7),d=gsH(i+1,j+1,7);return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v;};
const gsH=(i,j,s)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
function gsFrame(on){const G_=GSS;if(!G_.m)return;if(!on||!G_.ok||VRC.detail<30){G_.m.visible=false;return;}VLU.vrTm=performance.now()/1000%2000;VLU.gsR=G_.R;const cx=camera.position.x,cz=camera.position.z;_vd.set(0,0,-1).applyQuaternion(camera.quaternion);const yaw=Math.atan2(_vd.x,_vd.z),steep=Math.abs(_vd.y)>.7;
  if(camera.position.y>groundY(cx,cz)+7){G_.m.visible=false;return;}
  if(Math.hypot(cx-G_.x,cz-G_.z)<.55&&Math.abs(wrapPi(yaw-G_.yaw))<.3&&steep===G_.st){G_.m.visible=G_.n>0;return;}G_.x=cx;G_.z=cz;G_.yaw=yaw;G_.st=steep;
  const fx=Math.sin(yaw),fz=Math.cos(yaw),R=G_.R+.5,ST=G_.ST,g=G_.m.geometry,P=g.attributes.gp,C=g.attributes.gq,p=P.array,c=C.array,M=G_.M,S=G_.S,k=G_.k,T=G_.tile,E=G_.terr,i0=Math.floor((cx-R)/ST),i1=Math.ceil((cx+R)/ST),j0=Math.floor((cz-R)/ST),j1=Math.ceil((cz+R)/ST);let n=0;
  for(let i=i0;i<=i1&&n<G_.N;i++)for(let j=j0;j<=j1&&n<G_.N;j++){const dx=(i+.5)*ST-cx,dz=(j+.5)*ST-cz,d2=dx*dx+dz*dz;if(d2>R*R||(!steep&&d2>2.6&&dx*fx+dz*fz<Math.sqrt(d2)*.12))continue;const h=gsH(i,j,1);if(d2>20&&h>1.25-d2*.0088)continue;
    const x=(i+h)*ST,z=(j+gsH(i,j,2))*ST;
    if(E&&E.nx){const q=gsH(i,j,3),S_=MAP+60,N_=NXG.N,D_=NXG.D,k_=N_/(2*S_),e=(clamp((z+S_)*k_|0,0,N_-1)*N_+clamp((x+S_)*k_|0,0,N_-1))*4,dry=D_[e+3]/255;let den=clamp(D_[e+1]/255*1.7-.42,0,1)*clamp(1.3-D_[e]/255*2.6,0,1);if(E.go&&Math.abs(x-riverX(z))<11.5)den=0;if(q>den*.92+.015)continue;
      const o=n*4,s=(1.0+.9*q)*(.65+.7*den)*(d2>20?1.15:1),v=(.86+.26*gsH(i,j,6))*(1-.35*D_[e+2]/255),w=E.go?1.25:1;c[o]=Math.min(255,(56+(E.go?66:46)*dry)*v*w);c[o+1]=Math.min(255,(80+(E.go?30:18)*dry)*v*w);c[o+2]=Math.min(255,(33+(E.go?22:12)*dry)*v*w);c[o+3]=gsH(i,j,5)*255;p[o]=x;p[o+1]=groundY(x,z)-.03;p[o+2]=z;p[o+3]=s;n++;continue;}
    if(E){const q=gsH(i,j,3),t=E.T.S,u=(((x-E.x0)/E.L%1+1)%1*t)|0,v=(((z-E.z0)/E.L%1+1)%1*t)|0,e=(v*t+u)*3,A=E.T.A,k=gsN(x*.16,z*.16)*.6+gsN(x*.5+9,z*.5)*.4;let den=E.go?clamp((k-.42)*3.2,0,1):clamp((k-.18)*3,0,1);
      if(E.go){const rx=75+38*Math.sin(z/85)+14*Math.sin(z/31+1),r=Math.abs(x-rx);den*=clamp((r+k*10-12)/18,0,1);if(den<=0)continue;}if(q>den*.92+.04)continue;const o=n*4,dry=gsN(x*.09+40,z*.09),s=(1.05+.95*q)*(.65+.75*den)*(d2>20?1.15:1),g0=(A[e]+A[e+1]+A[e+2])/330;
      const gb=E.go?.62:.35,ga=(1-gb)*(.55+.45*g0);c[o]=Math.min(255,(58+34*dry)*ga+A[e]*gb);c[o+1]=Math.min(255,(84+6*dry)*ga+A[e+1]*gb*1.04);c[o+2]=Math.min(255,(34+8*dry)*ga+A[e+2]*gb*.9);c[o+3]=gsH(i,j,5)*255;p[o]=x;p[o+1]=groundY(x,z)-.03;p[o+2]=z;p[o+3]=s;n++;continue;}
    const a=(x-G_.x0)*k|0,b=(z-G_.x0)*k|0;if(a<0||b<0||a>=S||b>=S)continue;const m=M[b*S+a];if(!m)continue;const q=gsH(i,j,3),o=n*4;let s=.62+.6*q;
    if(m===1){const t=T.S,u=((x-G_.x0)/PITCH%1*t)|0,v=((z-G_.x0)/PITCH%1*t)|0,e=(v*t+u)*4,w=T.A[e+3];if(w<60)continue;s*=.45+.55*w/255;c[o]=T.A[e];c[o+1]=T.A[e+1];c[o+2]=T.A[e+2];}else{c[o]=60;c[o+1]=75;c[o+2]=36;}
    if(d2>20)s*=1.18;p[o]=x;p[o+1]=0;p[o+2]=z;p[o+3]=s;c[o+3]=q*255;n++;}
  G_.n=n;g.instanceCount=n;G_.m.visible=n>0;if(n){P.updateRange.count=n*4;P.needsUpdate=true;C.updateRange.count=n*4;C.needsUpdate=true;}}
// ---- 生け垣：葉を敷き詰めた面（自作の絵）を、少し奥行きを付けて貼る
const HDG={u:{hC:{value:null},hN:{value:null}},n:0};
function hdLoad(){if(HDG.ld)return;HDG.ld=1;for(const [k,u] of [['hC','fp/x/hdg_c.jpg'],['hN','fp/x/hdg_n.jpg']])fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(i=>{const t=new THREE.Texture(i);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;HDG.u[k].value=t;if(++HDG.n===2)hedgeMat.needsUpdate=true;}).catch(()=>{});}
{const o=hedgeMat.onBeforeCompile;hedgeMat.onBeforeCompile=function(sh,r){if(o)o.call(this,sh,r);if(!renderer.vrLit||HDG.n<2)return;sh.uniforms.hC=HDG.u.hC;sh.uniforms.hN=HDG.u.hN;
  sh.vertexShader='varying vec3 vHN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHN=normal;\n#ifdef USE_INSTANCING\nvHN=mat3(instanceMatrix)*vHN;\n#endif\nvHN=mat3(modelMatrix)*vHN;');
  sh.fragmentShader='uniform sampler2D hC,hN;varying vec3 vHN;vec3 hNN;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 {vec3 N=normalize(vHN),T,B=vec3(0.,1.,0.);if(abs(N.y)>.6){N=vec3(0.,sign(N.y),0.);T=vec3(1.,0.,0.);B=vec3(0.,0.,-1.);}else T=normalize(vec3(N.z,0.,-N.x));vec3 V=normalize(cameraPosition-vVR);
  vec2 p=vec2(dot(vVR,T),dot(vVR,B))/.85,q=vec2(dot(V,T),dot(V,B))/max(dot(V,N),.3)*.17;vec2 gx=dFdx(p),gy=dFdy(p);float h=textureGrad(hN,vec2(p.x,-p.y),gx,gy).b;vec2 a=p-q*(1.-h)*.7;h=textureGrad(hN,vec2(a.x,-a.y),gx,gy).b;p-=q*(1.-h)*.85;
  vec3 c=textureGrad(hC,vec2(p.x,-p.y),gx,gy).rgb,n=textureGrad(hN,vec2(p.x,-p.y),gx,gy).rgb;diffuseColor.rgb=c*c*(.52*clamp(vColor.g*7.1,.5,1.6));vec2 m=(n.rg*2.-1.)*.8;hNN=normalize(T*m.x+B*m.y+N*sqrt(max(.08,1.-dot(m,m))));}`)
   .replace('#include <color_fragment>','').replace('#include <roughnessmap_fragment>','float roughnessFactor=.74;').replace('#include <normal_fragment_maps>','normal=(viewMatrix*vec4(hNN,0.)).xyz;');};
 const k=hedgeMat.customProgramCacheKey;hedgeMat.customProgramCacheKey=()=>'hdg'+(renderer.vrLit&&HDG.n>1?1:0);}
// 隊員の服の絵（読めるまでは単色）
function skTex(u,srgb){const C=skTex.c||(skTex.c={});if(C[u])return C[u];const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.fillStyle=srgb?'#5a5b42':'#808080';x.fillRect(0,0,8,8);const t=C[u]=new THREE.Texture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.encoding=srgb?THREE.sRGBEncoding:THREE.LinearEncoding;t.needsUpdate=true;
  fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',imageOrientation:'flipY'})).then(i=>{t.dispose();t.image=i;t.flipY=false;t.needsUpdate=true;}).catch(()=>{});return t;}
function tileFix(c,x){const S=c.width,H=c.height;for(const ax of [0,1]){const t=document.createElement('canvas');t.width=S;t.height=H;const y=t.getContext('2d');if(ax){y.drawImage(c,0,H/2);y.drawImage(c,0,-H/2);}else{y.drawImage(c,S/2,0);y.drawImage(c,-S/2,0);}
    const g=ax?y.createLinearGradient(0,0,0,H):y.createLinearGradient(0,0,S,0);for(const [q,a] of [[0,1],[.04,1],[.2,0],[.8,0],[.96,1],[1,1]])g.addColorStop(q,`rgba(0,0,0,${a})`);y.globalCompositeOperation='destination-in';y.fillStyle=g;y.fillRect(0,0,S,H);x.drawImage(t,0,0);}}
