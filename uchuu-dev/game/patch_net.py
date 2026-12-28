# 二人プレイ（Quest とスマホ）。patch.py から読み込む
r("function nickOf(){return (NET.nick||'隊員').slice(0,12);}","function nickOf(){return (NET.nick||(VR.on?'Quest':'隊員')).slice(0,12);}")
r("NET.room.presence({h:{nick:nickOf()}});","coH(0);coWake(true);tkPhone();")
r("""    if(g&&!NET.matePeer){NET.matePeer=g.peer;coopMsg(`${String(g.presence.g.nick||'相方')} が参加しました。ミッションを選んで出撃してください。`);toastSafe('相方が参加しました');}""",
"""    if(g&&NET.matePeer&&g.peer!==NET.matePeer&&!ch.peers.some(p=>p.peer===NET.matePeer)){if(NET.on){NET.on=false;removeRP();CO.g=0;CO.mg.on=0;}NET.matePeer=null;} // 相方がページを開き直して入ってきた
    if(g&&!NET.matePeer){NET.matePeer=g.peer;NET.goneT=0;NET.mateNick=String(g.presence.g.nick||'相方').slice(0,10);coopMsg(`${NET.mateNick} が参加しました。ミッションを選んで出撃してください。`);coJoined();}""")
r("coopMsg(`部屋番号 ${NET.code} を作りました。相手の画面に部屋が出ない場合は、この番号を伝えて「番号で参加」してもらってください。`);","coopMsg(NET.R.p2p?`部屋番号は ${NET.code} です。相手に同じページの「二人プレイ」を開いてもらい、この番号を入れてもらってください。${P2P.mng&&!P2P.mic?'（マイクが許可されなかったので、「VPN ごしに遊ぶ」は OFF です）':''}`:`部屋番号 ${NET.code} を作りました。相手の画面に部屋が出ない場合は、この番号を伝えて「番号で参加」してもらってください。`);")
r("  NET.room.presence({g:{nick:nickOf()}});\n","  NET.room.presence({g:{nick:nickOf()}});coWake(true);tkPhone();NET.room.on('h',m=>{if(!m.sameTab)onHostPose(m.data);});\n")
r("if(h){NET.matePeer=h.peer;NET.goneT=0;}else if","if(h){const nw=!NET.matePeer,b=h.presence.h.b?1:0;NET.matePeer=h.peer;NET.goneT=0;if(b!==NET.hostBusy||nw){NET.hostBusy=b;if(!NET.on&&!NET.want)coGuestMsg();}}else if")
r("  NET.room=null;NET.role=null;NET.code=null;NET.matePeer=null;NET.on=false;renderCoop();","  NET.room=null;NET.role=null;NET.code=null;NET.matePeer=null;NET.on=false;NET.goneT=0;NET.want=0;NET.hostBusy=0;NET.startMsg=null;NET.msg='';coWake(false);renderCoop();")
r("toastSafe('ホストとの接続が切れました');setTimeout(toTitle,1500);}coopMsg('ホストが退出しました。');}","toastSafe('ホストとの接続が切れました');setTimeout(()=>{if(!NET.on&&G.state!=='title')toTitle();},1500);}coopMsg('ホストとの接続が切れました。つなぎ直しています…');}")
r("coopMsg(`部屋 ${NET.code} で相手を待っています。`);}","coopMsg(`部屋番号は ${NET.code} です。相手を待っています。`);}")
# 出撃：相方がいなくても、部屋があるときは決まった種で街を作る（途中から入れるように）
r("""  NET.seed=(RND$()*1e9)|0;NET.on=!!NET.matePeer;NET.seq=0;NET.out=[];NET.ack=0;NET.gIn=0;NET.nid=0;NET.pid=0;
  NET.startMsg=NET.on?{t:'start',m,d:diffIdx,seed:NET.seed}:null;NET.startT=0;NET.guestSeed=0;
  if(NET.on){NET.room.emit('ctl',NET.startMsg).catch(()=>{});NET.R.presence({coop:{code:NET.code,nick:nickOf(),busy:true}});}
  else NET.seed=null;""","""  NET.seed=(Math.random()*1e9)|0;NET.ep=(NET.ep|0)+1;NET.on=!!NET.matePeer;NET.seq=0;NET.out=[];NET.ack=0;NET.gIn=0;NET.nid=0;NET.pid=0;
  NET.startMsg={t:'start',m,d:diffIdx,seed:NET.seed,ep:NET.ep};NET.startT=0;NET.guestSeed=0;coH(1);coGrace(60000);
  if(NET.on){NET.room.emit('ctl',NET.startMsg).catch(()=>{});NET.R.presence({coop:{code:NET.code,nick:nickOf(),busy:true}});}""")
