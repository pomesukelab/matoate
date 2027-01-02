# 放射器などの武器で、倒れた敵（死がい）を押す（part_osu.js）をゲームにつなぐ。patch.py のうしろのほうで読み込む。ブリザードは part_arms.js、衛星レーザーは part_air.js の中で呼ぶ
# ---- 火炎放射器
r("  const cosA=Math.cos(.24);\n","  osuJet(m,d,w.range,1,w.rof);\n  const cosA=Math.cos(.24);\n")
# ---- 稲妻の銃：死がいに当たったら、弾と同じように押す
r("  if(!cur){addBolt(from,o.clone().addScaledVector(d,Math.min(hit.t,w.range+camOff.dist)));}","  if(!cur){const q=o.clone().addScaledVector(d,Math.min(hit.t,w.range+camOff.dist));addBolt(from,q);if(hit.kind==='corpse')osuArc(hit.obj,q,d,w);}")
# ---- 毎コマ（物理計算の前）
r("vrPhys(dt);atPhys(dt);","osuStep(dt);vrPhys(dt);atPhys(dt);")
# ---- 二人プレイ：弾で押した死がいも、相方に伝える
r("function corpseHit(e,hp,dir,dmg,imp){const b=e.body;if(!b)return;b.wakeUp();","function corpseHit(e,hp,dir,dmg,imp){const b=e.body;if(!b)return;b.wakeUp();osuMark(e);")
r("  else if(k==='ar'){airNet(e.slice(2));}\n","  else if(k==='ar'){airNet(e.slice(2));}\n  else if(k==='os'){osuNet(e.slice(2));}\n",2)
