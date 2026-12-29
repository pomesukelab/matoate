// 作戦を、自動の操作で遊ばせる（描かずに、1 秒 30 コマで進める）。武器の射程・威力や、敵の強さを変えたときに、前の版と比べる
//   ML=0,1,5 SEEDS=1,2 LO=HR0+ST0 node rgplay.mjs           作戦（0 から）、乱数の種、持つ武器 2 つ（「/」で組を並べる。LO=HR+ST のように種類だけなら、その作戦のころに手に入る強さの物）
//   PAGE=../前の版.html … で前の版。D=1 で難易度（0 から）、MAX=600 でゲームの秒数の上限、TILL=1 で最後まで進まない作戦の中身を出す
// 自分は倒れない。受けた傷を、はじめの体力（200）で割った数が「倒れた回数の目安」。人より下手なので、前の版とくらべた差だけを見る
import {open} from './svlib.mjs';
const E=process.env,ms=(E.ML||'0,1').split(',').map(Number),seeds=(E.SEEDS||'1').split(',').map(Number),LO=(E.LO||'HR+ST').split('/').map(x=>x.split('+')),MAX=+(E.MAX||600),D=+(E.D||1);
const T=await open('ph'),{X,ev}=T;await T.boot();
await X('(()=>{renderer.setAnimationLoop(null);REALX.render=()=>{};enLoad();return 1;})()');for(let i=0;i<200&&(await X('EN.ld'))<2;i++)await T.S(100);await X('(()=>{if(EN.ld===2)enOn();return 1;})()'); // 敵の模型（当たりの形）を先に読む
await X(`(()=>{
 // 時計と乱数を、こちらで進める（計算の速さで結果が変わらないように）
 const V=window.VT={t:0,q:[],id:0,s:1};window.setTimeout=(f,m,...a)=>{V.q.push({t:V.t+(+m||0),f,a,id:++V.id});return V.id;};window.clearTimeout=i=>{V.q=V.q.filter(q=>q.id!==i);};
 const mul=n=>{let a=n>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};V.seed=n=>{const f=mul(n);Math.random=f;V.r=mul(n+99);};
 const NEW=typeof rgFall==='function';
 // 人が撃ち始める距離：届く所まで。前の版は 2.2 倍まで届いた。遠すぎる敵は小さくて狙わないので、狙撃銃のほかは 150 m まで
 const lim=w=>{if(w.kind==='throw')return w.sup?60:36;if(w.rk==='gl')return 68;if(w.kind==='call')return 200;let r=w.range*(w.kind==='gun'&&!NEW?2.2:1);if(w.kind==='rocket')r=Math.min(r,130);return Math.min(r,w.model==='sr'?300:150)-2;};
 const B=window.BOT={},v1=new V3(),v2=new V3(),v3=new V3();
 B.reset=()=>Object.assign(B,{e:null,tT:0,nx:0,ny:0,sT:0,sd:1,ax:0,az:0,st:0,px:0,pz:0,dT:0,dd:0,shot:0,oor:0,see:0,none:0,n0:0,far:0});
 const mid=(e,o)=>{enemySpheres(e,sphBuf);return o.copy(sphBuf[0].c);},R=()=>VT.r();
 B.step=dt=>{const cam=camera.position,w=W.st[W.cur],L=lim(w),o2=W.st[1-W.cur],L2=lim(o2);input.fire=false;joy.vx=joy.vy=0;keys.KeyW=keys.KeyS=keys.KeyA=keys.KeyD=false;if(P.downT>0||P.downed)return;
  B.nx+=(-B.nx*dt*2)+(R()-.5)*.05*Math.sqrt(dt*30)*.16;B.ny+=(-B.ny*dt*2)+(R()-.5)*.05*Math.sqrt(dt*30)*.12;
  if((B.tT-=dt)<=0||B.e&&B.e.dead){B.tT=.3;let b=null,bs=1e9,near=1e9,any=null,an=1e9;for(const e of enemies){if(e.dead||e.hidden)continue;const d=e.pos.distanceTo(P.pos);if(d<near)near=d;if(d<an){an=d;any=e;}if(d>Math.max(L,L2)+8)continue;const s=d+(e===B.e?-6:0)+(e.aggro?0:40);if(s<bs){mid(e,v1);v2.copy(v1).sub(cam);const l=v2.length();const h=rayWorld(cam,v2.divideScalar(l),camOff.dist*.9,l+4);if(h.kind==='enemy'){bs=s;b=e;}}}
   B.e=b;B.any=any;B.near=near;B.an=an;
   // 弾切れ・装填中か、届かないときは、もう片方へ
   if(b){const d=b.pos.distanceTo(P.pos),r0=W.reloadT[W.cur]>0||W.ammo[W.cur]<=0,r1=W.reloadT[1-W.cur]>0||W.ammo[1-W.cur]<=0;const ok0=d<L&&!(w.radius&&d<w.radius+6),ok1=d<L2&&!(o2.radius&&d<o2.radius+6);if(!r1&&ok1&&(r0||!ok0))swap();}}
  const T_=B.e||B.any;if(!T_){const p=pickups[0];if(p){const a=Math.atan2(p.m.position.x-P.pos.x,p.m.position.z-P.pos.z);P.yaw+=wrapPi(a-P.yaw)*Math.min(1,dt*6);joy.vy=-1;}return;}
  mid(T_,v1);const D=v1.distanceTo(P.pos);if(w.speed&&w.kind==='rocket')v1.addScaledVector(T_.vel,Math.min(1.5,D/w.speed)*.9);v2.copy(v1).sub(cam);let l=v2.length(),yw=Math.atan2(v2.x,v2.z),pt=Math.asin(clamp(v2.y/l,-1,1));
  if(w.rk==='gl'){const s=clamp(w.grav*D/(w.speed*w.speed),0,1);pt+=.5*Math.asin(s)-.05;}else if(w.kind==='throw'){pt=.12;}
  const k=Math.min(1,dt*9),mx=dt*3.6;P.yaw+=clamp(wrapPi(yw+B.nx-P.yaw)*k,-mx,mx);P.pitch=clamp(P.pitch+clamp((pt+B.ny-P.pitch)*k,-mx,mx),-.85,1.15);
  // 撃つ：照準の先が敵で、届くとき
  if(B.e&&D<L&&!(w.radius&&D<w.radius*.8+3)){const d=aimDir(v3);const er=Math.acos(clamp((d.x*v2.x+d.y*v2.y+d.z*v2.z)/l,-1,1));if(w.rk==='gl'||w.kind==='throw'?Math.abs(wrapPi(yw-P.yaw))<.12:er<Math.max(.03,T_.r*.6/l)){input.fire=true;B.shot+=dt;}}
  if(B.e){B.see+=dt;}else B.none+=dt;if(!B.e&&B.an<150&&B.an>Math.max(L,L2))B.far+=dt;
  // 動く：近い敵から下がる、届く敵がいなければ近い敵へ進む、ふだんは横へ
  if((B.sT-=dt)<=0){B.sT=1.2+R()*2.4;B.sd=R()<.5?-1:1;}
  let fx=0,fz=0;if(B.near<15){fz=-1;fx=B.sd*.7;}else if(!B.e){fz=1;fx=0;}else if(D>L*.9&&D>12){fz=.8;fx=B.sd*.4;}else fx=B.sd*.65;
  if((B.st+=dt)>1){const m=Math.hypot(P.pos.x-B.px,P.pos.z-B.pz);B.px=P.pos.x;B.pz=P.pos.z;B.st=0;if(fz>.5&&m<2.5){B.dT=1.6+R()*1.6;B.dd=R()<.5?-1:1;}}
  if((B.dT-=dt)>0){fx=B.dd;fz=R()<.02?-1:.15;}
  joy.vx=fx;joy.vy=-fz;};
 B.run=(m,sd,lo,di,MAX)=>{const top=DROP_LV[di][0]+(DROP_LV[di][1]-DROP_LV[di][0])*Math.min(1,m/24);lo=lo.map(k=>WBYID[k]?k:ARSENAL.filter(w=>w.series===k&&(w.lv<=top||/0$/.test(w.id))).pop().id);B.lo=lo.join('+');G.state='title';diffIdx=di;save.diff=di;ensureOwned();for(const id of lo)if(!save.owned.includes(id))save.owned.push(id);save.loadout=lo.slice();NET.seed=null;VT.q.length=0;VT.seed(sd*7919+m);startGame(m);VT.seed(sd*7919+m+1);save.armor=0;B.reset();B.m=m;ALIVE_CAP=130;fpsAvg=60;P.maxhp=200;P.hp=1e7;B.o={al:0,wt:[]};return 1;};
 // n コマ進める。終わったら結果を返す
 B.go=(n,MAX)=>{const dt=1/30;for(let i=0;i<n;i++){VT.t+=1000/30;if(VT.q.length){const D=VT.q.filter(q=>q.t<=VT.t);if(D.length){VT.q=VT.q.filter(q=>q.t>VT.t);for(const q of D)q.f(...q.a);}}
   if(G.state!=='playing')return B.res();if(P.hp<5e6)P.hp=1e7;B.step(dt);const w0=G.wave;frame(lastT+1000/30);if(frame.err){const e=frame.err;frame.err=null;throw e;}if(G.wave!==w0)B.o.wt.push(Math.round(G.time));if(G.cleared||isWon())return B.res();if(G.time>MAX)return B.res(1);}return null;};
 B.res=t=>({lo:B.lo,m:B.m+1,ok:!t&&(G.cleared||isWon()||G.state==='win'),t:Math.round(G.time),dmg:Math.round(G.dmgTaken||0),kills:G.kills,wave:G.wave+1+'/'+WAVES.length,shot:Math.round(B.shot),none:Math.round(B.none),far:Math.round(B.far),npc:npcs.filter(n=>n.alive).length+'/'+npcs.length,left:enemies.filter(e=>!e.dead).length,st:t?enemies.filter(e=>!e.dead).slice(0,8).map(e=>[e.type,Math.round(e.pos.x),Math.round(e.pos.y),Math.round(e.pos.z),e.aggro?1:0,Math.round(e.pos.distanceTo(P.pos))]):undefined,p:t?[Math.round(P.pos.x),Math.round(P.pos.y),Math.round(P.pos.z)]:undefined});
 window.X_NEW=NEW;})()`);
