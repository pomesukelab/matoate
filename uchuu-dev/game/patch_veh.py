# 車両 3 台（part_veh.js）をゲームにつなぐ。patch.py から読み込む
# 置く、乗る、降りる
r("v.pos.y=floorAt(v.pos.x,v.pos.z);VEH.list.push(v);placeVeh(v);}","v.pos.y=floorAt(v.pos.x,v.pos.z);VEH.list.push(v);placeVeh(v);vkSpawn();}")
r("const v=VEH.cur;VEH.cur=null;rightV(tmpR);P.pos.set(v.pos.x-Math.cos(v.yaw)*3.6,v.pos.y,v.pos.z+Math.sin(v.yaw)*3.6);P.vel.set(0,0,0);P.invuln=Math.max(P.invuln,.6);toast('降車した');","const v=VEH.cur;VEH.cur=null;vkExit(v,-1);toast('降車した');")
r("const v=VEH.near;if(!v||v.dead)return;\n","const v=VEH.near;if(!v||v.dead)return;if(v.kind!=='tank'&&!VTanks.has(v)){toast(v.name+'を準備しています…');return;}\n")
r("VEH.cur=v;G.zoom=false;v.mg=false;if(!VTanks.has(v))v.turYaw=P.yaw;toast(VR.on&&VTanks.has(v)?`${VRS.lefty?'Y':'B'} で、主砲と機銃を切り替え`:VTanks.has(v)?'「機銃」で、屋根の機銃へ':`${v.name}に乗車（もう一度押すと降車）`);","VEH.cur=v;G.zoom=false;v.mg=!!vkD(v).mg0;if(v.mg)mgSet(v);if(!VTanks.has(v))v.turYaw=P.yaw;toast(VR.on&&VTanks.has(v)?`${VRS.lefty?'Y':'B'} で、${vkD(v).gun}と機銃を切り替え`:VTanks.has(v)?v.name+'に乗った':`${v.name}に乗車（もう一度押すと降車）`);")
r("for(const v of VEH.list){if(v.dead)continue;if(Math.hypot(v.pos.x-P.pos.x,v.pos.z-P.pos.z)<6&&Math.abs(v.pos.y-P.pos.y)<3){VEH.near=v;break;}}","{let nd=1e9;for(const v of VEH.list){if(v.dead||Math.abs(v.pos.y-P.pos.y)>3||v.kind!=='tank'&&!VTanks.has(v))continue;const d=vkDist(v,P.pos);if(d<(v.kind==='tank'?3.4:2.8)&&d<nd){nd=d;VEH.near=v;}}}")
# 装甲と、壊れたとき
r("if(NET.on){if(!coIsG())coHit(d);return true;}if(VR.on)vrHurt();v.hp-=d*.55;","if(NET.on){if(!coIsG())coHit(d,v);return true;}if(VR.on)vrHurt();v.hp-=d*vkD(v).ar;")
r("P.pos.set(v.pos.x-Math.cos(v.yaw)*4,v.pos.y,v.pos.z+Math.sin(v.yaw)*4);P.invuln=2;toast('戦車が大破した！');","vkExit(v,-1);P.invuln=2;toast(v.name+'が大破した！');")
r("if(rd<R&&CO.g)coHit(dmg*(1-rd/R)*(DF.self||1));","if(rd<R&&CO.g){if(!(CO.h&&CO.hv===CO.gv))coHit(dmg*(1-rd/R)*(DF.self||1),coMaV());}")
r("else if(T===RP&&rpIn())coHit(d);","else if(T===RP&&rpIn())coHit(d,coMaV());")
r("else if(t===RP&&rpIn())coHit(d);","else if(t===RP&&rpIn())coHit(d,coMaV());")
# 撃つ
r("const v=VEH.cur;if(!v||v.rl>0)return;if(v.ammo<=0){v.rl=.5;","const v=VEH.cur;if(!v)return;if(v.kind!=='tank'){vkFire(v);return;}if(v.rl>0)return;if(v.ammo<=0){v.rl=.5;")
r("function aimDir(o){if(VR.on){if(VEH.cur&&mgMuzzle(null,o))return o;return o.copy(VR.aim);}","function aimDir(o){if(VR.on){if(VEH.cur&&mgMuzzle(null,o))return o;return o.copy(VR.aim);}if(MGF&&mgMuzzle(null,o))return o;")
r("const o=VR.on?muzzle(new V3()):camera.position.clone(),d0=aimDir(new V3());","const o=VR.on||MGF?muzzle(new V3()):camera.position.clone(),d0=aimDir(new V3()),cd0=MGF?0:camOff.dist;")
i=s.index("function shoot(w){"); j=s.index("G.shake=Math.max(G.shake,w.snd==='sg'||w.snd==='sr'?.14:.035);",i); b=s[i:j]; assert b.count("camOff.dist")==4,b.count("camOff.dist"); s=s[:i]+b.replace("cd0=MGF?0:camOff.dist","cd0=MGF?0:CAMD").replace("camOff.dist","cd0").replace("CAMD","camOff.dist")+s[j:]
# ロケット弾の弧
r("      if(r.grav)r.vel.y-=r.grav*dt/steps;\n","      if(r.path){if(vkFly(r,dt/steps))boom=true;}else if(r.grav)r.vel.y-=r.grav*dt/steps;\n")
r("      r.pos.addScaledVector(r.vel,dt/steps);\n      if(r.throw)","      if(!r.path)r.pos.addScaledVector(r.vel,dt/steps);\n      if(r.throw)")
# 二人プレイの知らせ
r("else if(k==='tq'){coSit('g',e[2]|0);}","else if(k==='tq'){coSit('g',e[2]|0,e[3]|0);}\n  else if(k==='mr'){vkRocket(e.slice(2).map(Number),true);}")
r("else if(k==='ts'){coSeats(e[2]|0,e[3]|0);}\n  else if(k==='tx'){coDie(!!e[2]);}","else if(k==='ts'){coSeats(e[2]|0,e[3]|0,e[4]|0,e[5]|0);}\n  else if(k==='tx'){coDie(!!e[2],VEH.list[e[3]|0]);}\n  else if(k==='mr'){vkRocket(e.slice(2).map(Number),true);}")
# 歩く人は車両をすり抜けない
r("collideBk(P.pos,.55);c.floor=Math.max(c.floor,pushFromProps(P.pos,.55,1.5));","collideBk(P.pos,.55);vkWalls(P.pos,VR.on?.28:.42);c.floor=Math.max(c.floor,pushFromProps(P.pos,.55,1.5));")
# スマホの視点：車両の大きさに合わせて離れる
r("const tgtDist=VEH.cur?15:G.zoom","const tgtDist=VEH.cur?vkD(VEH.cur).cam[0]:G.zoom"); r("lift=VEH.cur?4.6:G.zoom","lift=VEH.cur?vkD(VEH.cur).cam[1]:G.zoom")
# 座って運転する姿勢と、両手の形
r("let clip=st.dead||st.down?'Death01':","let clip=st.sit&&TPL.clips.Driving_Loop?'Driving_Loop':st.dead||st.down?'Death01':")
r("return {load,attach,update,get ready(){return !!TPL;}};","return {load,attach,update,arms:crewArms,get ready(){return !!TPL;}};")
# 建物が後ろに迫って視点が近づいたときは、車両の中に入らないよう、屋根の上へ上げる
r("  camera.position.copy(pivot).addScaledVector(dir,t);\n","  camera.position.copy(pivot).addScaledVector(dir,t);if(VEH.cur&&t<8)camera.position.y+=(1-t/8)*2.9;\n")
# レーダー：乗れる車両を青い四角で
r("  for(const e of enemies){if(e.dead)continue;plot(e.pos.x,e.pos.z,","  for(const v of VEH.list)if(!v.dead&&v!==VEH.cur&&VTanks.has(v))plot(v.pos.x,v.pos.z,'#6fb8ff',8,true);\n  for(const e of enemies){if(e.dead)continue;plot(e.pos.x,e.pos.z,")
# 読み込み：戦車のあとに
r("if(!VR.on)tkLoad();resetGame();","enLoad();if(!VR.on)tkLoad().then(vkLoad);resetGame();")
r("<dt>戦車</dt><dd>二人プレイでは同じ戦車に二人で乗れる（運転と主砲／機銃）。地上のミッションでは","<dt>車両</dt><dd>戦車、偵察車、8輪装甲車、ロケット砲車の4種類。二人プレイでは同じ車両に二人で乗れ、別々の車両にも乗れる。地上のミッションでは")
r("戦車のそばで「乗車」を押すと、同じ戦車に二人で乗れます。先に乗った人が運転と主砲、あとの人が機銃です。「席替え」で交代できます。","車両のそばで「乗車」を押すと乗れます。同じ車両に二人で乗ると、先に乗った人が運転と主な武器、あとの人が機銃です。「席替え」で交代できます。別々の車両にも乗れます。")
