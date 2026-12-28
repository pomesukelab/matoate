# 木の葉と枝ぶり（part_leaf.js）を、写実版の木（TREEX）と置きかえる
r("const TREEX=(()=>{",open('part_leaf.js',encoding='utf-8').read()+"const TREEX=(()=>{")
r("const LT=[leafAtlas(0),leafAtlas(1),leafAtlas(2)],BT=barkTex()","const LT=[lfTex('a',4),null,lfTex('b',2)],BT=barkTex()")
r("const LM=[leafMatOf(0),leafMatOf(1),leafMatOf(2)];","LT[1]=LT[0];LT[3]=lfTex('c',4);const LM=[leafMatOf(0),null,leafMatOf(2),leafMatOf(3)];LM[1]=LM[0];")
i=s.index("T.def=(name,he,mass)=>{const sp=SP[name];const g=build(sp);");j=s.index("const hr=Math.max(.2,sp.r*1.6);",i)
s=s[:i]+"T.def=(name,he,mass)=>{const sp=SP[name],g=lfTree(name,sp,HQN?1:0),lo=lfTree(name,sp,2),lo2=QUEST||VR.on?lfTree(name,sp,3):null,sg=lfTree(name,sp,4);for(const q of [g,lo,lo2,sg])if(q)q.userData.keep=true;const ctr=g.clone();ctr.translate(0,-he[1],0);ctr.userData.keep=true;\n    "+s[j:]
r("base:g,baseLo:lo,baseLo2:lo2,","base:g,baseLo:lo,baseLo2:lo2,baseSh:sg,")
r("{vec2 tsz=vec2(textureSize(map,0));vec2 dx=dFdx(vUv*tsz),dy=dFdy(vUv*tsz);float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor.a*=1.+lod*.28;}","")
r("fragmentShader.replace('#include <alphatest_fragment>',`","fragmentShader.replace('#include <alphatest_fragment>',`\n#ifdef STANDARD\n {vec3 gn=cross(dFdx(vViewPosition),dFdy(vViewPosition));float gf=dot(gn,vViewPosition);gf=gf*gf/max(dot(gn,gn)*dot(vViewPosition,vViewPosition),1e-12);diffuseColor.a*=smoothstep(.012,.12,gf);}\n#endif\n")
r("roughness:i===2?.82:.66,metalness:0});\n    m.onBeforeCompile=foliage;","roughness:.92,metalness:0,envMapIntensity:.5});\n    m.onBeforeCompile=foliage;")
# 影：葉の札は、自分の木の外がわの葉には影を落とさない（日の側へ少しずらして調べる）。ずらさないと、まだらな影が出る
r("sh.uniforms.realTime=windU;sh.uniforms.realSunCol=sunCU;\n    sh.vertexShader='uniform vec4 realTime;\\n'+sh.vertexShader.replace(","sh.uniforms.realTime=windU;sh.uniforms.realSunCol=sunCU;\n    sh.vertexShader='uniform vec4 realTime;uniform vec3 realSunDirF;\\n'+sh.vertexShader.replace('#include <shadowmap_vertex>','#ifdef USE_SHADOWMAP\\n vec4 lfW=worldPosition;worldPosition.xyz+=realSunDirF*.75;\\n#endif\\n#include <shadowmap_vertex>\\n#ifdef USE_SHADOWMAP\\n worldPosition=lfW;\\n#endif').replace(")
# 光：札の表と裏で向きを変えない（変えると、紙を並べたように明るい札と暗い札がまざる）。木の奥の葉は暗く、日や空を背にした葉は、透けた光で黄緑に光る
i=s.index("replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n {vec3 ld=normalize((viewMatrix*vec4(realSunDirF,0.)).xyz);float bk=");j=s.index("sh.uniforms.realSunDirF=sunU;",i)
s=s[:i]+"""replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),geometryNormal=normal,lfV=normalize(vViewPosition);float lfN=dot(normal,lfV);diffuseColor.rgb*=mix(.62,1.,smoothstep(-.55,.25,lfN));')
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float a=max(-dot(lfV,normalize((viewMatrix*vec4(realSunDirF,0.)).xyz)),0.),b=max(-dot(lfV,viewMatrix[1].xyz),0.),e=1.-.6*abs(lfN);a*=a;a*=a;totalEmissiveRadiance+=diffuseColor.rgb*(diffuseColor.r>diffuseColor.g?vec3(.97,.90,.96):vec3(1.,1.2,.5))*realSunCol*((a*.9+b*.16)*e);}`)
 .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\\nreflectedLight.directSpecular*=.12;reflectedLight.indirectSpecular*=.5;');
    sh.fragmentShader='uniform vec3 realSunDirF;\\n'+sh.fragmentShader;"""+s[j:]

