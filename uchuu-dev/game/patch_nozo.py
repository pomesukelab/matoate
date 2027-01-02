# ズームで、武器に付いた照準器をのぞく（part_nozo.js）を、元のゲームの目の場所・自分の体・銃口・画面の仕上げにつなぐ。車両の機銃は part_crew.js・part_tank.js・part_veh.js の中でつないである
r("function updateCamera(dt){if(SK.zf&&m36Cam(dt)||SK.cm&&SK.cm(dt))return;\n  const fpw=FPV&&!VEH.cur&&G.state!=='title';fpSet(fpw&&!TP.sk);FP.on=fpw;","function updateCamera(dt){const nz=nzHand(dt);if(SK.zf&&m36Cam(dt)||SK.cm&&SK.cm(dt)){NA.k=0;nzView(dt);return;}\n  const fpw=FPV&&!VEH.cur&&G.state!=='title';fpSet(fpw&&!TP.sk);FP.on=fpw||nz>.5;")
r("{const nr=fpw||(VEH.cur&&(VEH.cur.mg||FPV))?.04:.1;","{const nr=fpw||nz>.01||(VEH.cur&&(VEH.cur.mg||FPV))?.04:.1;")
r("  if(FP.on){camOff.dist=.25;\n","  if(fpw){camOff.dist=.25;\n")
r("clamp(Math.max(62,minV),62,96);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}\n    return;","clamp(Math.max(62,minV),62,96);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}\n    nzView(dt);return;")
r("  if(VEH.cur&&coCam(dt))return;\n","  if(VEH.cur&&coCam(dt)){nzView(dt);return;}\n")
r("  atCam(pivot,f,lift);\n  const sh=reduceMotion?G.shake*.3:G.shake;\n","  atCam(pivot,f,lift);if(nz>0)nzEye(nz);\n  const sh=(reduceMotion?G.shake*.3:G.shake)*(1-.6*nz);\n")
r("clamp(Math.max(VEH.cur?66:58,minV),58,84);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}\n}","clamp(Math.max(VEH.cur?66:58,minV),58,84);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}\n  nzView(dt);\n}")
# 自分の体：目が銃に付いたら、描かない
r("&&!(G.zoom&&W.st[W.cur]&&W.st[W.cur].model==='sr');\n  if(VR.on)player.visible=false;","&&!nzHide()&&!(G.zoom&&!nzHas()&&W.st[W.cur]&&W.st[W.cur].model==='sr');\n  if(VR.on)player.visible=false;")
r("{const sc=G.zoom&&!VEH.cur&&W.st[W.cur]&&W.st[W.cur].model==='sr';","{const sc=G.zoom&&!VEH.cur&&!nzHas()&&W.st[W.cur]&&W.st[W.cur].model==='sr';")
r("player.visible=!sc&&!(FP.on&&(!TP.sk||P.rollT>0));}}","player.visible=!sc&&!(FP.on&&(!TP.sk||P.rollT>0))&&!nzHide()&&!VEH.cur;}}nzHud();")
# 銃口
r("  if(!VR.on&&VEH.cur&&mgMuzzle(o))return o;\n","  if(!VR.on&&(VEH.cur?mgMuzzle(o):nzMz(o)))return o;\n")
r("*(FP.on&&!VEH.cur?.6:1);flashMesh.scale","*(FP.on&&!VEH.cur?NA.on?NA.a.C.r?.01:.34:.6:1);flashMesh.scale")
# 出撃の用意の間に、持って行く 2 つの銃の形を読み始める（読めるまでは、前からのズームになる）
r("showWeaponModel(W.st[0]);H.w0.textContent=WBYID[W.slots[0]].name;H.w1.textContent=WBYID[W.slots[1]].name;\n  G.kills=0;","showWeaponModel(W.st[0]);setTimeout(nzPre,0);H.w0.textContent=WBYID[W.slots[0]].name;H.w1.textContent=WBYID[W.slots[1]].name;\n  G.kills=0;")
