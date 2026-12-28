# 弾の見え方を銃ごとに変える（part_trc.js）。patch.py の最後に読み込む
import re
# ---- 前の弾の形（筒 3 つ）と動かし方を外す。形と動きは part_trc.js の 1 つにまとめた
i=s.index("const tracerMesh=inst(");j=s.index("/* ---------- Explosion fire, smoke and shock rings",i);s=s[:i]+s[j:]
i=s.index("const slugGeo=new THREE.CylinderGeometry(1,1,1,6);");j=s.index("// Acid globs",i);assert j-i<2600;s=s[:i]+s[j:]
i=s.index("  let ti=0;\n  for(let i=tracers.length-1;i>=0;i--){");a="tracerGlow.count=ti;tracerGlow.instanceMatrix.needsUpdate=true;\n";j=s.index(a,i);assert j-i<900;s=s[:i]+s[j+len(a):]
r("  for(const tr of tracers)tr.t+=dt;\n  syncEnemyMeshes(time);","  for(const tr of tracers)tr.t+=dt;\n  syncEnemyMeshes(time);trDraw(dt);")
r("enemies=[];globs=[];tracers.length=0;","enemies=[];globs=[];tracers.length=0;trClear();")
# ---- 自分の銃。lk：見え方、z：武器のレベルで少しだけ大きく
r("L:m.distanceTo(hp),col:w.glow||GLOW_DEF[w.model]||0xffd27a,big:w.model==='sr',sz:w.model==='sg'?.045:w.snd==='smg'?.045:.065});else if(pi<4)addTracer(m,hp);","L:m.distanceTo(hp),lk:trLook(w),z:1+(w.lv||0)*.003});else if(pi<4)addTracer(m,hp,trLook(w),1+(w.lv||0)*.003);")
r("run(()=>{const hit=H,hp=HP;if(w.ex)armHit(w,hit,hp,d);","run(()=>{const hit=H,hp=HP;if(w.ex)armHit(w,hit,hp,d);trHit(trLook(w),hit,hp,d);")
# ---- 味方、相方、車両、自動の銃
r("if(k<2)addTracer(o,hp);","if(k<(wp==='sg'?5:2))addTracer(o,hp,TRL[wp]);")
r("if(RP.wk==='gun'){const hit=rayWorld(o,d,.3,220);addTracer(o,o.clone().addScaledVector(d,hit.t));","if(RP.wk==='gun'){const hit=rayWorld(o,d,.3,220);trMate(RP.ws,o,d,hit.t);")
r("const hit=rayWorld(o,d,.3,220);addTracer(o,o.clone().addScaledVector(d,hit.t));mgKick(T,m);","const hit=rayWorld(o,d,.3,220);addTracer(o,o.clone().addScaledVector(d,hit.t),TRL.MG);mgKick(T,m);")
r("L:h.t,col:0xffb84a,big:true,acts:","L:h.t,lk:TRL.APC,acts:")
r("    addTracer(m,p);addFX(GLOW,m.x,m.y,m.z,0,0,0,.5,.9,.05,'ex');","    addTracer(m,p,TRL.TG);addFX(GLOW,m.x,m.y,m.z,0,0,0,.5,.9,.05,'ex');")
# 相方の画面でも同じ見え方にするため、持っている銃の種類（2 文字）を位置といっしょに送る。古い版とつないだときは、ふつうの光る弾になる
r("wk:w.kind==='arc'?'gun':(w.wk||w.kind||'gun')","wk:w.kind==='arc'?'gun':(w.wk||w.kind||'gun'),ws:w.series||'',ad:trAd()",2)
r("RP.wk=g.wk||'gun';","RP.wk=g.wk||'gun';RP.ws=g.ws;RP.ad=g.ad;")
r("RP.wk=h.wk;","RP.wk=h.wk;RP.ws=h.ws;RP.ad=h.ad;")
# 撃った向きも送る（弾が見えるようになった分、ずれが目に付くため）
r("NET.fireN=((NET.fireN||0)+1)&255;","NET.fireN=((NET.fireN||0)+1)&255;TRA.n=0;")
r("      if(w.ex)armFire(w,m,d,hp,pi);if(w.ex==='rg');","      trAim(m,hp,pi);if(w.ex)armFire(w,m,d,hp,pi);if(w.ex==='rg');")
r("  const d=new V3(Math.sin(RP.yaw)*Math.cos(RP.pitch),Math.sin(RP.pitch),Math.cos(RP.yaw)*Math.cos(RP.pitch));\n","  const d=new V3(Math.sin(RP.yaw)*Math.cos(RP.pitch),Math.sin(RP.pitch),Math.cos(RP.yaw)*Math.cos(RP.pitch));if((RP.wk==='gun'||RP.wk==='rail')&&Array.isArray(RP.ad)&&RP.ad.length===3)d.set(+RP.ad[0]||0,+RP.ad[1]||0,+RP.ad[2]||0).normalize();\n")
# 撃った瞬間に、まわりの地面を照らす光：弾の色で地面が青や紫に染まりすぎるので、弱くする（ロケット砲などは前のまま）
r("muzzleLight.intensity=w.kind==='gun'?(w.model==='sr'?3.6:2.2):4.5;","muzzleLight.intensity=w.kind==='gun'?(w.model==='sr'?1.9:1.7):4.5;")
# 銃口の火：一人称では目の前で大きく光って、弾と敵が隠れるので、小さく暗くする。三人称も少し暗くする
r("  const k=big?1.8:1;flashMesh.scale.set(","  const k=(big?1.8:1)*(FP.on&&!VEH.cur?.6:1);flashMesh.scale.set(")
r("flashMesh.material.color.setHex(gc).multiplyScalar(5);}","flashMesh.material.color.setHex(gc).multiplyScalar(FP.on?2.6:4);}")
# 銃口に出していた 2 つの火花は、近くでは黄色い丸い玉に見えていた。弾そのものが見えるようになったので、出さない（VR は前から出していない）
r("    for(let i=0;i<(VR.on?0:2);i++)sparks.emit(m.x,m.y,m.z,rand(-2,2)+d0.x*6,rand(-1,2),rand(-2,2)+d0.z*6,.08,1,.8,.4);\n","")
