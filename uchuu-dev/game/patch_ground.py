# スマホと PC の、足もとの地面（part_ground.js）
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_ground.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("function setWeather(name){\n","function setWeather(name){\n  if(GRIDMAP[MAPTYPE]&&groundMesh){gdMat(groundMesh.material);for(const m of [ART_M,INT_M,INT_B,lawnMat])gdMat(m);if(ART_M)for(const o of worldGroup.children)if(o.isMesh&&o.material.map&&o.material.map.image===ART_M.map.image)gdMat(o.material);}\n")
r("const T=PITCH,S=QUEST?2048:HQN?1024:512,k=S/T","const T=PITCH,S=QUEST?2048:1024,k=S/T")
r("const g=TERR.on?terrPlane(size):holedPlane(sx||size,size,ox);","const g=TERR.on?terrPlane(size):gdCut(holedPlane(sx||size,size,ox),40);")
r("{const g=new THREE.PlaneGeometry(RW,L);g.rotateX(-Math.PI/2);const m=shade(new THREE.Mesh(g,ART_M),false,true);","{let g=new THREE.PlaneGeometry(RW,L);g.rotateX(-Math.PI/2);g=gdCut(g,24);const m=shade(new THREE.Mesh(g,ART_M),false,true);")
r("const g=new THREE.ShapeGeometry(sh);const uv=g.attributes.uv,ps=g.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,(-ps.getY(q)-zR)/RW,(ps.getX(q)-z0)/PITCH);g.rotateX(-Math.PI/2);","let g=new THREE.ShapeGeometry(sh);const uv=g.attributes.uv,ps=g.attributes.position;for(let q=0;q<uv.count;q++)uv.setXY(q,(-ps.getY(q)-zR)/RW,(ps.getX(q)-z0)/PITCH);g.rotateX(-Math.PI/2);g=gdCut(g,24);")
r("  b.ty=type;b.sp=shopOK;b.helo=helo;","  b.ty=type;b.sp=shopOK;b.fr=REALB.front;b.helo=helo;")
# 影の計算を軽くする（見た目は同じ）：1 画素で影の絵を 16 回読む所を、点の番号で直接読んで、足し方を 1 つの式にまとめる。太陽に背を向けた面は、光が当たらないので影を調べない
r("const REALFOGU={","""function shLite(C){const a=C.shadowmap_pars_fragment,i=a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(i>0)C.shadowmap_pars_fragment=a.slice(0,i)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT ) && __VERSION__ >= 300
 vec2 g=shadowCoord.xy*shadowMapSize+.5,f=fract(g);ivec2 p=ivec2(g)-2,m=ivec2(shadowMapSize)-1;vec4 wx=vec4(1.-f.x,1.,1.,f.x),wy=vec4(1.-f.y,1.,1.,f.y),z=vec4(shadowCoord.z);
 #define SHT(x,y) unpackRGBAToDepth(texelFetch(shadowMap,clamp(p+ivec2(x,y),ivec2(0),m),0))
 #define SHR(y) dot(wx,step(z,vec4(SHT(0,y),SHT(1,y),SHT(2,y),SHT(3,y))))
 shadow=dot(wy,vec4(SHR(0),SHR(1),SHR(2),SHR(3)))/9.;
`+a.slice(i);
 C.lights_fragment_begin=C.lights_fragment_begin.replace('all( bvec2( directLight.visible, receiveShadow ) ) ? getShadow( directionalShadowMap','( directLight.visible && receiveShadow && dot( geometry.normal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap');}
const REALFOGU={""")
r("const REALFOGU={","const GLT=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat),GLP={x:0,y:0,z:0,w:0},GLQ={x:.5,y:.5};GLT.magFilter=GLT.minFilter=THREE.LinearFilter;GLT.isTexture=false; // isTexture を消しておくと、材質ごとの値の写しで複製されず、全部の材質が同じ絵を見る\nconst REALFOGU={gLt:{value:GLT},gLp:{value:GLP},gLq:{value:GLQ},")
r("  C.fog_pars_vertex='#ifdef USE_FOG\\n varying float fogDepth;","  C.lights_fragment_begin+='\\n#if defined( RE_IndirectDiffuse ) && defined( USE_FOG ) && defined( VRGL )\\nif(vFogW.y<gLp.w){vec2 gl=texture2D(gLt,vFogW.xz*.001953125+gLq).rg;gl*=gl;irradiance+=gLp.z*clamp((gLp.w-vFogW.y)*.22,0.,1.)*vec3(.62,.72,1.)+(gLp.x*1.4*gl.r*clamp((gLp.w-vFogW.y)*.45,0.,1.)*vec3(1.,.71,.39)+gLp.y*gl.g*clamp((3.8-vFogW.y)*.6,0.,1.)*vec3(1.,.93,.82))*clamp(dot(normal,viewMatrix[1].xyz)*.5+.55,0.,1.);}\\n#endif\\n';\n  if(!QUEST)shLite(C);\n  C.fog_pars_vertex='#ifdef USE_FOG\\n varying float fogDepth;")
r("C.fog_pars_fragment='#ifdef USE_FOG\\n uniform vec3 fogColor;","C.fog_pars_fragment='#ifdef USE_FOG\\n uniform sampler2D gLt;uniform vec4 gLp;uniform vec2 gLq;uniform vec3 fogColor;")
r("if(poolMesh)poolMesh.visible=w.pools&&!VR.on;","{const gl=glOn(w);renderer.vrGl=gl;if(poolMesh)poolMesh.visible=w.pools&&!VR.on&&!gl;}")
r("  if(it.pool!=null&&poolMesh){","  glOff(it);if(it.pool!=null&&poolMesh){")
r("const yg=new THREE.PlaneGeometry(yw,yd);yg.rotateX(-Math.PI/2);","let yg=new THREE.PlaneGeometry(yw,yd);yg.rotateX(-Math.PI/2);yg=gdCut(yg,24);")
r("roughness:.92,color:0xa8a6a2,envMapIntensity:.45})),false,true);","roughness:.92,color:0xa8a6a2,envMapIntensity:.45})),false,true);gdMat(ym.material,1);")
r("const lm=shade(new THREE.Mesh(g,mkMat({map:gm,color:0xd9d3c4,roughness:1})),false,true);","const lm=shade(new THREE.Mesh(g,mkMat({map:gm,color:0xd9d3c4,roughness:1})),false,true);gdMat(lm.material,2);")
# 学校の校庭：白線の入った絵と、ゴールや鉄棒など（part_yard.js の schTex、schAdd）
r("const fd=shade(new THREE.Mesh(g,mkMat({color:0xb9a98a,roughness:1})),false,true);","const fd=shade(new THREE.Mesh(g,mkMat({map:schTex(),roughness:1})),false,true);gdMat(fd.material,3);schAdd(cx,z0);")
r("for(const dx of [-10,10]){const p=new THREE.Mesh(new THREE.BoxGeometry(.15,3.5,.15),white);p.position.set(cx+dx,1.75,z0+30);worldGroup.add(p);}","")
r("const m=shade(new THREE.Mesh(g,PARKMAT()),false,true);m.position.set(cx,.035,cz);","const m=shade(new THREE.Mesh(g,PARKMAT()),false,true);gdMat(m.material);m.position.set(cx,.035,cz);")
# 住宅地の庭：はっきりした楕円のまだらが迷彩のように見えていたので、小さな点を集めて、ふちをぼかす（Quest は 2 つめだけ前からこの描き方）
r("""    for(let i=0;i<40;i++){x.fillStyle=`rgba(${90+RND$()*30|0},${86+RND$()*24|0},${52+RND$()*16|0},${rand(.15,.3)})`;x.beginPath();x.ellipse((BS+rand(0,32))*k,(BS+rand(0,32))*k,rand(1,5)*k,rand(.8,3)*k,rand(0,3),0,7);x.fill();}
""","""    for(let i=0;i<34;i++){const X=(BS+rand(0,32))*k,Y=(BS+rand(0,32))*k,W_=rand(1.4,5.5)*k,H_=rand(1,3.6)*k,A_=rand(0,3),ca=Math.cos(A_),sa=Math.sin(A_),c=`${88+RND$()*30|0},${86+RND$()*24|0},${48+RND$()*16|0}`;for(let q=0;q<90;q++){const u=RND$()*6.283,s=Math.pow(RND$(),.7)*1.3,p=Math.cos(u)*W_*s,z=Math.sin(u)*H_*s;x.fillStyle=`rgba(${c},${.09*clamp(1.35-s,.1,1)})`;x.beginPath();x.ellipse(X+p*ca-z*sa,Y+p*sa+z*ca,rand(.25,.8)*k,rand(.2,.6)*k,RND$()*3,0,7);x.fill();}}
""")
r("for(let i=0;i<26;i++){if(QUEST){const br=RND$()<.6","for(let i=0;i<26;i++){if(1){const br=RND$()<.6")

