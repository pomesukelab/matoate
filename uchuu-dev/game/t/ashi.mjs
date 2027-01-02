// 足音と車両の音（part_ashi.js）：音を全部読みほどけるか、足もとの種類が合っているか、歩いた数だけ鳴るか、着地、車両 4 台の音が、乗っている間だけ鳴り、降りる・作戦が終わる・題字にもどると、残らず消えるか
//   NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./ashi.mjs（「全部 OK」なら通過。ML=0 住宅地、9 森、10 渓谷、12 地底。約 40 秒）
//   REPL='fp/x/ashi.bin=>fp/x/nai.bin' NAI=1 を付けると、音のファイルが読めなかったとき（前の音で鳴るか）。UA=pc で PC
import {J,init,step} from './alib.mjs';
const {S,ev}=X,E=process.env;let ng=0;const ok=(n,b,m='')=>{if(!b)ng++;console.log(b?'OK':'NG',n,m);};
await J(`(()=>{if(!AC)initAudio();loadSfx();window.PL=[];const o=playS;playS=function(n,q){window.PL.push([n,q&&q.gain==null?1:q.gain,q&&q.pan]);return o(n,q);};return 1;})()`);await init();
await J(`(()=>{for(const n of npcs){n.alive=false;n.deadT=-1;n.pos.set(0,-60,0);n.m.root.visible=n.m.sh.visible=false;}G.pending=[{t:1e9}];G.spawnT=1e9;return 1;})()`);
if(E.NAI){await step(5);await S(1500);await step(40);await S(1500);await J("(()=>{evNeed('all');return 1;})()");}
else for(let i=0;i<60;i++){await step(35);await S(250);if(await J('AS.raw&&EV.raw&&!AS.n&&Object.keys(EV.v).length>4&&VTanks.size>0||CAVE&&AS.raw&&!AS.n&&AS.got.cave'))break;}
await J("(()=>{if(AS.raw)for(const t in ASG)asNeed(t);return 1;})()");for(let i=0;i<40;i++){await S(250);if(await J('!AS.n'))break;}
const names=JSON.parse(await J('JSON.stringify([AS.h?Object.keys(AS.h).length:0,AS.h?Object.keys(AS.h).filter(k=>!SFX.buf["s_"+k]&&!SFX.buf["a_s"+k]):[],Object.keys(AS.g).length])'));
if(E.NAI)ok('音のファイルなし',names[0]===0);else ok('音を読みほどく',names[0]>90&&!names[1].length,`${names[0]} 個 ${names[1].join(' ')}`);
// 足もとの種類
const sf=JSON.parse(await J(`(()=>{const o=[],q=(n,x,y,z,w)=>o.push([n,asSurf(x,y,z),w]);
 if(CAVE){const p=P.pos;if(!CW.D){q('地底',p.x,p.y,p.z,'fr');return JSON.stringify(o);}const v=new THREE.Vector3(),k={c13:[['大穴の底',0,20,0,0,'fs'],['坑道',0,100,0,0,'fr'],['川の橋',0,610,0,0,'fm'],['川の中',0,610,3.4,0,'fw'],['工事のトンネル',1,50,0,0,'fa'],['川ぞいの水',3,201,0,0,'fw']],c14:[['水晶の谷',0,150,0,0,'fr'],['湖のふちの水',0,334,0,0,'fw'],['きのこの森',2,100,0,0,'fs'],['卵の回廊',0,650,0,0,'fr']],c15:[['溶岩の道',0,100,0,0,'fr'],['運びこまれた街',0,484,0,0,'fa'],['車の上',0,484,0,1.4,'fm'],['駅の線路',3,90,0,0,'fg'],['駅の乗り場',3,90,0,1.1,'fa']]}[CWK[stageIdx]];for(const [n,l,m,u,h,w] of k){cwlAt(l,m,u,v);q(n,v.x,CAVE.y(v.x,v.z)+h,v.z,w);}return JSON.stringify(o);}
 if(GRIDMAP[MAPTYPE]){const x=ORG+PITCH*2+RW/2,z=ORG+PITCH*2+RW/2;q('交差点',x,groundY(x,z),z,'fa');}else{let x=20,z=20;while(vtRiv(x,z))x+=7;q('野原',x,groundY(x,z),z,'fs');}
 if(parks.length){const p=parks[0];q('公園',p[0]+16,groundY(p[0]+16,p[1]+16),p[1]+16,'fs');}
 if(MAPTYPE==='gorge'){const z=20,x=riverX(z);q('川の中',x,groundY(x,z),z,'fw');}
 const s=VST.list[0];if(s){const m=s.path[Math.floor(s.path.length/2)];q('非常階段',m.x,m.y,m.z,'fm');const b=s.b,x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2;q('屋上',x,b.top,z,'fa');}
 return JSON.stringify(o);})()`));for(const [n,a,w] of sf)ok('足もと '+n,a===w,`${a}（${w}）`);
