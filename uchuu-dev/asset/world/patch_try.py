import re
s=open('/home/claude/asset/world/real_full.html',encoding='utf-8').read(); vr=''.join(open(f'/home/claude/uvr/part_{k}.js',encoding='utf-8').read() for k in ('a','fp','fpg','b','cull','phys','c','d'))
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('NG',c,repr(a[:170]))
    else: s=s.replace(a,b)
r('<title>宇宙防衛軍</title>','<title>宇宙防衛軍 VR試作</title>')
r('<button class="go" id="goBtn">出撃</button>','<button class="go" id="goBtn">出撃</button> <button class="go" id="vrBtn" hidden>VRで遊ぶ</button>\n          <p class="note" id="vrNote" hidden style="white-space:pre-line">VR版（試作）。Quest のコントローラーで遊びます。\n押すと作戦室に入ります。作戦、難易度、武器、設定は、VRの中で光線を当ててトリガーで選べます。操作は手元に表示されます。\n周りに物や人がいない場所で遊んでください。座ったままでも遊べます。気分が悪くなったら、すぐにやめてください。</p>')
r("const V3=THREE.Vector3, Q=THREE.Quaternion, M4=THREE.Matrix4;","const V3=THREE.Vector3, Q=THREE.Quaternion, M4=THREE.Matrix4;\nconst VR={on:false,aim:new V3(0,0,1)}; // VR の状態。本体は「VR」の節\nconst QUEST=/OculusBrowser|Quest/i.test(navigator.userAgent);")
r("(coarse?0:2);\nconst PR_MAX","(coarse||QUEST?0:2);\nconst PR_MAX")
r("antialias:QLV>=2,","antialias:QLV>=2||QUEST,")
r("function aimDir(o){","function aimDir(o){if(VR.on)return o.copy(VR.aim);")
r("function tryLock(){","function tryLock(){if(VR.on)return;")
r("()=>{if(document.hidden)pause();}","()=>{if(document.hidden&&!VR.on)pause();}")
r("(G.zoom?4.8:8.8)*bindK(P)","(G.zoom?4.8:8.8)*(VR.on?VRC.speed:1)*bindK(P)")
r("  if(TP.sk){if(FP.on&&gunPivot","  if(VR.on)player.visible=false;\n  if(TP.sk&&!VR.on){if(FP.on&&gunPivot")
r("function muzzle(o){\n","function muzzle(o){\n  if(VR.on){if(VEH.cur)return VR.R.getWorldPosition(o);if(FPR.cur){const z=FPR.cur.h.meta.mz;return FPR.inn.localToWorld(o.set(z[0],z[1],z[2]));}let g=null;for(const k in WVAR)if(WVAR[k].visible){g=WVAR[k];break;}gunPivot.updateMatrixWorld(true);if(g&&g.userData.mz)return o.copy(g.userData.mz).applyMatrix4(gunPivot.matrixWorld);return VR.R.getWorldPosition(o);}\n")
# 照準の起点を銃口に
i=s.index("function shoot(w){"); j=s.index("const o=camera.position.clone(),d0=aimDir(new V3());",i); a="const o=camera.position.clone(),d0=aimDir(new V3());"
s=s[:j]+"const o=VR.on?muzzle(new V3()):camera.position.clone(),d0=aimDir(new V3());"+s[j+len(a):]
r("g.n*COUNTMUL*DF.cnt","g.n*COUNTMUL*(VR.on?VRC.count:1)*DF.cnt")
r("function dynRes(rawDt){if(","function dynRes(rawDt){if(VR.on||")
r("  if(fpsAvg<40)ALIVE_CAP=","  if(VR.on){ALIVE_CAP=fpsAvg<58?Math.max(24,Math.min(ALIVE_CAP,alive)-8):fpsAvg>68&&alive>=ALIVE_CAP-6?Math.min(110,ALIVE_CAP+5):ALIVE_CAP;return;}\n  if(fpsAvg<40)ALIVE_CAP=")
r("function onResize(){\n","function onResize(){if(VR.on)return;\n")
r("  PHYS.step(1/60,dt,3);","  if(VR.on)vrPhys(dt);else PHYS.step(1/60,dt,3);")
r(">LOD_D*1.2;",">(VR.on?(e.dead?9:VR.lodA||24):LOD_D*1.2);")
r("    if(m.T&&m.T.sk)SKIN.update(m.T.sk,dt,skinSt(hs,n.vel.x,n.vel.z,n.yaw,{air:!n.onGround","    const sdt=VR.on?vrAnim(n,dt):dt;if(sdt&&m.T&&m.T.sk)SKIN.update(m.T.sk,sdt,skinSt(hs,n.vel.x,n.vel.z,n.yaw,{air:!n.onGround")
# 戦車・被弾
r("  let dy=P.yaw-v.turYaw;","  let dy=(VR.on?Math.atan2(VR.aim.x,VR.aim.z):P.yaw)-v.turYaw;")
i=s.index("function vehFire(){"); a="const o=camera.position.clone(),d0=aimDir(new V3());"; j=s.index(a,i); assert j-i<700
s=s[:j]+"const o=VR.on?VR.R.getWorldPosition(new V3()):camera.position.clone(),d0=aimDir(new V3());"+s[j+len(a):]
r("P.hp-=d;G.dmgFlash=Math.min(1,G.dmgFlash+d/55);","P.hp-=d;if(VR.on)vrHurt();G.dmgFlash=Math.min(1,G.dmgFlash+d/55);")
r("function hurtVehicle(d){const v=VEH.cur;if(!v)return false;","function hurtVehicle(d){const v=VEH.cur;if(!v)return false;if(VR.on)vrHurt();")
r("  P.vel.set(dir.x*force,up,dir.z*force);P.onGround=false;P.downT=1.1;","  if(VR.on){force*=.4;up*=.5;}P.vel.set(dir.x*force,up,dir.z*force);P.onGround=false;P.downT=1.1;")
r("  drawRadar();\n}","  if(!VR.on)drawRadar();\n}")
# レーダー：VR では点を大きめにし、自分の三角は別の板で描く
r("const plot=(x,z,col,s,hollow)=>{const rx=","const plot=(x,z,col,s,hollow)=>{if(VR.on)s*=1.45;const rx=")
r("  rctx.fillStyle='#efe6d2';rctx.beginPath();rctx.moveTo(c,c-9);","  if(VR.on)return;\n  rctx.fillStyle='#efe6d2';rctx.beginPath();rctx.moveTo(c,c-9);")
# クレジット：手袋のモデル
r('<p class="note">音声合成：Open JTalk','<p class="note">VRの手袋の3Dモデル：SteamVR Unity Plugin（© Valve Corporation、BSD 3-Clause）を改変。音声合成：Open JTalk')
# 当たり判定：配列を作らない。線から離れた敵は、部位ごとの判定をしない
i=s.index("function rayBox(o,d,b){"); j=s.index("\nfunction raySphere(",i)
s=s[:i]+"""function rayBox(o,d,b){
  let t0=-Infinity,t1=Infinity,u=0,v=0,t=0;const y0=b.y0||0;
  if(d.x<1e-8&&d.x>-1e-8){if(o.x<b.minX||o.x>b.maxX)return -1;}else{u=(b.minX-o.x)/d.x;v=(b.maxX-o.x)/d.x;if(u>v){t=u;u=v;v=t;}t0=u;t1=v;if(t1<0)return -1;}
  if(d.z<1e-8&&d.z>-1e-8){if(o.z<b.minZ||o.z>b.maxZ)return -1;}else{u=(b.minZ-o.z)/d.z;v=(b.maxZ-o.z)/d.z;if(u>v){t=u;u=v;v=t;}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return -1;}
  if(d.y<1e-8&&d.y>-1e-8){if(o.y<y0||o.y>b.top)return -1;}else{u=(y0-o.y)/d.y;v=(b.top-o.y)/d.y;if(u>v){t=u;u=v;v=t;}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return -1;}
  if(t1<0)return -1;return t0>0?t0:0;
}
const ENR=[];
function enemyReach(e){const mi=e.def.mesh;if(ENR[mi]===undefined){if(!_lsOK){buildLegSpheres();_lsOK=true;}let m=0;for(const a of SPH[mi])m=Math.max(m,Math.hypot(a[0],a[1],a[2])+a[3]);for(const a of LEGSPH[mi]||[])m=Math.max(m,Math.hypot(a[0],a[1],a[2])+a[3]);ENR[mi]=m+.1;}return ENR[mi]*e.s;}"""+s[j:]
r("continue;}if(skip&&skip.has(e))continue;\n    const n=enemySpheres(e,sphBuf);","continue;}if(skip&&skip.has(e))continue;\n    if(raySphere(o,d,e.pos,enemyReach(e))<0)continue;\n    const n=enemySpheres(e,sphBuf);")
# 遠くの山のすそが街の中まで入り込むことがあるので、街の外に収まる幅にする
r("const a=k/N*6.283+rand(-.12,.12),r=R+rand(-45,45),h=rand(h0,h1),w=rand(1.1,2.2)*h+80;","const a=k/N*6.283+rand(-.12,.12),h=rand(h0,h1),w=Math.min(rand(1.1,2.2)*h+80,1.6*h+70),r=Math.max(R+rand(-45,45),302/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))+w*1.6+5);")
# ループ
r("\nfunction frame(now){\n  requestAnimationFrame(frame);\n",vr+"\nfunction frame(now,xf){\n")
r("tuneCap(dt,rawDt);\n  if(G.state==='paused'){renderer.render(scene,camera);return;}","tuneCap(dt,rawDt);\n  const VX=VR.on&&xf;if(VX){vrRead(xf,dt,rawDt);uiTick(dt);vrMessage(dt);}\n  if(G.state==='paused'){if(VX){vrStill();vrDraw();}else renderer.render(scene,camera);return;}")
r("P.pos.set(0,0,0);titleAmbience(dt);updateEnemies(dt,time);","if(VX){P.pos.set(0,600,0);P.vel.set(0,0,0);P.onGround=true;vrAfter(dt);}else{P.pos.set(0,0,0);titleAmbience(dt);updateEnemies(dt,time);}")
r("    updateCamera(dt);\n    if(G.state==='playing'||","    if(VX)vrAfter(dt);else updateCamera(dt);\n    if(G.state==='playing'||")
r("  netTick(dt);\n  renderer.render(scene,camera);\n}\nrequestAnimationFrame(frame);","  netTick(dt);\n  if(VX)vrDraw();else renderer.render(scene,camera);\n}\nrenderer.setAnimationLoop((t,xf)=>{const t0=performance.now();try{frame(t,xf);if(VR.on)VR.js+=(performance.now()-t0-VR.js)*.05;}catch(e){if(!frame.err){frame.err=e;console.error(e);}}}); // VR ではヘッドセットの描画に合わせて呼ばれる")
open('/home/claude/asset/world/try.html','w',encoding='utf-8').write(s)
