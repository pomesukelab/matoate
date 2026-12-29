// 壁ぎわのカメラ（スマホと PC の、歩いているとき）。歩いて（ときどき壁まで）動いた所から、いろいろな向きを見て、次の 3 つを数える
//  ① カメラが岩や建物の中に入っている割合（画面の一部が黒くなる）。新しい地下では、自分の頭からカメラまでに、見えている岩の面を奇数回通りぬけたら、中（距離の表 cwD は 1.5m きざみなので、面のすぐ手前を中と数えることがある）
//  ② 照準（画面のまん中）に近くの壁や岩が見えているのに、弾の計算はその先から始まる割合（見えている壁を、弾がすり抜ける）
//  ③ 見まわしたとき、カメラが 1 コマで 1m より多く離れる回数（壁のはしを通るたびに、行ったり来たりする）
// ML=0,1,5,7,9,10,13 N=500 NODRAW=1 LAZY=1 node soloph_run.mjs ./atcam.mjs   （ZM=1 でのぞいているとき、SEED で街と場所、PAGE=前の版.html、V=1 で例を出す）。「全部 OK」なら通過
const {ev,errs}=X;const E=process.env;let NG=0;
for(const m of (E.ML||'0,1,5,7,9,10,13').split(',').map(Number)){const r=JSON.parse(await ev(([m,N,sd,zm])=>{let a=sd;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};__vr.startGame(m);return __vr.ev_(`((N,zm)=>{
 renderer.setAnimationLoop(null);for(const e of enemies)e.dead=true;enemies=[];G.pending=[];G.shake=0;P.invuln=1e9;for(const n of npcs)n.pos.y+=500;const pr=mulberry32(77),t0=performance.now(),NEW=typeof atMan!=='undefined';FPV=false;G.zoom=!!zm;
 // 歩く（自分の動きと同じ当たり）
 const dt=1/50,step=(wx,wz)=>{const k=Math.min(1,dt*12);P.vel.x+=(wx*8.8-P.vel.x)*k;P.vel.z+=(wz*8.8-P.vel.z)*k;P.vel.y-=28*dt;P.pos.addScaledVector(P.vel,dt);VST.on=VST.list.length?vstOn():null;if(VST.list.length)vstWalls(P.pos,.55);
  const c=collide(P.pos,VST.on?.36:.55,.3);collideBk(P.pos,.55);c.floor=Math.max(c.floor,pushFromProps(P.pos,.55,1.5));if(NEW){c.floor=Math.max(c.floor,atMan(P.pos,groundY(P.pos.x,P.pos.z),P.vel));if(P.pos.y<=c.floor||atStick(P,c.floor)){atRise(P.pos,c.floor,P.vel,dt);P.vel.y=0;P.onGround=true;}else if(P.pos.y>c.floor+.05)P.onGround=false;}
  else if(P.pos.y<=c.floor){P.pos.y=c.floor;P.vel.y=0;P.onGround=true;}else if(P.pos.y>c.floor+.05)P.onGround=false;clampB(P.pos,.5);};
 const o=new V3(),d=new V3(),pv=new V3(),R={n:0,cin:0,thru:0,pop:0,turn:0,ex:[]},path=CAVE?CAVE.smp:null,D=()=>camera.position.distanceTo(pv.set(P.pos.x,P.pos.y+2.6,P.pos.z)),at=()=>[P.pos.x.toFixed(1),P.pos.z.toFixed(1),P.yaw.toFixed(3),P.pitch.toFixed(3)].join(',');
 const hd=new V3(),inside=p=>{if(typeof CW!=='undefined'&&CW.D){hd.set(P.pos.x,P.pos.y+1.6,P.pos.z);const v=pv.copy(p).sub(hd),L=v.length()||1;v.divideScalar(L);let c=0;for(let t=0;c<9;){const h=cwHit(hd,v,t,L);if(h>=L)break;if(CWH.g!==2)c++;t=h+.003;}if(c&1)return '岩の中';}else if(CAVE&&caveOut(p.x,p.y,p.z))return '岩の中';for(const b of buildings)if(b.state===0&&!b.shp&&p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ&&p.y<b.top&&p.y>(b.y0||0))return '建物の中';return '';};
 for(let n=0;n<N;n++){let x,z;if(path){const q=path[pr()*path.length|0],u=(pr()*2-1)*q.w;x=q.x-q.tz*u;z=q.z+q.tx*u;}else{const S=BOUNDS.circle?BOUNDS.r*.8:150;x=(pr()*2-1)*S;z=(pr()*2-1)*S;if(floorAt(x,z)-groundY(x,z)>.05)continue;}
  P.pos.set(x,groundY(x,z)+.3,z);P.vel.set(0,0,0);P.onGround=true;for(let i=0;i<20;i++)step(0,0);const w=pr()*6.283,L=pr()*120|0;for(let i=0;i<L;i++)step(Math.sin(w),Math.cos(w));for(let i=0;i<8;i++)step(0,0);
  if(buildings.some(b=>b.state===0&&!b.shp&&P.pos.x>b.minX-.4&&P.pos.x<b.maxX+.4&&P.pos.z>b.minZ-.4&&P.pos.z<b.maxZ+.4&&P.pos.y<b.top-.5&&P.pos.y+1.5>(b.y0||0)))continue; // 歩いては入れない、ビルとビルのすきま
  for(let k=0;k<6;k++){P.yaw=pr()*6.283;P.pitch=-.45+pr()*.75;for(let i=0;i<3;i++)updateCamera(1);o.copy(camera.position);aimDir(d);R.n++;const b=inside(o);if(b)R.cin++;
   const a=camOff.dist*.9,h=rayWorld(o,d,.05,a+1),nr=h.t<a-.1&&(h.kind==='wall'||h.kind==='bld');if(nr)R.thru++;if((b||nr)&&R.ex.length<12)R.ex.push(at()+' '+b+(nr?' '+h.kind+' '+h.t.toFixed(1)+'m、弾は '+a.toFixed(1)+'m から':''));}
  if(n%3===0){P.pitch=-.3+pr()*.4;for(let i=0;i<3;i++)updateCamera(1);let q=D();for(let i=0;i<180;i++){P.yaw+=.035;updateCamera(1/60);const u=D();if(u-q>1){R.pop++;if(R.ex.length<12)R.ex.push(at()+' 1 コマで '+(u-q).toFixed(1)+'m 離れた');}q=u;}R.turn++;}} // 3 秒で 1 回りする
 return JSON.stringify({R,map:MAPTYPE,ms:Math.round(performance.now()-t0)});})`)(N,zm);},[m,+(E.N||500),+(E.SEED||1),+(E.ZM||0)]));
 const q=r.R,l=.15,pc=a=>(a/q.n*100).toFixed(2)+'%',ck=(ok,t)=>{if(!ok)NG++;console.log('   '+(ok?'OK':'NG')+' '+t);};console.log(`作戦${m+1} ${r.map} 種${E.SEED||1}${+E.ZM?' のぞく':''}：${q.n} 回（${r.ms}ms）`);
 ck(q.n>200&&q.cin/q.n*100<=l,`カメラが岩や建物の中 ${q.cin}（${pc(q.cin)}）`);ck(q.thru/q.n<=.01,`照準に見えている壁を、弾がすり抜ける ${q.thru}（${pc(q.thru)}）`);ck(q.pop<=q.turn*.02,`見まわす ${q.turn} 回で、1 コマで 1m より多く離れた ${q.pop}`);if(E.V)for(const e of q.ex)console.log('        ',e);}
console.log(NG?`NG ${NG}`:'全部 OK','エラー',[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3).join('\n').slice(0,900));errs.length=0;
