// ================= 同じ車両に二人で乗る／別々の車両に乗る =================
// 席は 1＝運転と主な武器、2＝機銃。先に乗った人が 1、あとの人が 2（先の人が機銃を使っていれば逆）。その車両に一人だけのときは 1 で、機銃も使える。
// 席を決めるのは部屋を作った側。動きは運転している側が決めて 1 秒に 20 回送り、もう一方は少し遅らせてなめらかにつなぐ。装甲は部屋を作った側が数える。
// h,g＝部屋を作った側と参加した側の席、hv,gv＝乗っている車両の番号（VEH.list の順）。車両ごとの受け取りの記録は v.co
var CO={h:0,g:0,hv:0,gv:0,mg:{y:0,p:.1,r:0,a:200,on:0,t:0},id:0,nf:0,rq:0,sink:[0,0],at:60,z:0,lt:0};
const coIsG=()=>NET.role==='guest',coMe=()=>NET.on?(coIsG()?CO.g:CO.h):0,coMyI=()=>coIsG()?CO.gv:CO.hv,coMaI=()=>coIsG()?CO.hv:CO.gv;
const coMaR=()=>NET.on?(coIsG()?CO.h:CO.g):0,coMaV=()=>coMaR()?VEH.list[coMaI()]||null:null; // 相方の席と車両（別の車両でも）
const coMate=()=>coMaR()&&coMe()&&coMyI()===coMaI()?coMaR():0; // 同じ車両にいる相方の席
const coN=v=>v.co||(v.co={buf:[],off:null,pt:null,pl:0,e:null,hand:false,mf:null});
function coAboard(v){const i=VEH.list.indexOf(v);return !!(NET.on&&i>=0&&(CO.h&&CO.hv===i||CO.g&&CO.gv===i));}
function coAuth(v){if(!NET.on)return true;const i=VEH.list.indexOf(v||VEH.cur||VEH.list[0]);return (CO.g===1&&CO.gv===i?'guest':'host')===NET.role;} // その車両の動きを決める側か
function coGun(v,i){if(!NET.on||!CO.mg.on||coMaV()!==v)return null;const k=v.kind==='tank'?1-mgMe():v.kind==='mlrs'&&coMaR()===2?1:0;return i===k?CO.mg:null;}
function coReset(){CO.h=CO.g=CO.hv=CO.gv=0;CO.mg.on=0;CO.nf=0;CO.lt=0;for(const v of VEH.list)v.co=null;}
// スティック：左右と前後
const _cs=[0,0];function coStick(){if(VR.on){_cs[0]=clamp(joy.vx,-1,1);_cs[1]=clamp(-joy.vy,-1,1);}else{moveInput(wish);const s=Math.sin(P.yaw),c=Math.cos(P.yaw);_cs[1]=clamp(wish.x*s+wish.z*c,-1,1);_cs[0]=clamp(-wish.x*c+wish.z*s,-1,1);}return _cs;}
// ---- 席
function coBoard(){const v=VEH.cur||VEH.near;if(!v||v.dead)return;if(!VTanks.has(v)){toast(v.name+'を準備しています…');return;}if(!VEH.cur&&P.heldBy){toast('噛みつかれていて乗れない');return;}
  const k=VEH.cur?0:1,i=VEH.list.indexOf(v);if(coIsG()){if(CO.rq>performance.now())return;CO.rq=performance.now()+500;guestEv('tq',k,i);NET.presT=0;}else coSit('h',k,i);}
