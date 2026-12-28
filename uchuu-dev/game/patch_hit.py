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
