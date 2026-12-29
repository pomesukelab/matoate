/* ===== 近くの敵と、人が乗っている車両：噛みつき、体当たり、踏みつけ =====
   敵は、人が乗っている車両を、まん中の点ではなく「車体の箱の、いちばん近い所」でねらう。車体の中へは入らず、外側に立って、そこへ噛みつく。
   傷は、部屋を作った側（一人のときは自分）だけが計算する。火花・音・車体のゆれは、動きの番号（part_act.js の A.c）から出すので、相方の画面でも同じ瞬間に出る。
   空の車両は、これまでどおり、ねらわれず、すり抜ける。 */
// s=立って待つ所、g=噛みついている間の所、m=これより中へは入れない（どれも、車体の外側から敵の体の中心まで、m）
const KMD={ant:{s:6.0,g:5.0,m:3.1},acid:{m:3.1},spider:{m:3.6},beetle:{s:12,m:4.6}},KMC={ant:1,spider:1,beetle:1,robot:1}; // 女王は、前のまま（まん中から 15m の中に入ると傷を受ける）
// 傷の量：敵の威力（TYPES の dmg）に掛ける数（そのあと、車両ごとの割合 ar も掛かる）。bite=はじめのひと噛み、gnaw=かじる 1 回ごと（KMS 秒おき）、jab=クモの牙、web=クモの糸（1 回に出す全部が当たったとき）、ram=カブトムシの体当たり、stomp=ロボットの踏みつけ（めったに当たらない分、重い）
//   難しさの差は、人が受ける傷（DF.dmg：.35〜3.2 で 9 倍）より小さい 3 倍にする（kmD：EASY 1.0、NORMAL 1.18、HARD 1.54、HARDEST 2.19、INFERNO 3.05）。人と同じにすると、やさしいときは減っているのが見えず、むずかしいときはすぐこわれる
const KMB={bite:.6,gnaw:.34,jab:.7,web:1.6,ram:1.8,stomp:1.8},KMS=.62,kmD=()=>.75+.72*DF.dmg,kmM=k=>kmD()/DF.dmg*KMB[k]; // kmM=人が受ける量を、車両の量に直す割合
const KM={soft:0},_kp=new V3(),_kq=new V3(),_kj=new V3(),_ko=[0,0];
const kmV=T=>T===P?VEH.cur:T===RP&&rpIn()?coMaV():null; // その人が乗っている車両
// 車体の箱の、点 p にいちばん近い所（箱の中の点なら、その点）
function kmHull(v,p,o){const D=vkD(v),s=Math.sin(v.yaw),c=Math.cos(v.yaw);vkBox(v,p,_ko);const a=clamp(_ko[0],-D.hw,D.hw),b=clamp(_ko[1],-D.hl,D.hl);return o.set(v.pos.x+a*c+b*s,v.pos.y,v.pos.z-a*s+b*c);}
// 敵がねらう所。e.kv=ねらっている車両
function kmTp(e,T){const v=KMC[e.type]?kmV(T):null;e.kv=v;if(!v)return T.pos;return vkDist(v,e.pos)>.05?kmHull(v,e.pos,_kp):_kp.copy(v.pos);}
// 傷を入れる。soft=1 は、かじり続けている間の小さな傷（画面のゆれと、手のふるえを弱くする）
function kmHurt(e,k,soft){KM.soft=soft|0;hurtTarget(e.tgt,e.def.dmg*kmD()*k);KM.soft=0;}
function kmBuzz(){if(!KM.soft)return vrHurt();vrBuzz('sup',.3,50);vrBuzz('gun',.3,50);} // VR の手のふるえ
const kmLet=e=>{e.gv=null;e.bwind=0;e.cd=rand(1.3,2.2)*DF.cd;};
// 赤いアリ：車体の外側で構え、噛みついて、あごを振りながらかじる。離したら少し下がり、また構える。走っている車両には当たらない
function kmAnt(e,dt,dist,dx,dz,want){const v=e.kv,D=KMD.ant,fy=Math.atan2(dx,dz),y=Math.abs(v.pos.y-e.pos.y),lv=y<3.2||y<3*e.s&&dist<2,sp=v.spd||0;
  const wb=e.kb>G.time; // うしろが壁で、下がれない
  if(e.gv){e.gvT-=dt;e.gvN-=dt;const q=wb&&dist<D.g?0:(dist-D.g)*Math.min(1,dt*9);e.pos.x+=dx*q+Math.sin(v.yaw)*sp*dt;e.pos.z+=dz*q+Math.cos(v.yaw)*sp*dt; // 車体といっしょに動く
    if(e.gvT<=0||e.stag>.45||e.down>0||dist>D.g+2.4||Math.abs(sp)>4.5||G.state!=='playing')kmLet(e);else if(e.gvN<=0){e.gvN+=KMS;kmHurt(e,KMB.gnaw,1);}
    return [0,fy];}
  if(e.bwind>0){e.bwind-=dt;want=dist>D.s?e.spd*.35:0;
    if(e.bwind<=0){e.lunge=.7;e.cd=rand(1.1,1.7)*DF.cd;e.vel.x+=dx*9;e.vel.z+=dz*9;
      if(dist<e.r+2.6&&lv&&Math.abs(sp)<4.5&&Math.abs(wrapPi(e.yaw-fy))<.8){e.gv=v;e.gvT=DF.bite;e.gvN=KMS;kmHurt(e,KMB.bite);}
      else playAt('bite',e.pos,{gain:.4,ref:16,rate:1.4});}
    return [want,fy];}
  if(!lv)return [want,null]; // 屋上や屋根など、高さが合わない所では、離れて待たずに近づき続ける（待つと、ふちで止まったまま下りて来ない）
  if(dist<e.r+5.6&&e.cd<=0)e.bwind=BITE_WIND;
  if(dist<D.s-.5)want=wb?0:-e.spd*.2;else if(dist<D.s+.3)want=0;
  return [want,dist<14?fy:null];}
