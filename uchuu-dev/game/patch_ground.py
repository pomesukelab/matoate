# スマホと PC の、足もとの地面（part_ground.js）
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_ground.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("function setWeather(name){\n","function setWeather(name){\n  if(GRIDMAP[MAPTYPE]&&groundMesh){gdMat(groundMesh.material);for(const m of [ART_M,INT_M,INT_B,lawnMat])gdMat(m);}\n")
r("const T=PITCH,S=QUEST?2048:HQN?1024:512,k=S/T","const T=PITCH,S=QUEST?2048:1024,k=S/T")
r("const g=TERR.on?terrPlane(size):holedPlane(sx||size,size,ox);","const g=TERR.on?terrPlane(size):gdCut(holedPlane(sx||size,size,ox),40);")
r("{const g=new THREE.PlaneGeometry(RW,L);g.rotateX(-Math.PI/2);const m=shade(new THREE.Mesh(g,ART_M),false,true);","{let g=new THREE.PlaneGeometry(RW,L);g.rotateX(-Math.PI/2);g=gdCut(g,24);const m=shade(new THREE.Mesh(g,ART_M),false,true);")
r("const g=new THREE.ShapeGeometry(sh);const uv=g.attributes.uv,ps=g.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,(-ps.getY(q)-zR)/RW,(ps.getX(q)-z0)/PITCH);g.rotateX(-Math.PI/2);","let g=new THREE.ShapeGeometry(sh);const uv=g.attributes.uv,ps=g.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,(-ps.getY(q)-zR)/RW,(ps.getX(q)-z0)/PITCH);g.rotateX(-Math.PI/2);g=gdCut(g,24);")
r("  b.ty=type;b.sp=shopOK;b.helo=helo;","  b.ty=type;b.sp=shopOK;b.fr=REALB.front;b.helo=helo;")
r("const REALFOGU={","const GLT=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat),GLP={x:0,y:0,z:0,w:0};GLT.magFilter=GLT.minFilter=THREE.LinearFilter;GLT.isTexture=false; // isTexture を消しておくと、材質ごとの値の写しで複製されず、全部の材質が同じ絵を見る\nconst REALFOGU={gLt:{value:GLT},gLp:{value:GLP},")
r("  C.fog_pars_vertex='#ifdef USE_FOG\\n varying float fogDepth;","  C.lights_fragment_begin+='\\n#if defined( RE_IndirectDiffuse ) && defined( USE_FOG )\\nif(gLp.w>0.&&vFogW.y<gLp.w){vec2 gl=texture2D(gLt,vFogW.xz*.001953125+.5).rg;gl*=gl;irradiance+=(gLp.x*1.4*gl.r*clamp((gLp.w-vFogW.y)*.45,0.,1.)*vec3(1.,.71,.39)+gLp.y*gl.g*clamp((3.8-vFogW.y)*.6,0.,1.)*vec3(1.,.93,.82))*clamp(dot(normal,viewMatrix[1].xyz)*.5+.55,0.,1.);}\\n#endif\\n';\n  C.fog_pars_vertex='#ifdef USE_FOG\\n varying float fogDepth;")
r("C.fog_pars_fragment='#ifdef USE_FOG\\n uniform vec3 fogColor;","C.fog_pars_fragment='#ifdef USE_FOG\\n uniform sampler2D gLt;uniform vec4 gLp;uniform vec3 fogColor;")
r("if(poolMesh)poolMesh.visible=w.pools&&!VR.on;","{const gl=glOn(w);if(poolMesh)poolMesh.visible=w.pools&&!VR.on&&!gl;}")
r("  if(it.pool!=null&&poolMesh){","  glOff(it);if(it.pool!=null&&poolMesh){")
r("const yg=new THREE.PlaneGeometry(yw,yd);yg.rotateX(-Math.PI/2);","let yg=new THREE.PlaneGeometry(yw,yd);yg.rotateX(-Math.PI/2);yg=gdCut(yg,24);")
r("roughness:.92,color:0xa8a6a2,envMapIntensity:.45})),false,true);","roughness:.92,color:0xa8a6a2,envMapIntensity:.45})),false,true);gdMat(ym.material,1);")
r("const lm=shade(new THREE.Mesh(g,mkMat({map:gm,color:0xd9d3c4,roughness:1})),false,true);","const lm=shade(new THREE.Mesh(g,mkMat({map:gm,color:0xd9d3c4,roughness:1})),false,true);gdMat(lm.material,2);")
r("const fd=shade(new THREE.Mesh(g,mkMat({color:0xb9a98a,roughness:1})),false,true);","const fd=shade(new THREE.Mesh(g,mkMat({color:0xb9a98a,roughness:1})),false,true);gdMat(fd.material,2);")
r("const m=shade(new THREE.Mesh(g,PARKMAT()),false,true);m.position.set(cx,.035,cz);","const m=shade(new THREE.Mesh(g,PARKMAT()),false,true);gdMat(m.material);m.position.set(cx,.035,cz);")
# 住宅地の庭：はっきりした楕円のまだらが迷彩のように見えていたので、小さな点を集めて、ふちをぼかす（Quest は 2 つめだけ前からこの描き方）
r("""    for(let i=0;i<40;i++){x.fillStyle=`rgba(${90+RND$()*30|0},${86+RND$()*24|0},${52+RND$()*16|0},${rand(.15,.3)})`;x.beginPath();x.ellipse((BS+rand(0,32))*k,(BS+rand(0,32))*k,rand(1,5)*k,rand(.8,3)*k,rand(0,3),0,7);x.fill();}
""","""    for(let i=0;i<34;i++){const X=(BS+rand(0,32))*k,Y=(BS+rand(0,32))*k,W_=rand(1.4,5.5)*k,H_=rand(1,3.6)*k,A_=rand(0,3),ca=Math.cos(A_),sa=Math.sin(A_),c=`${88+RND$()*30|0},${86+RND$()*24|0},${48+RND$()*16|0}`;for(let q=0;q<90;q++){const u=RND$()*6.283,s=Math.pow(RND$(),.7)*1.3,p=Math.cos(u)*W_*s,z=Math.sin(u)*H_*s;x.fillStyle=`rgba(${c},${.09*clamp(1.35-s,.1,1)})`;x.beginPath();x.ellipse(X+p*ca-z*sa,Y+p*sa+z*ca,rand(.25,.8)*k,rand(.2,.6)*k,RND$()*3,0,7);x.fill();}}
""")
r("for(let i=0;i<26;i++){if(QUEST){const br=RND$()<.6","for(let i=0;i<26;i++){if(1){const br=RND$()<.6")
