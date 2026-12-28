# スマホと PC の窓の奥の部屋（part_room.js）。前の、部屋の絵を 1 枚ずらす計算を入れ替える。遠くのビルの窓明かりも、夜は明るさをおさえて、部屋ごとに色を変える
r("  const IA=(()=>{const S=1024,Q=256,[c,x]=cv(S,S);","  const IA=(()=>{const S=1024,Q=256,[c,x]=cv(4,4); // もう使わない絵。乱数を引く順番を変えないために、計算だけ残す")
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_room.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("sh.uniforms.ia={value:IA};","sh.uniforms.ia=WNR;")
r("+NOISE+WNS+sh.fragmentShader","+NOISE+WNS+WNRS+sh.fragmentShader")
i=s.index("  float vz=max(-dot(V,N),.12);vec2 rv=vec2(dot(V,T),dot(V,U)*.7);");j=s.index("  if(vAux.w>.93){if(wShut<.5){float fr=1.-vz;",i)
s=s[:i]+"""  float vz=max(-dot(V,N),.06),ds=length(vWP2-cameraPosition),day=1.-rNight.x,wa=dot(vWP2,T);vec3 il=vec3(0.);bool of=vAux.z>.5;
  // 窓 1 ますの大きさ（m）は、絵の場所と世界の場所の変わり方の比から出す
  vec2 gu=vec2(dFdx(vGU.x),dFdy(vGU.x)),gv=vec2(dFdx(vGU.y),dFdy(vGU.y));vec2 sz=vec2(dot(vec2(dFdx(wa),dFdy(wa)),gu)/max(dot(gu,gu),1e-12),dot(vec2(dFdx(vWP2.y),dFdy(vWP2.y)),gv)/max(dot(gv,gv),1e-12));
  if(vAux.w<.5){vec3 rd=vec3(dot(V,T)*sign(sz.x),V.y,vz);sz=abs(sz);float g=of?floor(vGU.x*.25):0.,ap=wPx*1.4+.002;vec2 X=vec2(vGU.x-g*4.,gf.y)*sz;wnLamp(of,ax+vec2(0.,gc.y*.37),g,rNight.x);
   vec3 fa=wLc*(wOn*(.30+.22*gf.y))+vec3(.33,.32,.30)*(day*.05);
   if(ds<46.)il=mix(wnRoom(X,sz,vAux.z,rd,wPx,ds,day),fa,smoothstep(34.,46.,ds));else il=fa;
   // カーテン（両側に寄せる、薄いレース、途中まで下ろす）と、事務所のブラインド
   vec2 q=X+rd.xy*(.10/rd.z);float cv=0.,ao=1.;vec3 cc;
   if(of){float r=rbH(wKr*3.3+.7);cc=vec3(.62,.63,.62);if(r<.58){cv=smoothstep(-ap,ap,q.y-sz.y*(.12+.8*rbH(wKr*5.1+.2)));ao=mix(.66+.42*fract(q.y*25.),.87,clamp(wPx*36.,0.,1.));}}
   else{float r=rbH(ax*7.1+2.3),h1=rbH(ax*3.7+.4),h2=rbH(ax*5.9+1.1),m=q.x/sz.x;cc=vec3(.62,.60,.54);
    if(r<.40){cv=clamp(.5-(min(m,1.-m)-(.10+.19*h1))*sz.x/ap,0.,1.);cc=h2<.4?vec3(.62,.57,.47):h2<.6?vec3(.30,.38,.48):h2<.8?vec3(.50,.33,.28):vec3(.38,.44,.33);ao=.78+.22*sin(m*52.);}
    else if(r<.54){cv=.8;cc=vec3(.72,.71,.68);ao=.9+.1*sin(m*47.);}
    else if(r<.70){cv=smoothstep(-ap,ap,q.y-sz.y*(.25+.55*h1));cc=vec3(.64,.62,.56);ao=.8+.2*fract(q.y*12.);}}
   il=mix(il,cc*ao*(day*.17+wLc*(wOn*.46)),cv);
   // 全面ガラスのビル：階の境目は、中の見えない暗い板
   if(vAux.z>1.5){float sp=smoothstep(-wPx,wPx,X.y-sz.y+.62)*(1.-frameM);il*=1.-sp;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.070,.085),sp);metalnessFactor=mix(metalnessFactor,.2,sp);roughnessFactor=mix(roughnessFactor,.24,sp);}}
"""+s[j:]
r("  totalEmissiveRadiance+=il*(1.-frameM)*(1.-vAux.w)*(vAux.z>1.5?.45:1.);}","  totalEmissiveRadiance+=il*((1.-frameM)*(1.-vAux.w)*(vAux.z>1.5?mix(1.,.55,day):1.));}")
r("function sgShopLoad(){if(SGS.ld||QUEST||VR.on)return;","function sgShopLoad(){wrLoad();if(SGS.ld||QUEST||VR.on)return;")
# 遠くのビル（part_bld.js）
r("totalEmissiveRadiance+=mix(vec3(.56,.44,.30)*(.6+.8*h),vec3(.50,.51,.49)*(.85+.3*h),of)*(l*bg*(.35+bf.g*1.6));}","float q=bfH(mix(c,vec2(c.y),of)*3.1+sd);vec3 lc=of>.5?(q<.5?vec3(.52,.49,.43):q<.78?vec3(.42,.48,.53):vec3(.58,.45,.31)):(q<.60?vec3(.64,.40,.20):q<.85?vec3(.56,.48,.36):vec3(.38,.45,.51));\\n  totalEmissiveRadiance+=lc*((.45+.8*h)*mix(1.,.42,smoothstep(.5,1.,bfE.y))*l*bg*(.35+bf.g*1.6));}")
# 並べて描く家（USE_INSTANCING）：窓の場所と向きに、家ごとの置き場所を入れていなかったので、部屋の見え方と遠近の切り替えがずれていた。窓の番号にも家の場所を混ぜて、家ごとに明かりの付く部屋を変える
r("vAux=aux;vAux.xy=(floor(aux.xy*256.)+.5)/256.;vGU=uv;vWP2=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);","vAux=aux;vAux.xy=(floor(aux.xy*256.)+.5)/256.;vGU=uv;{vec4 q=vec4(transformed,1.);vec3 n=normal;\\n#ifdef USE_INSTANCING\\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;if(aux.w<.5)vAux.xy=(floor(fract(aux.xy+fract(instanceMatrix[3].xz*vec2(.137,.091)+instanceMatrix[3].zx*.053))*256.)+.5)/256.;\\n#endif\\nvWP2=(modelMatrix*q).xyz;vWN=normalize(mat3(modelMatrix)*n);}")