function coSwap(){if(coIsG()){if(CO.rq>performance.now())return;CO.rq=performance.now()+500;guestEv('tq',2,0);NET.presT=0;}else coSit('h',2,0);}
function coSit(w,k,i){let {h,g,hv,gv}=CO;if(G.state!=='playing')return;const me=w==='h';
  if(k===0){if(me)h=0;else g=0;if(h)h=1;if(g&&(!h||gv!==hv))g=1;}
  else if(k===1){const v=VEH.list[i];if(!v||v.dead||(me?h:g))return;const o=me?(g&&gv===i?g:0):(h&&hv===i?h:0),mg=o&&(me?CO.mg.on:v.mg),a=o&&!mg?2:1,b=o?(mg?2:1):0;if(me){h=a;hv=i;if(o)g=b;}else{g=a;gv=i;if(o)h=b;}}
  else if(k===2){if(!h||!g||hv!==gv)return;[h,g]=[g,h];}
  coSeats(h,g,hv,gv);hostEv('ts',h,g,hv,gv);NET.evT=0;}
const coGunName=v=>vkD(v).gun;
function coSeats(h,g,hv,gv){{const u=coMaV();if(u&&CO.mg.on&&u.kind!=='tank'&&vkD(u).mgs.length<2)u.mgA=CO.mg.a;} // 相方が使っていた機銃の残り弾を引きつぐ（銃座が 1 つの車両）
  const me0=coMe(),my0=me0?coMyI():-1,ma0=coMate(),au0=VEH.list.map(v=>coAuth(v));CO.h=h;CO.g=g;CO.hv=hv|0;CO.gv=gv|0;const me=coMe(),ma=coMate(),nm=NET.mateNick||'相方',v=me?VEH.list[coMyI()]:null;
  if(me&&!me0&&v){VEH.cur=v;VEH.near=null;G.zoom=false;v.mg=me===2||(!ma&&!!vkD(v).mg0);if(v.mg)mgSet(v);playS('swap',{gain:.6,rate:.7});const D=vkD(v),w=v.kind==='scout'?'運転':'運転と'+D.gun;
    toast(ma?(me===2?`機銃についた（運転は${nm}）`:`${w}についた（機銃は${nm}）`):VR.on?`${VRS.lefty?'Y':'B'} で、${D.gun}と機銃を切り替え`:v.name+'に乗った');}
  else if(!me&&me0){const o=VEH.list[my0];if(o){o.mg=false;coOff(o);}else VEH.cur=null;}
  else if(me&&me!==me0&&v){v.mg=me===2||(!ma&&v.mg);mgSet(v);toast(me===2?`機銃についた（運転は${nm}）`:ma?`${v.kind==='scout'?'運転':'運転と'+coGunName(v)}についた`:`${nm}が降りた。運転もできる`);}
  if(v&&me&&me===me0&&ma&&!ma0)toast(`${nm}が乗った（${ma===2?'機銃':v.kind==='scout'?'運転':'運転と'+coGunName(v)}）`);if(me&&me===me0&&!ma&&ma0)toast(`${nm}が降りた`);
  if(!coMaR())CO.mg.on=0;VEH.list.forEach((q,i)=>{if(coAuth(q)!==au0[i]){const c=coN(q);c.buf.length=0;c.pt=null;c.e=null;c.mf=null;c.hand=!coAuth(q);}});if(VR.on)vrHands();coHud();}
function coOff(v){VEH.cur=null;vkExit(v,coIsG()?1:-1);G.zoom=false;}
// 大破：乗っている人は放り出される
function coDie(quiet,v){if(!v||v.dead)return;const i=VEH.list.indexOf(v),me=coMe()&&coMyI()===i;v.dead=true;v.hp=0;v.mg=false;if(CO.h&&CO.hv===i)CO.h=0;if(CO.g&&CO.gv===i)CO.g=0;if(!coMaR())CO.mg.on=0;
  if(!quiet){if(!coIsG())explode(v.pos.clone().setY(v.pos.y+1.5),8,0,'veh');for(let i=0;i<4;i++)addDebris(v.pos.x+rand(-2,2),v.pos.y+1.5,v.pos.z+rand(-2,2),rand(1,2),.6,rand(1,2.4),rand(-6,6),rand(4,9),rand(-6,6),new THREE.Color(.25,.26,.2));}
  if(me){coOff(v);P.invuln=2;toast(v.name+'が大破した！');}if(NET.host){hostEv('tx',quiet?1:0,i);NET.evT=0;}if(VR.on)vrHands();coHud();}
