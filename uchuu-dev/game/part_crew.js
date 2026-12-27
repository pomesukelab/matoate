// ================= 同じ戦車に二人で乗る =================
// 席は 1＝運転と主砲、2＝機銃。先に乗った人が 1、あとの人が 2（先の人が機銃を使っていれば逆）。一人だけのときは 1 で、機銃も使える。
// 席を決めるのは部屋を作った側。動きは運転している側が決めて 1 秒に 20 回送り、もう一方は少し遅らせてなめらかにつなぐ。装甲は部屋を作った側が数える。
// 立つ場所：Quest の人はいつも中央のハッチ、スマホの人は右後ろのハッチ
var CO={h:0,g:0,mg:{y:0,p:.1,r:0,a:200,on:0,t:0},buf:[],off:null,e:null,id:0,nf:0,mf:null,hp:null,rq:0,sink:[0,0],at:60,z:0};
const coIsG=()=>NET.role==='guest',coMe=()=>NET.on?(coIsG()?CO.g:CO.h):0,coMate=()=>NET.on?(coIsG()?CO.h:CO.g):0,coV=()=>VEH.list[0];
function coAboard(v){return !!(NET.on&&(CO.h||CO.g)&&v===VEH.list[0]);}
function coAuth(){const me=coMe();return me===1||(!me&&!coMate()&&NET.role==='host');} // 動きを決める側か
function coGun(v,i){return NET.on&&v===VEH.list[0]&&coMate()&&CO.mg.on&&i!==mgMe()?CO.mg:null;}
function coReset(){CO.h=CO.g=0;CO.mg.on=0;CO.buf.length=0;CO.off=null;CO.pt=null;CO.e=null;CO.nf=0;CO.mf=null;CO.hp=null;}
// スティック：左右と前後
const _cs=[0,0];function coStick(){if(VR.on){_cs[0]=clamp(joy.vx,-1,1);_cs[1]=clamp(-joy.vy,-1,1);}else{moveInput(wish);const s=Math.sin(P.yaw),c=Math.cos(P.yaw);_cs[1]=clamp(wish.x*s+wish.z*c,-1,1);_cs[0]=clamp(-wish.x*c+wish.z*s,-1,1);}return _cs;}
// ---- 席
function coBoard(){const v=VEH.cur||VEH.near;if(!v||v.dead)return;if(!VTanks.has(v)){toast('戦車を準備しています…');return;}if(!VEH.cur&&P.heldBy){toast('噛みつかれていて乗れない');return;}
  if(coIsG()){if(CO.rq>performance.now())return;CO.rq=performance.now()+500;guestEv('tq',VEH.cur?0:1);NET.presT=0;}else coSit('h',VEH.cur?0:1);}
function coSwap(){if(coIsG()){if(CO.rq>performance.now())return;CO.rq=performance.now()+500;guestEv('tq',2);NET.presT=0;}else coSit('h',2);}
function coSit(w,k){let h=CO.h,g=CO.g;const v=coV();if(!v||v.dead||G.state!=='playing')return;
  if(k===0){if(w==='h')h=0;else g=0;if(h)h=1;if(g)g=1;}
  else if(k===1){if(w==='h'?h:g)return;const o=w==='h'?g:h,mg=o&&(w==='h'?CO.mg.on:v.mg),me=o&&!mg?2:1,ot=o?(mg?2:1):0;if(w==='h'){h=me;g=ot;}else{g=me;h=ot;}}
  else if(k===2){if(!h||!g)return;[h,g]=[g,h];}
  coSeats(h,g);hostEv('ts',h,g);NET.evT=0;}