r("if(d.t==='start'){if(NET.on&&NET.seed===(d.seed|0)&&G.state!=='title')return;NET.on=true;","if(d.t==='start'){if(NET.on&&NET.seed===(d.seed|0)&&NET.ep===(d.ep|0)&&G.state!=='title')return;NET.on=true;NET.ep=d.ep|0;NET.want=0;coGrace(60000);")
r("startGame(clamp(d.m|0,0,MISSIONS.length-1),true);}","startGame(clamp(d.m|0,0,MISSIONS.length-1),true);if(d.mid)toastSafe('作戦に途中から加わった');}")
r("""  if(!g||NET.role!=='host')return;
  NET.guestSeed=g.s|0;
  if(!NET.on)return;""","""  if(!g||NET.role!=='host')return;
  if(g.out){if(NET.on&&(g.out|0)===(NET.ep|0))coMateOut();return;}
  if(!NET.on){if(g.want&&coBusy()&&!(NET.wantT>performance.now())){NET.wantT=performance.now()+4000;coRejoin();}return;}
  {const s0=NET.guestSeed;NET.guestSeed=(g.ep|0)===(NET.ep|0)?g.s|0:0;if(!Array.isArray(g.p)||NET.guestSeed!==NET.seed)return;if(s0!==NET.seed)coGrace(4000);}""")