function coHit(d,v){if(!v||v.dead)return;if(v===VEH.cur){G.dmgFlash=Math.min(.4,G.dmgFlash+d/250);G.shake=Math.max(G.shake,.12);if(VR.on)vrHurt();}v.hp-=d*vkD(v).ar;if(v.hp<=0)coDie(false,v);}
const rpIn=()=>NET.host&&CO.g>0;
// ---- 送る：自分の位置の知らせ（1 秒に 20 回）に載せる。だれも乗っていない車両は、部屋を作った側が、順番にときどき知らせる
function coPack(){if(!NET.on||G.state!=='playing'||!VEH.list.length)return;const me=coMe(),my=me?VEH.cur:null,f=(x,n)=>+x.toFixed(n),L=[],D=v=>[VEH.list.indexOf(v),f(v.pos.x,3),f(v.pos.y,3),f(v.pos.z,3),f(v.yaw,4),f(v.turYaw,4),f(v.pitch,3),f(v.spd,3),f(v.wy||0,3),f(v.thr||0,1),f(v.st||0,3)],host=NET.role==='host';CO.id=(CO.id|0)+1;
  if(my&&!my.dead&&coAuth(my))L.push(D(my));if(host&&CO.id%3===0){const I=VEH.list.filter(v=>!v.dead&&!coAboard(v));if(I.length)L.push(D(I[(CO.id/3|0)%I.length]));}if(!my&&!L.length&&!(host&&CO.id%6===0))return;
  const o={t:Math.round(time*1e4)/10};if(L.length)o.d=L;if(my&&!my.dead){if(coAuth(my))o.w=[my.ammo|0,my.mag|0,f(Math.max(0,my.rl),1),CO.nf&255];const T=VTanks.get(my);if(T)o.g=my.mg?[f(T.my.y,3),f(T.my.p,3),f(my.mgR||0,2),my.mgA===undefined?MGW.mag:my.mgA]:0;}
  if(host)o.hp=VEH.list.map(v=>Math.round(v.hp));return o;}
// ---- 受ける
function onTk(m){if(!m||G.state!=='playing')return;const now=performance.now();
  if(Array.isArray(m.d))for(const e of m.d){const v=Array.isArray(e)&&VEH.list[e[0]|0];if(!v||v.dead||coAuth(v))continue;const c=coN(v),B=c.buf,q=now-m.t;if(!B.length||m.t>B[B.length-1].t){B.push({t:m.t,d:e.slice(1).map(Number),q});if(B.length>16)B.shift();c.off=Math.min(...B.map(b=>b.q));}else if(m.t<B[B.length-1].t-2000)B.length=0;} // t＝相手のコマの時計。いちばん早く届いた回を基準にする
  const u=coMaV();if(Array.isArray(m.w)&&u&&!u.dead&&!coAuth(u)){u.ammo=m.w[0]|0;u.mag=m.w[1]|0;u.rl=+m.w[2]||0;const c=coN(u),k=m.w[3]|0;if(c.mf!=null&&c.mf!==k)for(let i=0,n=Math.min(3,(k-c.mf+256)%256);i<n;i++)coBang(u);c.mf=k;}
  if(Array.isArray(m.hp)&&coIsG())m.hp.forEach((h,i)=>{const v=VEH.list[i];if(!v||v.dead)return;if(v===VEH.cur&&h<v.hp-1){G.dmgFlash=Math.min(.4,G.dmgFlash+.18);G.shake=Math.max(G.shake,.1);}v.hp=+h||0;});
  if('g' in m){const g=CO.mg;g.on=Array.isArray(m.g)?1:0;if(g.on){g.y=+m.g[0]||0;g.p=+m.g[1]||0;g.r=+m.g[2]||0;g.a=+m.g[3]||0;}}}
