  // ================= 止まっている車の車体 =================
  // 乗用車・コンパクト・ミニバン・SUV・軽ワゴン・バンの形（part_cardat.js）と絵（fp/x/car.webp）は asset/town/cars.py が、
  // トラック 3 種類・軽トラック・路線バスの形（part_trkdat.js）と絵（fp/x/car2.webp）は asset/town/trucks.py が作る。
  // タクシー・パトカー・救急車は、同じ形に、屋根の灯りや帯を足す。塗装の色は頂点の色。絵は、上が「塗装でない所の色」、下が「塗装の濃さ」と「つや（.8 から上は灯り）」
  const CBB=[],CBM=[],CBU=[],CBS={value:0};
  function cbMat(e){if(CBM[e])return CBM[e];const px=(r,g,b)=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=`rgb(${r},${g},${b})`;x.fillRect(0,0,4,4);const t=new THREE.Texture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.flipY=false;t.anisotropy=MOB?4:8;t.needsUpdate=true;return t;},A=px(0,0,0),B=px(255,190,0);A.encoding=THREE.sRGBEncoding;
    fetch('fp/x/car'+(e?'2':'')+'.webp').then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none'})).then(i=>{const S=i.width,T=i.height/3*2,h=S/2,g_=T/2,cv=(n,m)=>{const c=document.createElement('canvas');c.width=n;c.height=m;return c.getContext('2d');},set=(t,c)=>{t.dispose();t.image=c;t.needsUpdate=true;};
      const a=cv(S,T);a.drawImage(i,0,0);const g=(sx,f)=>{const x=cv(h,g_);x.drawImage(i,sx,T,h,g_,0,0,h,g_);x.globalCompositeOperation='multiply';x.fillStyle=f;x.fillRect(0,0,h,g_);return x;},k=g(0,'#f00');k.globalCompositeOperation='lighter';const k2=g(h,'#0f0').canvas;k.drawImage(k2,0,0);set(A,a.canvas);set(B,k.canvas);cvx(k2,i);txFree(A);txFree(B,1);}).catch(()=>{});
    const m=CBM[e]=new THREE.MeshStandardMaterial({map:A,vertexColors:true}),U=m.userData.K={value:B};m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{cbK:U,cbS:CBS,rpNight:RPN});
      sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform sampler2D cbK;uniform float cbS,rpNight;\nvoid main() {vec2 cbM=texture2D(cbK,vUv).rg;float cbG=min(cbM.g*1.3334,1.),cbL=smoothstep(.81,.94,cbM.g),cbN=cbG*(1.-cbM.r);\n')
        .replace('#include <color_fragment>','diffuseColor.rgb+=srgbL(vColor.rgb)*cbM.r;')
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.86,.24,cbG)-.1*cbN;')
        .replace('#include <metalnessmap_fragment>','float metalnessFactor=cbN*smoothstep(.16,.42,dot(diffuseColor.rgb,vec3(.3333)))*(1.-cbL)*.85;')
        .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=texelColor.rgb*cbL*max(0.,rpNight-.12)*'+(QUEST?'1.1':'5.')+';')
        // 塗装の上のつや：空と街が、鏡のように薄く映る（斜めから見るほど強い）
        .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#ifdef VRLIT
 {float cF=(.045+.045*cbN+.9*pow(1.-vrNV,5.))*cbG*cbG;vec3 cE=vrEnv(reflect(-vrV,vrN),.07)*mix(vrO,1.,.35);reflectedLight.directDiffuse*=1.-cF;reflectedLight.directSpecular=reflectedLight.directSpecular*(1.-cF)+cE*cF;}
#elif defined(ENVMAP_TYPE_CUBE_UV)
 {float cF=(.045+.045*cbN+.9*pow(1.-clamp(dot(geometry.normal,geometry.viewDir),0.,1.),5.))*cbG*cbG;vec3 cR=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix),cE=textureCubeUV(envMap,cR,.07).rgb*envMapIntensity*realIBL.y;
  // スマホの映り込みの絵には空しかないので、街の建物の並びを式で足す（向きごとに高さと色が違う箱と、窓の列）
  if(cbS>0.){float l=length(cR.xz),e=cR.y/max(l,1e-3),s=cR.x/max(l,1e-3)*(cR.z>0.?4.5:-4.5)+(cR.z>0.?0.:20.),c=floor(s),h=fract(sin(c*12.9898)*43758.5453),t=cbS*(.45+.9*h),w=fwidth(e)+.01;vec3 b=mix(vec3(.30,.29,.27),vec3(.13,.15,.18),fract(h*7.))*(1.-.45*smoothstep(.45,.55,fract(e*11.))*step(.06,e)*(1.-smoothstep(.0,.6,w*11.)));
   b=mix(vec3(.055),b,smoothstep(-w,w,e))*irradiance*RECIPROCAL_PI;cE=mix(b,cE,smoothstep(t-w,t+w,e));}
  reflectedLight.directDiffuse*=1.-cF;reflectedLight.indirectDiffuse*=1.-cF;reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*(1.-cF)+cE*cF;}
