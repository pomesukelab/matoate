# 歩行兵器の手ごたえと大爆発（part_mech.js）をゲームにつなぐ。patch.py から、patch_flame.py などのあとに読み込む
# ---- 当たり：腕、頭、脚、足の球を足す（胴と腰の球はそのまま）
r("let n=list.length;if(LG&&!e.def.fly){","let n=list.length;if(mi===5&&MCH.ok)n=mchSph(e,out,n);if(LG&&!e.def.fly){")
r("ENR[qi]=m+.1;}","ENR[qi]=(mi===5&&MCH.ok?Math.max(m,MCH.reach):m)+.1;}")
# ---- 倒したとき
r("function mechDeath(e){\n","function mechDeath(e,dir,force){if(e.type==='robot'&&mchDie(e,dir,force))return;\n")
r("if(e.def.mech)mechDeath(e);","if(e.def.mech)mechDeath(e,dir,force);")
r("e.type==='queen'?14:30;e.gone=0;","e.type==='queen'?14:30;e.gone=e.type==='robot'?e.gone||0:0;") # 外れた板は、倒れても外れたまま
r("SQ.boom(p,R);if(!over){boomFX(p,R);","SQ.boom(p,R);if(!over&&!MCH.now){boomFX(p,R);") # 大爆発の見た目と音は mchBoom が出す
r("if(EXG.n<=8)sfx.boomAt(p,dmg>0?1:.55);","if(EXG.n<=8&&!MCH.now)sfx.boomAt(p,dmg>0?1:.55);")
r("if(e.def.mech){for(let i=0;i<4;i++)sparks.emit(hp.x,hp.y,hp.z,rand(-5,5),rand(1,6),rand(-5,5),rand(.12,.3),1,.85,.5);return;}","if(e.def.mech){if(e.type==='robot'&&MCH.im){if(e.A&&SB.T-e.A.bt>1.9)mchSpark(hp.x,hp.y,hp.z,-dir.x,.35-dir.y,-dir.z,1.1,0);}else for(let i=0;i<4;i++)sparks.emit(hp.x,hp.y,hp.z,rand(-5,5),rand(1,6),rand(-5,5),rand(.12,.3),1,.85,.5);return;}")
# ---- 当たった音
r("function evHit(e,force,blast,ric){if(blast||","function evHit(e,force,blast,ric){if(e.type==='robot'&&EV.v.robot_hit){mchSnd(e,force,blast);return;}if(blast||")
# ---- ちぎれた手足が動いている間は、物理計算を止めない（ほかの物が全部止まると計算が休みになり、手足が宙や立ったままで固まっていた）
r("&&!enemies.some(e=>vrAwake(e.body))){VRB.t=0;return;}","&&!enemies.some(e=>vrAwake(e.body))&&!MCH.lb.some(o=>vrAwake(o.b))){VRB.t=0;return;}")
# ---- 毎コマと、作戦のはじめ
r("trDraw(dt);sbDraw(dt);","trDraw(dt);sbDraw(dt);mchFrame(dt);")
r("function clearFX(){xfClear();","function clearFX(){mchClear();xfClear();")
# ---- 爆発と煙の板を、壁や地面に近い所でぼかす（part_fx.js の xpDepth）。スマホと PC。ひとつ前のコマの、すき間の影の絵の奥行きを使う
r("renderer.setRenderTarget(rtS);renderer.render(scene,camera);\n    if(msChk>0)","renderer.setRenderTarget(rtS);xpDepth(rtA,rtS);renderer.render(scene,camera);xpDepth(null);\n    if(msChk>0)")