// 相方が主砲や機関砲を撃った（ロケット弾は、1 発ずつ別に届く）
function coBang(v){const T=VTanks.get(v);if(!T||!T.mz)return;if(v.kind==='apc'){vkCannon(v,T,false);return;}const m=new V3(),d=new V3();T.root.updateMatrixWorld(true);m.copy(T.mz).applyMatrix4(T.gun.matrixWorld);d.set(0,0,1).transformDirection(T.gun.matrixWorld);muzzleFlash(m,d,true);tkFired(v,m,d);}
// 相方の機銃の 1 発：炎、弾の筋、音、薬きょう
function coShot(){const v=coMaV(),T=v&&VTanks.get(v);if(!T)return false;if(!CO.mg.on)return true;const m=T.G[v.kind==='tank'?1-mgMe():v.kind==='mlrs'&&coMaR()===2?1:0];if(!m)return true;const o=new V3(),d=new V3();T.root.updateMatrixWorld(true);mgAt(m,o,d);
  const hit=rayWorld(o,d,.3,220);addTracer(o,o.clone().addScaledVector(d,hit.t));mgKick(T,m);muzzleFlash(o,d,false);if(npcSfxT<=0){npcSfxT=.05;if(v===VEH.cur){playS('ar'+(RND$()*4|0),{rate:rand(.64,.70),gain:.85});playS('boom0',{rate:2.2,gain:.18,lp:3000});}else sfx.npcShot(clamp(1-v.pos.distanceTo(P.pos)/150,.12,1),v.pos.distanceTo(P.pos),v.pos);}return true;}
// ---- 相手が動かしている車両：届いた動きを少し遅らせて、なめらかにつなぐ
const _ct=[0,0,0,0,0,0,0,0,0,0];
function coFollow(v,dt){const C=coN(v),B=C.buf;if(!B.length||C.off==null)return;
  // 再生の時計：コマの時間で進め、届いた時刻とのずれは、目に見えない速さで少しずつ合わせる
  const n=performance.now(),tg=n-C.off-(VR.on?130:110),st=dt<.049?dt*1000:n-(C.pl||n);C.pl=n;if(C.pt==null||Math.abs(tg-C.pt)>250)C.pt=tg;else{C.pt+=st;C.pt+=clamp((tg-C.pt)*.04,-.06*st,.06*st);}const pt=C.pt;let i=0;while(i<B.length-1&&B[i+1].t<=pt)i++;const a=B[i],b=B[i+1],o=_ct;
  if(b&&pt>=a.t){const T=(b.t-a.t)/1000,u=clamp((pt-a.t)/(b.t-a.t),0,1),u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=1-h0,h3=u3-u2,va=[Math.sin(a.d[3])*a.d[6],0,Math.cos(a.d[3])*a.d[6]],vb=[Math.sin(b.d[3])*b.d[6],0,Math.cos(b.d[3])*b.d[6]],jump=Math.hypot(b.d[0]-a.d[0],b.d[2]-a.d[2])>6,lin=T>.4;
    for(let k=0;k<3;k++)o[k]=jump?b.d[k]:k===1||lin?a.d[k]+(b.d[k]-a.d[k])*u:a.d[k]*h0+va[k]*T*h1+b.d[k]*h2+vb[k]*T*h3;for(const k of [3,4])o[k]=a.d[k]+wrapPi(b.d[k]-a.d[k])*u;for(const k of [5,6,7,8,9])o[k]=a.d[k]+(b.d[k]-a.d[k])*u;}
  else{const e=clamp((pt-a.t)/1000,0,.25);for(let k=0;k<10;k++)o[k]=a.d[k]||0;o[0]+=Math.sin(a.d[3])*a.d[6]*e;o[2]+=Math.cos(a.d[3])*a.d[6]*e;o[3]+=a.d[7]*e;if(pt-a.t>400)o[6]*=.3;}
  if(C.hand){C.hand=false;C.e=[v.pos.x-o[0],v.pos.y-o[1],v.pos.z-o[2],wrapPi(v.yaw-o[3]),wrapPi(v.turYaw-o[4])];if(Math.hypot(C.e[0],C.e[2])>12)C.e=null;} // 運転が替わった直後のずれは、ゆっくり消す
  const E=C.e;if(E){const k=Math.exp(-dt*3.2);let m=0;for(let q=0;q<5;q++){E[q]*=k;m=Math.max(m,Math.abs(E[q]));}if(m<.004)C.e=null;}
  v.pos.set(o[0]+(E?E[0]:0),o[1]+(E?E[1]:0),o[2]+(E?E[2]:0));v.yaw=wrapPi(o[3]+(E?E[3]:0));v.turYaw=wrapPi(o[4]+(E?E[4]:0));v.pitch=o[5];v.spd=o[6];v.wy=o[7];v.thr=o[8];v.st=o[9];}
