// 作戦を、自動の操作で遊ばせる（描かずに、1 秒 30 コマで進める）。武器の射程・威力や、敵の強さを変えたときに、前の版と比べる
//   ML=0,1,5 SEEDS=1,2 LO=HR0+ST0 node rgplay.mjs           作戦（0 から）、乱数の種、持つ武器 2 つ（「/」で組を並べる。LO=HR+ST のように種類だけなら、その作戦のころに手に入る強さの物）
//   PRE='for(const w of ARSENAL)if(w.series==="HR")w.range*=1.2' で、始める前に数字を変えて試す
//   FE=.25 で、照準が体のまん中に近いときだけ撃つ（ふだんは .6）。弾が当たる広さを変えたときは、両方で見る
//   PAGE=../前の版.html … で前の版。D=1 で難易度（0 から）、MAX=600 でゲームの秒数の上限、TILL=1 で最後まで進まない作戦の中身を出す
//   FX=3 で、ゲームの 3 秒ごとに 1 枚だけ描いて、効果（火、煙、しぶき、弾など）を描く時間を測る（作戦を通した重さを、前の版と比べる。1 回 1〜2 分。ほかの重い作業を止めて、1 本だけで）
// 敵は、人と同じに、見えている物だけをねらう（rwv。pub72 までは、森と渓谷で、丘の向こうの敵も見えていた）
// 自分は倒れない。受けた傷を、はじめの体力（200）で割った数が「倒れた回数の目安」。人より下手なので、前の版とくらべた差だけを見る
import {open} from './svlib.mjs';
const E=process.env,ms=(E.ML||'0,1').split(',').map(Number),seeds=(E.SEEDS||'1').split(',').map(Number),LO=(E.LO||'HR+ST').split('/').map(x=>x.split('+')),MAX=+(E.MAX||600),D=+(E.D||1);
const T=await open(E.UA==='pc'?'pc':'ph',E.FX?{lite:true,ctx:{viewport:{width:1266,height:585}}}:{}),{X,ev}=T;await T.boot();
await X('(()=>{renderer.setAnimationLoop(null);window.RR_=REALX.render;REALX.render=()=>{};enLoad();return 1;})()');for(let i=0;i<200&&(await X('EN.ld'))<2;i++)await T.S(100);await X('(()=>{if(EN.ld===2)enOn();return 1;})()'); // 敵の模型（当たりの形）を先に読む
await X(`(()=>{
 // 時計と乱数を、こちらで進める（計算の速さで結果が変わらないように）
 const V=window.VT={t:0,q:[],id:0,s:1};window.setTimeout=(f,m,...a)=>{V.q.push({t:V.t+(+m||0),f,a,id:++V.id});return V.id;};window.clearTimeout=i=>{V.q=V.q.filter(q=>q.id!==i);};
 const mul=n=>{let a=n>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};V.seed=n=>{const f=mul(n);Math.random=f;V.r=mul(n+99);};
 const NEW=typeof rgLife==='function';
 // 人が撃ち始める距離：届く所まで。前の版は 2.2 倍まで届いた。遠すぎる敵は小さくて狙わないので、狙撃銃のほかは 150 m まで
 const lim=w=>{if(w.kind==='throw')return w.sup?60:36;if(w.rk==='gl')return 68;if(w.kind==='call')return 200;let r=w.range*(w.kind==='gun'&&!NEW?2.2:1);if(w.kind==='rocket')r=Math.min(r,130);return Math.min(r,w.model==='sr'?300:150)-2;};
 const B=window.BOT={},v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),v5=new V3();
 // 歩ける所の地図（2.5 m のます目）。建物がこわれるので、30 秒ごとに作り直す
 const NV={c:2.5,t:-1e9};
 NV.make=()=>{const a=new V3(-600,0,-600),b=new V3(600,0,600);let x0=BOUNDS.x0,x1=BOUNDS.x1,z0=BOUNDS.z0,z1=BOUNDS.z1;if(BOUNDS.circle){x0=z0=-BOUNDS.r;x1=z1=BOUNDS.r;}if(BOUNDS.path&&CAVE){x0=z0=1e9;x1=z1=-1e9;for(let x=-600;x<=600;x+=10)for(let z=-600;z<=600;z+=10){const r=CAVE.near(x,z);if(r.d<=r.w){x0=Math.min(x0,x-10);x1=Math.max(x1,x+10);z0=Math.min(z0,z-10);z1=Math.max(z1,z+10);}}}
  const c=NV.c,w=NV.w=Math.ceil((x1-x0)/c),h=NV.h=Math.ceil((z1-z0)/c);NV.x0=x0;NV.z0=z0;const F=NV.f=new Float32Array(w*h).fill(NaN),p=new V3(),q=new V3();
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+(i+.5)*c,z=z0+(j+.5)*c;p.set(x,0,z);clampB(p,1);if(Math.hypot(p.x-x,p.z-z)>.3)continue;p.y=groundY(x,z);q.copy(p);const r=collide(q,.8,.3);if(Math.hypot(q.x-x,q.z-z)>.25)continue;F[j*w+i]=r.floor;}
  NV.d=new Int32Array(w*h);NV.p=new Int32Array(w*h);NV.t=G.time;};
 NV.cell=(x,z)=>{const i=Math.floor((x-NV.x0)/NV.c),j=Math.floor((z-NV.z0)/NV.c);return i<0||j<0||i>=NV.w||j>=NV.h?-1:j*NV.w+i;};
 NV.near=(x,z)=>{let c=NV.cell(x,z);if(c>=0&&NV.f[c]===NV.f[c])return c;let b=-1,bd=1e9;for(let r=1;r<6;r++){for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const k=NV.cell(x+di*NV.c,z+dj*NV.c);if(k<0||!(NV.f[k]===NV.f[k]))continue;const d=di*di+dj*dj;if(d<bd){bd=d;b=k;}}if(b>=0)return b;}return -1;};
 // from から広げて、ok(ます) が真になる最初のますまでの道を返す。無ければ、敵にいちばん近います
 NV.path=(x,z,ex,ez,ok,max,hi)=>{if(G.time-NV.t>30||!NV.f)NV.make();const s=NV.near(x,z);if(s<0)return null;const D=NV.d.fill(-1),Q=[s],w=NV.w,F=NV.f;D[s]=0;NV.p[s]=-1;let g=-1,b=s,bd=1e9,tr=0;
  for(let k=0;k<Q.length;k++){const c=Q[k],i=c%w,j=(c-i)/w,cx=NV.x0+(i+.5)*NV.c,cz=NV.z0+(j+.5)*NV.c,d=Math.hypot(cx-ex,cz-ez);{const u=hi?Math.abs(d-46):d;if(u<bd){bd=u;b=c;}}if(D[c]>1&&tr<max&&(i+j)%3===0){const r=ok(cx,F[c],cz);if(r>0){g=c;break;}if(r<0)tr++;}
   for(let n=0;n<8;n++){const di=[1,-1,0,0,1,1,-1,-1][n],dj=[0,0,1,-1,1,-1,1,-1][n],a=i+di,e=j+dj;if(a<0||e<0||a>=w||e>=NV.h)continue;const o=e*w+a;if(D[o]>=0||!(F[o]===F[o])||Math.abs(F[o]-F[c])>1.6)continue;if(n>3&&!(F[j*w+a]===F[j*w+a]&&F[e*w+i]===F[e*w+i]))continue;D[o]=D[c]+1;NV.p[o]=c;Q.push(o);}}
  let c=g<0?b:g;const P_=[];while(c>=0&&P_.length<2000){P_.push(c);c=NV.p[c];}P_.reverse();return {see:g>=0,L:P_.map(c=>[NV.x0+(c%w+.5)*NV.c,NV.z0+(Math.floor(c/w)+.5)*NV.c])};};
 B.reset=()=>Object.assign(B,{stk:0,tp:0,pa:null,pT:0,idle:0,idleMax:0,hi:0,e:null,tT:0,nx:0,ny:0,sT:0,sd:1,ax:0,az:0,st:0,px:0,pz:0,dT:0,dd:0,shot:0,oor:0,see:0,none:0,n0:0,far:0});
 const mid=(e,o)=>{enemySpheres(e,sphBuf);return o.copy(sphBuf[0].c);},R=()=>VT.r();
 const rwv=(o,d,a,b)=>{const g=groundY;groundY=()=>-1e9;let h;try{h=rayWorld(o,d,a,b);}finally{groundY=g;}for(let t=a;t<h.t;t+=.7)if(o.y+d.y*t<g(o.x+d.x*t,o.z+d.z*t))return {t,kind:'ground'};return h;}; // 人と同じ見え方：丘の向こうの敵は見えない（rayWorld の地面の式は、森と渓谷では正しくない）
 const open_=c=>{v4.set(P.pos.x,P.pos.y+1.35,P.pos.z);v5.copy(c).sub(v4);const l=v5.length(),m=Math.min(l,10),h=rwv(v4,v5.divideScalar(l),.1,m);return !h.kind||h.kind==='enemy'||h.t>=m;};
 B.step=dt=>{const cam=camera.position,w=W.st[W.cur],L=lim(w),o2=W.st[1-W.cur],L2=lim(o2);input.fire=false;joy.vx=joy.vy=0;keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false;if(P.downT>0||P.downed)return;
  B.nx+=(-B.nx*dt*2)+(R()-.5)*.05*Math.sqrt(dt*30)*.16;B.ny+=(-B.ny*dt*2)+(R()-.5)*.05*Math.sqrt(dt*30)*.12;
  if((B.tT-=dt)<=0||B.e&&B.e.dead){B.tT=.3;let b=null,bs=1e9,near=1e9,any=null,an=1e9;for(const e of enemies){if(e.dead||e.hidden)continue;const d=e.pos.distanceTo(P.pos);if(d<near)near=d;if(d<an){an=d;any=e;}if(d>Math.max(L,L2)+8)continue;const s=d+(e===B.e?-6:0)+(e.aggro?0:40);if(s<bs){mid(e,v1);v2.copy(v1).sub(cam);const l=v2.length();const h=rwv(cam,v2.divideScalar(l),camOff.dist*.9,l+4);if(h.kind==='enemy'&&open_(v1)){bs=s;b=e;}}}
   B.e=b;B.any=any;B.near=near;B.an=an;
   // 弾切れ・装填中か、届かないときは、もう片方へ
   if(b){const d=b.pos.distanceTo(P.pos),r0=W.reloadT[W.cur]>0||W.ammo[W.cur]<=0,r1=W.reloadT[1-W.cur]>0||W.ammo[1-W.cur]<=0;const ok0=d<L&&!(w.radius&&d<w.radius+6),ok1=d<L2&&!(o2.radius&&d<o2.radius+6);if(!r1&&ok1&&(r0||!ok0))swap();}
   // もう片方が空なら、狙える敵がいない間に持ちかえて、装填する（装填は、持っている間しか進まない）
   else if((B.rT=(B.rT||0)+.3)>1.5&&near>30&&W.ammo[1-W.cur]<=0&&W.reloadT[W.cur]<=0){B.rT=0;swap();}if(b)B.rT=0;}
  const T_=B.e||B.any;if(!T_){const p=pickups[0];if(p){const a=Math.atan2(p.m.position.x-P.pos.x,p.m.position.z-P.pos.z);P.yaw+=wrapPi(a-P.yaw)*Math.min(1,dt*6);joy.vy=-1;}return;}
  mid(T_,v1);const D=v1.distanceTo(P.pos);if(w.speed&&w.kind==='rocket')v1.addScaledVector(T_.vel,Math.min(1.5,D/w.speed)*.9);v2.copy(v1).sub(cam);let l=v2.length(),yw=Math.atan2(v2.x,v2.z),pt=Math.asin(clamp(v2.y/l,-1,1));
  if(w.rk==='gl'){const s=clamp(w.grav*D/(w.speed*w.speed),0,1);pt+=.5*Math.asin(s)-.05;}else if(w.kind==='throw'){pt=.12;}
  const k=Math.min(1,dt*9),mx=dt*3.6;P.yaw+=clamp(wrapPi(yw+B.nx-P.yaw)*k,-mx,mx);P.pitch=clamp(P.pitch+clamp((pt+B.ny-P.pitch)*k,-mx,mx),-.85,1.15);
  // 撃つ：照準の先が敵で、届くとき
  if(B.e&&D<L&&!(w.radius&&D<w.radius*.8+3)){const d=aimDir(v3);const er=Math.acos(clamp((d.x*v2.x+d.y*v2.y+d.z*v2.z)/l,-1,1));if(w.rk==='gl'||w.kind==='throw'?Math.abs(wrapPi(yw-P.yaw))<.12:er<Math.max(.03,T_.r*${+(E.FE||.6)}/l))if(w.rk==='gl'||w.kind==='throw'||open_(v1)){input.fire=true;B.shot+=dt;}}
  if(B.e){B.see+=dt;}else B.none+=dt;if(!B.e&&B.an<150&&B.an>Math.max(L,L2))B.far+=dt;
  // 動く：近い敵から下がる、届く敵がいなければ近い敵へ進む、ふだんは横へ
  if((B.sT-=dt)<=0){B.sT=1.2+R()*2.4;B.sd=R()<.5?-1:1;}
  let fx=0,fz=0;if(B.near<15){fz=-1;fx=B.sd*.7;}else if(!B.e){fz=1;fx=0;}else if(D>L*.9&&D>12){fz=.8;fx=B.sd*.4;}else fx=B.sd*.65;
  // 群れが寄ってきたら、撃ちながら下がる：歩ける向き 12 通りのうち、近い敵からいちばん離れられる向きへ
  if((B.kT=(B.kT||0)-dt)<=0){B.kT=.35;B.kd=null;const L_=[],LM=Math.max(L,L2),RB=Math.min(38,Math.max(14,LM*.55));for(const e of enemies)if(!e.dead&&e.aggro&&!(LM<50&&e.def.fly)){const d=Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);if(d<RB&&Math.abs(e.pos.y-P.pos.y)<20)L_.push([e.pos.x,e.pos.z,d]);}
   if(L_.length>=3||L_.some(q=>q[2]<14)){if(!NV.f)NV.make();let bs=-1e9;const f0=NV.f[NV.near(P.pos.x,P.pos.z)]||0;for(let i=0;i<12;i++){const a=i*Math.PI/6,sx=Math.sin(a),cz=Math.cos(a);let ok=1;for(const r of [3,6,10,14]){const c=NV.cell(P.pos.x+sx*r,P.pos.z+cz*r);if(c<0||!(NV.f[c]===NV.f[c])||Math.abs(NV.f[c]-f0)>r*.6+1){ok=r/14*.55;break;}}
     let s=0;for(const q of L_){const d=Math.hypot(P.pos.x+sx*9-q[0],P.pos.z+cz*9-q[1]);s-=60/(d+3);}s=s*(2-ok)+(B.kp===i?.6:0);if(s>bs){bs=s;B.kd=[sx,cz];B.kn=i;}}B.kp=B.kn;}}
  if(B.kd){const s=Math.sin(P.yaw),c=Math.cos(P.yaw);fz=B.kd[0]*s+B.kd[1]*c;fx=-B.kd[0]*c+B.kd[1]*s;}
  // 狙える敵がいないとき：届いて見える所まで、道をたどる
  if(!B.e&&!B.kd&&B.near>=15){if((B.pT-=dt)<=0||!B.pa){B.pT=T_.def.fly?.7:2;const LL=Math.max(L,L2)*.85;mid(T_,v4);B.pa=NV.path(P.pos.x,P.pos.z,T_.pos.x,T_.pos.z,(x,y,z)=>{v5.set(x,y+1.8,z);const l=v5.distanceTo(v4);if(l>LL||l<8)return 0;const h=rwv(v5,v3.copy(v4).sub(v5).divideScalar(l),.2,l+3);return h.kind==='enemy'?1:-1;},160,T_.pos.y-P.pos.y>12&&!T_.def.fly);}
   const q=B.pa&&B.pa.L;if(q&&q.length>1){let k=0,bd=1e9;for(let i=0;i<q.length;i++){const d=Math.hypot(q[i][0]-P.pos.x,q[i][1]-P.pos.z);if(d<bd){bd=d;k=i;}}const g=q[Math.min(q.length-1,k+2)],gx=g[0]-P.pos.x,gz=g[1]-P.pos.z,gl=Math.hypot(gx,gz)||1,s=Math.sin(P.yaw),c=Math.cos(P.yaw);if(k<q.length-1||gl>1.5){fz=(gx*s+gz*c)/gl;fx=(-gx*c+gz*s)/gl;}else{B.pa=null;fz=0;}}}else B.pa=null;
  if((B.st+=dt)>1.5){const m=Math.hypot(P.pos.x-B.px,P.pos.z-B.pz);B.px=P.pos.x;B.pz=P.pos.z;B.st=0;if(!B.e&&m<2){B.dT=.8+R()*1.4;B.dd=R()*6.28;if(R()<.3)jump();if(++B.stk>5){B.stk=0;B.tp++;const c=NV.near(P.pos.x+(R()-.5)*30,P.pos.z+(R()-.5)*30);if(c>=0){P.pos.set(NV.x0+(c%NV.w+.5)*NV.c,NV.f[c]+.2,NV.z0+(Math.floor(c/NV.w)+.5)*NV.c);P.vel.set(0,0,0);B.pa=null;}}}else if(!B.e)B.stk=0;}
  if((B.dT-=dt)>0){fx=Math.cos(B.dd);fz=Math.sin(B.dd);}
  joy.vx=fx;joy.vy=-fz;
  // 気づいた敵がいるのに、狙える敵が続けていない時間（遊べなくなっていないかの目安）
  if(!B.e&&enemies.some(e=>!e.dead&&e.aggro))B.idle+=dt;else B.idle=0;if(B.idle>B.idleMax){B.idleMax=B.idle;B.imT=Math.round(G.time);B.imE=B.any?[B.any.type,Math.round(B.an),Math.round(B.any.pos.y-P.pos.y)]:0;}};
 B.run=(m,sd,lo,di,MAX)=>{const top=DROP_LV[di][0]+(DROP_LV[di][1]-DROP_LV[di][0])*Math.min(1,m/24);lo=lo.map(k=>WBYID[k]?k:ARSENAL.filter(w=>w.series===k&&(w.lv<=top||/0$/.test(w.id))).pop().id);B.lo=lo.join('+');G.state='title';diffIdx=di;save.diff=di;ensureOwned();for(const id of lo)if(!save.owned.includes(id))save.owned.push(id);save.loadout=lo.slice();NET.seed=null;VT.q.length=0;VT.seed(sd*7919+m);startGame(m);VT.seed(sd*7919+m+1);save.armor=0;B.reset();B.m=m;B.S=[];B.mt=6;ALIVE_CAP=130;fpsAvg=60;P.maxhp=200;P.hp=1e7;NV.f=null;B.pa=null;B.o={al:0,wt:[],dw:[],d0:0};return 1;};
 // n コマ進める。終わったら結果を返す
 B.go=(n,MAX)=>{const dt=1/30;for(let i=0;i<n;i++){VT.t+=1000/30;if(VT.q.length){const D=VT.q.filter(q=>q.t<=VT.t);if(D.length){VT.q=VT.q.filter(q=>q.t>VT.t);for(const q of D)q.f(...q.a);}}
   if(G.state!=='playing')return B.res();if(P.hp<5e6)P.hp=1e7;B.step(dt);for(const e of enemies)if(e.dead&&e.body){PHYS.remove(e.body);e.body=null;e.deathT=Math.min(e.deathT,.7);}const w0=G.wave;try{frame(lastT+1000/30);}catch(e){const k=String(e.stack||e).split('\\n').slice(0,2).join(' ').slice(0,160),X_=window.XER=window.XER||{};X_[k]=(X_[k]||0)+1;}{const o=B.o,g=G.dmgTaken||0;o.dw[w0]=(o.dw[w0]||0)+Math.max(0,g-o.d0);o.d0=g;}
    if(B.mz)B.mz();
    // 気づいているのに、15 秒たっても 3m より動かない敵（飛ぶ敵、ロボット、女王のほか）
    if((B.sk=(B.sk||0)+1)%30===0)for(const e of enemies){if(e.dead||e.hidden||!e.aggro||e.def.fly||e.type==='robot'||e.type==='queen')continue;if(!e._sk||e.pos.distanceTo(e._sk.p)>3||e.grab||e.tgt!==P){e._sk={p:e.pos.clone(),t:G.time,r:null};continue;}
     const s=G.time-e._sk.t,K=B.o.sk=B.o.sk||[];if(s>15){if(!e._sk.r)K.push(e._sk.r=[e.type,Math.round(e._sk.t),0,Math.round(e.pos.x),Math.round(e.pos.y),Math.round(e.pos.z),Math.round(Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)),Math.round(e.pos.y-P.pos.y),(e.climb?'登る':'')+(e.onGround?'地面':'空中')]);e._sk.r[2]=Math.round(s);}}
    if(G.wave!==w0)B.o.wt.push(Math.round(G.time));if(G.cleared||isWon())return B.res();if(G.time>MAX)return B.res(1);}return null;};
 B.res=t=>({lo:B.lo,m:B.m+1,ok:!t&&(G.cleared||isWon()||G.state==='win'),t:Math.round(G.time),dmg:Math.round(G.dmgTaken||0),kills:G.kills,un:(B.o.un||0)+'/'+(B.o.sh||0)+(B.o.un?JSON.stringify(B.o.ut):''),wave:G.wave+1+'/'+WAVES.length,dw:B.o.dw.map(x=>Math.round(x)).join('/'),shot:Math.round(B.shot),none:Math.round(B.none),far:Math.round(B.far),tp:B.tp,im:Math.round(B.idleMax),imT:B.imT,imE:B.imE,npc:npcs.filter(n=>n.alive).length+'/'+npcs.length,left:enemies.filter(e=>!e.dead).length,sk:B.o.sk||[],st:t?enemies.filter(e=>!e.dead).slice(0,8).map(e=>[e.type,Math.round(e.pos.x),Math.round(e.pos.y),Math.round(e.pos.z),e.aggro?1:0,Math.round(e.pos.distanceTo(P.pos))]):undefined,p:t?[Math.round(P.pos.x),Math.round(P.pos.y),Math.round(P.pos.z)]:undefined,nv:t?B.map():undefined});
 B.map=()=>{let s='狙い '+(B.e?[B.e.type,Math.round(B.e.pos.distanceTo(P.pos)),Math.round(B.e.pos.y)].join():'なし')+' 近い '+Math.round(B.near)+' 武器 '+W.slots.map((k,i)=>k+' '+W.ammo[i]+' '+W.reloadT[i].toFixed(1)+' '+Math.round(lim(W.st[i]))).join(' / ')+' 持つ '+W.cur+' 倒れ '+[P.downT,P.downed]+'\\n道 '+(B.pa?B.pa.see+' '+JSON.stringify(B.pa.L.slice(0,6).map(q=>q.map(Math.round)))+'…'+B.pa.L.length:'なし')+'\\n';const W2=22,o=[];for(let j=-W2;j<=W2;j++){let l='';for(let i=-W2;i<=W2;i++){const x=P.pos.x+i*2.5,z=P.pos.z+j*2.5,c=NV.cell(x,z);let ch=c<0||!(NV.f[c]===NV.f[c])?'#':NV.f[c]>1.5?'^':'.';for(const e of enemies)if(!e.dead&&Math.abs(e.pos.x-x)<1.3&&Math.abs(e.pos.z-z)<1.3)ch=e.pos.y>8?'E':'e';if(B.pa&&B.pa.L.some(q=>Math.abs(q[0]-x)<1.3&&Math.abs(q[1]-z)<1.3))ch='o';if(!i&&!j)ch='P';l+=ch;}o.push(l);}return s+o.join('\\n');};
 // FX：1 つの描く命令を 2 回続けて出し、2 回目を数える（はじめて描く物は、この環境では 1 回目だけ長くかかる）
 if(${+(E.FX||0)}){const R=renderer,g=R.getContext(),b=new Uint8Array(4),tf=g.createFramebuffer(),tt=g.createTexture();{const pt=g.getParameter(g.TEXTURE_BINDING_2D),pf=g.getParameter(g.FRAMEBUFFER_BINDING);g.bindTexture(g.TEXTURE_2D,tt);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,1,1);g.bindFramebuffer(g.FRAMEBUFFER,tf);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tt,0);g.bindFramebuffer(g.FRAMEBUFFER,pf);g.bindTexture(g.TEXTURE_2D,pt);}
 const sync=()=>{const p=g.getParameter(g.READ_FRAMEBUFFER_BINDING);g.bindFramebuffer(g.READ_FRAMEBUFFER,tf);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);g.bindFramebuffer(g.READ_FRAMEBUFFER,p);};
 const isFx=(ob,m)=>/boom|spl|stain/.test(ob.name||'')||m.transparent&&(ob.isPoints||ob.geometry.isInstancedBufferGeometry||(typeof FIRE!=='undefined'&&(ob===FIRE.m||ob===SMOKE.m||ob===GLOW.m)));
 B.mz=()=>{if(G.time<B.mt)return;B.mt=G.time+${+(E.FX||3)};const o=R.renderBufferDirect,e={t:G.time,fx:0,L:{}};R.renderBufferDirect=function(cam,sc,ge,m,ob,gr){if(!isFx(ob,m))return o.apply(this,arguments);o.apply(this,arguments);sync();const t=performance.now(),x=o.apply(this,arguments);sync();const d=performance.now()-t;e.fx+=d;const k=ob===FIRE.m?'火':ob===SMOKE.m?'煙':ob===GLOW.m?'光':ob.name||ob.type;e.L[k]=(e.L[k]||0)+d;return x;};window.NODRAW=false;const t=performance.now();try{RR_();sync();}finally{window.NODRAW=true;R.renderBufferDirect=o;}e.all=performance.now()-t;B.S.push(e);};}
 // 自分に向けた攻撃のうち、持っている武器がどちらも届かない所から撃たれた数
 for(const k of ['needle','spit','shootWeb','robotShell','droneShot']){const f=eval(k);window['w_'+k]=function(e,...a){if(e&&e.tgt===P&&B.o){const o=B.o,d=e.pos.distanceTo(P.pos),L=Math.max(...W.st.map(w=>w.kind==='gun'&&!NEW?w.range*2.2:w.range));o.sh=(o.sh||0)+1;if(d>L){o.un=(o.un||0)+1;o.ut=o.ut||{};o.ut[e.type]=(o.ut[e.type]||0)+1;}}return f(e,...a);};eval(k+'=window.w_'+k);}
 playS=()=>null;playAt=()=>null; // 音は、勝ち負けに関わらないので省く。物の転がり（updatePhysics）は省かない（車が動かないと、カブトムシが引っかかったままになる）
 window.X_NEW=NEW;})()`);
