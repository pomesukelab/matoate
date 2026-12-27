# 街の看板と標識（part_sign.js）。part_sign.js は patch_far.py と同じ所（街を作る処理より前）に入れる
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_sign.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
# 建物：種類と、店があるかを覚える。ヘリポートを置く屋上には、水タンクと避雷針を置かない
r("  const RBm=LITE2?{mesh:null,col:new THREE.Color(.62,.6,.57)}:REALB.make(w,d,h,type,shopOK);","  const helo=sgHelo(cx,cz,w,d,h,type);REALB.helo=helo;const RBm=LITE2?{mesh:null,col:new THREE.Color(.62,.6,.57)}:REALB.make(w,d,h,type,shopOK);REALB.helo=false;")
r("  buildings.push(b);\n  if(VR.on||NET.seed!=null){b.vt=type;b.vs=shopOK;}","  b.ty=type;b.sp=shopOK;b.helo=helo;buildings.push(b);\n  if(VR.on||NET.seed!=null){b.vt=type;b.vs=shopOK;}")
r("    if(RND$()<.6&&w>7&&d>7){const x=rand(-hw+2.6,hw-2.6),z=rand(-hd+2.6,hd-2.6);\n","    if(RND$()<.6&&w>7&&d>7&&!RB.helo){const x=rand(-hw+2.6,hw-2.6),z=rand(-hd+2.6,hd-2.6);\n")
r("    if(h>22&&RND$()<.7){const x=rand(-hw+2,hw-2)","    if(h>22&&RND$()<.7&&!RB.helo){const x=rand(-hw+2,hw-2)")
# 街を作る順：建物が全部立ってから看板を付け、建物といっしょにまとめる
r("genCityEdge();batchBuildings();","genCityEdge();sgTown();sgStreet();batchBuildings();sgDone();")
r("[0,b=>[b.rb,...(b.stairs","[0,b=>[b.rb,b.sg,b.sgB,...(b.stairs")
r("[1,b=>[b.lm]]]){const grp","[1,b=>VR.on?[b.lm]:[b.lm,b.sgB]]]){const grp")
r("mm.castShadow=!lvl;mm.receiveShadow=true;grp.add(mm);","mm.castShadow=!lvl&&(mat!==SGM||!MOB);mm.receiveShadow=true;grp.add(mm);")
r("function unbatchB(b){","function unbatchB(b){sgFall(b);")
# 折れて飛ぶときの材質（並べて描く材質とは別の物を使う）
r("{geo:d.ctr,he:d.he,mass:d.mass*it.s*it.s},d.mat,it.x","{geo:d.ctr,he:d.he,mass:d.mass*it.s*it.s},d.smat||d.mat,it.x")
# 店の窓（スマホと PC）：ガラスの奥に、売り場の絵を 3 枚（手前、まん中、奥）重ねて、見る向きでずらす。絵は VR の shops.webp を縮めた物。
# 店の種類、閉まっているか、幅は aux に入れて渡す
r("      g.aux=[0,0,0,.94];fq(g,1,f,c0,c1,.3,H-1.05,-.32,[0,0,1,0,1,1,0,1]);","      g.aux=[(shopI%8+(((L*7.31+c0*3.17+shopI*1.7)%1)<.1?8:0)+.5)/256,(Math.min(255,Math.round((c1-c0)*10))+.5)/256,0,.94];fq(g,1,f,c0,c1,.3,H-1.05,-.32,[0,0,1,0,1,1,0,1]);")
r("    sh.uniforms.ia={value:IA};sh.uniforms.rNight=WU.night;\n","    sh.uniforms.ia={value:IA};sh.uniforms.rNight=WU.night;sh.uniforms.wSh=SGS;\n")
r("sh.fragmentShader='uniform sampler2D ia;uniform vec4 rNight;varying vec4 vAux;varying vec3 vWP2;varying vec3 vWN;varying vec2 vGU;\\n'+NOISE+sh.fragmentShader","sh.fragmentShader='uniform sampler2D ia,wSh;uniform vec4 rNight;varying vec4 vAux;varying vec3 vWP2;varying vec3 vWN;varying vec2 vGU;\\n'+NOISE+WNS+sh.fragmentShader")
r("frameM=max(step(gf.x,fw)+step(1.-fw,gf.x),step(gf.y,fw*.8)+step(1.-fw*.8,gf.y));frameM=min(frameM,1.);}\n","frameM=max(step(gf.x,fw)+step(1.-fw,gf.x),step(gf.y,fw*.8)+step(1.-fw*.8,gf.y));frameM=min(frameM,1.);}\n"
""" float wShut=0.,wPx=length(fwidth(vWP2))*.7;vec2 wX=vec2(0.);float wW=1.;
 if(vAux.w>.93){wW=floor(ax.y*256.)*.1;wX=vGU*vec2(wW,3.05);float n=max(1.,floor(wW/2.1+.5)),w=wW/n,b=min(min(abs(fract(wX.x/w+.5)-.5)*w,min(wX.y,3.05-wX.y)),abs(wX.y-2.25)+.012);frameM=clamp((.036-b)/wPx+.5,0.,1.);
  if(floor(ax.x*256.)>7.5){wShut=1.;frameM=0.;}}
 else if(vAux.z<.5&&vAux.w<.5){vec2 e=.5-abs(gf-.5);frameM=clamp((.034-min(min(e.x,e.y),abs(gf.x-.5)+.018))/max(fwidth(vGU.x),fwidth(vGU.y))+.5,0.,1.)*.92;}
""")
r("""  float blind=step(.82,rbH(gc+11.3));il*=1.-blind*.35;
""","""  float blind=step(.82,rbH(gc+11.3));il*=1.-blind*.35;
  // 壁の窓：カーテン（両側に寄せる、薄いレース、途中まで下ろす）
  if(vAux.z<.5&&vAux.w<.5){vec2 g=gf+rv/vz*.09;float r=rbH(ax*7.1+2.3),h1=rbH(ax*3.7+.4),h2=rbH(ax*5.9+1.1),cv=0.,ao=1.,ap=max(fwidth(vGU.x),.004);vec3 cc=vec3(.62,.60,.54);
   if(r<.40){cv=clamp(.5-(min(g.x,1.-g.x)-(.10+.19*h1))/ap,0.,1.);cc=h2<.4?vec3(.62,.57,.47):h2<.6?vec3(.30,.38,.48):h2<.8?vec3(.50,.33,.28):vec3(.38,.44,.33);ao=.78+.22*sin(g.x*52.);}
   else if(r<.54){cv=.8;cc=vec3(.72,.71,.68);ao=.9+.1*sin(g.x*47.);}
   else if(r<.70){cv=clamp((g.y-(.25+.55*h1))/ap+.5,0.,1.);cc=vec3(.64,.62,.56);ao=.8+.2*fract(g.y*18.);}
   il=mix(il,cc*ao*(day*.17+lit*vec3(1.05,.80,.52)),cv);}
""")
r("  totalEmissiveRadiance+=il*(1.-frameM)*(1.-vAux.w)*(vAux.z>1.5?.45:1.);}","  if(vAux.w>.93){if(wShut<.5){float fr=1.-vz;fr*=fr;fr*=fr;totalEmissiveRadiance+=wnShop(wX,wW,mod(floor(ax.x*256.),8.),vec3(dot(V,T),V.y,vz),wPx,length(vWP2-cameraPosition),rNight.x)*(1.-frameM)*(1.-fr);}}else\n  totalEmissiveRadiance+=il*(1.-frameM)*(1.-vAux.w)*(vAux.z>1.5?.45:1.);}")
r("diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.44),frameM);');\n  };\n  glassMat.customProgramCacheKey","diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.43,.44),frameM);\\n if(wShut>.5){float s=fract(wX.y/.085);diffuseColor.rgb=vec3(.40,.41,.40)*mix(.72+.28*smoothstep(0.,.35,s)*smoothstep(1.,.8,s),.9,clamp(wPx*20.,0.,1.));roughnessFactor=.5;metalnessFactor=.3;}');\n  };\n  glassMat.customProgramCacheKey")
# 夜の事務所の明かり：真っ白な板に見えないように、階と部屋の列ごとに明るさを変える
r("(vAux.z>.5?vec3(1.3,1.32,1.28)*(.85+.3*rbH(gc+7.7)):","(vAux.z>.5?vec3(1.18,1.14,1.02)*(.24+.62*rbH(vec2(gc.y*3.1+floor(gc.x/6.),ax.y*7.+2.))+.16*rbH(gc+7.7)):")
