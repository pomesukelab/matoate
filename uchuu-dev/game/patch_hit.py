# 機銃と砲の煙（part_hit.js）をゲームにつなぐ。patch.py の最後のほうで読み込む
# 煙ごとの濃さ（al）を選べるようにする
r("al=Math.min(1,t/.08)*Math.pow(1-t,1.3)*(f.kind==='trail'","al=Math.min(1,t/.08)*Math.pow(1-t,1.3)*(f.al?f.al:f.kind==='trail'")
# ---- 機関砲の弾の破裂は、小さく短く（半径 3m より小さい爆発）。光も弱く
r("function boomFX(p,R){\n","function boomFX(p,R){if(R>1&&R<3){popFX(p,R);return;}\n")
r("flashLight.intensity=5+8*REALU.night.x;sparkBurst(p,R);}","if(R<3)flashLight.intensity=Math.max(flashLight.intensity,1.3);else{flashLight.intensity=5+3*REALU.night.x;sparkBurst(p,R);}}") # 夜と地下は、街全体がオレンジ色に光りすぎていたので弱くした（前は 5+8）
# 爆発がまわりを照らす色を、赤みの少ない火の色にする（白いビルがピンク色に見えていた）
r("const flashLight=new THREE.PointLight(0xff7a2a,0,62,2);","const flashLight=new THREE.PointLight(0xff9448,0,62,2);")
# ---- 戦車砲の煙は part_hit.js の tankSmoke（tkFired から）だけにする
r("for(let i=0;i<16;i++)smoke.emit(m.x,m.y,m.z,dir.x*rand(4,12)+rand(-2,2),rand(0,2),dir.z*rand(4,12)+rand(-2,2),rand(.8,1.6),.62,.58,.52);","if(!TV)for(let i=0;i<16;i++)smoke.emit(m.x,m.y,m.z,dir.x*rand(4,12)+rand(-2,2),rand(0,2),dir.z*rand(4,12)+rand(-2,2),rand(.8,1.6),.62,.58,.52);")
# ---- ロケット砲のうしろへの噴き出し（スマホと PC）
r("fwdFlat(tmpF);for(let i=0;i<(w.rk==='rl'?14:6);i++)smoke.emit(","fwdFlat(tmpF);if(!VR.on&&XP.ok)backBlast(P.pos,tmpF,w.rk==='rl'&&w.rof<3);else for(let i=0;i<(w.rk==='rl'?14:6);i++)smoke.emit(")
# ---- Quest で機関砲を撃つと、飛んでいく弾の光が真後ろから見えて、照準の先が白い玉でかくれていた。自分の弾だけ小さく描く
r("L:h.t,lk:TRL.APC,acts:","L:h.t,lk:TRL.APC,z:own&&VR.on?.45:1,acts:")