if(E.PRE)await X(`(()=>{${E.PRE};return 1;})()`);const PF=E.PROF?await T.p.context().newCDPSession(T.p):null;if(PF){await PF.send('Profiler.enable');await PF.send('Profiler.setSamplingInterval',{interval:500});}
const NEW=await X('window.X_NEW'),sum={t:0,dmg:0,ng:0,n:0};console.log(E.PAGE||'index.html',NEW?'（新しい射程）':'（前の射程）','難易度',D,'敵の模型',await X('!!EN.ok'));
if(PF)await PF.send('Profiler.start');
for(const lo of LO)for(const m of ms)for(const sd of seeds){const t0=Date.now();await X(`BOT.run(${m},${sd},${JSON.stringify(lo)},${D},${MAX})`);let r=null;while(!r)r=await X(`BOT.go(300,${MAX})`);
  sum.n++;sum.t+=r.t;sum.dmg+=r.dmg;if(!r.ok)sum.ng++;console.log(`${r.ok?'○':'×'} 作戦${String(r.m).padStart(2)} 種${sd} ${r.lo} ${String(r.t).padStart(4)}秒 傷${String(r.dmg).padStart(5)}（${(r.dmg/200).toFixed(1)}回。波ごと ${r.dw}） 倒した${r.kills} 波${r.wave} 隊員${r.npc} 撃った${r.shot}秒 狙える敵なし${r.none}秒（届かない${r.far}秒、続けて${r.im}秒${r.im>45?' '+r.imT+'秒ごろ'+JSON.stringify(r.imE):''}）${r.tp?' はまった'+r.tp:''} 射程の外から撃たれた ${r.un}${r.ok?'':' 残り'+r.left+' 自分'+JSON.stringify(r.p)+' '+JSON.stringify(r.st)} [${((Date.now()-t0)/1000).toFixed(0)}秒]`);if(E.FX){const S=await X('BOT.S'),av=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),A=S.map(q=>q.fx).sort((a,b)=>b-a),H=av(A.slice(0,Math.ceil(A.length/10))),L={};for(const q of S)for(const k in q.L)L[k]=(L[k]||0)+q.L[k]/S.length;(sum.S=sum.S||[]).push([av(A),H,S.length]);console.log('   効果を描く時間(ms) 平均',av(A).toFixed(2),'重い 1 割',H.toFixed(1),'最大',(A[0]||0).toFixed(1),'枚',S.length,'画面全体',av(S.map(q=>q.all)).toFixed(0),Object.entries(L).sort((a,b)=>b[1]-a[1]).slice(0,8).map(q=>q[0]+' '+q[1].toFixed(2)).join('、'));}if(r.nv&&E.TILL)console.log(r.nv);if(r.sk.length)console.log('   動かない敵 '+r.sk.length+'（種類、いつから、何秒、x、y、z、自分までの横の距離、高さの差）'+r.sk.slice(0,8).map(q=>'\n     '+q.join(' ')).join(''));}
