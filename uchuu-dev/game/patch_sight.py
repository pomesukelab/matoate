# 車両の照準（part_sight.js）をゲームにつなぐ。patch.py の最後のほうで読み込む
# ---- 視点が決まったあとに、画面の上の印を動かす。題字に戻ったら消す
r("coFrame(dt);updateCamera(dt);phLod(dt);}","coFrame(dt);updateCamera(dt);phLod(dt);sgFrame(dt);}")
r("function showHUD(v){if(!v){","function showHUD(v){if(!v){sgOff();")
# ---- 戦車砲：砲弾は、砲が向いている向きへまっすぐ飛ばす。前は、だいたい向いていれば画面のまん中へ向きを直していて、印の場所とずれていた（勝手に狙いが直る動きの 1 つ）
r("if(TV&&!VR.on){ap.sub(m).normalize();if(ap.dot(dir)>.985)dir.copy(ap);}","")
r("const hp=o.clone().addScaledVector(d0,hit.t);const ap=hp.clone(),dir=hp.sub(m).normalize(),TV=","const hp=o.clone().addScaledVector(d0,hit.t);const dir=hp.sub(m).normalize(),TV=")
# ---- 車両でのズーム：持っている銃ではなく、車両ごとの倍率にする。狙撃銃を持っていても、照準器の枠は出さない
r("const fov=G.zoom?((W.st[W.cur]&&W.st[W.cur].zoomFov)||40):clamp(Math.max(VEH.cur?66:58,minV),58,84);","const fov=G.zoom?(VEH.cur?vkD(VEH.cur).zf||36:(W.st[W.cur]&&W.st[W.cur].zoomFov)||40):clamp(Math.max(VEH.cur?66:58,minV),58,84);")
r("const sc=G.zoom&&W.st[W.cur]&&W.st[W.cur].model==='sr';","const sc=G.zoom&&!VEH.cur&&W.st[W.cur]&&W.st[W.cur].model==='sr';")
# ---- Quest：初めて出たときに止まらないよう、出撃の読み込みの終わりに 1 回描いておく
r("show(VWU.g);show(VRvig);","show(VWU.g);show(VRvig);sgWarm(show,tiny);")
# ---- 車両の視点：低いビルの屋上のへりの陰に入らないよう、建物を少し大きく、高く見て、その手前で止める
r("for(const b of buildings){if(b.state!==0)continue;const h=rayBox(pivot,dir,b);if(h>=0&&h<t)t=Math.max(.4,h-.35);}\n  if(CAVE)","for(const b of buildings){if(b.state!==0)continue;const h=rayBox(pivot,dir,VEH.cur?sgBox(b):b);if(h>=0&&h<t)t=Math.max(.4,h-.35);}\n  if(CAVE)")
# ---- 倒れた直後に乗ると、倒れている残り時間が止まったままになり、降りたあとにまた倒れていた
r("if(VEH.cur){driveVehicle(dt);P.rollCd-=dt;P.invuln-=dt;}else{","if(VEH.cur){driveVehicle(dt);P.rollCd-=dt;P.invuln-=dt;if(!P.downed)P.downT=0;}else{")
# ---- 画面の大きさは、変わったときにだけ読む（毎回読むと、配置の計算をやり直して引っかかる）
r("const [w,h]=viewSize();renderer.setSize(w,h,false);camera.aspect=w/h;","const [w,h]=viewSize();SG.W=w;SG.H=h;renderer.setSize(w,h,false);camera.aspect=w/h;")
# ---- スマホと PC の左上の装甲：車両に乗っている間は、車両の装甲を出す（VR と同じ）。前は弾数の横に長く並べていて、狙っている所のすぐ上に字がかぶっていた
r("setT(H.hpNum,'hp',String(Math.ceil(P.hp)));setT(H.hpMax,'hpm','/ '+P.maxhp);\n  H.hpFill.style.transform=`scaleX(${P.hp/P.maxhp})`;\n  const low=P.hp/P.maxhp<.3;","const vh=VTanks.has(VEH.cur)?VEH.cur:null,hp=vh?Math.max(0,vh.hp):P.hp,mx=vh?Math.round(vh.maxhp):P.maxhp;setT(H.hpNum,'hp',String(Math.ceil(hp)));setT(H.hpMax,'hpm','/ '+mx);setT(H.armor.firstElementChild,'hpl',vh?'車両の装甲':'ARMOR');\n  H.hpFill.style.transform=`scaleX(${Math.min(1,hp/mx)})`;\n  const low=hp/mx<.3;")
r("H.vig.style.opacity=Math.min(1,G.dmgFlash+(low?.35:0));","H.vig.style.opacity=Math.min(1,G.dmgFlash+(low&&!vh?.35:0));") # 装甲が減ったときの赤いふちは、歩いているときだけ（車両では、バーの赤と点滅で知らせ、景色はかくさない）