#endif`);};
    m.customProgramCacheKey=()=>'carbody';return m;}
  const CBP=[[.93,.93,.91],[.89,.90,.91],[.72,.73,.75],[.10,.10,.115],[.56,.05,.06],[.10,.19,.40],[.33,.35,.37],[.74,.68,.55],[.12,.25,.20],[.52,.44,.35]]; // 塗装の色（PAINT と同じ番号）
  const CBT=[[.90,.90,.88],[.90,.90,.88],[.74,.75,.77],[.09,.20,.42],[.50,.06,.06],[.10,.30,.50],[.30,.32,.34],[.80,.62,.12],[.12,.30,.22],[.55,.47,.36]]; // トラックの運転席の色
  const CBK={sedan:p=>({k:'sedan',c:CBP[p]}),van:p=>({k:'kei',c:CBP[[0,1,2,3,9,8,6,7,0,9][p]]}),hatch:p=>({k:'hatch',c:CBP[[0,2,3,4,5,8][p%6]]}),mini:p=>({k:'mini',c:CBP[[0,3,2,6,5][p%5]]}),suv:p=>({k:'suv',c:CBP[[0,3,6,9,8][p%5]]}),hiace:p=>({k:'hiace',c:CBP[[0,1,2][p%3]]}),
    taxi:p=>[{k:'mini',c:[.09,.11,.20]},{k:'mini',c:[.10,.10,.11]},{k:'sedan',c:[.88,.62,.06]},{k:'sedan',c:[.08,.33,.20],d:[.88,.86,.78]}][p%4],police:()=>({k:'sedan',c:[.93,.93,.92],d:[.07,.07,.08]}),ambu:()=>({k:'hiace',c:[.93,.93,.92],H:1.18}),
    truck:p=>({e:1,k:'truck',c:CBT[p%10],d:p<3?[[.06,.16,.44],[.05,.29,.16],[.52,.05,.05]][p]:CBT[p]}),dump:p=>({e:1,k:'dump',c:[[.10,.26,.50],[.78,.52,.06],[.12,.33,.22]][p%3]}),mixer:p=>({e:1,k:'mixer',c:[[.90,.90,.87],[.10,.24,.46]][p%2],d:[[.62,.07,.06],[.08,.24,.50]][p%2]}),
    ktruck:p=>({e:1,k:'ktruck',c:CBP[p%3]}),bus:p=>({e:1,k:'bus',c:[[.07,.22,.52],[.08,.36,.22],[.56,.06,.06],[.78,.34,.05],[.10,.17,.38],[.20,.48,.70],[.40,.10,.24],[.08,.40,.40],[.24,.42,.12],[.36,.20,.10]][p%10]})},CBW={truck:22,dump:22,mixer:22,ktruck:7,bus:35,sedan:10,van:7,hatch:9,mini:12,suv:13,hiace:13,taxi:11,police:10,ambu:15};
  function cbCar(type,pi,q){const K=CBK[type](pi),e=K.e||0,D=e?CBE:CBD;if(!CBB[e]){const s=atob(D.b),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);CBB[e]=u.buffer;D.b='';}
    const X=CBB[e],T=D.T[K.k],[o,n,m]=T.q[q],H=T.he[1],P=Array.from(new Int16Array(X,o,n*3),v=>v/6000),U=Array.from(new Uint16Array(X,o+n*6,n*2),v=>v/65535),N=Array.from(new Int8Array(X,o+n*10,n*3),v=>v/127),F=new Uint8Array(X,o+n*13,n),I=Array.from(new Uint16Array(X,o+n*14,m*3)),C=[],y0=K.H?H-K.H:0;for(let i=0;i<n;i++){const c=F[i]===1&&K.d||K.c;C.push(c[0],c[1],c[2]);if(y0)P[i*3+1]+=y0;}
    // 足す物。uv は単色のます（0 黒 1 樹脂 2 塗装 3 めっき 4 行灯 5 赤い灯り 6 赤い帯 7 白）か、文字の札 [u0,v0,u1,v1]。高さは地面から
    const g0=-(K.H||H),qd=(a,b,c,d,nn,uv,cc)=>{const e=P.length/3,w=typeof uv==='number'?CBD.F[uv]:null,t=w?[w,w,w,w]:[[uv[0],uv[3]],[uv[2],uv[3]],[uv[2],uv[1]],[uv[0],uv[1]]];for(const [p,k] of [[a,0],[b,1],[c,2],[d,3]]){P.push(p[0],p[1]+g0,p[2]);N.push(...nn);U.push(...t[k]);C.push(...(cc||K.c));}I.push(e,e+1,e+2,e,e+2,e+3);},
      bx=(x0,y0,z0,x1,y1,z1,uv,cc,fr)=>{qd([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],fr||uv,cc);qd([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],fr||uv,cc);qd([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],uv,cc);qd([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],uv,cc);qd([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],uv,cc);};
    if(type==='taxi'){const y=K.k==='mini'?1.825:1.435,z=K.k==='mini'?.30:-.25;bx(-.17,y,z-.06,.17,y+.03,z+.06,0);bx(-.16,y+.03,z-.05,.16,y+.13,z+.05,4,null,CBD.W[2]);}
    if(type==='police'){const y=1.44,z=-.30;bx(-.56,y,z-.12,.56,y+.035,z+.12,0);bx(-.54,y+.035,z-.10,-.13,y+.13,z+.10,5);bx(.13,y+.035,z-.10,.54,y+.13,z+.10,5);bx(-.13,y+.035,z-.09,.13,y+.12,z+.09,7);
      if(q<2)for(const s of [1,-1]){const x=s*.8925,a=[x,.695,s*.42+.05],b=[x,.695,-s*.42+.05];qd(a,b,[s*.878,.845,b[2]],[s*.878,.845,a[2]],[s,.05,0],CBD.W[0]);}}
    if(type==='ambu'){const Y0=1.90,Y1=2.27,X0=.745,X1=.66,Z=[1.16,.50,-1.98,-2.10],w=7; // 高い屋根。前は斜め、角は丸く見える向きにする
      for(const s of [1,-1]){const n=[s*.93,.36,0],P4=[[s*X0,Y0,Z[0]],[s*X0,Y0,Z[3]],[s*X1,Y1,Z[2]],[s*X1,Y1,Z[1]]];s>0?qd(P4[0],P4[1],P4[2],P4[3],n,w):qd(P4[1],P4[0],P4[3],P4[2],n,w);}
      qd([-X0,Y0,Z[0]],[X0,Y0,Z[0]],[X1,Y1,Z[1]],[-X1,Y1,Z[1]],[0,.80,.60],w);qd([X0,Y0,Z[3]],[-X0,Y0,Z[3]],[-X1,Y1,Z[2]],[X1,Y1,Z[2]],[0,.25,-.97],w);qd([-X1,Y1,Z[1]],[X1,Y1,Z[1]],[X1,Y1,Z[2]],[-X1,Y1,Z[2]],[0,1,0],w);
      bx(-.60,2.20,.40,.60,2.25,.74,0);bx(-.58,2.25,.43,-.10,2.37,.71,5);bx(.10,2.25,.43,.58,2.37,.71,5);bx(-.10,2.25,.45,.10,2.35,.69,7);for(const s of [1,-1])bx(s>0?.34:-.60,2.08,-2.14,s>0?.60:-.34,2.19,-2.02,5);
      for(const s of [1,-1]){const x=s*.868,z=[1.52,-2.02];qd([x,.86,s>0?z[0]:z[1]],[x,.86,s>0?z[1]:z[0]],[x,.95,s>0?z[1]:z[0]],[x,.95,s>0?z[0]:z[1]],[s,0,0],6);if(q<2)qd([s*.860,.50,s*.55-.8],[s*.860,.50,-s*.55-.8],[s*.862,.72,-s*.55-.8],[s*.862,.72,s*.55-.8],[s,0,0],CBD.W[1]);}}
    const geo=new THREE.BufferGeometry(),f=(k,a,z)=>geo.setAttribute(k,new THREE.Float32BufferAttribute(a,z));f('position',P,3);f('normal',N,3);f('uv',U,2);f('color',C,3);geo.setIndex(I);geo.computeBoundingSphere();if(!q)geo.userData.prof=atProf(type+K.k,P,I,[T.he[0],K.H||H,T.he[2]]);return {geo,he:[T.he[0],K.H||H,T.he[2]],mass:CBW[type],mat:cbMat(e)};}
  RP.car=(type,pi,q)=>cbCar(type,pi,q||0); // q は細かさ。0 近く、1 は 11m から、2 は 32m から（VR は 15m と 44m）
  RP.carN={hatch:6,mini:5,suv:5,hiace:3,ambu:1,police:1,taxi:4,ktruck:3,dump:3,mixer:2}; // 色ちがいの数（ない車種は 10）
  // 町ごとの、車体に映る建物の高さ（スマホ）
  RP.carSky=()=>{CBS.value={city:.40,highrise:.62,suburb:.15,port:.20}[MAPTYPE]||0;};
  // 車の下の暗さ：近くの車を 1 回の描画でまとめて描く。止まっていて、横に倒れていない車だけ（空からの光が届かない所。日ざしの影とは別）
  let CBF=null;RP.carFloorM=()=>CBF&&CBF.im; // VR の出撃前の用意（vwmOn）で使う
  RP.carFloor=(L,c,dt)=>{const N=64;if(!CBF){const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,
      vertexShader:'varying vec4 v;void main(){vec2 s=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));v=vec4(position.xz*s,s*.5-.55);vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying vec4 v;void main(){vec2 q=abs(v.xy)-v.zw;float d=length(max(q,0.))+min(max(q.x,q.y),0.);gl_FragColor=vec4(0.,0.,0.,.82*pow(1.-smoothstep(-.42,.52,d),1.6));}'}),N);
      im.frustumCulled=false;im.matrixAutoUpdate=false;im.renderOrder=5;im.count=0;im.raycast=()=>{};CBF={im,t:0,mv:false,m:new THREE.Matrix4(),s:new THREE.Vector3(),p:new THREE.Vector3(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ')};}
    const F=CBF,im=F.im;if(im.parent!==scene)scene.add(im);if((F.t-=dt)>0&&!F.mv)return;F.t=.2;F.mv=false;let n=0;const A=im.instanceMatrix.array;
    for(let i=0;i<L.length&&n<N;i++){const p=L[i];if(p.kind!=='car'||!p.mesh.visible)continue;const m=p.mesh,o=m.position,dx=o.x-c.x,dz=o.z-c.z,d=dx*dx+dz*dz;if(d>4900)continue;const q=m.quaternion;if(q.x*q.x+q.z*q.z>.004)continue; // 7 度より傾いた車には付けない
      const b=p.body;if(b&&b.sleepState!==2){F.mv=true;if(Math.abs(b.velocity.y)>.6)continue;}F.s.set(p.he.x*2+1.1,1,p.he.z*2+1.1);F.p.set(o.x,o.y-p.he.y+.03,o.z);F.m.compose(F.p,q,F.s);F.m.toArray(A,n++*16);}
    im.count=n;im.visible=n>0;im.instanceMatrix.updateRange.count=n*16;im.instanceMatrix.needsUpdate=n>0;};
  // 爆発して焼けた車：塗装はすすとさびのまだら、窓は抜けて黒い
  RP.burnt=mt=>{if(CBU.includes(mt))return mt;const e=CBM.indexOf(mt);if(e<0||!mt)return null;if(CBU[e])return CBU[e];const m=CBU[e]=new THREE.MeshStandardMaterial({map:mt.map,roughness:.94,metalness:0});m.onBeforeCompile=sh=>{sh.uniforms.cbK=mt.userData.K;
      sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 cbP;\nvoid main() {cbP=position;');
      sh.fragmentShader=sh.fragmentShader.replace('void main() {',`uniform sampler2D cbK;varying vec3 cbP;
float cbh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float cbn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(cbh(i),cbh(i+vec3(1,0,0)),f.x),mix(cbh(i+vec3(0,1,0)),cbh(i+vec3(1,1,0)),f.x),f.y),mix(mix(cbh(i+vec3(0,0,1)),cbh(i+vec3(1,0,1)),f.x),mix(cbh(i+vec3(0,1,1)),cbh(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main() {`).replace('#include <map_fragment>',`vec2 cbM=texture2D(cbK,vUv).rg;vec3 cbA=mapTexelToLinear(texture2D(map,vUv)).rgb;float n1=cbn(cbP*2.1+3.),n2=cbn(cbP*7.3),n3=cbn(cbP*vec3(17.,5.,17.));
 vec3 cbC=mix(vec3(.026,.024,.023),vec3(.120,.056,.030),smoothstep(.44,.80,n1*.66+n2*.34)*.9);cbC=mix(cbC,vec3(.20,.185,.17),smoothstep(.50,.95,n2*.45+n3*.35+n1*.2)*.6);diffuseColor.rgb=cbC*cbM.r+cbA*(cbM.g>.5?.05:.35);`);};
    m.customProgramCacheKey=()=>'carburnt';return m;};
