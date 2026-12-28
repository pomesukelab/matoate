# しぶきと機銃の煙（part_hit.js）をゲームにつなぐ。patch.py の最後のほうで読み込む
import re as _re
_i=s.index("function bleed(e,p,dir,n,big){\n  if(e.def&&e.def.mech){for(let k=0;k<Math.min(10,n);k++)");_j=s.index("function floorAt(x,z)",_i)
assert _j-_i<1200;s=s[:_i]+s[_j:] # しぶきは part_hit.js の bleed へ
r("if(RND$()<.5&&b.velocity.norm2()>9)blood.emit(b.position.x,b.position.y,b.position.z,rand(-1,1),rand(0,1),rand(-1,1),rand(.3,.6),g.blood[0],g.blood[1],g.blood[2]);","if(RND$()<.5&&b.velocity.norm2()>9)splDrop(b.position.x,b.position.y,b.position.z,rand(-1,1),rand(0,1),rand(-1,1),g.blood,1.3);")
r("goo.update(dt);blood.update(dt);","goo.update(dt);splFrame(dt);")
r("goo.clear();blood.clear();","goo.clear();splClear();")
r("const blood=new PSys(1400,{size:1.25,grav:26,drag:.5});\n","")
# 煙ごとの濃さ（al）を選べるようにする
r("al=Math.min(1,t/.08)*Math.pow(1-t,1.3)*(f.kind==='trail'","al=Math.min(1,t/.08)*Math.pow(1-t,1.3)*(f.al?f.al:f.kind==='trail'")
# ---- 機関砲の弾の破裂は、小さく短く（半径 3m より小さい爆発）。光も弱く
r("function boomFX(p,R){\n","function boomFX(p,R){if(R>1&&R<3){popFX(p,R);return;}\n")
r("flashLight.intensity=5+8*REALU.night.x;sparkBurst(p,R);}","if(R<3)flashLight.intensity=Math.max(flashLight.intensity,1.3);else{flashLight.intensity=5+8*REALU.night.x;sparkBurst(p,R);}}")
# ---- 戦車砲の煙は part_hit.js の tankSmoke（tkFired から）だけにする
r("for(let i=0;i<16;i++)smoke.emit(m.x,m.y,m.z,dir.x*rand(4,12)+rand(-2,2),rand(0,2),dir.z*rand(4,12)+rand(-2,2),rand(.8,1.6),.62,.58,.52);","if(!TV)for(let i=0;i<16;i++)smoke.emit(m.x,m.y,m.z,dir.x*rand(4,12)+rand(-2,2),rand(0,2),dir.z*rand(4,12)+rand(-2,2),rand(.8,1.6),.62,.58,.52);")
# ---- Quest で機関砲を撃つと、飛んでいく弾の光が真後ろから見えて、照準の先が白い玉でかくれていた。自分の弾だけ小さく描く
r("L:h.t,lk:TRL.APC,acts:","L:h.t,lk:TRL.APC,z:own&&VR.on?.45:1,acts:")
