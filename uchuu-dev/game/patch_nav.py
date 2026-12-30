# 誘導ミサイルが、壁をよけて飛ぶ（part_nav.js）をつなぐ。patch.py から、射程（patch_range.py）のあとで読み込む
# ---- 歩くときの誘導ミサイル：撃ったときに、敵が壁の向こうなら道を探す。相方へは、道の向きと、もとの速さ（16 番目）を送る
r("up,ap:up?lkAp(hit,hp):null});\n      if(NET.on){const a=[+mz.x.toFixed(2),+mz.y.toFixed(2),+mz.z.toFixed(2),","up,ap:up?lkAp(hit,hp):null});const rk=rockets[rockets.length-1];if(tgt&&!up)nvGo(rk,d0);\n      if(NET.on){const m0=rk.rt?rk.pos:mz,a=[+m0.x.toFixed(2),+m0.y.toFixed(2),+m0.z.toFixed(2),")
r("pos:mz.clone().addScaledVector(d,k*.2),vel:dir","pos:mz.clone().addScaledVector(d,k*(up?.05:.2)),vel:dir") # 真上に上がる物を、壁の中から出さない
r("...lkNet(tgt,up,rockets[rockets.length-1].ap,rgLife(w,tgt))];","...lkNet(tgt,up,rk.ap,rk.life,rk.rt?rk.spd:0)];")
r("const lkNet=(e,up,ap,t)=>[0,0,rd2(t),e&&e.nid||0,...(up?[1,rd2(ap.x),rd2(ap.y),rd2(ap.z)]:[])];","const lkNet=(e,up,ap,t,v)=>[0,0,rd2(t),e&&e.nid||0,...(up?[1,rd2(ap.x),rd2(ap.y),rd2(ap.z)]:v?[0,0,0,0,v]:[])];")
r("if(+a[12]){r.up=true;r.ap=new V3(+a[13]||0,+a[14]||0,+a[15]||0);}return r;}","if(+a[12]){r.up=true;r.ap=new V3(+a[13]||0,+a[14]||0,+a[15]||0);}else if(e&&+a[16]){r.spd=+a[16];r.hl=1e9;r.nk=1;r.nc=0;}return r;}") # 相方の画面では、同じ道を自分で探す
r("ARM.sky=armSky(m));if(up)dir.set(rand(-.13,.13)+d0.x*.16,1,rand(-.13,.13)+d0.z*.16).normalize();","ARM.sky=armSky(m))&&nvUp(mz,dir,d0);") # 真上に上がる物は、壁ぎわや、ひさしの下では、当たらない向きへ傾ける。上がれなければ、ふつうのミサイルとして飛ぶ
# ---- 飛んでいる間
r("function lkFly(r,dt){const e=r.tgt;if(e.dead||e.hidden){r.tgt=null;return;}","function lkFly(r,dt){const e=r.tgt;if(e.dead||e.hidden){r.tgt=null;if(r.nk)r.life=Math.min(r.life,1.5);return;}if(nvFly(r,dt))return;") # 道を飛んでいる途中で敵がたおれたら、そのまままっすぐ飛んで、1.5 秒で終わる
r("return;}\n  lkUp(r,_am1).sub(r.pos).normalize()","return;}\n  if(r.tgt&&!r.tgt.dead&&!r.tgt.hidden&&nvRise(r,dt)){r.ap.copy(_nv0);return;}lkUp(r,_am1).sub(r.pos).normalize()") # 真上に上がる物も、下りる道に高いビルがあれば、よける
# ---- ロケット砲車：いつもの弧が建物に当たるときだけ
r("function vkFly(r,dt){if(r.lo)lkPath(r,dt);","function vkFly(r,dt){if(r.lo){if(nvCar(r,dt))return false;lkPath(r,dt);}")
# ---- 地図を作り終えたとき
r("atFree();rsEnd();","atFree();rsEnd();if(NVOK)nvWarm();") # 題字の画面の地図は、この部品より先に作られる