function coSeats(h,g){const me0=coMe(),ma0=coMate(),au0=coAuth(),v=coV();CO.h=h;CO.g=g;const me=coMe(),ma=coMate(),nm=NET.mateNick||'相方';if(!v)return;
  if(me&&!me0){VEH.cur=v;VEH.near=null;G.zoom=false;v.mg=me===2;if(v.mg)mgSet(v);playS('swap',{gain:.6,rate:.7});
    toast(ma?(me===2?`機銃についた（運転は${nm}）`:`運転と主砲についた（機銃は${nm}）`):VR.on?`${VRS.lefty?'Y':'B'} で、主砲と機銃を切り替え`:'「機銃」で、屋根の機銃へ');}
  else if(!me&&me0){v.mg=false;coOff();}
  else if(me&&me!==me0){v.mg=me===2||(!ma&&v.mg);mgSet(v);toast(me===2?`機銃についた（運転は${nm}）`:ma?'運転と主砲についた':`${nm}が降りた。運転もできる`);}
  if(me&&me===me0&&ma&&!ma0)toast(`${nm}が乗った（${ma===2?'機銃':'運転と主砲'}）`);if(me&&me===me0&&!ma&&ma0)toast(`${nm}が降りた`);
  if(!ma)CO.mg.on=0;if(coAuth()!==au0){CO.buf.length=0;CO.pt=null;CO.e=null;CO.hand=!coAuth();}if(VR.on)vrHands();coHud();}
function coOff(){const v=coV(),s=coIsG()?1:-1;VEH.cur=null;P.pos.set(v.pos.x+s*Math.cos(v.yaw)*3.6,v.pos.y,v.pos.z-s*Math.sin(v.yaw)*3.6);P.vel.set(0,0,0);P.invuln=Math.max(P.invuln,.6);G.zoom=false;}
// 大破：二人とも放り出される
function coDie(quiet){const v=coV();if(!v||v.dead)return;const me=coMe();v.dead=true;v.hp=0;v.mg=false;CO.h=CO.g=0;CO.mg.on=0;
  if(!quiet){if(!coIsG())explode(v.pos.clone().setY(v.pos.y+1.5),8,0,'veh');for(let i=0;i<4;i++)addDebris(v.pos.x+rand(-2,2),v.pos.y+1.5,v.pos.z+rand(-2,2),rand(1,2),.6,rand(1,2.4),rand(-6,6),rand(4,9),rand(-6,6),new THREE.Color(.25,.26,.2));}
  if(me){coOff();P.invuln=2;toast('戦車が大破した！');}if(NET.host){hostEv('tx',quiet?1:0);NET.evT=0;}if(VR.on)vrHands();coHud();}
function coHit(d){const v=coV();if(!v||v.dead)return;if(coMe()){G.dmgFlash=Math.min(.4,G.dmgFlash+d/250);G.shake=Math.max(G.shake,.12);if(VR.on)vrHurt();}v.hp-=d*.55;if(v.hp<=0)coDie();} // 相方だけが狙われたときも、乗っていれば戦車が受ける
const rpIn=()=>NET.host&&CO.g>0;
// ---- 送る：自分の位置の知らせ（1 秒に 20 回）に載せる。だれも乗っていないときは、ときどき
function coPack(){const v=coV();if(!v||v.dead||!NET.on||G.state!=='playing')return;const me=coMe(),au=coAuth();if(!me&&(!au||(CO.id=(CO.id|0)+1)%8))return;
  const T=VTanks.get(v),o={t:Math.round(time*1e4)/10},f=(x,n)=>+x.toFixed(n);
  if(au){o.d=[f(v.pos.x,3),f(v.pos.y,3),f(v.pos.z,3),f(v.yaw,4),f(v.turYaw,4),f(v.pitch,3),f(v.spd,3),f(v.wy||0,3),f(v.thr||0,1)];o.am=v.ammo;o.rl=f(Math.max(0,v.rl),1);o.f=CO.nf&255;}
  if(me&&T)o.g=v.mg?[f(T.my.y,3),f(T.my.p,3),f(v.mgR||0,2),v.mgA===undefined?MGW.mag:v.mgA]:0;
  if(NET.role==='host')o.hp=Math.round(v.hp);return o;}
