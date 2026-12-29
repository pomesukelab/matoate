# 自動エイムをなくす直し（「まだオートエイムが有効になっています」「機銃もあります」）。patch.py の最後のほうで読み込む
# ---- 弾が当たる広さ：自分が狙って撃つ弾は、見えている体の形に当たったときだけ（part_hm.js）
r("    if(raySphere(o,d,e.pos,enemyReach(e))<0)continue;\n    const n=enemySpheres(e,sphBuf);","    if(HM.on){const t=hmRay(e,o,d,tmin,best);if(t!==undefined){if(t>=0){best=t;kind='enemy';obj=e;}continue;}}\n    if(raySphere(o,d,e.pos,enemyReach(e))<0)continue;\n    const n=enemySpheres(e,sphBuf);")
r("const hit=rayWorld(o,d,from,cd0+w.range*2.2,skip);","const hit=rayAim(o,d,from,cd0+w.range*2.2,skip);") # 銃と機銃
r("const hit=rayWorld(o,d,camOff.dist*.9,w.range+camOff.dist);const hp=","const hit=rayAim(o,d,camOff.dist*.9,w.range+camOff.dist);const hp=") # ロケット（まん中に見えている所へ飛ばす）
r("if(rpArm(RP.wk,o,d));else if(RP.wk==='gun'){const hit=rayWorld(o,d,.3,220);","if(rpArm(RP.wk,o,d));else if(RP.wk==='gun'){const hit=rayAim(o,d,.3,220);") # 相方の銃（見た目だけ）
# ---- 稲妻の銃：まん中に見えている敵だけに当たる。前は、まん中から 4m までにいる、いちばん近い敵へ勝手に飛んでいた。当たったあと、まわりの敵へ飛び移るのは、この銃の性能なので残す
r("const hit=rayWorld(o,d,camOff.dist*.9,w.range+camOff.dist);let cur=hit.kind==='enemy'?hit.obj:null;\n  if(!cur){let best=4;for(const e of enemies){if(e.dead)continue;const v=tmpA.set(e.pos.x,e.pos.y+1.2*e.s,e.pos.z).sub(o);const t=v.dot(d);if(t<0||t>w.range+camOff.dist)continue;const lat=Math.sqrt(Math.max(0,v.lengthSq()-t*t))-e.r*.6;if(lat<best){best=lat;cur=e;}}}","const hit=rayAim(o,d,camOff.dist*.9,w.range+camOff.dist);let cur=hit.kind==='enemy'?hit.obj:null;const hp0=cur?o.clone().addScaledVector(d,hit.t):null;")
r("const to=new V3(cur.pos.x,cur.pos.y+1.2*cur.s,cur.pos.z);addBolt(from,to);","const to=k?new V3(cur.pos.x,cur.pos.y+1.2*cur.s,cur.pos.z):hp0;addBolt(from,to);")
r("// lightning: hits what the crosshair is on (or the enemy nearest to it), then jumps to nearby enemies","// lightning: hits what the crosshair is on, then jumps to nearby enemies")
# ---- 車両：砲と機銃の弾は、印の所に見えている物へ飛ぶ（part_sight.js の sgShot）
r("TV=VTanks.has(v)&&tkMuzzle(m,dir);","TV=VTanks.has(v)&&tkMuzzle(m,dir)&&!!sgShot(m,dir);")
r("const o=VR.on||MGF?muzzle(new V3()):camera.position.clone(),d0=aimDir(new V3()),cd0=MGF?0:camOff.dist;","const o=VR.on||MGF?muzzle(new V3()):camera.position.clone(),d0=aimDir(new V3()),cd0=MGF?0:camOff.dist;if(MGF)sgShot(o,d0);")
# ---- 貫通する弾（狙撃銃など）：敵を貫いた所を弾が通ったときに、その敵の傷を入れる。前は、弾が最後まで飛び終わってから、まとめて入れていたので、うしろが空や長い道だと、当たってから最大 1.9 秒おくれていた
r("const run=f=>{if(sn)acts.push(f);else f();};","const run=(f,s)=>{if(sn){f.s=s;acts.push(f);}else f();};")
r("          duHit(hit,hp,d,duS(w,pel));\n        }});}\n        if(hit.kind!=='enemy'||!w.pierce)break;","          duHit(hit,hp,d,duS(w,pel));\n        }},m.distanceTo(HP));}\n        if(hit.kind!=='enemy'||!w.pierce)break;")