function coVeh(v,dt){if(coAuth(v)){v.spd*=Math.max(0,1-dt*3);if(Math.abs(v.spd)<.02)v.spd=0;v.wy=0;v.thr=0;if(v.kind!=='tank'&&!coAboard(v)){v.pitch-=clamp(v.pitch,-.35*dt,.35*dt);v.st=(v.st||0)-clamp(v.st||0,-.8*dt,.8*dt);}}else{coFollow(v,dt);if(coAboard(v))tkCrush(v,dt);}placeVeh(v);} // updateVehicles から
function coRide(v,dt){const y=v.yaw;coFollow(v,dt);tkCrush(v,dt);placeVeh(v);P.pos.copy(v.pos);P.vel.set(Math.sin(v.yaw)*v.spd,0,Math.cos(v.yaw)*v.spd);P.onGround=true;} // 乗っているだけのとき（driveVehicle から）
// ---- 乗っている人の姿：ハッチから上半身を出し、機銃についているときは両手で握る
const _k1=new V3(),_k2=new V3(),_k3=new V3(),_k4=new V3();
function coCrewPose(T,S,root,sk,yaw,dt){if(S.sit){vkSit(T,S,root,sk,dt,root===player&&FPV);return;}const i=S.i,m=i>=0?T.G[i]:null,tk=T.v.kind==='tank',o=tk&&i>=0?T.G[1-i]:null,on=!!m&&S.on;
  // 戦車：中央の銃身が頭の上を通るときは、右後ろの人は身をかがめる
  const dk=i===1&&o&&Math.abs(wrapPi(o.y-(S.s0=Math.atan2(S.x,S.z))))<.30&&o.p<.5?1:0,q=i>0?1:0;CO.sink[q]+=(dk-CO.sink[q])*Math.min(1,dt*9);const sk0=tk?CO.sink[q]:0;
  root.position.copy(_k1.set(S.x,S.y-.76-sk0*.62,S.z).applyMatrix4(S.par.matrixWorld));const y=on?m.y+T.mgW():yaw;root.rotation.set(0,y,0);root.visible=true;if(!sk)return;
  let grip=null;if(on&&sk0<.3){const M=TK.M.meta,p=M.part.piv,g=M.gr;grip={R:_k1.set(-g[0]-p[0],g[1]-p[1],g[2]-p[2]).applyMatrix4(m.P.matrixWorld),L:_k2.set(g[0]-p[0],g[1]-p[1],g[2]-p[2]).applyMatrix4(m.P.matrixWorld),f:_k3.set(0,0,1).transformDirection(m.P.matrixWorld),u:_k4.set(0,1,0).transformDirection(m.P.matrixWorld)};}
  SKIN.update(sk,dt,{hs:0,rel:null,crew:true,grip,fp:root===player&&FPV});}
