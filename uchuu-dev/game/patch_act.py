# 敵の身ぶり（part_act.js）をゲームにつなぐ：弾の出る所、当たり判定、撃たれたときの揺れ、二人プレイ。patch.py から読み込む
# 弾の出る所と、かまれた相手の場所を、いまの姿に合わせる（pt：0 体、1 頭（ロボットは上半身）、2 腹の先、3 ロボットの砲）
r("function bugPoint(e,lx,ly,lz,out){","function bugPoint(e,lx,ly,lz,out,pt){if(EN.ok&&e.A&&!e.dead)return actPoint(e,pt||0,lx,ly+1.2,lz,out);\n  ")
r("const src=bugPoint(e,0,.75,3.3,tmpA);","const src=EN.ok&&e.A?e.type==='acid'?bugPoint(e,0,.33,-3.8,tmpA,2):bugPoint(e,0,.75,3.6,tmpA,1):bugPoint(e,0,.75,3.3,tmpA);") # 黒いアリは腹の先、女王は口
r("const src=bugPoint(e,0,-.38,-3.2,new V3());","const src=bugPoint(e,0,EN.ok?-.56:-.38,-3.25,new V3(),2);")
r("src=bugPoint(e,1.9,3.2-1.2,3.0,new V3());","src=bugPoint(e,1.88,3.22-1.2,3.3,new V3(),3);")
r("const mp=bugPoint(e,0,.45,3.4,tmpC);const k=Math.min(1,dt*8);","const mp=bitePoint(e,H_,tmpC);const k=Math.min(1,dt*8);")
r("const mp=bugPoint(RP.heldBy,0,.45,3.4,tmpC);","const mp=bitePoint(RP.heldBy,RP,tmpC);")
# 弾の当たる球も、いまの姿の場所へ動かす
r("out[i].c.set(e.pos.x+fx*s[2]*e.s,e.pos.y+s[1]*e.s,e.pos.z+fz*s[2]*e.s);out[i].r=s[3]*e.s;}","if(!ac)out[i].c.set(e.pos.x+fx*s[2]*e.s,e.pos.y+s[1]*e.s,e.pos.z+fz*s[2]*e.s);out[i].r=s[3]*e.s;}")
r("mi=e.def.mesh,list=enSph(e);\n  for(let i=0;i<list.length;i++){const s=list[i];","mi=e.def.mesh,list=enSph(e),ac=EN.ok&&e.A&&!e.dead;if(ac)actSph(e,list,out);\n  for(let i=0;i<list.length;i++){const s=list[i];")
r("const cr=1-(e.crouch||0)*.3;","const cr=ac?1+clamp(e.A.T.y,-1,0)*.12:1-(e.crouch||0)*.3;")
# 撃たれたとき：当たった向きに体が揺れる（part_act.js の actHit）。止まる長さなどは変えない
r("e.flash=ric?.03:.07;e.rec=Math.min(1,(e.rec||0)+(ric?.2:.6));G.hitT=.08;return ric;}","e.flash=ric?.03:.07;e.rec=Math.min(1,(e.rec||0)+(ric?.2:.6));G.hitT=.08;actHit(e,dir,force,dmg,blast,ric);return ric;}")
r("  // flinch: share of max HP decides how long it stops;","  actHit(e,dir,force,dmg,blast,ric);\n  // flinch: share of max HP decides how long it stops;")
# 体の傾き（のけぞりなど）は part_act.js が付けるので、飛ばされるときと倒れるときは、土台の向きから始める
r("_e.set(e.pitch-(e.rec||0)*.32+(e.vp||0),e.yaw,e.roll,'YXZ');e.tq.setFromEuler(_e);e.tw.set(0,0,0);","_e.set(e.pitch+actOld(e),e.yaw,e.roll,'YXZ');e.tq.setFromEuler(_e);e.tw.set(0,0,0);")
r("else{_e.set(e.pitch-(e.rec||0)*.32+(e.vp||0),e.yaw,e.roll,'YXZ');_q.setFromEuler(_e);}b.quaternion.set(","else{_e.set(e.pitch+actOld(e),e.yaw,e.roll,'YXZ');_q.setFromEuler(_e);}b.quaternion.set(")
# 二人プレイ：動きの番号と進みを、敵 1 体に 1 バイトで送る
r("dv.setInt8(o++,clamp(Math.round((e.pitch-(e.rec||0)*.32+(e.vp||0))/.02),-127,127));","dv.setInt8(o++,clamp(Math.round((e.pitch+actOld(e))/.02),-127,127));")
r("|(e.flash>0?8:0)|","|(e.flash>0||e.fln?8:0)|") # 前に送ってから 1 発でも当たっていれば、相方に知らせる（光るのは 0.07 秒だけなので、送る合間に消えて伝わらないことが多かった）
r("|(e.def.fly&&e.curl>.3?128:0);b[o++]=fl;","|(e.def.fly&&e.curl>.3?128:0);b[o++]=fl;e.fln=0;")
r("c===0?{...hdr,c,e:packEnemies(part)}:{c,t:hdr.t,e:packEnemies(part)}","c===0?{...hdr,c,e:packEnemies(part),a:actPack(part)}:{c,t:hdr.t,e:packEnemies(part),a:actPack(part)}")
r("const dv=new DataView(b.buffer);\n    const tnow=performance.now();","const dv=new DataView(b.buffer),ax=typeof d.a==='string'?atob(d.a):'';\n    const tnow=performance.now();")
r("if(fl&8)e.flash=.07;","if(fl&8){if(!(e.flash>0))actNet(e);e.flash=.07;}{const v=ax.charCodeAt(o/SNAP_BYTES)|0;e.nac=v>>4;e.nau=(v&15)/15;}")
# 倒れ方：物理計算の箱を、体に合わせて作り直す。弾で倒したときは、その場へくずれ落ちる（part_act.js の actDie・actFall）
r("function makeCorpse(e,dir,force){\n  if(!PHYS)return false;","function makeCorpse(e,dir,force){\n  if(!PHYS)return false;if(EN.ok)return actDie(e,dir,force);")
r("if(e.body){const b=e.body;e.cp.set(b.position.x,b.position.y,b.position.z);e.cq.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);","if(e.body){const b=e.body;if(e.co)actFall(e,b,dt);else{e.cp.set(b.position.x,b.position.y,b.position.z);e.cq.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);}")
r("if(e.cq){e.cp.y-=dt*2.5*e.s;","if(e.cq){e.cp.y-=dt*2.5*e.s;if(e.sl&&e.sl.p)e.sl.p.y-=dt*2.5*e.s;")
r("const t=raySphere(o,d,e.cp,e.r*.85);","const t=raySphere(o,d,e.body.position,e.r*.85);")
r("  if(e.hp<=0)killEnemy(e,dir,force);\n  return ric;","  if(e.hp<=0){e.kb=!!blast;killEnemy(e,dir,force);}\n  return ric;")
# 倒した瞬間の手ごたえ：散弾銃は強めに跳ねさせ（ひるむ長さと押される量は前と同じ。押すのは 6 より強い弾だけ）、脚が 1 本とれることもある。跳ね方は part_act.js の actHop、しぶきは part_spl.js の bleed
r("hurtEnemy(hit.obj,w.dmg*fall,d,w.pierce?12:4);","hurtEnemy(hit.obj,w.dmg*fall,d,w.pierce?12:pel>1?6:4);")
r("else if(!e.def.mech&&force>10){const k=1+(RND$()*2|0);for(let j=0;j<k;j++)loseLeg(e,dir,force);}","else if(!e.def.mech&&(force>10||force>=6&&RND$()<.5)){const k=force>10?1+(RND$()*2|0):1;for(let j=0;j<k;j++)loseLeg(e,dir,force);}")
r("hostEv('k',e.nid,+dir.x.toFixed(2),+dir.z.toFixed(2),Math.round(force*10)/10);","hostEv('k',e.nid,+dir.x.toFixed(2),+dir.z.toFixed(2),Math.round(force*10)/10,e.kb?1:0);")
r("if(en&&!en.dead){en.hidden=false;killEnemy(","if(en&&!en.dead){en.hidden=false;en.kb=e[6]==null?+e[5]>=8:!!e[6];killEnemy(")
r("const J=b.mass*clamp(imp*1.1,2,9)*(e.type==='queen'?.12:e.type==='robot'?.25:1);","const J=b.mass*clamp(imp*1.1,2,9)*(e.type==='queen'?.12:e.type==='robot'?.25:1)*(e.sl&&e.sl.t<e.sl.T?.35:1);")
r("const f=1-Math.max(0,dd)/R,b=e.body;b.wakeUp();","const f=1-Math.max(0,dd)/R,b=e.body;b.wakeUp();if(e.sl)e.sl.t=99;")
r("    if(e.dead){if(e.body){const dd=p.distanceTo(e.cp)-e.r;","    if(e.dead){if(e.body&&!(e.type==='queen'&&e.A&&e.A.td<2.4)){const dd=p.distanceTo(e.cp)-e.r;") # 女王が倒れるときの小さな爆発では、女王自身は動かさない（脚が消えたり、はねたりしていた）
# 爆発やロケット弾が、遠くの敵の当たり判定まで計算しないようにする（答えは同じ）
r("    const n=enemySpheres(e,sphBuf);let d=Infinity;","    if(p.distanceTo(e.pos)>R+enemyReach(e)+2.5*e.s)continue;const n=enemySpheres(e,sphBuf);let d=Infinity;")
r("for(const e of enemies){if(e.dead)continue;const n=enemySpheres(e,sphBuf);","for(const e of enemies){if(e.dead||r.pos.distanceTo(e.pos)>enemyReach(e)+2.5*e.s+1)continue;const n=enemySpheres(e,sphBuf);",2)
# 敵の計算を軽くする（答えは同じ）：敵どうしを離す計算で、同じ値を何度も読まない。歩いて物を倒すときの関数を、毎回作らない
r("    for(let j=i-1;j>=0;j--){\n      const o=enemies[j];if(o.dead)continue;\n      const sx=e.pos.x-o.pos.x,sz=e.pos.z-o.pos.z,mr=(e.r+o.r)*.8;\n      if(Math.abs(sx)>mr||Math.abs(sz)>mr||Math.abs(e.pos.y-o.pos.y)>3)continue;","    for(let j=i-1,p_=e.pos,r_=e.r;j>=0;j--){\n      const o=enemies[j];if(o.dead)continue;\n      const q_=o.pos,sx=p_.x-q_.x,mr=(r_+o.r)*.8;if(sx>mr||sx<-mr)continue;const sz=p_.z-q_.z;\n      if(sz>mr||sz<-mr||Math.abs(p_.y-q_.y)>3)continue;")
r("if(e.moving>.2)bkNear(e.pos.x,e.pos.z,e.r*.55,(it,dx,dz)=>{const d=Math.hypot(dx,dz)||1;breakBk(it,e.vel.x*.8+dx/d*3,3,e.vel.z*.8+dz/d*3);});}","if(e.moving>.2){_bkE=e;bkNear(e.pos.x,e.pos.z,e.r*.55,bkStep);}}")
# 壁や仲間に押されて 1 コマで飛ぶところを、見た目だけなめらかにする（part_act.js の enEase）
r("    if(e.type==='spider')spPose(e,dt,e.vel.y);\n  }\n}\n","    if(e.type==='spider')spPose(e,dt,e.vel.y);\n  }\n  enEaseAll(dt);\n}\n")
