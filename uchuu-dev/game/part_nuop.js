// ================= 山の主が出る作戦（27 番から）の、共通の部分 =================
// 夜の色（26 番の m26Show と同じ）、背中の鉄塔（26 番で電線を引きちぎったまま歩いている）、人や車を足から押し出す、遠さで形を選ぶ、二人プレイで場所をそろえる
function nuNight(){const K=NU.K,n=WX==='night';K.sun.value.copy(SKYU.sunDir.value).normalize();K.glow.value=n?1.5:.35;K.eye.value=n?2.1:.9;K.halo.value=n?.8:.12;if(n){const k=VR.on?2.6:1;K.sky.value.set(.034*k,.047*k,.082*k,.5);}else if(VR.on)K.sky.value.set(.36,.31,.30,.45);else K.sky.value.set(0,0,0,0);NUOP.k=1;} // Quest の昼と夕方：日かげの側と腹の下が真っ黒にならないように、少しだけ明るくする（スマホと PC は、まわりの映りの光が入るので要らない）
const NUOP={k:1};
// 真下から見上げるとき：夜空の明るさを足して、腹や脚の形が見えるようにする。q は、ふだんの何倍か
function nuSkyK(q,dt){if(WX!=='night')return;const o=NUOP.k,n=o+(q-o)*Math.min(1,dt*.8);if(Math.abs(n-o)<1e-4)return;NUOP.k=n;const k=(VR.on?2.6:1)*n,v=NU.K.sky.value;v.set(.034*k,.047*k,.082*k,.5);}
function nuTower(o){nwMake(o);if(NW.T.parent!==o.g)o.g.add(NW.T);nwT(o);}
function nuBody(o){if(!M26.ride){if(!VEH.cur)m26Push(P.pos,.6);for(const n of npcs)if(n.alive)m26Push(n.pos,.6);for(const v of VEH.list)if(!v.dead)m26Push(v.pos,2.4);for(const e of enemies)if(!e.dead&&!e.def.fly)m26Push(e.pos,e.r*.5);}
  const c=camera.position,d=Math.max(0,Math.hypot(c.x-o.pos.x,c.z-o.pos.z)-60)*(G.zoom?.4:1),P0=MOB&&!VR.on,l=P0?(d<150?1:d<300?2:3):(d<85?0:d<210?1:d<400?2:3);if(o.lv!==l){o.lv=l;o.body.forEach((b,i)=>b.visible=i===l);}o.sh.visible=d<130;}
// 部屋を作った側が、場所、速さ、向き、見る所、しゃがみ具合を 0.7 秒ごとに伝える。相方の画面は、ずれをゆっくり直す
function nuSync(dt){const M=M26,o=M.o;if(NET.guest){if(o.sx!=null){const k=Math.min(1,dt*1.4);o.pos.x+=o.sx*k;o.pos.z+=o.sz*k;o.yaw+=o.syw*k;o.sx*=1-k;o.sz*=1-k;o.syw*=1-k;}}
  else if(NET.host&&(M.sy-=dt)<=0){M.sy=.7;const r=(x,n)=>+x.toFixed(n),L=o.look||{x:0,y:20,z:0};hostEv('sk','p',r(o.pos.x,1),r(o.pos.z,1),r(o.yaw,3),r(o.ph%1,3),r(o.tv,2),r(o.tyaw,3),r(L.x,0),r(L.y,0),r(L.z,0),r(o.lookK||.6,2),r((o.goal||[0])[0]||0,2),r((o.goal||[0,0])[1]||0,2));}}
function nuGot(a){const o=M26.o;if(!o||a.some(x=>!isFinite(x)))return;const w=x=>Math.atan2(Math.sin(x),Math.cos(x));if(Math.hypot(a[0]-o.pos.x,a[1]-o.pos.z)>40){nuPlace(o,a[0],a[1],a[2],0);o.ph=a[3];o.sx=o.sz=o.syw=0;}else{o.sx=a[0]-o.pos.x;o.sz=a[1]-o.pos.z;o.syw=w(a[2]-o.yaw);o.ph+=w((a[3]-o.ph)*6.28319)/6.28319*.5;}o.tv=a[4];o.tyaw=a[5];o.look={x:a[6],y:a[7],z:a[8]};o.lookK=a[9];if(a.length>11)o.goal=[clamp(a[10],0,1),clamp(a[11],0,1)];}