# ---- 低い草木
def cut(a,b,t):   # a から b の手前までを t に置きかえる
    global s
    i=s.index(a);j=s.index(b,i);assert s.count(a)==1,a;s=s[:i]+t+s[j:]
# 街の生け垣（中の箱と葉の札）。遠くの形は、前と同じ hedgeLo が 3 枚に 1 枚へ間引く
cut("    const hg=Q$(()=>{const inner=merge(","    const im=new THREE.InstancedMesh(hg,[hedgeMat,TREEX.leafMats[0]],hedges.length);","    const hg=lfHedge(3.9,.98,.72,HQN?96:58,5);\n")
r("new THREE.InstancedMesh(hg,[hedgeMat,TREEX.leafMats[0]],hedges.length)","new THREE.InstancedMesh(hg,[hedgeMat,TREEX.leafMats[3]],hedges.length)")
cut("  {const P_=[],N_=[],C_=[],U_=[],I_=[];let o=0;const quad=(a,b,c,d,n,col,uv)=>","    BK.hedgeW={name:'hedgeW',","  {const g=lfHedge(4,1.06,.60,HQN?92:56,9),nIn=g.groups[0].count;g.userData.keep=true;const ctr=g.clone();ctr.translate(0,-.55,0);ctr.userData.keep=true;\n")
r("he:[2,.55,.3],mass:2,mat:[hedgeMat,TREEX.leafMats[0]]","he:[2,.55,.3],mass:2,mat:[hedgeMat,TREEX.leafMats[3]]")
# 森と渓谷の低い木、しだ
cut("  N.bush=(R,col,n)=>{","  // ---- fern: a rosette","  N.bush=(R,sasa)=>lfBush(R,sasa);\n")
cut("  N.fern=(R,n)=>{","  return N;})();\nfunction addRock","  N.fern=(R,n)=>lfFern(R,n);\n")
r("NAT.bush(1.15,[.4,.54,.27],130),TREEX.leafMats[0],n)","NAT.bush(1.15),TREEX.leafMats[3],n)")
r("NAT.bush(1.05,[.44,.53,.28],120),TREEX.leafMats[0],n)","NAT.bush(1.05),TREEX.leafMats[3],n)")
r("const fg=NAT.fern(1.7,9),n=HQN?900:300;const fm_=new THREE.MeshStandardMaterial({map:TREEX.leafMats[0].map,alphaTest:.45,side:THREE.DoubleSide,vertexColors:true,roughness:.75,metalness:0});","const fg=NAT.fern(1.35,8),n=HQN?900:300,fm_=TREEX.leafMats[3];")
# 草の株
cut("  if(!tuftMat){const [c,x]=cv(128,128);","  const im=new THREE.InstancedMesh(gg,tuftMat,n);","  tuftMat=TREEX.leafMats[3];const gg=lfTuft('grass',1.15,.98,2);\n")
# VR：前の鮮やかな葉に合わせて色を落としていたのをやめる。影は、日の側へずらして調べる
r("diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.74)*vec3(1.04,.94,.9)*mix(.32,.70,smoothstep(-.7,.8,ly));}","diffuseColor.rgb*=mix(.66,1.12,smoothstep(-.7,.8,ly));}")
r("sh.fragmentShader='uniform vec3 realSunDirF;\\n'+sh.fragmentShader;","sh.fragmentShader='uniform vec3 realSunDirF;\\n#define VRSH (vrSun*4.)\\n#define VRLF .13\\n'+sh.fragmentShader;")
