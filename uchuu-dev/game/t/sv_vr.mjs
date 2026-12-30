// VR：作戦中にセーブ → ページを開き直す → タイトルの「続きから」で VR に入って再開。最後の行が「全部 ○」で「エラー」が空なら通過。ML=作戦 RIDE=車両 DRAW=1 で絵も
import {open} from './svlib.mjs';
const T=await open('q'),{X,S,ev}=T,m=+(process.env.ML||1),D=process.env.DRAW==='1';const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;L((v?'○ ':'× ')+k,d);};
const SUM=`(()=>{const o=svSnap();return {wave:o.g.w,t:o.g.T,kills:o.g.k,armor:o.g.a,新武器:o.g.n.length,待ち:o.g.p.length,hp:o.p[5],位置:[P.pos.x,P.pos.y,P.pos.z].map(v=>+v.toFixed(1)).join(),向き:+P.yaw.toFixed(2),弾:o.w.a.join(),銃:o.w.c,味方:o.n.filter(n=>n[5]).length,敵:o.e.length,箱:o.k.length,車両:o.V.map(v=>[v[0],v[1],v[3],v[7],v[12]].join(' ')).join('/'),乗車:o.vc,mg:o.vm,壊れた:o.b.length/3,傷:o.bd.length/4,橋:o.r.length,小物:Object.values(o.s).reduce((a,b)=>a+b.length,0),車:o.c.length,置いた物:['mine','tur','gun','on'].map(k=>k+o.arm[k].length).join(),待ち時間:o.w.r.map(t=>t>0?1:0).join()};})()`;
await T.boot();await ev(()=>document.getElementById('vrBtn').click());ok('作戦室',await T.until('VR.on&&VR.lobby',40000));
await X(`vrStart(${m})`);ok('作戦中',await T.until("G.state==='playing'&&!VR.loading",90000));await S(1500);
await X(`(()=>{const far=buildings.map((b,i)=>[b,i]).filter(([b])=>b.state===0&&b.hp<1e5&&Math.hypot((b.minX+b.maxX)/2-P.pos.x,(b.minZ+b.maxZ)/2-P.pos.z)>25);
  for(let k=0;k<Math.min(24,far.length);k++)damageBuilding(far[(k*37)%far.length][0],1e6);for(let k=0;k<6&&far.length;k++)damageBuilding(far[(k*53+7)%far.length][0],far[(k*53+7)%far.length][0].hp*.4);
  bridges.filter(b=>b.alive&&!b.fixed&&b.rails).slice(0,1).forEach(b=>damageBridge(b,1e9));let n=0;for(const k in BK)BK[k].items.forEach((it,i)=>{if(it.alive&&i%23===5&&n<60){n++;breakBk(it,1,2,1);}});
  const cars=props.filter(p=>p.kind==='car');if(cars[3])carExplode(cars[3]);if(cars[7]){cars[7].sq=1;cars[7].hy0=cars[7].he.y;}
  startWave(1);for(let i=0;i<6;i++)spawnEnemy(['ant','spider','acid','wasp'][i%4],P.pos.x+30+i*3,P.pos.z+30);armorGet(true);G.newW.push(ARSENAL[9].id);dropPickup(P.pos.x+5,P.pos.z+9,'armor',true);
  W.ammo[0]-=7;swap();P.hp-=33.3;VR.yaw+=1.2;npcs[2].hp=0;npcs[2].alive=false;npcs[2].deadT=1;if(VEH.list[2]){VEH.list[2].dead=true;VEH.list[2].hp=0;}})()`);
await S(3500);if(process.env.RIDE){L('乗った',await X(`(()=>{const v=VEH.list.find(v=>v.kind===${JSON.stringify(process.env.RIDE)});P.pos.set(v.pos.x+3,v.pos.y,v.pos.z);VEH.near=v;vehToggle();return !!VEH.cur;})()`));await S(1200);}
await X(`(()=>{const p=P.pos,w=wstat,g=(x,z)=>groundY(p.x+x,p.z+z);if(CAVE)return;W.slots[0]='KB0';W.st[0]=w('KB0');W.ammo[0]=0;W.reloadT[0]=19;gsCall(w('GS0'),p.x,p.y,p.z+40,0,true);mineAdd(++ARM.nid,p.x+6,g(6,4),p.z+4,0,1,0,w('MN0'),true);turAdd(p.x-6,g(-6,4),p.z+4,.5,w('TG0'),true);airCall(w('MS0'),p.x+20,p.y,p.z+40,.7,true);})()`);await X('P.invuln=1e9,vrPause()');await S(1500);if(D)await T.shot('sv_vr_pause0');L('一時停止のボタン',await X("UI.hits.map(h=>h.s||h.id).join()"));
await X("UI.hits.find(h=>h.s==='save').fn()");await S(1200);if(D)await T.shot('sv_vr_pause1');const A=await X(SUM);L('保存',await X("({k:Object.keys(localStorage).filter(k=>k.startsWith('hf.sv1.')),n:(localStorage.getItem('hf.sv1.m.'+stageIdx)||'').length,btn:UI.svN})"));
await T.boot();L('タイトル',await X("[$('contBtn').hidden,$('contBtn').textContent].join()"));await ev(()=>document.getElementById('contBtn').click());
ok('続きから',await T.until("G.state==='playing'&&!VR.loading",90000));const B=await X(SUM);
// 時刻は進む。再開してすぐ、敵が小物や車を押したり、味方が敵を倒したりすることがある
const df=Object.keys(A).filter(k=>A[k]!==B[k]&&k!=='t'&&!((k==='小物'||k==='車')&&B[k]>=A[k]&&B[k]<A[k]+(k==='車'?4:24))&&!((k==='kills'||k==='敵')&&B.kills-A.kills===A.敵-B.敵&&B.kills-A.kills<4));ok('元どおり',!df.length,df.map(k=>`${k} ${A[k]} → ${B[k]}`).join(' | ')||Object.keys(A).filter(k=>A[k]===B[k]).join());await S(3000);if(D)await T.shot('sv_vr_go');L('そのあと',await X(SUM.replace('return {','return {状態:G.state,乗っている:VEH.cur&&VEH.cur.kind,銃:W.cur,')));
if(['tank','apc','mlrs'].includes(process.env.RIDE))ok('再開した車両で、砲手のモニターが出る',await T.until('!!(MON.g&&MON.g.visible&&MON.on)',20000)); // part_mon.js
L(ng?`× ${ng} 件`:'全部 ○','エラー '+JSON.stringify([...new Set(T.errs)].slice(0,6)));await T.close();