r("NET.room.presence({g:{nick:nickOf(),s:NET.seed|0,","NET.room.presence({g:{nick:nickOf(),s:NET.seed|0,ep:NET.ep|0,")
r("if(NET.snapT<=0&&(G.state==='playing'||G.state==='paused')){NET.snapT=.125;sendSnap();}","if(NET.snapT<=0&&(G.state==='playing'||G.state==='paused')){NET.snapT=NET.R.p2p?.1:.125;sendSnap();}\n    if(NET.R.p2p&&G.state==='playing'&&(NET.hT=(NET.hT||0)-dt)<=0){NET.hT=.05;NET.room.emit('h',hostPose()).catch(()=>{});}")
i0=s.index("    h:{rv:+(reviveT/REV_T).toFixed(2),p:[");i1=s.index("    n:npcs.map(n=>[");s=s[:i0]+"    h:NET.R.p2p?undefined:hostPose(),\n"+s[i1:]
i0=s.index("    if(d.h){if(!RP)makeRP();const h=d.h;");i1=s.index("    if(Array.isArray(d.n))syncNPCProxies(d.n);");s=s[:i0]+"    if(d.h)onHostPose(d.h);\n"+s[i1:]
# 途中参加：壊れた建物は、崩れる動きなしで消す
r("else if(k==='bd'){const b=buildings[e[2]|0];if(b&&b.state===0){","else if(k==='bd'){const b=buildings[e[2]|0];if(b&&b.state===0&&e[3])coGone(b);else if(b&&b.state===0){")
r("dropRails(br);sfx.rumble(br.c.x,br.c.z);}}\n  else if(k==='wv')","dropRails(br);if(!e[3])sfx.rumble(br.c.x,br.c.z);}}\n  else if(k==='wv')")
r("if(G.wave===0)banner(ST.name,MISSIONS[stageIdx].area,3.4);}","if(G.wave===0&&!e[3])banner(ST.name,MISSIONS[stageIdx].area,3.4);}")
# 作戦室へ戻る・終わる
r("function toTitle(){$('mateMark').hidden=true;reviveRing.visible=reviveFill.visible=false;if(NET.host&&NET.on)NET.room.emit('ctl',{t:'title'}).catch(()=>{});NET.on=false;NET.seed=null;removeRP();P.downed=false;","function toTitle(){$('mateMark').hidden=true;reviveRing.visible=reviveFill.visible=false;if(NET.guest)coOut();coLobby();")
r("  hostEv('end',win?1:0);P.downed=false;\n","  hostEv('end',win?1:0);P.downed=false;NET.evT=0;coH(0);\n")
# 建物の非常階段：二人プレイではスマホ側にもあるので、歩いて上がれるようにする
r("  if(VR.on)vstClear();\n","  if(VR.st)vstClear();\n")
r("VST.on=VR.on?vstOn():null;const spd=(G.zoom?4.8:8.8)*(VR.on?VRC.speed*(VST.on?.42:1):1)*bindK(P);","VST.on=VST.list.length?vstOn():null;const spd=(G.zoom?4.8:8.8)*(VR.on?VRC.speed*(VST.on?.42:1):VST.on?.5:1)*bindK(P);")
r("  if(VR.on)vstWalls(P.pos,.55);const c=collide(P.pos,VR.on&&VST.on?.36:.55,.3);","  if(VST.list.length)vstWalls(P.pos,.55);const c=collide(P.pos,VST.on?.36:.55,.3);")
# スマホの画面：タイトルに「二人プレイ」を出す
r("""作戦を選ぶ<i class="chev" aria-hidden="true"></i></button>""","""作戦を選ぶ<i class="chev" aria-hidden="true"></i></button> <button class="ghost" id="coBtn" type="button">二人プレイ</button>""")
r("$('coopHost').addEventListener('click'","$('coBtn').addEventListener('click',e=>{e.stopPropagation();coOpen();});$('coopWant').addEventListener('click',()=>{initAudio();coWant();});\n$('coopHost').addEventListener('click'")
r("""<button class="ghost small" id="coopLeave" hidden type="button">部屋を出る</button>""","""<button class="go small" id="coopWant" hidden type="button">途中から参加</button><button class="ghost small" id="coopLeave" hidden type="button">部屋を出る</button>""")
r("$('coopHost').hidden=!!NET.role;$('coopLeave').hidden=!NET.role;","$('coopHost').hidden=!!NET.role;$('coopLeave').hidden=!NET.role;$('coopWant').hidden=!(NET.role==='guest'&&NET.hostBusy&&!NET.on&&!NET.want);")
# 結果の画面：参加した側は、ホストの操作を待つ
r("は、失敗したため持ち越されません。`:'');","は、失敗したため持ち越されません。`:'');if(NET.role==='guest')$('resNote').textContent+='　次の作戦は、ホストが選びます。このまま待っていれば、自動で始まります。';")
r("遠くの形の簡略化：meshoptimizer（MIT）。","遠くの形の簡略化：meshoptimizer（MIT）。二人プレイの通信：PeerJS（© 2015 Michelle Bu and Eric Zhang、MIT）と、その無料の共有サーバー。")

