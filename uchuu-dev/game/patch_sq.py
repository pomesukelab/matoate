# 隊員・自分（三人称）・相方の兵士の動き（part_sq.js）をゲームにつなぐ。patch.py から読み込む
r("return {load,attach,update,arms:crewArms,get ready(){return !!TPL;}};","return {load,attach,update:(sk,dt,st)=>SQ.update(sk,dt,st,update),arms:crewArms,K:{tpl:()=>TPL,curl},get ready(){return !!TPL;}};")
# 隊員（ホストと 1 人のとき）
r("{air:!n.onGround,down:n.downT>0,far:camFar(n.pos)}","{n,dn:n.downT,v:n.vel,fl:n.floor,air:!n.onGround,down:n.downT>0,far:camFar(n.pos)}")
r("      n.deadT-=dt;n.vel.y-=28*dt;n.pos.addScaledVector(n.vel,dt);\n      if(n.pos.y<=n.floor){n.pos.y=n.floor;n.vel.set(0,0,0);}\n","      const sink=SQ.dead(n,dt);\n")
r("m.root.position.copy(n.pos);if(m.T&&m.T.sk&&m.root.visible)SKIN.update(m.T.sk,dt,{hs:0,dead:true});\n      if(n.deadT<=0&&m.root.visible){m.root.visible=false;m.sh.visible=false;}\n","const sdt=VR.on?vrAnim(n,dt):dt;if(sdt||!VR.on)m.root.position.copy(n.pos);m.sh.position.set(n.pos.x,n.floor+.04,n.pos.z);if(m.T&&m.T.sk&&m.root.visible){if(sdt)SKIN.update(m.T.sk,sdt,{hs:0,dead:true,n,v:n.vel,fl:n.floor,sink});}\n")
r("let ty;const lk=n.tgt||alWat(n);","let ty;const lk=n.tgt||alWat(n);SQ.tick(n,dt,lk);")
r("if(n.downT<=0&&n.fireCd<=0&&G.state==='playing')npcShoot(n,e);","if(n.downT<=0&&n.fireCd<=0&&G.state==='playing'&&SQ.can(n))npcShoot(n,e);")
r("    n.fireCd-=dt;\n    if(n.downT>0){n.downT-=dt;","    if(n.upT>0){const u=1-n.upT*1.55;wx*=u;wz*=u;}\n    n.fireCd-=dt;\n    if(n.downT>0){n.downT-=dt;if(!n.onGround&&n.downT<.85)n.downT=.72+n.sgr*.3;") # 空中にいる間は起き上がらない。起き上がってすぐは、ゆっくり動き出す
r("n.hp=0;n.alive=false;n.deadT=5;n.vel.set(0,3,0);","n.hp=0;n.alive=false;n.deadT=SQ.DEADT;n.vel.y=0;")
r("if(n.alive){knockNPC(n,dir,8+14*f,6+7*f);chatter('knock',n.name);}","if(n.alive){knockNPC(n,dir,8+14*f,6+7*f);chatter('knock',n.name);}else{n.vel.set(dir.x*(8+14*f),6+7*f,dir.z*(8+14*f));n.onGround=false;}")
# 撃ったとき：反動、弾の入れかえ。銃口の場所は、銃の形ごと
r("n.m.gp.localToWorld(new V3(0,.01,1.17))","n.m.gp.localToWorld(SQ.muz(n))")
r("n.fireCd=rand(2.8,4.5);n.burst=0;return;}","n.fireCd=rand(2.8,4.5);n.burst=0;SQ.fired(n,'rl');return;}")
r("{n.burst=Math.floor(rand(4,8));if(RND$()<.04)chatter('ammo',n.name);}","n.burst=Math.floor(rand(4,8));")
r("  if(npcSfxT<=0){npcSfxT=.05;const dd=n.pos.distanceTo(P.pos);if(wp==='sr'&&","  SQ.fired(n,wp);\n  if(npcSfxT<=0){npcSfxT=.05;const dd=n.pos.distanceTo(P.pos);if(wp==='sr'&&")
# 自分（三人称）と相方
r("down:P.downT>0||!!P.downed,dead:false,fp:FP.on}","down:P.downT>0||!!P.downed,dead:false,fp:FP.on,me:1,dn:P.downed?9:P.downT,v:P.vel,fl:P.floorY}")
r("{down:!!RP.down,far:camFar(RP.pos)}","{rp:RP,down:!!RP.down,far:camFar(RP.pos)}")
r("  if(!RP||RP.down)return;if(coShot())return;","  if(!RP||RP.down)return;RP.shN=(RP.shN|0)+1;if(coShot())return;")
# 二人プレイ：参加した人の画面の隊員
r("n.tgt.nid||0:0,n.downT>0?1:0]),","n.tgt.nid||0:0,n.downT>0?1:0,SQ.bits(n)]),")
r("n.ptgt=a[6]|0;n.downT=a[7]?1:0;","n.ptgt=a[6]|0;n.downT=a[7]?1:0;SQ.net(n,a[8]);")
r("m.hpFill.visible=m.hpBg.visible=false;if(m.T&&m.T.sk)SKIN.update(m.T.sk,dt,{hs:0,dead:true});continue;}","m.hpFill.visible=m.hpBg.visible=false;const sink=SQ.netDead(n,dt);if(m.T&&m.T.sk&&m.root.visible)SKIN.update(m.T.sk,dt,{hs:0,dead:true,n,sink});continue;}\n    if(n.dsk){n.dsk=0;m.root.visible=true;m.sh.visible=QLV<2||MOB;}if(n.rlT>0)n.rlT-=dt;")
r("{down:!!n.downT,far:camFar(n.pos)}","{n,down:!!n.downT,far:camFar(n.pos)}")
r("if(e&&!e.dead&&!e.hidden){n.fireCd=rand(.11,.2);","if(e&&!e.dead&&!e.hidden){n.fireCd=rand(.11,.2);n.shN=(n.shN|0)+1;")
r("    updateNPCs(dt);animRP(dt);if(G.state==='playing')updateRevive(dt);","    if(G.state==='over')SQ.meDie(dt);updateNPCs(dt);animRP(dt);if(G.state==='playing')updateRevive(dt);")
r("  if(!over){boomFX(p,R);flashLight","  SQ.boom(p,R);if(!over){boomFX(p,R);flashLight")
# スマホと PC のカメラ：段を 1 つ上がるたびに 20cm 跳ねないように、なめらかに持ち上げる（自分の体と同じ計算）
r("const pivot=tmpA.set(P.pos.x,P.pos.y+2.6,P.pos.z);","const pivot=tmpA.set(P.pos.x,P.pos.y+2.6+SQ.step(dt),P.pos.z);")
r("camera.position.set(P.pos.x,P.pos.y+FP.eye+FP.bob,P.pos.z)","camera.position.set(P.pos.x,P.pos.y+FP.eye+FP.bob+SQ.step(dt),P.pos.z)")
# 声が出る瞬間に、話す隊員が身ぶりをする
r("const m=radioQ.shift();if(m){showSub(m.sp,m.t);","const m=radioQ.shift();if(m){SQ.say(m);showSub(m.sp,m.t);")
r("else ty=P.yaw;\n    n.yaw=angLerp(","else ty=SQ.face(n,dt);\n    n.yaw=angLerp(")