# 住宅地の地面の絵：区画のまん中を横切っていた、都市の歩道の板と白いふち（54〜56m）を芝にする。芝の上の四角いコンクリートは、庭（part_yard.js）と重なるのでやめる
r("const VZ=sub?BS:RW;verge(0,0,VZ*k,S);verge(0,0,S,VZ*k);","const VZ=sub?BS:RW;verge(0,0,VZ*k+1,S);verge(0,0,S,VZ*k+1);if(sub){verge((T-2)*k,0,2*k,S);verge(0,(T-2)*k,S,2*k);}")
r("x.fillStyle='rgba(160,155,140,.8)';for(const a of [4.5,20.5])for(const b of [.6,30.4]){","if(0)for(const a of [4.5,20.5])for(const b of [.6,30.4]){")
# 住宅地の通りの絵の直し：タイヤの跡が道の外（歩道と芝）に出ていた。区画のふちに 1 画素の白い線が残っていた。区画の芝と、道ばたの芝の色をそろえる
r("asphalt(x,s*k,0,(e-s)*k,S,S,k,[8.25,11.75]);asphalt(x,0,s*k,S,(e-s)*k,S,k,[8.25,11.75],true);","asphalt(x,s*k,0,(e-s)*k,S,S,k,[1.75,5.25]);asphalt(x,0,s*k,S,(e-s)*k,S,k,[1.75,5.25],true);")
r("x.fillStyle='#4a5432';x.fillRect(BS*k,BS*k,(E-BS)*k,(E-BS)*k);","x.fillStyle='#45552c';x.fillRect(BS*k-3,BS*k-3,(E-BS)*k+6,(E-BS)*k+6);")
# 学校の 1 階に喫茶店が入っていた。店を入れない
r("||RND$()<.45)&&RND$()<.8;\n","||RND$()<.45)&&RND$()<.8&&!REALB.noShop;\n")
r("else if(k==='school'){addBuilding(cx,z0+6,30,10,11,'concrete');","else if(k==='school'){REALB.noShop=true;addBuilding(cx,z0+6,30,10,11,'concrete');REALB.noShop=false;")