# ---- 同じ戦車に二人で（part_crew.js）
r("  if(NET.guest)base.x+=GRIDMAP[MAPTYPE]?0:8,base.z+=GRIDMAP[MAPTYPE]?20:6;\n","  coReset();\n")
r("  for(const v of VEH.list){if(v!==VEH.cur&&!v.dead){v.spd*=Math.max(0,1-dt*3);placeVeh(v);}}","  for(const v of VEH.list){if(v!==VEH.cur&&!v.dead){if(NET.on&&VTanks.has(v))coVeh(v,dt);else{v.spd*=Math.max(0,1-dt*3);placeVeh(v);}}}")
r("  if(G.state!=='playing'||P.downed)return;\n  if(VEH.cur){const v=VEH.cur;VEH.cur=null;","  if(G.state!=='playing'||P.downed)return;if(NET.on){coBoard();return;}\n  if(VEH.cur){const v=VEH.cur;VEH.cur=null;")
r("const v=VEH.cur;if(VR.on&&VTanks.has(v)){tkDrive(v,dt);return;}","const v=VEH.cur;if(VTanks.has(v)){if(NET.on&&!coAuth())coRide(v,dt);else tkDrive(v,dt);return;}")
r("if(VR.on&&VEH.cur.mg)mgTick(dt);else if(input.fire)vehFire();return;}","if(VEH.cur.mg&&VTanks.has(VEH.cur))mgTick(dt);else if(input.fire&&(!NET.on||coAuth()))vehFire();return;}")
r("v.ammo--;v.rl=VR.on&&VTanks.has(v)?2.4:TANK.reload;","v.ammo--;v.rl=VTanks.has(v)?2.4:TANK.reload;CO.nf++;")
r("const dir=hp.sub(m).normalize();const TV=VR.on&&tkMuzzle(m,dir);","const ap=hp.clone(),dir=hp.sub(m).normalize(),TV=VTanks.has(v)&&tkMuzzle(m,dir);if(TV&&!VR.on){ap.sub(m).normalize();if(ap.dot(dir)>.985)dir.copy(ap);}")
r("function hurtVehicle(d){const v=VEH.cur;if(!v)return false;if(VR.on)vrHurt();","function hurtVehicle(d){const v=VEH.cur;if(!v)return false;if(NET.on){if(!coIsG())coHit(d);return true;}if(VR.on)vrHurt();")
r("if(rd<R){const f=1-rd/R,dir=tmpA.set(RP.pos.x-p.x,0,RP.pos.z-p.z);","if(rd<R&&CO.g)coHit(dmg*(1-rd/R)*(DF.self||1));else if(rd<R){const f=1-rd/R,dir=tmpA.set(RP.pos.x-p.x,0,RP.pos.z-p.z);")
r("else if(T===RP){NET.rpDot=","else if(T===RP&&rpIn())coHit(d);\n  else if(T===RP){NET.rpDot=")
r("else if(rpTarget()&&tmpA.set(RP.pos.x,RP.pos.y+1.1,RP.pos.z).distanceTo(w.pos)<1.5)hit=RP;","else if(rpTarget()&&!CO.g&&tmpA.set(RP.pos.x,RP.pos.y+1.1,RP.pos.z).distanceTo(w.pos)<1.5)hit=RP;")
r("function hurtTarget(t,d){if(t===P)hurtPlayer(d);else if(t===RP){","function hurtTarget(t,d){if(t===P)hurtPlayer(d);else if(t===RP&&rpIn())coHit(d);else if(t===RP){")
r("function knockTarget(t,dir,f,up){if(t===RP){","function knockTarget(t,dir,f,up){if(t===RP&&rpIn())return;if(t===RP){")
r("&&!(T===P&&(P.invuln>0||P.rollT>0||VEH.cur))){","&&!(T===P&&(P.invuln>0||P.rollT>0||VEH.cur))&&!(T===RP&&rpIn())){")
r("  m.root.visible=!RP.vk;rpTank(RP.vk,RP.vy,RP.ty);\n","  if(!VTanks.size){m.root.visible=!RP.vk;rpTank(RP.vk,RP.vy,RP.ty);}\n")
r("function animRP(dt){\n  if(!RP)return;const m=RP.m;\n","function animRP(dt){\n  if(!RP||RP.inT)return;const m=RP.m;if(VTanks.size)m.root.visible=true;\n")
r("function rpShot(){\n  if(!RP||RP.down)return;\n","function rpShot(){\n  if(!RP||RP.down)return;if(coShot())return;\n")
r("  else if(k==='rv'){if(P.downed)reviveSelf();}\n  else if(k==='rk'){visRocket(e.slice(2));}\n  else if(k==='bkb'){netBreakBk(+e[2],+e[3],+e[4],+e[5]);}\n  else if(k==='bdg')","  else if(k==='rv'){if(P.downed)reviveSelf();}\n  else if(k==='tq'){coSit('g',e[2]|0);}\n  else if(k==='tkb'){const b=buildings[e[2]|0];if(b&&b.state===0)damageBuilding(b,clamp(+e[3]||0,0,600));}\n  else if(k==='rk'){visRocket(e.slice(2));}\n  else if(k==='bkb'){netBreakBk(+e[2],+e[3],+e[4],+e[5]);}\n  else if(k==='bdg')")
r("  else if(k==='heal'){healLocal(!!e[2],false);}\n","  else if(k==='ts'){coSeats(e[2]|0,e[3]|0);}\n  else if(k==='tx'){coDie(!!e[2]);}\n  else if(k==='heal'){healLocal(!!e[2],false);}\n")
r("coH(0);coWake(true);tkPhone();","coH(0);coWake(true);tkPhone();")
r("else{if(wasOn){NET.on=false;removeRP();toastSafe('相方が退出しました');","else{if(wasOn){NET.on=false;removeRP();CO.g=0;CO.mg.on=0;toastSafe('相方との接続が切れた');")
# 視点・表示
r("    if(VX)vrAfter(dt);else updateCamera(dt);\n","    if(VX)vrAfter(dt);else{coFrame(dt);updateCamera(dt);phLod(dt);}\n")
r("{const nr=fpw?.04:.1;","{const nr=fpw||(VEH.cur&&(VEH.cur.mg||FPV))?.04:.1;")
r("  const f=aimDir(tmpF);rightV(tmpR);\n  const tgtDist=VEH.cur?15:","  if(VEH.cur&&coCam(dt))return;\n  const f=aimDir(tmpF);rightV(tmpR);\n  const tgtDist=VEH.cur?15:")
r("  if(VR.on){if(VEH.cur)return mgMuzzle(o)?o:","  if(!VR.on&&VEH.cur&&mgMuzzle(o))return o;\n  if(VR.on){if(VEH.cur)return mgMuzzle(o)?o:")
r("  if(VEH.cur){setT(H.ammo,'ammo',String(VEH.cur.ammo));","  if(VTanks.has(VEH.cur))coAmmo();else if(VEH.cur){setT(H.ammo,'ammo',String(VEH.cur.ammo));")
r("  const rl=W.reloadT[W.cur]>0;if(last.rl!==rl){","  const rl=W.reloadT[W.cur]>0;if(VTanks.has(VEH.cur));else if(last.rl!==rl){")
r("  if(rl)H.reloadFill.style","  if(rl&&!VEH.cur)H.reloadFill.style")
r("function swap(i){if(VEH.cur)return;","function swap(i){if(VEH.cur){if(!VR.on)tkSeat();return;}")
r("function startReload(","function startReload0(")
r("\nfunction swap(i){","\nfunction startReload(...a){if(VTanks.has(VEH.cur)){if(VEH.cur.mg)mgReload();return;}return startReload0(...a);}\nfunction swap(i){")
# 戦車に乗っている姿
r("  const gun=!(st.roll||st.down||st.dead);sk.gp.visible=gun;\n","  if(st.crew){sk.gp.visible=false;if(st.grip)crewArms(sk,st.grip);return;}\n  const gun=!(st.roll||st.down||st.dead);sk.gp.visible=gun;\n")
r("return {load,attach,update,get ready(){return !!TPL;}};","""// 機銃の縦の握りを、左右の手で後ろから握る（場所と向きは world）
function crewArms(sk,g){sk.root.parent.updateMatrixWorld(true);const f=g.f,u=g.u,r=new V3().crossVectors(f,u).normalize();
  ik2(sk.armR.u,sk.armR.l,sk.armR.h,g.R.clone().addScaledVector(f,-.078).addScaledVector(r,.030),r.clone().multiplyScalar(.8).addScaledVector(u,-.7));ik2(sk.armL.u,sk.armL.l,sk.armL.h,g.L.clone().addScaledVector(f,-.078).addScaledVector(r,-.030),r.clone().multiplyScalar(-.8).addScaledVector(u,-.7));
  orientHand(sk.armR.h,sk.fingR,TPL.palm.r,f.clone(),r.clone().negate());orientHand(sk.armL.h,sk.fingL,TPL.palm.l,f.clone(),r.clone());curl(sk.fingR,TPL.palm.r*TPL.curlS.r,1.35);curl(sk.fingL,TPL.palm.l*TPL.curlS.l,1.35);}
return {load,attach,update,get ready(){return !!TPL;}};""")

