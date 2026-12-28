# 散る葉と花びら（part_petal.js）
r("function farFrame(){",open('part_petal.js',encoding='utf-8').read()+"function farFrame(){")
r("farFrame();TWS.g.visible=","farFrame();ptlFrame();TWS.g.visible=")
r("  glOff(it);if(it.pool!=null&&poolMesh)","  ptlBurst(it,vx,vy,vz);glOff(it);if(it.pool!=null&&poolMesh)")
r("farBuild(type);ruWarm();","farBuild(type);ptlBuild();ruWarm();")
r("genStreets();genPlants();gyDone();","genStreets();genPlants();trFit();gyDone();")
# 道ばたの草の株が、交差する道のまん中に生えないようにする（置く場所の乱数の順番は変えない）
r("(_p.y+=groundY(_p.x,_p.z),_m.compose(_p,_q,_s));im.setMatrixAt(i,_m);}\n  worldGroup.add(im);\n}\n// Pedestrian bridge","(_p.y+=groundY(_p.x,_p.z),_m.compose(_p,_q,_s));if(GRIDMAP[MAPTYPE]&&trRoad(x,z))continue;im.setMatrixAt(k++,_m);}\n  im.count=k;worldGroup.add(im);\n}\n// Pedestrian bridge")
r("const im=new THREE.InstancedMesh(gg,tuftMat,n);im.frustumCulled=false;","const im=new THREE.InstancedMesh(gg,tuftMat,n);let k=0;im.frustumCulled=false;")
# 歩道のきわの土の帯：むき出しの土に緑の点だった物を、低い下草とコンクリートのふちに描く（形は足さない）
i=s.index("    x.fillStyle='#4a3b2c';for(const [u0,u1] of [[3.2,4.6],[15.4,16.8]])"); j=s.index("  const pave=(X,Y,W,H)=>{X=Math.round(X)",i)
s=s[:i]+"    ptlBed(x,k,BS+1,T-2);}\n"+s[j:]
