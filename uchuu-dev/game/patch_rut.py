# 車両の走った跡（part_rut.js）をゲームにつなぐ
r("T.update(dt);if(v.dead&&time-T.bn<40","T.update(dt);vtTick(v);if(v.dead&&time-T.bn<40")
r("TK.cr.length=0;tkSound(false);}","TK.cr.length=0;tkSound(false);vtOff();}")
# 煙の絵が濃くなるまでの割合を、粒ごとに変えられるようにする（砂ぼこり）
r("al=Math.min(1,t/.08)*Math.pow(1-t,1.3)*","al=Math.min(1,t/(f.fi||.08))*Math.pow(1-t,1.3)*")