r("  if(last.cur!==W.cur){last.cur=W.cur;H.w0.classList.toggle('on',W.cur===0);H.w1.classList.toggle('on',W.cur===1);","  const wc=VTanks.has(VEH.cur)?(VEH.cur.mg?1:0):W.cur;if(last.cur!==wc){last.cur=wc;H.w0.classList.toggle('on',wc===0);H.w1.classList.toggle('on',wc===1);")
r("const on=NET.on&&RP&&G.state==='playing';if(el.hidden===!!on)el.hidden=!on;if(!on)return;","const on=NET.on&&RP&&G.state==='playing'&&!(coMe()&&coMate());if(el.hidden===!!on)el.hidden=!on;if(!on)return;")

r("体力が0になると戦闘不能になり、相方がそばに3秒いると救助されます。二人とも倒れると作戦失敗です。</p>","体力が0になると戦闘不能になり、相方がそばに3秒いると救助されます。二人とも倒れると作戦失敗です。<br>戦車のそばで「乗車」を押すと、同じ戦車に二人で乗れます。先に乗った人が運転と主砲、あとの人が機銃です。「席替え」で交代できます。</p>")
r("<dt>戦車</dt><dd>地上のミッションでは","<dt>戦車</dt><dd>二人プレイでは同じ戦車に二人で乗れる（運転と主砲／機銃）。地上のミッションでは")