if(await J("GRIDMAP[MAPTYPE]&&!CAVE")){await J(`(()=>{const L=buildings.filter(b=>b.state===0&&b.h<22&&b.h>5&&b.hp<1e6);L.sort((a,b)=>Math.hypot(a.minX-P.pos.x,a.minZ-P.pos.z)-Math.hypot(b.minX-P.pos.x,b.minZ-P.pos.z));window.RB=L[0];damageBuilding(RB,1e9);return 1;})()`);await step(420);
  const r=JSON.parse(await J(`(()=>{let n=0,k=0;for(let x=RB.minX;x<RB.maxX;x+=.7)for(let z=RB.minZ;z<RB.maxZ;z+=.7){const t=atTop(x,z);if(t<groundY(x,z)+.25)continue;n++;if(asSurf(x,t,z)==='fg')k++;}return JSON.stringify([n,k,RB.state]);})()`));ok('足もと がれき',r[0]>10&&r[1]/r[0]>.98,`${r[1]}/${r[0]} か所（建物の状態 ${r[2]}）`);}
// 歩く、走る、着地
const F=E.NAI?/foot_/:/^s_f[asgmwr]\d/;
await J(`(()=>{if(VEH.cur)vehToggle();const q=GRIDMAP[MAPTYPE]&&!CAVE?[RW/2-2,BS+4]:[P.pos.x,P.pos.z];P.pos.set(q[0],floorAt(q[0],q[1]),q[1]);P.vel.set(0,0,0);P.yaw=0;joy.id=1;joy.vx=0;joy.vy=1;PL.length=0;return 1;})()`);await step(150);
let L=JSON.parse(await J('JSON.stringify(PL)')).filter(q=>F.test(q[0]));if(await J('!!CAVE&&!!CW.D&&CWGW.w>0'))L=L.filter(q=>!/^s_fw/.test(q[0]));ok('走る 2.5 秒',(E.NAI?L.length>=1:L.length>=7)&&L.length<=14,`${L.length} 歩 ${[...new Set(L.map(q=>q[0]))].join(' ')}`);
if(!E.NAI)ok('左右の足',L.filter(q=>q[2]>0).length>=2&&L.filter(q=>q[2]<0).length>=2);
await J('(()=>{joy.id=null;joy.vx=joy.vy=0;return 1;})()');await step(60);await J('(()=>{PL.length=0;return 1;})()');await step(60);L=JSON.parse(await J('JSON.stringify(PL)')).filter(q=>F.test(q[0]));ok('立ち止まると鳴らない',L.length===0,`${L.length}`);
await J('(()=>{P.pos.y+=3;P.vel.y=0;P.onGround=false;PL.length=0;EV.nx={};return 1;})()');await step(80);L=JSON.parse(await J('JSON.stringify(PL)'));ok('着地',L.some(q=>E.NAI?/foot_/.test(q[0]):/^s_fl/.test(q[0])),[...new Set(L.map(q=>q[0]))].join(' '));
// 車両
await J('(()=>{const t=VEH.list[0];window.Q0=t?[t.pos.x,t.pos.z]:null;return 1;})()');
const LP=()=>J("[...ALO.keys()].filter(k=>/^a[egtsc]/.test(k)).sort().join(' ')");
for(const k of JSON.parse(await J('JSON.stringify([...new Set(VEH.list.filter(v=>!v.dead).map(v=>v.kind))])'))){
  await J(`(()=>{const v=window.LV=VEH.list.find(q=>q.kind==='${k}'),Q=GRIDMAP[MAPTYPE]?[RW/2-2,BS+4]:Q0;VEH.list.forEach((o,i)=>{if(o!==v&&Math.hypot(o.pos.x-Q[0],o.pos.z-Q[1])<60)o.pos.z=Q[1]+(Q[1]>0?-1:1)*(70+i*9);});v.pos.set(Q[0],floorAt(Q[0],Q[1]),Q[1]);v.yaw=v.turYaw=0;v.spd=0;v.maxhp=v.hp=1e6;P.yaw=0;P.pos.set(v.pos.x+VKD['${k}'].hw+1.2,v.pos.y,v.pos.z);P.vel.set(0,0,0);window.STK=[0,0];coStick=()=>STK;return 1;})()`);await step(3);
  for(let i=0;i<40&&!await J('VTanks.has(LV)');i++){await step(20);await S(200);}
  for(let i=0;i<6&&!await J('!!VEH.cur');i++){await J(`(()=>{const a=${i}*1.05,D=VKD['${k}'];P.pos.set(LV.pos.x+Math.cos(a)*(D.hw+1.4),LV.pos.y+.1,LV.pos.z+Math.sin(a)*(D.hl+1.4));P.vel.set(0,0,0);return 1;})()`);await step(3);await J('(()=>{if(!VEH.cur)vehToggle();return 1;})()');await step(2);}
  if(!await J('!!VEH.cur')){ok(k+' に乗る',false,await J('JSON.stringify([VTanks.has(LV),!!VEH.near,P.heldBy?1:0,G.state,LV.dead,vkDist(LV,P.pos),LV.pos.y,P.pos.y,LV.pos.x-P.pos.x,LV.pos.z-P.pos.z])'));continue;}
  await step(20);const nm=await J('vkD(LV).name'),a=await LP();
  if(E.NAI){ok(nm+' 前の音',await J('!!(TK.snd&&TK.snd.out)')&&a==='');await J('(()=>{vehToggle();return 1;})()');await step(5);continue;}
  await J('(()=>{STK[1]=1;PL.length=0;return 1;})()');await step(200);const b=await LP(),pl=[...new Set(JSON.parse(await J('JSON.stringify(PL)')).map(q=>q[0].replace(/\d+$/,'')))].join(' '),sp=await J('+LV.spd.toFixed(1)'),rp=await J('+TK.snd.rpm.toFixed(2)');
  ok(nm+' エンジン',/ae0/.test(a)&&/ae[12]/.test(b),`止まっている「${a}」→ ${sp}m/s「${b}」 回転 ${rp}`);if(k==='tank')ok(nm+' 履帯と動き出し',/at0/.test(b)&&/at1/.test(b)&&/s_tgo/.test(pl)&&!/at\d/.test(a),pl);else ok(nm+' タイヤ',/aty/.test(b));
  await J("(()=>{G.state='win';return 1;})()");await step(2);const c=await LP();await J("(()=>{G.state='playing';STK[1]=0;return 1;})()");await step(30);const d=await LP();ok(nm+' 作戦が終わると消える',c===''&&/ae/.test(d),`「${c}」、もどすと「${d}」`);
  await J('(()=>{vehToggle();return 1;})()');await step(4);const e=await LP();ok(nm+' 降りると消える',e===''&&await J('TK.snd===null'),`「${e}」`);}
await J("(()=>{const v=VEH.list.find(q=>!q.dead);if(v&&!CAVE){P.pos.set(v.pos.x+VKD[v.kind].hw+1.2,v.pos.y,v.pos.z);}return 1;})()");await step(3);await J('(()=>{if(!CAVE)vehToggle();return 1;})()');await step(20);const z0=await LP();await J('(()=>{toTitle();return 1;})()');ok('題字の画面にもどると、全部消える',await J('ALO.size===0'),`「${z0}」→ 残り ${await J('ALO.size')}`);
ok('動作のエラーなし',!(await J('frame.err?String(frame.err.stack).slice(0,300):""')),await J('frame.err?String(frame.err.stack).slice(0,300):""'));
console.log(ng?`NG ${ng} 件`:'全部 OK');
