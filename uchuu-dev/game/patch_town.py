# 街の中（part_town.js）：動かない形をまとめ、同じ形の物は見えている分だけ描く
r("    if(d.chunk){const cells=new Map();","    if(twOn()&&d.chunk){twBk(d);continue;}\n    if(d.chunk){const cells=new Map();")
r("  for(const b of buildings)if(b.body&&PHYS)PHYS.remove(b.body);buildings=[];","  twClear();for(const b of buildings)if(b.body&&PHYS)PHYS.remove(b.body);buildings=[];")
r("    const im=new THREE.InstancedMesh(B.geo,B.mat,B.list.length);im.frustumCulled=false;","    const im=twOn()?new TwSet({n:B.list.length,hi:B.geo,mat:B.mat,name:k,cast:HQ,d0:MOB?48:110,tr:(B.geo.index?B.geo.index.count:B.geo.attributes.position.count)>780?MOB&&k.startsWith('hs')?.2:.3:0,te:MOB&&k.startsWith('hs')?.06:.03}):new THREE.InstancedMesh(B.geo,B.mat,B.list.length);im.frustumCulled=false;")
r("    shade(im,true,true);worldGroup.add(im);B.list=[];}}","    if(!im.hi){shade(im,true,true);worldGroup.add(im);}B.list=[];}}")
r("    if(sun.castShadow)fitShadow();\n","    if(sun.castShadow)fitShadow();twFrame();twTerr();\n")
# 生け垣、道ばたの小物、車止め
r("const v=rand(.8,1.15);im.setColorAt(i,_col.setRGB(v,v,v));});\n    worldGroup.add(shade(im,true,true));","const v=rand(.8,1.15);im.setColorAt(i,_col.setRGB(v,v,v));});\n    shade(im,true,true);if(twTake(im,{name:'生け垣',d1:MOB?210:400}))worldGroup.add(im);")
r("      im.frustumCulled=false;worldGroup.add(shade(im,true,true));});}\n  // light pools under lamps","      im.frustumCulled=false;shade(im,true,true);if(twTake(im,{name:'小物',d1:MOB?48:110,cast:!MOB}))worldGroup.add(im);});}\n  // light pools under lamps")
r("  ws.frustumCulled=false;worldGroup.add(shade(ws,true,true));","  ws.frustumCulled=false;shade(ws,true,true);if(twTake(ws,{name:'車止め',d1:MOB?90:200,cast:!MOB}))worldGroup.add(ws);")
r("lm.count=li;worldGroup.add(shade(lm,true,false));","lm.count=li;shade(lm,true,false);if(twTake(lm,{name:'高架の街灯',d0:MOB?40:80,tr:.32,te:.03}))worldGroup.add(lm);")