# 参加した側が作戦室へ戻ったら、二人プレイの札を開いておく（「途中から参加」や、待っていることが見えるように）
r("$('title').hidden=false;setTitleView('brief');if(document.pointerLockElement","$('title').hidden=false;setTitleView('brief');if(NET.role==='guest'&&NET.room){closePanels(null);$('coop').hidden=false;$('coopBtn').setAttribute('aria-expanded','true');renderCoop();}if(document.pointerLockElement")

r("ty:VEH.cur?+VEH.cur.turYaw.toFixed(2):0}}).catch(()=>{});}","ty:VEH.cur?+VEH.cur.turYaw.toFixed(2):0,k:coPack()}}).catch(()=>{});}")
r("RP.vy=+g.vy||0;RP.ty=+g.ty||0;RP.seenAt=performance.now();","RP.vy=+g.vy||0;RP.ty=+g.ty||0;RP.seenAt=performance.now();if(g.k)onTk(g.k);")

# 相方の画面に出す弾には、向きだけでなく速さも掛けて送る（向きだけだと秒速 1m になり、撃った車両や隊員のすぐ前に落ちる）
r("+m.z.toFixed(2),+dir.x.toFixed(2),+dir.y.toFixed(2),+dir.z.toFixed(2),'rl',.6];","+m.z.toFixed(2),+(dir.x*TANK.speed).toFixed(2),+(dir.y*TANK.speed).toFixed(2),+(dir.z*TANK.speed).toFixed(2),'rl',.6];")
r("+o.z.toFixed(2),+dir.x.toFixed(2),+dir.y.toFixed(2),+dir.z.toFixed(2),'rl',0);","+o.z.toFixed(2),+(dir.x*72).toFixed(2),+(dir.y*72).toFixed(2),+(dir.z*72).toFixed(2),'rl',0);")