// クモ：車体のそばに着いたら、牙を突き立てる
function kmJab(e){e.jab=.42;e.cd=rand(1.5,2.1)*DF.cd;kmHurt(e,KMB.jab);}
// クモの糸：車体に当たったら、しばらく張りつく（前は、すり抜けていた）。傷は、張りついた瞬間の 1 回だけ。車両は遅くならない。1=張りついている（ふつうの計算はしない）、2=切れた
const KMH={tank:[1.5,2.45],scout:[1.3,1.95],apc:[2.1,2.95],mlrs:[2.8,2.9]}; // 車体の高さ [前とうしろの端、まん中（砲塔のある所）]（m。模型を測った値）
function kmWeb(w,dt){let v=w.vk;
  if(v){w.t+=dt;if(v.dead||w.t>1.8||G.state!=='playing')return 2;const s=Math.sin(v.yaw),c=Math.cos(v.yaw);w.pos.set(v.pos.x+w.lx*c+w.lz*s,v.pos.y+w.ly,v.pos.z-w.lx*s+w.lz*c);return 1;}
  if(!w.att)for(let i=0;i<2;i++){v=i?rpTarget()&&kmV(RP):G.state==='playing'&&!P.downed&&P.invuln<=0&&VEH.cur;if(!v||v.dead)continue;const y=w.pos.y-v.pos.y;if(y<0||y>3||vkBox(v,w.pos,_ko)>.05)continue;const f=_ko[1]/vkD(v).hl;if(y>(KMH[v.kind]||KMH.tank)[f>-.8&&f<.4?1:0])continue;
    w.vk=v;w.t=0;w.lx=_ko[0];w.lz=_ko[1];w.ly=y;KM.soft=1;hurtTarget(i?RP:P,w.sp.def.dmg*kmD()*KMB.web/DF.webN);KM.soft=0;return 1;}
  return 0;}
