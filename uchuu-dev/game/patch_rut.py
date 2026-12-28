# 車両の走った跡と、車両が通れる道（part_rut.js）をゲームにつなぐ
r("T.update(dt);if(v.dead&&time-T.bn<40","T.update(dt);vtTick(v);if(v.dead&&time-T.bn<40")
r("TK.cr.length=0;tkSound(false);}","TK.cr.length=0;tkSound(false);vtOff();}")
# 煙の絵が濃くなるまでの割合を、粒ごとに変えられるようにする（砂ぼこり）
r("al=Math.min(1,t/.08)*Math.pow(1-t,1.3)*","al=Math.min(1,t/(f.fi||.08))*Math.pow(1-t,1.3)*")
# 地下道の擁壁は、地面の下だけにする。上の壁は vtDip が、大通りをあけて置く
r("solidBox(cx,z+(rot?.6:-.6),len,1.2,D.depth+.7,cm,-D.depth);} // parapet above ground, retaining wall below","solidBox(cx,z+(rot?.6:-.6),len,1.2,D.depth-.03,cm,-D.depth);}")
r("batchBuildings();sgDone();}","batchBuildings();sgDone();vtDip();}")
# 夕方・夜・雨の、乗っている車両の灯り（part_vlamp.js）
r("vkFrame(dt);vkNear();tkSquash(dt);","vhlFrame(dt);vkFrame(dt);vkNear();tkSquash(dt);")
