# 敵に当たったときのしぶきを本物らしくする（part_spl.js）。patch.py の最後に読み込む
# ---- 前のしぶき（橙色の丸い点の集まり）を外す
i=s.index("function bleed(e,p,dir,n,big){\n");j=s.index("function floorAt(x,z){",i);assert j-i<1300;s=s[:i]+s[j:]
r("  syncEnemyMeshes(time);trDraw(dt);","  syncEnemyMeshes(time);trDraw(dt);spDraw(dt);")
r("tracers.length=0;trClear();","tracers.length=0;trClear();spClear();")
# 狙撃銃とスラッグ弾は、量を多くして、うしろ側へも抜ける
r("else{bleed(hit.obj,hp,d,pel>1?5:14,false);","else{const N=pel>1?5:w.pierce||w.model==='sr'?30:14;bleed(hit.obj,hp,d,N,false);if(N>20)spExit(hit.obj,hp,d,26);")