// カブトムシ：ぶつかったら止まってはね返り、下がってから、また突進する
function kmRam(e){e.charging=0;e.kr=1;e.vel.set(-e.chDir.x*8,e.vel.y,-e.chDir.z*8);}
function kmBack(e,dist,dx,dz,want){const v=e.kv,s=KMD.beetle.s;if(dist>=s+6||Math.abs(v.pos.y-e.pos.y)>=4)return [want,null]; // 高さが合わないときは、近づき続ける（屋上から下りて来る）
  if((v.spd||0)*(dx*Math.sin(v.yaw)+dz*Math.cos(v.yaw))<-4)return [want,Math.atan2(dx,dz)]; // 向かって来る車両からは下がらない（下がると、車両といっしょに動いて、前より長くひかれる）
  return [dist<s?(e.kb>G.time?0:-e.spd*.8):0,Math.atan2(dx,dz)];}
// 車体の中へ入らないように、敵だけを外へ押し出す（車両は、これまでどおり止まらない）。走っている車両の前にいる敵は押し出さない（押し出すと、ひけなくなる。ひくときの傷は、これまでどおり）
function kmSep(e,dt){const D=KMD[e.type];e.kz=null;if(!D||e.tum||e.climb)return;
  for(let i=0;i<2;i++){const v=i?RP&&rpIn()&&coMaV():VEH.cur;if(!v||i&&v===VEH.cur)continue;const y=e.pos.y-v.pos.y;if(y>2.4||y<-2.5)continue;
    const V=vkD(v),X=e.pos.x-v.pos.x,Z=e.pos.z-v.pos.z,R=V.hl+V.hw+D.m,s=Math.sin(v.yaw),c=Math.cos(v.yaw);if(X*X+Z*Z>R*R||Math.abs(v.spd||0)>2.5&&(X*s+Z*c)*v.spd>-1)continue;const q=vkBox(v,e.pos,_ko);if(q>=D.m)continue;
    const a=Math.abs(_ko[0])-V.hw,b=Math.abs(_ko[1])-V.hl,A=_ko[0]<0?-1:1,B=_ko[1]<0?-1:1;let u=0,w=0;
    if(q>.01){u=Math.max(0,a)/q*A*(D.m-q);w=Math.max(0,b)/q*B*(D.m-q);}else if(a>b)u=A*(D.m-a);else w=B*(D.m-b);
    const k=Math.min(1,(Math.abs(v.spd||0)*1.4+8)*dt/(Math.hypot(u,w)||1));e.pos.x+=(u*c+w*s)*k;e.pos.z+=(-u*s+w*c)*k;e.kz=v;}}
// 建物の壁に触ったとき：車両がすぐそばにいて、壁が車両とのあいだに無いなら、登らない（true を返す。登らせると、壁ぎわで跳ね続ける）。車体と壁のすきまに入りきらないときは、壁にそって、車体の近いほうの端へ出る
function kmWall(e,b){const v=e.kz||e.kv;if(!v||!KMD[e.type]||e.tum||v!==VEH.cur&&v!==coMaV()||Math.abs(e.pos.y-v.pos.y)>3)return false;
  const t=G.time,h=kmHull(v,e.pos,_kq),X=h.x-e.pos.x,Z=h.z-e.pos.z,l=Math.hypot(X,Z);if(l>KMD.beetle.s)return false;
  let x=e.pos.x-clamp(e.pos.x,b.minX,b.maxX),z=e.pos.z-clamp(e.pos.z,b.minZ,b.maxZ);const n=Math.hypot(x,z)||1;x/=n;z/=n; // 壁から離れる向き
  const f=l>.05?(x*X+z*Z)/l:1;if(f<-.25)return false;if(f>.8)e.kb=t+.4;if(!e.kz||f<.45)return true; // f=1 は壁がまうしろ、-1 は車両とのあいだ
  const a=(e.pos.z-v.pos.z)*x-(e.pos.x-v.pos.x)*z;if(!(t-e.kl<.3)){e.kd=a;e.kt=t+1.5;e.ks=a<-.3||a<.3&&e.phase%1<.5?-1:1;}else if(t>e.kt){if(Math.abs(a-e.kd)<1.5)e.ks*=-1;e.kd=a;e.kt=t+1.5;} // 進めないときは、反対の端へ
  e.kl=t;const w=e.ks*Math.min(8,e.spd);e.vel.x=-z*w;e.vel.z=x*w;return true;}