// ---- 受ける
function onTk(m){const v=coV();if(!v||v.dead||!m||G.state!=='playing')return;const now=performance.now();
  if(Array.isArray(m.d)&&!coAuth()){const B=CO.buf,q=now-m.t;if(!B.length||m.t>B[B.length-1].t){B.push({t:m.t,d:m.d,q});if(B.length>16)B.shift();CO.off=Math.min(...B.map(b=>b.q));}else if(m.t<B[B.length-1].t-2000)B.length=0; // t＝相手のコマの時計。いちばん早く届いた回を基準にする
    
    v.ammo=m.am|0;v.rl=+m.rl||0;if(CO.mf!=null&&CO.mf!==(m.f|0)&&coMate())coBang(v);CO.mf=m.f|0;}
  if(m.hp!=null&&coIsG()){if(CO.hp!=null&&m.hp<CO.hp-1&&coMe()){G.dmgFlash=Math.min(.4,G.dmgFlash+.18);G.shake=Math.max(G.shake,.1);}v.hp=CO.hp=+m.hp;}
  if('g' in m){const g=CO.mg;g.on=Array.isArray(m.g)?1:0;if(g.on){g.y=+m.g[0]||0;g.p=+m.g[1]||0;g.r=+m.g[2]||0;g.a=+m.g[3]||0;}}}
// 相方が主砲を撃った
function coBang(v){const T=VTanks.get(v);if(!T)return;const m=new V3(),d=new V3();T.root.updateMatrixWorld(true);m.copy(T.mz).applyMatrix4(T.gun.matrixWorld);d.set(0,0,1).transformDirection(T.gun.matrixWorld);muzzleFlash(m,d,true);tkFired(v,m,d);}
// 相方の機銃の 1 発：炎、弾の筋、音、薬きょう
function coShot(){const v=coV(),T=v&&VTanks.get(v);if(!T||!CO.mg.on||!coMate())return false;const m=T.G[1-mgMe()];if(!m)return false;const o=new V3(),d=new V3();T.root.updateMatrixWorld(true);mgAt(m,o,d);
  const hit=rayWorld(o,d,.3,220);addTracer(o,o.clone().addScaledVector(d,hit.t));mgKick(T,m);muzzleFlash(o,d,false);if(npcSfxT<=0){npcSfxT=.05;if(coMe()){playS('ar'+(RND$()*4|0),{rate:rand(.64,.70),gain:.85});playS('boom0',{rate:2.2,gain:.18,lp:3000});}else sfx.npcShot(clamp(1-v.pos.distanceTo(P.pos)/150,.12,1),v.pos.distanceTo(P.pos),v.pos);}return true;}
