// VR：乗っている車両が、噛みつき・クモの牙・体当たり・踏みつけで減るか。手のふるえ、火花とゆれ、計算式が作られない（止まらない）ことも見る。最後が「全部 OK」なら通過
//   W=480 H=320 NODRAW=1 node test2.mjs ./kamivr.mjs（K=tank,scout,apc,mlrs　T=ant,spider,beetle,robot　SEC=1 組の長さの上限（秒）　SHOT=1 で絵 kv_車両_敵.png。絵は NODRAW なしで）
import {waitPlay} from './lib.mjs';const {ev,S,shot,errs}=X,E=process.env,J=s=>ev(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);let ng=0,sum=0;
await ev(()=>{const g=__vr.renderer.getContext(),o=g.linkProgram;window.LP=0;g.linkProgram=function(p){LP++;return o.call(this,p);};});await ev(m=>{__vr.VRstart(m);},+(E.ML||1));await waitPlay();
await J("(()=>{VRS.help=false;P.maxhp=P.hp=1e6;npcShoot=()=>{};window.HOLD=setInterval(()=>{for(const n of npcs){n.pos.set(0,-60,0);n.alive=false;}G.pending=[{type:'ant',n:1,t:99999}];P.invuln=0;for(const e of enemies)if(!e.dead&&e!==window.KE){e.dead=true;e.deathT=0;}if(window.KE&&!KE.dead){KE.retgt=1e9;if(KE.type==='robot')KE.cd=1e6;}},30);const f=kmBeat;window.BE={};kmBeat=function(e,n){const r=f(e,n);if(r)BE[n]=(BE[n]||0)+1;return r;};window.BZ=[];const z=vrBuzz;vrBuzz=function(h,a,ms){if(a>=.3)BZ.push(a);return z(h,a,ms);};return 1;})()");
for(let i=0;i<50&&await J('VTanks.size')<4;i++)await S(800);for(let i=0,q=-1,n=0;i<25&&n<3;i++){const c=await ev(()=>LP);n=c===q?n+1:0;q=c;await S(900);}
const want={ant:0,spider:2,beetle:3,robot:4};
for(const k of (E.K||'tank,scout,apc,mlrs').split(',')){
 await J(`(()=>{if(VEH.cur)vehToggle();window.KE=null;const v=window.LV=VEH.list.find(q=>q.kind==='${k}');VEH.list.forEach((o,j)=>{if(o!==v)o.pos.set(-60+j*12,0,-120);});v.pos.set(RW/2,floorAt(RW/2,BS+14),BS+14);v.yaw=v.turYaw=0;v.spd=0;v.maxhp=v.hp=1e6;P.pos.set(v.pos.x+vkD(v).hw+1,v.pos.y,v.pos.z);P.vel.set(0,0,0);return 1;})()`);await S(1200);await J('(()=>{if(!VEH.cur)vehToggle();return 1;})()');await S(1200);
 if(await J('VEH.cur?VEH.cur.kind:0')!==k){ng++;console.log('NG 乗れない',k);continue;}
 for(const t of (E.T||'ant,spider,beetle,robot').split(',')){
  await J(`(()=>{const v=VEH.cur,a=${t==='robot'||t==='beetle'?0:.9},R=${t==='robot'?9:t==='beetle'?22:13};const e=window.KE=spawnEnemy('${t}',v.pos.x+Math.sin(a)*R,v.pos.z+Math.cos(a)*R);e.aggro=true;e.hp=e.maxhp=1e9;e.tgt=P;e.retgt=1e9;e.yaw=a+Math.PI;e.cd=.3;BE={};BZ=[];window.H0=v.hp;window.L0=LP;window.T0=G.time;return 1;})()`);
  const t0=Date.now();let sh=0;while(Date.now()-t0<+(E.SEC||30)*1000&&await J(`BE[${want[t]}]||0`)<(t==='robot'||t==='beetle'?1:2)){await S(200);if(E.SHOT&&!sh&&await J(`BE[${want[t]}]||0`)>0){sh=1;await shot('kv_'+k+'_'+t);}}await S(500);
  const r=JSON.parse(await J('JSON.stringify({d:+(H0-VEH.cur.hp).toFixed(1),b:BE,z:BZ.length,zm:Math.max(0,...BZ),lp:LP-L0,s:+(G.time-T0).toFixed(1),err:frame.err?String(frame.err.stack).slice(0,300):0})')),why=[];sum+=r.lp;
  if(!(r.d>0))why.push('減らない');if(!r.b[want[t]])why.push('火花とゆれが出ない');if(!r.z)why.push('手がふるえない');if(r.lp)why.push('計算式 '+r.lp);if(r.err)why.push(r.err);if(why.length)ng++;
  console.log(why.length?'NG':'OK',k,t,why.join('・'),`減り ${r.d}（ゲームの ${r.s} 秒）　火花 ${JSON.stringify(r.b)}　手のふるえ ${r.z} 回、最大 ${r.zm}`);await J('(()=>{KE.dead=true;KE.deathT=0;KE=null;return 1;})()');await S(400);}}
console.log(ng?`NG ${ng} 件`:'全部 OK','計算式の合計',sum,'エラー',errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