// ---- 見た目と音（どの画面でも）。k=強さ
const kmAt=(e,r)=>{let b=null,m=r;for(const v of VEH.list){if(v.dead||v!==VEH.cur&&v!==coMaV())continue;const d=vkDist(v,e.pos);if(d<m&&Math.abs(v.pos.y-e.pos.y)<6){m=d;b=v;}}return b;}; // そばにある、人が乗っている車両
function kmRock(v,p,k){const T=VTanks.get(v);if(!T)return;const D=vkD(v),m=k*(v.kind==='tank'?.6:v.kind==='scout'?1.35:.9);vkBox(v,p,_ko);const x=clamp(_ko[0]/(D.hw+3),-1,1),z=clamp(_ko[1]/(D.hl+3),-1,1);T.rv+=x*m;T.pv+=z*m*.7;T.hv+=m*.25;}
function kmSpark(x,y,z,dx,dz,n){for(let i=0;i<n;i++){const s=rand(-.4,.4),a=rand(1.5,8),b=rand(-5,5);sparks.emit(x-dz*s,y+rand(-.15,.15),z+dx*s,dx*a-dz*b,rand(.5,6),dz*a+dx*b,rand(.14,.38),1,.74,.36);}}
// 動きの番号に合わせて呼ばれる（part_evo.js の evBeat）：n=0 噛みついた、1 かじっている、2 クモの牙、3 カブトムシの体当たり、4 ロボットの踏みつけ
function kmBeat(e,n){const hit=e.remote||(n<2?!!e.gv:n!==3||!!e.kr);if(n===3)e.kr=0;if(!hit)return false; // そばの人をくわえただけ、突進が外れただけのときは出さない
  const v=kmAt(e,n===4?e.r+6:n===3?e.r*.75+(e.remote?6:3):e.r+3.4);if(!v)return false; // 相方の画面では、敵の場所が少し遅れて届く
  if(n===4){kmRock(v,e.pos,.8);return true;}
  const h=kmHull(v,e.pos,_kq),X=e.pos.x-h.x,Z=e.pos.z-h.z,l=Math.hypot(X,Z)||1,y=v.pos.y+(v.kind==='scout'?1.0:1.45);if(e.remote&&n<2&&Math.abs(wrapPi(e.yaw-Math.atan2(-X,-Z)))>.75)return false; // 相方の画面：車両の方を向いていないアリは、人をくわえている
  if(n<3){const j=bugPoint(e,0,.2,3.4,_kj,1),o=v.kind==='scout'?.9:1.15;h.set(h.x+X/l*.14,clamp(j.y,v.pos.y+o,v.pos.y+o+.6),h.z+Z/l*.14);} // 火花は、あごの当たる高さの、車体の外側から（中から出すと、車体にかくれて見えない）
  if(n===3){kmRock(v,e.pos,1.5);kmSpark(h.x,y,h.z,X/l,Z/l,14);for(let i=0;i<8;i++)smoke.emit(h.x+rand(-1.5,1.5),v.pos.y+.3,h.z+rand(-1.5,1.5),rand(-3,3),rand(.4,2),rand(-3,3),rand(.6,1.2),.46,.42,.36);
    if(v===VEH.cur){G.shake=Math.max(G.shake,.34);if(VR.on){vrBuzz('gun',1,220);vrBuzz('sup',1,220);}}if(!evS('iron_ram',e.pos,1.3,34,1,1)){playAt('boom1',e.pos,{gain:.6,ref:26,rate:1.3});evS('hit_m',e.pos,.8,24,.6,1);}return true;}
  kmRock(v,e.pos,n===1?.16:.36);kmSpark(h.x,h.y,h.z,X/l,Z/l,n===1?6:14);
  if(!evS(n===1?'iron_gnaw':'iron_bite',h,n===1?.7:1,20,n===2?1.25:1,n===1?0:v===VEH.cur))evS('hit_m',h,n===1?.4:.8,18,n===1?.7:.5,0);return true;}