# 電柱：1 本 1276 面もあったので、見た目を変えずに面を減らす。遠くの形も手で作る。根もとに黄と黒のしま、通信線の箱を足す
i=s.index("  RP.pole=()=>{const g=GB();"); j=s.index("  // Traffic signal, Japanese layout",i)
s=s[:i]+"""  RP.pole=lo=>{const g=GB(),bx=(k,x0,y0,z0,x1,y1,z1,c)=>{const V=(i,j,k)=>[i?x1:x0,j?y1:y0,k?z1:z0];g.quad(k,V(0,0,1),V(1,0,1),V(1,1,1),V(0,1,1),c);g.quad(k,V(1,0,0),V(0,0,0),V(0,1,0),V(1,1,0),c);g.quad(k,V(1,0,1),V(1,0,0),V(1,1,0),V(1,1,1),c);g.quad(k,V(0,0,0),V(0,0,1),V(0,1,1),V(0,1,0),c);g.quad(k,V(0,1,1),V(1,1,1),V(1,1,0),V(0,1,0),c);g.quad(k,V(0,0,0),V(1,0,0),V(1,0,1),V(0,0,1),c);};
    g.lathe(1,lo?[[.21,0],[.155,10],[0,10.03]]:[[.21,0],[.155,10],[.14,10.05],[0,10.05]],lo?6:12,0,0,CONC);
    if(lo){for(const [y,L] of [[8.9,1.9],[8.2,1.4]])bx(0,-L/2,y-.06,-.05,L/2,y+.06,.05,DGRAY);g.lathe(0,[[.31,0],[.31,.9],[0,.95]],6,.48,0,[.55,.58,.55],6.6);g.lathe(1,[[.216,.35],[.207,1.75]],6,0,0,[.42,.36,.06]);return g.build();}
    for(const [y,L] of [[8.9,1.9],[8.2,1.4]]){bx(0,-L/2,y-.06,-.05,L/2,y+.06,.05,DGRAY);for(const x of [-L/2+.12,L/2-.12,0])g.lathe(1,[[.045,0],[.062,.05],[.038,.11],[.055,.15],[0,.2]],6,x,0,[.86,.84,.78],y+.06);}
    for(const s of [-1,1])g.tube(0,[[s*.62,8.86,.05],[0,8.3,.17]],[.018,.018],3,DGRAY);
    g.lathe(0,[[.28,0],[.31,.05],[.31,.85],[.26,.92],[0,.95]],10,.48,0,[.55,.58,.55],6.6);for(const a of [-.12,.12])g.lathe(1,[[.035,0],[.05,.07],[0,.17]],5,.48+a,0,[.80,.79,.74],7.52);bx(0,.14,6.95,-.05,.24,7.05,.05,DGRAY);bx(0,.14,7.32,-.05,.24,7.4,.05,DGRAY);
    g.lathe(1,[[0,-.21],[.075,-.19],[.075,.19],[0,.21]],6,-.32,0,[.07,.07,.08],5.75);bx(0,-.3,5.7,-.03,-.12,5.76,.03,DGRAY);
    for(let k=0;k<8;k++){const y=2.0+k*.45,s=k&1?-1:1,q=.19-k*.002;g.quad(0,[-.02,y,s*q],[.02,y,s*q],[.02,y,s*(q+.16)],[-.02,y,s*(q+.16)],DGRAY);g.quad(0,[0,y-.018,s*q],[0,y+.018,s*q],[0,y+.018,s*(q+.16)],[0,y-.018,s*(q+.16)],DGRAY);} // step bolts
    for(let k=0;k<6;k++)g.lathe(1,[[.2145-k*.0013,.35+k*.24],[.2132-k*.0013,.59+k*.24]],12,0,0,k&1?[.05,.05,.05]:[.80,.60,.05]);   // 根もとの黄と黒のしま
    bx(1,-.09,2.35,.185,.09,2.75,.20,[.86,.87,.86]);bx(1,-.08,2.66,.199,.08,2.73,.204,[.10,.30,.16]);
    return g.build();};
"""+s[j:]
r("  defBkG('pole',REALP.pole(),[.25,5,.25],4);","  defBkG('pole',REALP.pole(),[.25,5,.25],4);{const l=BK.pole.lod=REALP.pole(1);l.userData.keep=true;}")
# 高架道路の下の電柱：頭が道路の上へ 80cm 突き出ていたので、その 1 列だけ低くして、電線もいっしょに下げる
r("poles.push(bk('pole',s.x,s.z,s.yaw));}","{const u=GRIDMAP[MAPTYPE]&&Math.abs(Math.sin(s.yaw))>.5&&s.x>ORG+PITCH*2+3&&s.x<ORG+PITCH*2+RW;poles.push(bk('pole',s.x,s.z,s.yaw,u?.7:1));}}")
r("wire.push(a.x+(b.x-a.x)*u0+cx*o,h-1.1*(1-(2*u0-1)**2),a.z+(b.z-a.z)*u0+cz*o,a.x+(b.x-a.x)*u1+cx*o,h-1.1*(1-(2*u1-1)**2),a.z+(b.z-a.z)*u1+cz*o);","wire.push(a.x+(b.x-a.x)*u0+cx*o,h*a.s-1.1*(1-(2*u0-1)**2),a.z+(b.z-a.z)*u0+cz*o,a.x+(b.x-a.x)*u1+cx*o,h*a.s-1.1*(1-(2*u1-1)**2),a.z+(b.z-a.z)*u1+cz*o);")
# 交差点の板（出撃の場所の足もと）
r("const g=new THREE.PlaneGeometry(RW,RW);g.rotateX(-Math.PI/2);const m=shade(new THREE.Mesh(g,over?INT_B:INT_M)","const g=twPlate(new THREE.PlaneGeometry(RW,RW,4,4));g.rotateX(-Math.PI/2);const m=shade(new THREE.Mesh(g,over?INT_B:INT_M)")
