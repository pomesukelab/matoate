# ロックオン（part_lock.js）をゲームにつなぐ：誘導ミサイルは、照準を合わせてロックした敵だけを追う
# ---- 歩くときの誘導ミサイル。前は、撃った瞬間に照準の近くの敵を自動で選んでいた
r("""    let tgts=[];
    if(w.home){for(const e of enemies){if(e.dead)continue;const v=tmpA.set(e.pos.x,e.pos.y+1.2*e.s,e.pos.z).sub(o);const L=v.length();if(L>w.range)continue;const c=v.dot(d0)/L;if(c>(w.multi?.9:.94))tgts.push([c,e]);}
      tgts.sort((x,y)=>y[0]-x[0]);tgts=tgts.map(t=>t[1]);}""","    const tgts=w.home?lkTake(w):[];")
r("if(cnt>1&&!w.home){const off=","if(cnt>1&&!tgts.length&&!w.up){const off=") # ロックなしの何発かは、少しずつ開いてまっすぐ飛ぶ
r("if(w.multi)dir.y+=.25;","if(w.multi&&tgts.length)dir.y+=.25;")
r("ap:up?hp.clone().add(new V3(rand(-3,3),0,rand(-3,3))):null});","ap:up?lkAp(hit,hp):null});")
r("+dir.z.toFixed(2),w.rk||'rl',w.grav||0];if(NET.host)","+dir.z.toFixed(2),w.rk||'rl',w.grav||0,...lkNet(tgt,up,rockets[rockets.length-1].ap)];if(NET.host)")
# ---- 飛んでいる間
r("else if(r.home&&r.tgt&&!r.tgt.dead&&r.life<4.85){const v=tmpB.set(r.tgt.pos.x,r.tgt.pos.y+1.2*r.tgt.s,r.tgt.pos.z).sub(r.pos).normalize().multiplyScalar(r.spd);r.vel.lerp(v,Math.min(1,dt/steps*3.2));r.vel.setLength(r.spd);}","else if(r.home&&r.tgt&&r.life<4.85)lkFly(r,dt/steps);")
r("if(r.tgt&&r.tgt.dead)r.tgt=armNear(r.ap,24);const T=r.tgt;if(T)_am1.set(T.pos.x,T.pos.y+1.2*T.s,T.pos.z);else _am1.copy(r.ap);_am1.sub(r.pos)","lkUp(r,_am1).sub(r.pos)")
# ---- 相方の画面にも、同じ敵を追って見える
r("rockets.push({mesh,pos:new V3(+a[0],+a[1],+a[2]),vel:new V3(+a[3],+a[4],+a[5]),life:3,R:0,dmg:0,grav:+a[7]||0,home:false,spd:Math.hypot(+a[3],+a[4],+a[5]),vis:true,smoke:a[6]!=='gl'});","rockets.push(lkVis(a,{mesh,pos:new V3(+a[0],+a[1],+a[2]),vel:new V3(+a[3],+a[4],+a[5]),life:3,R:0,dmg:0,grav:+a[7]||0,home:false,spd:Math.hypot(+a[3],+a[4],+a[5]),vis:true,smoke:a[6]!=='gl'}));")
# ---- ロケット砲車：ロックした敵がいれば、弧の終わりだけをその敵に合わせる。いなければ、前と同じ所へ落ちる
r("t.y=floorAt(t.x,t.z);const A=[o.x,o.y,o.z,d.x,d.y,d.z,t.x,t.y,t.z,.75+v.fd/66].map(","t.y=floorAt(t.x,t.z);const A=lkMl([o.x,o.y,o.z,d.x,d.y,d.z,t.x,t.y,t.z,.75+v.fd/66]).map(")
r("vis,path:[p0,p1,p2,p3],pu:0,pT:a[9]});","vis,path:[p0,p1,p2,p3],pu:0,pT:a[9]});lkTo(a,vis);")
r("function vkFly(r,dt){","function vkFly(r,dt){if(r.lo)lkPath(r,dt);")
r("const on=SG.on&&SG.k==='mlrs';","const on=SG.on&&SG.k==='mlrs'&&!lkCar();") # ロックしている間は、落ちる範囲の輪を出さない（ロックした敵に落ちる）
# ---- 毎コマの流れ、消す所、出撃前の用意
r("sgFrame(dt);}armFrame(dt);","sgFrame(dt);}lkFrame(dt);armFrame(dt);")
r("function sgOff(){SG.on=false;","function sgOff(){lkOff();SG.on=false;")
r("function clearWorld(){\n","function clearWorld(){lkOff();\n")
r("sgWarm(show,tiny);","sgWarm(show,tiny);lkWarm(show,tiny);")
# ---- 武器の説明
r("'照準の近くの敵を追いかける'","'敵に照準を合わせ続けるとロックオン。壁の向こうの敵にもロックでき、弾は壁をよけて追いかける'")
r("'複数の敵を同時に狙う'","'照準でなぞった敵を次々にロックオン。壁の向こうの敵にも、1 回の発射で分かれて飛ぶ'")
r("'真上に打ち上げ、敵の頭の上から降らせる。建物の向こうにも届く'","'なぞってロックした敵の、頭の上から降らせる。壁の向こうの敵にもロックできる'")
r("if(w.sup)return supStat(w);","if(w.sup)return supStat(w);if(w.home)return lkStat(w);")
# 武器の説明は、ページを開いた瞬間に、装備の記録から 1 回描く。そのとき読む表は、武器の一覧より前に置く（part_lock.js に const で置くと、誘導ミサイルを装備した人だけ、ページが開かなくなる）
r("const ARSENAL=(()=>{const out=[],R=srand(4417);","const LKT={one:{n:1,t:.6,a:1,k:.26},multi:{t:.28,a:2.1,k:.75,cl:1},car:{n:1,t:.9,a:.7,k:.26,R:190}};\nconst ARSENAL=(()=>{const out=[],R=srand(4417);")
r("        <dt>車両</dt><dd>","        <dt>誘導ミサイル</dt><dd>敵に照準を合わせ続けると、四すみの印が閉じてロックオンする（印が赤くなる）。撃った弾は、ロックした敵だけを追う。壁の向こうの敵（小さな◇の印）にもロックでき、弾は建物をよけて飛ぶ。ロックしないで撃つと、まっすぐ飛ぶ。マルチロックとスカイフォールは、照準でなぞると何体もロックできる。ロケット砲車のロケット弾もロックできる</dd>\n        <dt>車両</dt><dd>") # 「装備・操作方法」の画面
# ---- ロックする武器では、画面のまん中の輪を出さず、小さな十字だけにする（輪があると、閉じた印と重なって見えない）
r("H.cross.classList.toggle('rocket',W.st[W.cur].kind==='rocket'||W.st[W.cur].kind==='throw');","H.cross.classList.toggle('rocket',W.st[W.cur].kind==='rocket'&&!W.st[W.cur].home||W.st[W.cur].kind==='throw');")
