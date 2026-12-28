# 炎の見え方（part_flame.js）をゲームにつなぐ。patch.py の最後のほうで読み込む
r("function updateFX(dt){\n  xfUpdate(dt);\n","function updateFX(dt){\n  xfUpdate(dt);flUpdate(dt);\n")
r("function clearFX(){xfClear();clearSparks();","function clearFX(){xfClear();flClear();clearSparks();")
r("function addFX(P_,x,y,z,vx,vy,vz,s0,s1,life,kind){\n","function addFX(P_,x,y,z,vx,vy,vz,s0,s1,life,kind){\n  if(P_===FIRE&&FL.ok){flFrom(x,y,z,vx,vy,vz,s0,s1,life);return;}\n")
# ---- 火炎放射（自分と相方）。火を前へ長く伸ばす。銃口の丸い光はやめる
r("  for(let i=0;i<(HQ?3:2);i++){const sp=rand(24,32);addFX(FIRE,m.x+d.x*.6,","  if(FL.ok)flJet(m,d,0);else for(let i=0;i<(HQ?3:2);i++){const sp=rand(24,32);addFX(FIRE,m.x+d.x*.6,")
r("  if(RND$()<.5)addFX(GLOW,m.x+d.x*2,m.y+d.y*2,m.z+d.z*2,","  if(RND$()<.5&&!FL.ok)addFX(GLOW,m.x+d.x*2,m.y+d.y*2,m.z+d.z*2,")
r("else if(RP.wk==='flame'){for(let i=0;i<2;i++){","else if(RP.wk==='flame'){if(FL.ok)flJet(o,d,1);else for(let i=0;i<2;i++){")
# ---- 燃えている敵（ホストとゲスト）
r("e.hp-=e.burnDps*dt;if(RND$()<dt*12)addFX(FIRE,","e.hp-=e.burnDps*dt;if(FL.ok)flBurn(e,dt);else if(RND$()<dt*12)addFX(FIRE,")
r("  if(e.burnT>0&&RND$()<dt*12)addFX(FIRE,","  if(e.burnT>0&&FL.ok)flBurn(e,dt);else if(e.burnT>0&&RND$()<dt*12)addFX(FIRE,")
# ---- 燃える床：1 つの炎が長く燃えるので、数を減らす。上に重なっていた、丸い橙色の光はやめる
r("if((Z.f+=dt*(HQN?26:17)*k*","if((Z.f+=dt*(HQN?26:17)*(FL.ok?.7:1)*k*")
r("  if(RND$()<dt*5)addFX(GLOW,Z.x","  if(RND$()<dt*5&&!FL.ok)addFX(GLOW,Z.x")
# ---- 燃える車と、こわれた車両：炎と、立ちのぼる黒い煙（flWreck）
r("    if(p.fireT>0){p.fireT-=dt;\n      if(RND$()<.55)smoke.emit(","    if(p.fireT>0){p.fireT-=dt;if(FL.ok&&xfOn())flWreck(p,b.position.x,b.position.y+p.he.y*.4,b.position.z,dt,1.5,clamp((p.fireT-1.5)/4,0,1));else{\n      if(RND$()<.55)smoke.emit(")
r("rand(-1,1),rand(2,5),rand(-1,1),rand(.3,.6),1,.55,.15);}\n  }\n  crashT-=dt;","rand(-1,1),rand(2,5),rand(-1,1),rand(.3,.6),1,.55,.15);}}\n  }\n  crashT-=dt;")
r("if(v.dead&&time-T.bn<40&&(T.bs=(T.bs||0)-dt)<=0){","if(v.dead&&time-T.bn<40&&FL.ok&&xfOn()){const q=v.kind==='scout';flWreck(T,v.pos.x,v.pos.y+(q?.9:1.7),v.pos.z,dt,q?1.5:2.1,clamp((30-time+T.bn)/8,0,1));}else if(v.dead&&time-T.bn<40&&(T.bs=(T.bs||0)-dt)<=0){")
# ---- ブリザード：白い冷気の筋。火炎放射器と同じ動きの絵を、空と日ざしの色で描く
r("function frostShot(w,m,d,vis){\n  for(let i=0;i<(HQN?4:3);i++){","function frostShot(w,m,d,vis){\n  if(FL.ok)flJet(m,d,vis?1:0,1);else for(let i=0;i<(HQN?4:3);i++){")
# ---- 元の板の煙（SMOKE）を、流れの計算の煙にする
r("  if(P_===FIRE&&FL.ok){flFrom(x,y,z,vx,vy,vz,s0,s1,life);return;}\n","  if(P_===FIRE&&FL.ok){flFrom(x,y,z,vx,vy,vz,s0,s1,life);return;}\n  if(P_===SMOKE&&XFP[kind]&&xfOn()){xfPuff(x,y,z,vx,vy,vz,s0,s1,life,XFP[kind]);return;}\n")
