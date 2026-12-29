# 人（自分・隊員・相方）の体、服、装備、顔（part_hito.js）。骨組みと動きは前のまま、着せる形と絵を替える。絵を読めないときは、前の兵士のまま
# 読みこみ：前は、起動のたびに細かい体と装備 60 個をその場で計算していた。新しい形を読めたときは、その計算をしない
r("loading=(async()=>{const r=await fetch(url);","loading=(async()=>{const hl=htLoad(),r=await fetch(url);")
r("const G=readGLB(buf);\n    if(QLV>=2)G.geometry=subdivide(G.geometry);","const G=readGLB(buf),H=await hl;let gear=null;\n    if(!H){if(QLV>=2)G.geometry=subdivide(G.geometry);")
r("const parts=buildOutfit(G);const gear=mergeParts(parts);","const parts=buildOutfit(G);gear=mergeParts(parts);")
r("gearMat.customProgramCacheKey=()=>'skingear';","gearMat.customProgramCacheKey=()=>'skingear';}")
r("G.root.updateMatrixWorld(true);\n    const fing=","G.root.updateMatrixWorld(true);if(H)htAxes(G);\n    const fing=")
# 1 人分を作る
r("function instance(kind){const G=TPL.G;","function instance(kind,T){const G=TPL.G;")
r("const bones=G.bones.map(b=>byName[b.name]),skel=new THREE.Skeleton(bones,G.skeleton.boneInverses.map(m=>m.clone()));","const bones=G.bones.map(b=>byName[b.name]),binv=G.skeleton.boneInverses.map(m=>m.clone()),H=TPL.gear?null:htDress(T,kind,bones,binv),skel=new THREE.Skeleton(bones,binv);")
r("const body=new THREE.SkinnedMesh(G.geometry,bodyMat(kind)),gear=new THREE.SkinnedMesh(TPL.gear,gearMat);","const body=H?new THREE.SkinnedMesh(H.g,H.mb):new THREE.SkinnedMesh(G.geometry,bodyMat(kind)),gear=H?new THREE.SkinnedMesh(H.h,H.mh):new THREE.SkinnedMesh(TPL.gear,gearMat);")
r("return {root,byName,mixer,body,gear,cur:null,","return {fb:H&&H.fb,hs:H?H.s:1,root,byName,mixer,body,gear,cur:null,")
# 背の高さは、銃もいっしょに人ごと変える。ヘッドランプは、ヘルメットの前の灯りの場所へ
r("if(!TPL||!T||T.sk)return null;const sk=instance(kind);parent.add(sk.root);","if(!TPL||!T||T.sk)return null;const sk=instance(kind,T);parent.add(sk.root);if(sk.hs!==1)parent.scale.setScalar(SOLDIER_S*sk.hs);")
r("new V3(0,1.74,.115))","sk.fb?new V3(0,1.756,.128):new V3(0,1.74,.115))")
r("sk.head.add(m);m.position.copy(hp);m.position.z+=dz;","sk.head.add(m);m.position.copy(hp);m.position.z+=dz;if(sk.fb&&!dz)m.scale.set(.42,.44,.3);")
# だれか：顔と体つきを決めるため、作るときに名前（決まった 4 人のほかは、並びの番号）を渡す
r("function makeSoldier(){\n","function makeSoldier(who){\n")
r("const T=buildTrooper('squad',root,true);","const T=buildTrooper('squad',root,true);T.who=who===undefined?NPC_DEFS[npcs.length]?NPC_DEFS[npcs.length].name:npcs.length-NPC_DEFS.length:who;")
r("off:d.off,m:makeSoldier(),","off:d.off,m:makeSoldier(d.name),")
r("for(const q of R.n){const m=makeSoldier(),","for(const q of R.n){const m=makeSoldier(NPC_DEFS.some(d=>d.name===q[0])?q[0]:undefined),")
# 粗い形：5 段とも作ってある物は、その中から選ぶ
r("if(LD)return LD[ratio>.1?0:1];","if(LD)return LD.length>2?LD[ratio>.3?0:ratio>.15?1:ratio>.07?2:ratio>.03?3:4]:LD[ratio>.1?0:1];")
# 顔の動き
r("updateCamera(dt);phLod(dt);","updateCamera(dt);phLod(dt);htTick(dt);")
r("vrSquad(dt);vrHud(dt);","vrSquad(dt);htTick(dt);vrHud(dt);")
