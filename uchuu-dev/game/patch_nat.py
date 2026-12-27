# 森・渓谷の中（part_nat.js）
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_nat.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
# 岩：角ばった形にし、新しい絵を 3 方向から貼る
r("const planes=[];const np=3+Math.floor(rnd()*4);for(let k=0;k<np;k++){const a=rnd()*6.283,e=(rnd()-.35)*1.2;planes.push([Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),.62+rnd()*.25]);}","const planes=[];const np=9+Math.floor(rnd()*5);for(let k=0;k<np;k++){const a=k/np*6.283*1.62+rnd()*1.1,e=(rnd()-.3)*1.7;planes.push([Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),.60+rnd()*.22]);}")
r("if(t>d){const c=(t-d)*.92;x-=px*c;","if(t>d){const c=(t-d)*.97;x-=px*c;")
r("      if(y<-.42)y=-.42+(y+.42)*.15;\n      out[i]=x;","      {const q=1-Math.abs(fbm(x*2.3+oy,y*3.1+oz,z*2.3+ox,3)*2-1),e=1-.13*q*q*q*q;x*=e;y*=e;z*=e;}\n      if(y<-.42)y=-.42+(y+.42)*.15;\n      out[i]=x;")
r("const m=shade(new THREE.Mesh(g,rockMat(dark)),true,true);m.scale.set(sx,sy,sz);m.position.set(x,gy+sy*.38,z);m.rotation.y=rand(0,6);worldGroup.add(m);","const m=shade(new THREE.Mesh(g,nxMat(nxMoss())),true,true);m.scale.set(sx,sy,sz);m.position.set(x,gy+sy*.38,z);m.rotation.y=rand(0,6);nxAdd(m);")
r("const m=new THREE.Group();m.position.set(x,gy,z);m.rotation.y=rand(0,6);worldGroup.add(m);\n  {const sy=h/1.45,c=shade(new THREE.Mesh(NAT.rockProto(),cliffMat()),true,true)","const m=new THREE.Group();m.position.set(x,gy,z);m.rotation.y=rand(0,6);\n  {const sy=h/1.45,c=shade(new THREE.Mesh(NAT.rockProto(),nxMat(nxMoss())),true,true)")
r("q=shade(new THREE.Mesh(NAT.rockProto(),cliffMat()),true,true);q.scale.set(s*rand(.9,1.3)","q=shade(new THREE.Mesh(NAT.rockProto(),nxMat(nxMoss())),true,true);q.scale.set(s*rand(.9,1.3)")
r("q.rotation.y=rand(0,6);m.add(q);}}\n","q.rotation.y=rand(0,6);m.add(q);}}\n  nxAdd(m);\n")
# 針葉樹：幹の先を細くし、てっぺんにも葉を付ける（先が切り株のように見えていた）
r("tube(tp,tp.map((_,i)=>sp.r*(1-i/7*.55)*(i===0?1.25:1)),9,bark);","tube(tp,tp.map((_,i)=>sp.r*(1-i/7*(sp.cone?.93:.55))*(i===0?1.25:1)),9,bark);")
r("    const g=new THREE.BufferGeometry();\n    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));\n","""    if(sp.cone){const t=tp[7];for(let k=0;k<3;k++){const a=k*1.0472,cx=Math.cos(a)*.62,cz=Math.sin(a)*.62,u0=(k&1)*.5,v0=(k>>1)*.5,n=new V3(-Math.sin(a)*.35,.9,Math.cos(a)*.35),c=[lc[0]*.98,lc[1]*.98,lc[2]*.98],y0=t.y-1.9,y1=t.y+1.05;
      const q=[[-1,y0,0,0],[1,y0,0,.5],[1,y1,.5,.5],[-1,y1,.5,0]].map(([s,y,u,v])=>add(new V3(t.x+cx*s,y,t.z+cz*s),n,[u0+u,v0+v],c));IL.push(q[0],q[1],q[2],q[0],q[2],q[3]);}}
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
""")
# 地面：前の草や砂利の絵のかわりに、落ち葉・草・川原の石・土の道を重ねて描く
r("groundMesh=shade(new THREE.Mesh(g,mkMat({map:t,normalMap:nrm(t,ns),roughness:rough,metalness:0,envMapIntensity:.6})),false,true);groundMesh.position.x=ox;worldGroup.add(groundMesh);if(type==='gorge')gorgeGrass(groundMesh.material);","NXG.on=false;groundMesh=shade(new THREE.Mesh(g,type==='forest'||type==='gorge'?nxGround():mkMat({map:t,normalMap:nrm(t,ns),roughness:rough,metalness:0,envMapIntensity:.6})),false,true);groundMesh.position.x=ox;worldGroup.add(groundMesh);")
r("  else if(type==='forest'){t=GT.forest||(GT.forest=grassTex());size=2*(MAP+60);t.repeat.set(size/10,size/10);}\n  else if(type==='gorge'){t=GT.gorge||(GT.gorge=gravelTex());size=2*(MAP+60);t.repeat.set(size/14,size/14);ns=3;}","  else if(type==='forest'||type==='gorge')size=2*(MAP+60);")
r("if(!GT.gorge)GT.gorge=gravelTex();","")
r("if(!GT.forest)GT.forest=grassTex();","")
# 針葉樹の枝の絵を、枝先が外を向く形に描き直す
r("      x.restore();}\n    const t=tex(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;return t;}","      if(kind===2)nxBough(x,ox,oy,Q,t);x.restore();}\n    const t=tex(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;return t;}")
r("  // dirt trail loop centred 7 m inside the boundary\n  trailLoop();\n","")
r("depthWrite:false,side:THREE.DoubleSide}));wet.receiveShadow=HQ;worldGroup.add(wet);","depthWrite:false,side:THREE.DoubleSide}));")
# 川：岸の描き方。草とやぶは、水の中に置かない
r("riv.material.roughness=.08;","riv.material.roughness=.08;nxRiver(riv.material);")
r("if(RND$()<.35)x=riverX(z)+(RND$()<.5?-1:1)*rand(10,16);","if(RND$()<.35)x=riverX(z)+(RND$()<.5?-1:1)*rand(10,16);x=nxOff(x,z);")
r("(RND$()<.5?-1:1)*rand(9,18):rand(-MAP,MAP),z];}","(RND$()<.5?-1:1)*rand(10.5,18):nxOff(rand(-MAP,MAP),z),z];}")
# 草の株：裏の面が真っ黒だった
r("tuftMat=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),alphaTest:.5,side:THREE.DoubleSide,roughness:.92,metalness:0});}","tuftMat=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),alphaTest:.5,side:THREE.DoubleSide,roughness:.92,metalness:0});tuftMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;');};tuftMat.customProgramCacheKey=()=>'nxtuft';}")
# 置く順：木を全部置いてから。落ち葉は、切り開いたあとの木に合わせる
r("  rs(507);forestLitter();\n","  nxForest();\n")
r("return [RND$()<.3?riverX(z)+(RND$()<.5?-1:1)*rand(10.5,18):nxOff(rand(-MAP,MAP),z),z];});\n  trailLoop();\n","return [RND$()<.3?riverX(z)+(RND$()<.5?-1:1)*rand(10.5,18):nxOff(rand(-MAP,MAP),z),z];});\n  nxGorge();\n")
r("  rsEnd();twMerge();farBuild(type);\n","  rsEnd();if(NXG.on)nxSplat();nxFlush();twMerge();farBuild(type);\n")
