# 地下ステージ（part_cw.js）：作戦 13・14・15 は、前もって計算した形と明かりを読んで作る
r("\n/* ---------- Loop ---------- */\n","\n"+open('part_cw.js',encoding='utf-8').read()+"\n/* ---------- Loop ---------- */\n")
r("function genCave(){\n","function genCave(){const cd=CW.d[CWK[stageIdx]];if(cd){rs(600);return cwMake(cd);}CW.D=null;\n")
r("hemi.intensity=.58*(1-.3*k);cvFrame();}","hemi.intensity=.58*(1-.3*k);if(CW.D)cwFrame();cvFrame();}")
r("function startGame(i,fromNet){\n","function startGame(i,fromNet){\n  {const k=typeof i==='number'&&MISSIONS[i]?i:stageIdx,p=(NET.role!=='guest'||fromNet)&&cwLoad(k);if(p){p.then(()=>{if(CW.d[CWK[k]])startGame(i,fromNet);});return;}}\n")
# 当たり判定：新しい洞くつでは、歩ける所の地図と、岩までの距離の表を使う
r("function caveOut(x,y,z,pad){","function caveOut(x,y,z,pad){if(CW.D)return cwOut(x,y,z,pad);")
r("function caveRayLimit(o,d,tmax){\n","function caveRayLimit(o,d,tmax){if(CW.D)return cwRay(o,d,tmax);\n")
r("function caveClamp(v,m){","function caveClamp(v,m){if(CW.D)return cwClamp(v,m);")
# 水面の映りに、ひとつ前のコマの画面を使う
r("WTU.r=MAPTYPE==='gorge'||MAPTYPE==='port'?1:0;","WTU.r=MAPTYPE==='gorge'||MAPTYPE==='port'||MAPTYPE==='underground'&&CW.D&&CW.wt?1:0;")