// ---- 相方が運転しているとき：届いた動きを少し遅らせて、なめらかにつなぐ
const _ct=[0,0,0,0,0,0,0,0,0];
function coFollow(v,dt){const B=CO.buf;if(!B.length||CO.off==null)return;
  // 再生の時計：コマの時間で進め、届いた時刻とのずれは、目に見えない速さで少しずつ合わせる
  const n=performance.now(),tg=n-CO.off-(VR.on?130:110),st=dt<.049?dt*1000:n-(CO.pl||n);CO.pl=n;if(CO.pt==null||Math.abs(tg-CO.pt)>250)CO.pt=tg;else{CO.pt+=st;CO.pt+=clamp((tg-CO.pt)*.04,-.06*st,.06*st);}const pt=CO.pt;let i=0;while(i<B.length-1&&B[i+1].t<=pt)i++;const a=B[i],b=B[i+1],o=_ct;
  if(b&&pt>=a.t){const T=(b.t-a.t)/1000,u=clamp((pt-a.t)/(b.t-a.t),0,1),u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=1-h0,h3=u3-u2,va=[Math.sin(a.d[3])*a.d[6],0,Math.cos(a.d[3])*a.d[6]],vb=[Math.sin(b.d[3])*b.d[6],0,Math.cos(b.d[3])*b.d[6]],jump=Math.hypot(b.d[0]-a.d[0],b.d[2]-a.d[2])>6;
    for(let k=0;k<3;k++)o[k]=jump?b.d[k]:k===1?a.d[1]+(b.d[1]-a.d[1])*u:a.d[k]*h0+va[k]*T*h1+b.d[k]*h2+vb[k]*T*h3;for(const k of [3,4])o[k]=a.d[k]+wrapPi(b.d[k]-a.d[k])*u;for(const k of [5,6,7,8])o[k]=a.d[k]+(b.d[k]-a.d[k])*u;}
  else{const e=clamp((pt-a.t)/1000,0,.25);for(let k=0;k<9;k++)o[k]=a.d[k];o[0]+=Math.sin(a.d[3])*a.d[6]*e;o[2]+=Math.cos(a.d[3])*a.d[6]*e;o[3]+=a.d[7]*e;if(pt-a.t>400)o[6]*=.3;}
  if(CO.hand){CO.hand=false;CO.e=[v.pos.x-o[0],v.pos.y-o[1],v.pos.z-o[2],wrapPi(v.yaw-o[3]),wrapPi(v.turYaw-o[4])];if(Math.hypot(CO.e[0],CO.e[2])>12)CO.e=null;} // 運転が替わった直後のずれは、ゆっくり消す
  const E=CO.e;if(E){const k=Math.exp(-dt*3.2);let m=0;for(let q=0;q<5;q++){E[q]*=k;m=Math.max(m,Math.abs(E[q]));}if(m<.004)CO.e=null;}
  v.pos.set(o[0]+(E?E[0]:0),o[1]+(E?E[1]:0),o[2]+(E?E[2]:0));v.yaw=wrapPi(o[3]+(E?E[3]:0));v.turYaw=wrapPi(o[4]+(E?E[4]:0));v.pitch=o[5];v.spd=o[6];v.wy=o[7];v.thr=o[8];}
function coVeh(v,dt){if(coAuth()){v.spd*=Math.max(0,1-dt*3);v.wy=0;v.thr=0;}else{coFollow(v,dt);if(coMate())tkCrush(v,dt);}placeVeh(v);} // updateVehicles から
function coRide(v,dt){coFollow(v,dt);tkCrush(v,dt);placeVeh(v);P.pos.copy(v.pos);P.vel.set(Math.sin(v.yaw)*v.spd,0,Math.cos(v.yaw)*v.spd);P.onGround=true;} // 乗っているだけのとき（driveVehicle から）
// ---- 乗っている人の姿：ハッチから上半身を出し、機銃についているときは両手で握る
const _k1=new V3(),_k2=new V3(),_k3=new V3(),_k4=new V3();
function coCrewPose(T,i,root,sk,yaw,onGun,dt){const S=MGS[i],m=T.G[i],o=T.G[1-i];
  // 中央の銃身が頭の上を通るときは、右後ろの人は身をかがめる
  const dk=i===1&&o&&Math.abs(wrapPi(o.y-(S.s0||(S.s0=Math.atan2(S.x,S.z)))))<.30&&o.p<.5?1:0;CO.sink[i]+=(dk-CO.sink[i])*Math.min(1,dt*9);
  root.position.copy(_k1.set(S.x,2.22-.76-CO.sink[i]*.62,S.z).applyMatrix4(T.tur.matrixWorld));const y=onGun&&m?m.y+T.v.turYaw:yaw;root.rotation.set(0,y,0);root.visible=true;if(!sk)return;
  let grip=null;if(onGun&&m&&CO.sink[i]<.3){const M=TK.M.meta,p=M.part.piv,g=M.gr;grip={R:_k1.set(-g[0]-p[0],g[1]-p[1],g[2]-p[2]).applyMatrix4(m.P.matrixWorld),L:_k2.set(g[0]-p[0],g[1]-p[1],g[2]-p[2]).applyMatrix4(m.P.matrixWorld),f:_k3.set(0,0,1).transformDirection(m.P.matrixWorld),u:_k4.set(0,1,0).transformDirection(m.P.matrixWorld)};}
  SKIN.update(sk,dt,{hs:0,rel:null,crew:true,grip,fp:root===player&&FPV});}
