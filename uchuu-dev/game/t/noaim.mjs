// 自動エイムが無いことの試験：敵がいても、狙い（視線、砲、機銃、印）と弾が、敵の方へ動かないか
//   スマホ NODRAW=1 LAZY=1 node soloph_run.mjs ./noaim.mjs　　PC は UA=pc、一人称は FP=1。K=foot,near,veh,drive で場面、V=tank,scout,apc,mlrs で車両、W=HR0,LG0 で銃を選ぶ。PAGE=前の版.html で前の版
// 歩くとき：アリの背中の 35cm 上と 1.8m 上（何も無い所）を狙って撃ち、当たらないこと。体のまん中を狙うと当たること。目の前の敵は、照準に見えていれば当たり、自分のうしろの敵には当たらないこと
// 車両：敵が銃の線に入っても、印、銃の向き、視線が動かないこと。印が重なっている敵には、近くても遠くても当たり、背中の 40cm 上なら当たらないこと。走っても狙いが勝手に戻らないこと
import {J,init,step,look,gun} from './alib.mjs';const E=process.env,NG=[],K=(E.K||'foot,near,veh,drive').split(',');let n=0;const ok=(s,c,v)=>{n++;if(!c)NG.push(s);console.log(c?'○':'× NG',s,v===undefined?'':typeof v==='string'?v:JSON.stringify(v));};
await init();await look(0,0);await step(3);for(let i=0;i<40&&await J('VTanks.size')<4;i++){await step(1);await X.S(400);}for(let i=0;i<40&&!(await J('EN.ok'));i++){await step(1);await X.S(400);}await step(30);if(E.FP)await J('(()=>{if(!FPV)fpvToggle();return 1;})()');
await J(`(()=>{
  // 動かない敵を 1 匹置く（考えも動きもしない）。KEEP は、作戦が終わらないように遠くへ置いておく 1 匹
  window.foe=(t,x,z,y,yaw)=>{const e=spawnEnemy(t,x,z);if(!e)return null;e.hp=e.maxhp=1e9;e.aggro=true;e.pos.set(x,(y===undefined?floorAt(x,z):y),z);e.vel.set(0,0,0);if(yaw!==undefined)e.yaw=yaw;e.moving=0;return e;};
  window.KEEP=null;window.noFoe=()=>{for(const e of enemies)if(e!==KEEP){if(e.body)PHYS.remove(e.body);e.dead=true;e.deathT=0;}enemies=KEEP?[KEEP]:[];for(const r of rockets)scene.remove(r.mesh);rockets.length=0;SNIPES.length=0;};
  const f0=updateEnemies;updateEnemies=function(...a){if(window.FRZ)return;return f0.apply(this,a);};window.FRZ=true;
  for(const n of npcs){n.alive=false;n.m.root.visible=false;}npcs.length=0;
  // 体のまわりの点：z=前後（模型の長さ）、y=高さ（m）
  window.top_=(e,y,z)=>{const k=e.s*(z===undefined?-1.75:z);return new V3(e.pos.x+Math.sin(e.yaw)*k,e.pos.y+y,e.pos.z+Math.cos(e.yaw)*k);};
  // まん中がその点を通るように、視線を合わせる
  window.aimAt=q=>{for(let i=0;i<9;i++){STEP(1);const d=q.clone().sub(camera.position).normalize();P.yaw=Math.atan2(d.x,d.z);P.pitch=Math.asin(d.y);}STEP(2);};
  window.hurtOf=(e,f)=>{let h=0;const h0=hurtEnemy;hurtEnemy=function(x,g){if(x===e)h+=g;return h0.apply(this,arguments);};try{f();}finally{hurtEnemy=h0;}return Math.round(h);};
  const Q=GRIDMAP[MAPTYPE]?[RW/2,BS+14]:[P.pos.x,P.pos.z];window.OX=Q[0];window.OZ=Q[1];for(let i=props.length-1;i>=0;i--){const q=propPos(props[i]);if(Math.abs(q.x-Q[0])<14&&q.z>Q[1]-30&&q.z<Q[1]+130){scene.remove(props[i].mesh);if(props[i].body)PHYS.remove(props[i].body);props.splice(i,1);}}
  KEEP=foe('ant',OX,OZ-320);noFoe();return 1;})()`);