function coCrew(dt){const u=coMaV(),T=u&&VTanks.get(u);
  if(RP&&T&&!u.dead){T.root.updateMatrixWorld(true);const m=RP.m,on=!!CO.mg.on,S=vkSeat(T,false,coMaR(),on);S.on=on;RP.pos.copy(u.pos);for(const c of m.root.children)if(c.isSprite)c.visible=false;m.sh.visible=false;coCrewPose(T,S,m.root,m.T.sk,RP.yaw,dt);RP.inT=true;}
  else if(RP&&RP.inT){RP.inT=false;for(const c of RP.m.root.children)if(c.isSprite)c.visible=true;RP.m.sh.visible=true;if(RP.m.T.sk)RP.m.T.sk.gp.visible=true;}
  if(!VR.on){const v=VEH.cur,V=v&&VTanks.get(v);if(V&&!v.dead&&G.state==='playing'){V.root.updateMatrixWorld(true);const S=vkMine(V);S.on=!!v.mg;coCrewPose(V,S,player,TP.sk,P.yaw,dt);CO.inT=true;}else if(CO.inT){CO.inT=false;if(TP.sk)TP.sk.gp.visible=true;}}}
// 毎コマ（スマホや PC）：戦車の形、乗っている人、操作の札。Quest では vrAfter から同じものを呼ぶ
function coFrame(dt){if(!VTanks.size&&TK.ld!==2)return;tkFrame(dt);coCrew(dt);coBar();}
// ---- スマホの視点：機銃では、撃つ人のすぐ後ろ。ズームで銃の照準をのぞく
function coAimPt(o){if(CO.z^=1){aimDir(o);CO.at=clamp(rayWorld(camera.position,o,camOff.dist*.9,320).t,6,160);}aimDir(o).multiplyScalar(CO.at).add(camera.position);}
// 一人称（「視点：一人称」のとき）：ハッチから上半身を出した人の目。揺れは車体といっしょ、向きは狙いのまま
function coFpv(dt,T,v,S,f){const eye=S.y+(v.mg?.70:.76);CO.zk=(CO.zk||0)+((G.zoom?1:0)-(CO.zk||0))*Math.min(1,dt*10);const k=CO.zk,z=v.mg?k:0,sn=v.kind==='tank'?CO.sink[mgMe()]:0;camOff.dist=.3;if(k>.35)player.visible=false;
  camera.position.copy(_k1.set(S.x,eye-sn*.62-.10*z,S.z).applyMatrix4(S.par.matrixWorld)).addScaledVector(f,S.sit?0:.03-.13*z);
  const sh=reduceMotion?G.shake*.2:G.shake*.4;if(sh>0){camera.position.x+=rand(-sh,sh)*.3;camera.position.y+=rand(-sh,sh)*.3;camera.position.z+=rand(-sh,sh)*.3;}camera.lookAt(tmpA.copy(camera.position).add(f));
  const asp=camera.aspect||1,minV=2*Math.atan(Math.tan(84*Math.PI/360)/asp)*180/Math.PI,fov=G.zoom?(v.mg?38:24):clamp(Math.max(70,minV),70,96);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}return true;}