function coCrew(dt){const v=coV(),T=v&&VTanks.get(v),ma=coMate();if(!T)return;T.root.updateMatrixWorld(true);
  if(RP&&ma&&!v.dead){const m=RP.m;RP.pos.copy(v.pos);for(const c of m.root.children)if(c.isSprite)c.visible=false;m.sh.visible=false;coCrewPose(T,1-mgMe(),m.root,m.T.sk,RP.yaw,!!CO.mg.on,dt);RP.inT=true;}
  else if(RP&&RP.inT){RP.inT=false;for(const c of RP.m.root.children)if(c.isSprite)c.visible=true;RP.m.sh.visible=true;if(RP.m.T.sk)RP.m.T.sk.gp.visible=true;}
  if(!VR.on){if(VEH.cur===v&&!v.dead&&G.state==='playing'){coCrewPose(T,mgMe(),player,TP.sk,P.yaw,!!v.mg,dt);CO.inT=true;}else if(CO.inT){CO.inT=false;if(TP.sk)TP.sk.gp.visible=true;}}}
// 毎コマ（スマホや PC）：戦車の形、乗っている人、操作の札。Quest では vrAfter から同じものを呼ぶ
function coFrame(dt){if(!VTanks.size&&TK.ld!==2)return;tkFrame(dt);coCrew(dt);coBar();}
// ---- スマホの視点：機銃では、撃つ人のすぐ後ろ。ズームで銃の照準をのぞく
function coAimPt(o){if(CO.z^=1){aimDir(o);CO.at=clamp(rayWorld(camera.position,o,camOff.dist*.9,320).t,6,160);}aimDir(o).multiplyScalar(CO.at).add(camera.position);}
// 一人称（「視点：一人称」のとき）：ハッチから上半身を出した人の目。揺れは車体といっしょ、向きは狙いのまま
function coFpv(dt,T,v,S,f){CO.zk=(CO.zk||0)+((G.zoom?1:0)-(CO.zk||0))*Math.min(1,dt*10);const k=CO.zk,z=v.mg?k:0,i=mgMe();camOff.dist=.3;if(k>.35)player.visible=false;
  camera.position.copy(_k1.set(S.x,2.22+(v.mg?.70:.76)-CO.sink[i]*.62-.10*z,S.z).applyMatrix4(T.tur.matrixWorld)).addScaledVector(f,.03-.13*z);
  const sh=reduceMotion?G.shake*.2:G.shake*.4;if(sh>0){camera.position.x+=rand(-sh,sh)*.3;camera.position.y+=rand(-sh,sh)*.3;camera.position.z+=rand(-sh,sh)*.3;}camera.lookAt(tmpA.copy(camera.position).add(f));
  const asp=camera.aspect||1,minV=2*Math.atan(Math.tan(84*Math.PI/360)/asp)*180/Math.PI,fov=G.zoom?(v.mg?38:24):clamp(Math.max(70,minV),70,96);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}return true;}
function coCam(dt){const v=VEH.cur,T=v&&VTanks.get(v);if(!T||!v.mg&&!FPV)return false;const S=MGS[mgMe()],f=aimDir(tmpF);rightV(tmpR);T.tur.updateWorldMatrix(true,false);if(FPV)return coFpv(dt,T,v,S,f);const e=_k1.set(S.x,2.22,S.z).applyMatrix4(T.tur.matrixWorld);
  CO.zk=(CO.zk||0)+((G.zoom?1:0)-(CO.zk||0))*Math.min(1,dt*10);const k=CO.zk;camOff.dist=2.9*(1-k)+.3;if(k>.35)player.visible=false; // のぞいている間は、自分の体を描かない
  camera.position.set(e.x,e.y+1.02-.42*k,e.z).addScaledVector(f,-(2.35-2.22*k)).addScaledVector(tmpR,.40*(1-k));camera.position.y+=.46*(1-k);{const gy=groundY(camera.position.x,camera.position.z)+.4;if(camera.position.y<gy)camera.position.y=gy;}
  const sh=reduceMotion?G.shake*.3:G.shake*.6;if(sh>0){camera.position.x+=rand(-sh,sh)*.3;camera.position.y+=rand(-sh,sh)*.3;camera.position.z+=rand(-sh,sh)*.3;}camera.lookAt(tmpA.copy(camera.position).add(f));
  const asp=camera.aspect||1,minV=2*Math.atan(Math.tan(84*Math.PI/360)/asp)*180/Math.PI,fov=G.zoom?38:clamp(Math.max(66,minV),66,96);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}return true;}