const near=(a,b)=>Math.abs(a-b)<1e-9,BACK=5.5,HIGH=7.2,WB=4.2; // 見えているいちばん高い所は、アリの背中が約 5.1m、ハチの背中が約 3.8m（前の玉は 4.5m まで）
if(K.includes('foot')){console.log('---- 歩くとき：20m 先の、横を向いたアリ');
  const S=E.W?E.W.split(',').map(w=>[w.replace(/\d+$/,'')]):JSON.parse(await J(`JSON.stringify([...new Set(ARSENAL.map(w=>w.series))].map(s=>[s]))`));
  for(const [s] of S){await J('(()=>{noFoe();return 1;})()');const q=JSON.parse(await J(`JSON.stringify((()=>{const w=ARSENAL.find(x=>x.series==='${s}');return [w.name,w.kind,!!w.home,!!(w.sup||w.th),w.ex||''];})())`));if(q[3])continue;await gun(s+'0');
    const area=['rocket','throw','flame','frost'].includes(q[1])||['xr','bs'].includes(q[4]); // 広い範囲に効く武器は、当たらないことは見ない
    const r=JSON.parse(await J(`JSON.stringify((()=>{const w=W.st[0];w.spread=0;P.pos.set(OX,floorAt(OX,OZ),OZ);P.vel.set(0,0,0);G.zoom=false;const e=foe('ant',OX,OZ+20,undefined,Math.PI/2),o={};
      const go=(p)=>{aimAt(p);const y0=P.yaw,p0=P.pitch;let mv=0;W.ammo[0]=w.mag;W.reloadT[0]=0;W.fireCd=0;const h=hurtOf(e,()=>{input.fire=true;for(let i=0;i<70;i++){STEP(1);mv=Math.max(mv,Math.abs(P.yaw-y0)+Math.abs(P.pitch-p0));}input.fire=false;STEP(60);});return [h,mv];};
      o.up=go(top_(e,${BACK}));o.hi=go(top_(e,${HIGH}));o.on=go(top_(e,1.95*e.s));return o;})())`)),mv=Math.max(r.up[1],r.hi[1],r.on[1]);
    if(q[2]){ok(`${s} ${q[0]}（誘導）：視線は動かない`,near(mv,0),`${r.up[0]} / ${r.hi[0]} / ${r.on[0]}`);continue;}
    ok(`${s} ${q[0]}：${area?'':'背中の 35cm 上と 1.8m 上は当たらない、'}体を狙うと当たる、視線は動かない`,near(mv,0)&&(r.on[0]>0||q[1]==='throw')&&(area||r.up[0]===0&&r.hi[0]===0),`${r.up[0]} / ${r.hi[0]} / ${r.on[0]}`);}
  if(!E.W){await gun('HR0');const m=JSON.parse(await J(`JSON.stringify((()=>{noFoe();P.yaw=0;P.pitch=0;const e=foe('ant',OX,OZ+20);let w=0;for(const z of [false,true]){G.zoom=z;for(let i=-20;i<=20;i++){const y=i*.012;P.yaw=y;P.pitch=0;look.dx=look.dy=0;STEP(2);w=Math.max(w,Math.abs(P.yaw-y)+Math.abs(P.pitch));}}G.zoom=false;return w;})())`));ok('敵のまわりへ狙いを動かしても、視線は勝手に動かない（ズームも）',near(m,0),m);
   // 指で同じだけなぞったとき、敵の上でも、敵のいない所でも、同じだけ動く（敵の上で遅くならない）
   const sw=JSON.parse(await J(`JSON.stringify((()=>{const go=()=>{P.yaw=-.2;P.pitch=0;const L=[];for(let i=0;i<40;i++){look.dx=-4;look.dy=0;STEP(1);L.push(P.yaw);}return L;};noFoe();const a=go();foe('ant',OX,OZ+20);foe('ant',OX+3,OZ+24);const b=go();return Math.max(...a.map((v,i)=>Math.abs(v-b[i])));})())`));ok('なぞった分だけ動く量が、敵の上でも同じ',near(sw,0),sw);}}