function coCam(dt){const v=VEH.cur,T=v&&VTanks.get(v);if(!T||!v.mg&&!FPV)return false;const S=vkMine(T),f=aimDir(tmpF);rightV(tmpR);S.par.updateWorldMatrix(true,false);if(FPV)return coFpv(dt,T,v,S,f);const e=_k1.set(S.x,S.y,S.z).applyMatrix4(S.par.matrixWorld);
  CO.zk=(CO.zk||0)+((G.zoom?1:0)-(CO.zk||0))*Math.min(1,dt*10);const k=CO.zk;camOff.dist=2.9*(1-k)+.3;if(k>.35)player.visible=false; // のぞいている間は、自分の体を描かない
  const ck=1-k,cb=vkD(v).cb||[2.22,1.48,.40];camera.position.set(e.x,e.y+.60+(cb[1]-.60)*ck,e.z).addScaledVector(f,-.13-cb[0]*ck).addScaledVector(tmpR,cb[2]*ck);{const gy=groundY(camera.position.x,camera.position.z)+.4;if(camera.position.y<gy)camera.position.y=gy;}
  const sh=reduceMotion?G.shake*.3:G.shake*.6;if(sh>0){camera.position.x+=rand(-sh,sh)*.3;camera.position.y+=rand(-sh,sh)*.3;camera.position.z+=rand(-sh,sh)*.3;}camera.lookAt(tmpA.copy(camera.position).add(f));
  const asp=camera.aspect||1,minV=2*Math.atan(Math.tan(84*Math.PI/360)/asp)*180/Math.PI,fov=G.zoom?38:clamp(Math.max(66,minV),66,96);if(Math.abs(camera.fov-fov)>.1){camera.fov+=(fov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix();}return true;}
// 戦車ではクロスヘアを出さず、砲（機銃の席では機銃）が今向いている所の輪だけを出す。当たると赤くなる
let CObar=null,COx=false;function coBar(){const v=VEH.cur,T=!VR.on&&!!v&&VTanks.has(v);if(T!==COx){COx=T;H.cross.style.visibility=T?'hidden':'';}if(!T||G.state!=='playing'){if(CObar)CObar.visible=false;return;}
  if(!CObar){CObar=new THREE.Mesh(new THREE.RingGeometry(.84,1,36),new THREE.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.95,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide}));CObar.renderOrder=50;CObar.frustumCulled=false;const q=new THREE.Mesh(new THREE.RingGeometry(.78,1.06,36),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.45,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide}));q.renderOrder=49;q.frustumCulled=false;CObar.add(q);scene.add(CObar);}
  const m=_k1,d=_k2;const mk=vkMark(v);CObar.visible=!!(mk||(v.mg?mgMuzzle(m,d):tkMuzzle(m,d)));if(!CObar.visible)return;CObar.material.color.setHex(G.hitT>0?0xff4b3a:0xffc21a);if(mk)CObar.position.copy(mk);else{if((CO.bz=(CO.bz|0)^1))CO.bt=rayWorld(m,d,.2,400).t;CObar.position.copy(m).addScaledVector(d,Math.min(CO.bt||80,160));}CObar.quaternion.copy(camera.quaternion);CObar.scale.setScalar(CObar.position.distanceTo(camera.position)*(v.mg?.040:.060)*Math.tan(camera.fov*Math.PI/360)/.70);}
// ---- スマホの表示：武器の名前とボタン
function coHud(){if(VR.on)return;const v=VEH.cur,t=!!v&&VTanks.has(v),b=$('bSwap');if(b.dataset.w===undefined)b.dataset.w=b.textContent;const D=t&&vkD(v),s=!t?b.dataset.w:coMate()?'席替え':v.mg?{'機関砲':'砲塔','運転席':'運転','ロケット':'砲撃'}[D.gun]||D.gun:'機銃';if(b.textContent!==s)b.textContent=s;
  const n0=t?(v.kind==='tank'?'戦車砲':D.wn||'運転席'):WBYID[W.slots[0]].name,n1=t?MGW.name:WBYID[W.slots[1]].name;H.w0.textContent=n0;H.w1.textContent=n1;const c=t?(v.mg?1:0):W.cur;H.w0.classList.toggle('on',c===0);H.w1.classList.toggle('on',c===1);last.cur=undefined;last.rl=undefined;}
function coAmmo(){const v=VEH.cur;if(!v)return;const A=vkAmmo(v);setT(H.ammo,'ammo',String(A.a));setT(H.mag,'mag',(A.b==='km/h'?' ':'/ ')+A.b+'　装甲 '+Math.max(0,Math.round(v.hp)));
  if(last.rl!==A.r){last.rl=A.r;H.reloadTxt.hidden=!A.r;H.reloadBar.hidden=!A.r;}if(A.r)H.reloadFill.style.transform=`scaleX(${clamp(A.p,0,1)})`;}