if(sum.S){const S=sum.S,N=S.reduce((a,q)=>a+q[2],0),W=i=>S.reduce((a,q)=>a+q[i]*q[2],0)/N;console.log('効果を描く時間 全部の平均',W(0).toFixed(2),'重い 1 割',W(1).toFixed(1),'枚',N);}console.log('計算の途中で止まったコマ',await X('JSON.stringify(window.XER||{})'));console.log(`合計 ${sum.n} 回 クリアできない ${sum.ng} 平均 ${(sum.t/sum.n).toFixed(0)}秒 傷 ${(sum.dmg/sum.n).toFixed(0)}`,'エラー',JSON.stringify([...new Set(T.errs)].slice(0,4)));if(PF){const {profile:q}=await PF.send('Profiler.stop'),S={},N=new Map(q.nodes.map(n=>[n.id,n]));q.samples.forEach((id,i)=>{const n=N.get(id),k=n.callFrame.functionName+':'+n.callFrame.lineNumber;S[k]=(S[k]||0)+(q.timeDeltas[i]||0);});const Z=Object.values(S).reduce((a,b)=>a+b,0);console.log(Object.entries(S).sort((a,b)=>b[1]-a[1]).slice(0,45).map(([k,v])=>k+' '+(v/Z*100).toFixed(1)+'%').join('\n'));}
await T.close();