if(K.includes('near')){console.log('---- 歩くとき：目の前（2.5〜6m）の敵');await gun('HR0');const r=JSON.parse(await J(`JSON.stringify((()=>{const pr=mulberry32(5),o={n:0,miss:0,bn:0,bh:0,ex:[]},d=new V3();P.yaw=0;P.pitch=0;for(let i=0;i<300;i++){noFoe();G.zoom=i%7===6;P.pos.set(OX,floorAt(OX,OZ),OZ);P.vel.set(0,0,0);const a=pr()*6.283,D=2.5+pr()*3.5,t=['ant','spider','beetle','robot','queen'][i%5],e=foe(t,OX+Math.sin(a)*D*(i%5>2?1.8:1),OZ+Math.cos(a)*D*(i%5>2?1.8:1),undefined,pr()*6.283);
   const T=top_(e,(.15+pr()*1.5)*e.s,(pr()-.5)*4.4),l=(pr()-.5)*3*e.s;T.x+=Math.cos(e.yaw)*l;T.z-=Math.sin(e.yaw)*l;aimAt(T);const c=camera.position,k=camOff.dist*.9;aimDir(d);const see=rayAim(c,d,.1,60);if(see.kind!=='enemy'||see.t<1||(e.pos.x-P.pos.x)*d.x+(e.pos.z-P.pos.z)*d.z<.5)continue;o.n++;if(rayAim(c,d,k,k+80).kind!=='enemy'){o.miss++;if(o.ex.length<4)o.ex.push([t,+D.toFixed(1),+see.t.toFixed(1),+k.toFixed(1)]);}}
  // 自分のうしろ（カメラと自分の間）の敵：照準に重なっていても、弾は前へ飛ぶ
  G.zoom=false;for(let i=0;i<24;i++){noFoe();P.yaw=i*.26;P.pitch=-.05;STEP(12);aimDir(d);const c=camera.position.clone(),e=foe(['ant','spider'][i%2],c.x+d.x*2.4,c.z+d.z*2.4,undefined,i);e.pos.y=c.y+d.y*2.4-1.2*e.s;STEP(1);aimDir(d);const k=camOff.dist*.9;let far=0;for(let t=.1;t<k+9;){const h=rayAim(camera.position,d,t,60);if(h.kind!=='enemy')break;far=h.t;t=h.t+.02;}if(!far||far>k)continue;o.bn++;if(rayAim(camera.position,d,k,k+80).kind==='enemy')o.bh++;}
  return o;})())`));ok('見えている敵に当たる（素通りは 1% まで）',r.n>80&&r.miss/r.n<=.01,`${r.n-r.miss}/${r.n} `+JSON.stringify(r.ex));ok('自分のうしろの敵には当たらず、弾は前へ飛ぶ',r.bn>8&&r.bh===0,`${r.bh}/${r.bn}`);}