const NEW=await X('window.X_NEW'),sum={t:0,dmg:0,ng:0,n:0};console.log(E.PAGE||'index.html',NEW?'（新しい射程）':'（前の射程）','難易度',D,'敵の模型',await X('!!EN.ok'));
for(const lo of LO)for(const m of ms)for(const sd of seeds){const t0=Date.now();await X(`BOT.run(${m},${sd},${JSON.stringify(lo)},${D},${MAX})`);let r=null;while(!r)r=await X(`BOT.go(300,${MAX})`);
  sum.n++;sum.t+=r.t;sum.dmg+=r.dmg;if(!r.ok)sum.ng++;console.log(`${r.ok?'○':'×'} 作戦${String(r.m).padStart(2)} 種${sd} ${r.lo} ${String(r.t).padStart(4)}秒 傷${String(r.dmg).padStart(5)}（${(r.dmg/200).toFixed(1)}回） 倒した${r.kills} 波${r.wave} 隊員${r.npc} 撃った${r.shot}秒 狙える敵なし${r.none}秒（届かない${r.far}秒）${r.ok?'':' 残り'+r.left+' 自分'+JSON.stringify(r.p)+' '+JSON.stringify(r.st)} [${((Date.now()-t0)/1000).toFixed(0)}秒]`);}
console.log(`合計 ${sum.n} 回 クリアできない ${sum.ng} 平均 ${(sum.t/sum.n).toFixed(0)}秒 傷 ${(sum.dmg/sum.n).toFixed(0)}`,'エラー',JSON.stringify([...new Set(T.errs)].slice(0,4)));await T.close();