// 戦車ではクロスヘアを出さず、砲（機銃の席では機銃）が今向いている所の輪だけを出す。当たると赤くなる
let CObar=null,COx=false;function coBar(){const v=VEH.cur,T=!VR.on&&!!v&&VTanks.has(v);if(T!==COx){COx=T;H.cross.style.visibility=T?'hidden':'';}if(!T||G.state!=='playing'){if(CObar)CObar.visible=false;return;}
  if(!CObar){CObar=new THREE.Mesh(new THREE.RingGeometry(.84,1,36),new THREE.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.95,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide}));CObar.renderOrder=50;CObar.frustumCulled=false;const q=new THREE.Mesh(new THREE.RingGeometry(.78,1.06,36),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.45,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide}));q.renderOrder=49;q.frustumCulled=false;CObar.add(q);scene.add(CObar);}
  const m=_k1,d=_k2;CObar.visible=!!(v.mg?mgMuzzle(m,d):tkMuzzle(m,d));if(!CObar.visible)return;CObar.material.color.setHex(G.hitT>0?0xff4b3a:0xffc21a);if((CO.bz=(CO.bz|0)^1))CO.bt=rayWorld(m,d,.2,400).t;CObar.position.copy(m).addScaledVector(d,Math.min(CO.bt||80,160));CObar.quaternion.copy(camera.quaternion);CObar.scale.setScalar(CObar.position.distanceTo(camera.position)*(v.mg?.040:.060)*Math.tan(camera.fov*Math.PI/360)/.70);}
// ---- スマホの表示：武器の名前とボタン
function coHud(){if(VR.on)return;const v=VEH.cur,t=!!v&&VTanks.has(v),b=$('bSwap');if(b.dataset.w===undefined)b.dataset.w=b.textContent;const s=!t?b.dataset.w:coMate()?'席替え':v.mg?'主砲':'機銃';if(b.textContent!==s)b.textContent=s;
  const n0=t?'戦車砲':WBYID[W.slots[0]].name,n1=t?MGW.name:WBYID[W.slots[1]].name;H.w0.textContent=n0;H.w1.textContent=n1;const c=t?(v.mg?1:0):W.cur;H.w0.classList.toggle('on',c===0);H.w1.classList.toggle('on',c===1);last.cur=undefined;last.rl=undefined;}
function coAmmo(){const v=VEH.cur;if(!v)return;const a=Math.max(0,Math.round(v.hp)),rl=v.mg?v.mgR>0:v.rl>.05,p=v.mg?1-(v.mgR||0)/MGR:1-v.rl/2.4;if(v.mg){setT(H.ammo,'ammo',String(v.mgA===undefined?MGW.mag:v.mgA));setT(H.mag,'mag','/ '+MGW.mag+'　装甲 '+a);}else{setT(H.ammo,'ammo',String(v.ammo));setT(H.mag,'mag','/ '+TANK.ammo+'　装甲 '+a);}
  if(last.rl!==rl){last.rl=rl;H.reloadTxt.hidden=!rl;H.reloadBar.hidden=!rl;}if(rl)H.reloadFill.style.transform=`scaleX(${clamp(p,0,1)})`;}