const ride=k=>J(`(()=>{if(VEH.cur)vehToggle();noFoe();const v=window.LV=VEH.list.find(q=>q.kind==='${k}');VEH.list.forEach((o,i)=>{if(o!==v&&Math.hypot(o.pos.x-OX,o.pos.z-OZ)<40)o.pos.z=OZ-60-i*9;});v.pos.set(OX,floorAt(OX,OZ),OZ);v.yaw=v.turYaw=0;v.spd=0;v.rl=0;P.pos.set(v.pos.x+vkD(v).hw+1.2,v.pos.y,v.pos.z);P.vel.set(0,0,0);return 1;})()`);
const seat=mg=>J(`(()=>{if(!VEH.cur)return [G.state,P.downT,P.downed];if(!!VEH.cur.mg!==${mg})tkSeat();return 1;})()`);
const mark=()=>J(`JSON.stringify((()=>{const q=SG.p.clone().project(camera);return {x:q.x*SG.W/2,y:-q.y*SG.H/2,d:SG.d,on:SG.on,k:SG.key.split(',')[0]};})())`).then(JSON.parse);
const gdir=()=>J(`JSON.stringify((()=>{const v=VEH.cur,m=new V3(),d=new V3();if(v.mg)mgMuzzle(m,d);else if(v.kind!=='mlrs')tkMuzzle(m,d);else d.set(Math.sin(v.turYaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.turYaw)*Math.cos(v.pitch));return [Math.atan2(d.x,d.z),Math.asin(clamp(d.y,-1,1))];})())`).then(JSON.parse);
if(K.includes('veh'))for(const k of (E.V||'tank,scout,apc,mlrs').split(','))for(const mg of k==='scout'?[true]:[false,true])for(const zm of [false,true]){console.log('----',k,mg?'機銃':'主な武器',zm?'ズーム':'');await ride(k);await step(3);await J('(()=>{vehToggle();return 1;})()');await step(3);const st=await seat(mg);if(st!==1){ok('乗れる',false,st);continue;}await J(`(()=>{MGW.spread=0;G.zoom=${zm};return 1;})()`);
  await look(0,-.035);await step(200);const a=await mark(),g=await gdir();let w=0,gw=0,at=0;const y0=await J('P.yaw');
  for(const d of [7,12,20,35,60]){await J(`(()=>{noFoe();const v=LV,m=new V3(),D=new V3();if(v.mg)mgMuzzle(m,D);else if(v.kind!=='mlrs')tkMuzzle(m,D);else{m.copy(v.pos);D.set(0,0,1);}const e=foe('ant',m.x+D.x*${d},m.z+D.z*${d});return 1;})()`);await step(40);const b=await mark(),h=await gdir(),q=Math.hypot(b.x-a.x,b.y-a.y);if(q>w){w=q;at=d;}gw=Math.max(gw,Math.hypot(h[0]-g[0],h[1]-g[1]));}
  ok('敵が前に来ても、印が画面の上で動かない（1 点まで）',w<1,{ずれ点:+w.toFixed(1),敵まで:at});ok('　砲と銃の向きも動かない（0.2 ミルまで）',gw<.0002,+(gw*1000).toFixed(3));ok('　視線も動かない',near(await J('P.yaw'),y0));
  ok('　銃が向き終わると、印は画面のまん中（2 点まで）',(k==='mlrs'&&!mg)||Math.hypot(a.x,a.y)<2,{x:+a.x.toFixed(1),y:+a.y.toFixed(1)});
  // 銃口から d m 先で、印の線の上に、ハチの体のまん中（on）か、背中の 40cm 上の何も無い所（up）が来るように置く（後ろの高い所から見るので、脚の広いアリだと、奥の脚に重なってしまう）。車両の弾は銃口から飛ぶ。後ろの高い所から見ているときは、印の少し下を通るので、通り道にいる敵には当たる。「当たらない」は、のぞいているときだけ見る
  if(k!=='mlrs'||mg){await look(0,0);await step(150);const L=JSON.parse(await J(`JSON.stringify((()=>{const v=VEH.cur,o=[];for(const d of [10,18,30,55])for(const u of [0,1]){noFoe();STEP(30);camera.updateMatrixWorld();const c=camera.position.clone(),q=SG.p.clone().sub(c).normalize(),m=new V3(),D=new V3();v.mg?mgMuzzle(m,D):tkMuzzle(m,D);
      let t=0;for(let i=0;i<600;i++){t+=.2;if((c.x+q.x*t-m.x)*D.x+(c.y+q.y*t-m.y)*D.y+(c.z+q.z*t-m.z)*D.z>d)break;}const X=c.clone().addScaledVector(q,t),e=foe('wasp',X.x,X.z,0,Math.PI/2),T=top_(e,u?${WB}:2.5,u?.5:.25);e.pos.x+=X.x-T.x;e.pos.y+=X.y-T.y;e.pos.z+=X.z-T.z;STEP(20);
      const h=hurtOf(e,()=>{v.rl=0;v.cd=0;v.mgC=0;v.mgR=0;v.mgA=200;v.mag=30;input.fire=true;STEP(v.mg?20:3);input.fire=false;STEP(70);});o.push([d,u,h>0?1:0]);}return o;})())`)),on=L.filter(q=>!q[1]),up=L.filter(q=>q[1]);
    ok('　印が重なっている敵に当たる（銃口から 10・18・30・55m）',on.every(q=>q[2]),on.map(q=>q[2]));if(zm&&(k!=='tank'||mg))ok('　背中の 40cm 上は当たらない',up.every(q=>!q[2]),up.map(q=>q[2]));}
  await J('(()=>{G.zoom=false;return 1;})()');}
if(K.includes('drive')){console.log('---- 走りながら：指を離していても、狙いが勝手に戻らないか');
  for(const k of (E.V||'tank,apc,mlrs').split(',')){if(k==='scout')continue;await ride(k);await step(3);await J('(()=>{vehToggle();return 1;})()');await step(3);await seat(false);for(const fire of [false,true]){const r=JSON.parse(await J(`JSON.stringify((()=>{const v=VEH.cur;v.pos.set(OX,floorAt(OX,OZ),OZ-20);v.yaw=v.turYaw=0;v.spd=0;v.wy=0;P.yaw=.7;P.pitch=.05;look.dx=look.dy=0;keys.KeyW=true;input.fire=${fire};STEP(240);keys.KeyW=false;input.fire=false;return {yaw:+(P.yaw-v.yaw).toFixed(3),pit:+P.pitch.toFixed(3),spd:+v.spd.toFixed(1)};})())`));ok(`${k}：4 秒まっすぐ走る${fire?'（撃ちながら）':''}。横 40 度の狙いがそのまま`,Math.abs(r.yaw-.7)<.02&&Math.abs(r.pit-.05)<.01&&r.spd>2,r);await step(60);}}}
console.log('エラー',JSON.stringify(await J('frame.err?String(frame.err.stack).slice(0,400):""')));console.log(NG.length?`NG ${NG.length} / ${n}：`+NG.join('、'):`全部 ○（${n}）`);
