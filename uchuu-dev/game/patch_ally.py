# 隊員は、こちらに気づいていない敵を撃たない（part_ally.js）。作戦と、敵の波の入れ違いも直す。patch.py から読み込む
r("    if(n.retgt<=0||(n.tgt&&n.tgt.dead)){\n      n.retgt=rand(.4,.8);n.tgt=null;let bd=85*85;\n      for(const e of enemies){if(e.dead)continue;const ex=e.pos.x-n.pos.x,ez=e.pos.z-n.pos.z,d2=ex*ex+ez*ez;if(d2<bd){bd=d2;n.tgt=e;}}\n    }",
  "    if(n.retgt<=0||(n.tgt&&n.tgt.dead)){n.retgt=rand(.4,.8);alPick(n);}")
r("n.off=[Math.sin(a)*r,Math.cos(a)*r-2];}","n.off=[Math.sin(a)*r,Math.cos(a)*r-2];if(n.wat)alOff(n);}")
r("wx=dx/dd*sp;wz=dz/dd*sp;}\n    n.fireCd-=dt;","wx=dx/dd*sp;wz=dz/dd*sp;}\n    if(n.wat){const v=alTurn(n,wx,wz);wx=v.x;wz=v.z;}\n    n.fireCd-=dt;")
# 撃たずに待つ間は、その敵へ銃を向ける
r("    let ty;\n    if(n.tgt){","    let ty;const lk=n.tgt||alWat(n);\n    if(n.tgt){")
r("npcShoot(n,e);}\n    else if(Math.hypot(n.vel.x,n.vel.z)>1)","npcShoot(n,e);}\n    else if(lk)ty=Math.atan2(lk.pos.x-n.pos.x,lk.pos.z-n.pos.z);\n    else if(Math.hypot(n.vel.x,n.vel.z)>1)")
r("    if(n.tgt&&!G.song){const e=n.tgt;gpx=","    if(lk&&!G.song){const e=lk;gpx=")
# ロケット弾：すぐそばの手すりや壁に当たる向きでは撃たない（alWall）
r("dir.divideScalar(dist);dir.y+=.02;dir.normalize();const mesh=makeRocket();","dir.divideScalar(dist);dir.y+=.02;dir.normalize();if(alWall(o,dir)){n.fireCd=.5;return;}const mesh=makeRocket();")
# 流れ弾：気づいていない敵に当たる向きには撃たない
r("npcs.some(q=>q.alive&&q!==n&&q.pos.distanceTo(tc)<8)){n.fireCd=.5;return;}","npcs.some(q=>q.alive&&q!==n&&q.pos.distanceTo(tc)<8)||alHold(o,tc)){n.fireCd=.5;return;}")
r("  const hit=rayWorld(o,d,.3,wp==='sr'?200:100);\n","  const hit=rayWorld(o,d,.3,wp==='sr'?200:100);if(hit.kind==='enemy'&&!hit.obj.aggro){if(k)continue;n.fireCd=Math.max(n.fireCd,.35);return;}\n")
r("      if(dist<26)aggroOn(e);\n","      if(alSee(e,dist))aggroOn(e);\n")
# 「まだ撃つな」：待っている群れのそばにいる間の無線（声は前からある物）
r("if(e.aggro&&Math.abs(e.pos.x-P.pos.x)+Math.abs(e.pos.z-P.pos.z)<90)near++;}\n  if(alive>60","if(Math.abs(e.pos.x-P.pos.x)+Math.abs(e.pos.z-P.pos.z)<90)if(e.aggro)near++;else calm++;}\n  if(alive>60")
r("  let near=0,alive=0;for(const e of enemies){if(e.dead)continue;alive++;","  let near=0,alive=0,calm=0;for(const e of enemies){if(e.dead)continue;alive++;")
r("  if((G.clearing||alive===0||near===0)&&RND$()<.35)chatter('idle');","  if(calm>0){if(RND$()<.5)chatter('hold');return;}\n  if((G.clearing||alive===0||near===0)&&RND$()<.35)chatter('idle');")
# 女王の出る波では、いっしょに出てくる群れも待たない
r("aggro:type==='queen'||!PASSIVE[stageIdx],","aggro:type==='queen'||!alCalm(),")
r("sightLine(g.type,!PASSIVE[stageIdx]?false:true);","sightLine(g.type,alCalm());")
# 作戦と、敵の波・無線の入れ違い：10「森の異変」は森、12「甲殻の行進」は渓谷の甲虫型、13「地底への入口」は第一層、15「女王の間」は女王の波にする
r("const EPILOGUE=\"","for(const [m,k] of [[9,7],[11,5],[12,8],[14,6]])MISSIONS[m].src=k;\nconst EPILOGUE=\"")
# 待ち伏せの出る所：決めた出現点が近くに無いとき、出方を選び直す所で止まっていた（const に入れ直していた。そのコマの残りの計算がとぶ）
r("const kind=opts[RND$()*opts.length|0],back=","let kind=opts[RND$()*opts.length|0];const back=")
