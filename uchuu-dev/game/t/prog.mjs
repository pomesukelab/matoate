// 遊んでいる途中で新しく作られる計算式（シェーダー）を調べる。途中で作られると、実機で一瞬止まる
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,btn,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await ev(()=>{window.PG=new Set();window.PGN=()=>{const o=[];for(const p of __vr.renderer.info.programs){if(!PG.has(p.cacheKey)){PG.add(p.cacheKey);o.push(p.name+'|'+p.cacheKey.replace(/\s+/g,' ').slice(-70));}}return o;};__vr.P.maxhp=__vr.P.hp=1e6;});
const log=async n=>console.log(n,await ev(()=>{const o=PGN();return __vr.renderer.info.programs.length+' 新 '+o.length+' '+(PG.first?o.join('\n     '):'');}));await log('開始直後');await ev(()=>{PG.first=true;});await S(3000);await log('3 秒後');
await ev(()=>{const v=__vr,P=v.P.pos,a=v.VR.yaw;for(const [t,r,b] of [['ant',20,-.35],['spider',24,.3],['ant',30,.0]])v.spawnEnemy(t,P.x-Math.sin(a+b)*r,P.z-Math.cos(a+b)*r);});await S(1500);await log('敵が近くに');
for(let i=0;i<6;i++)await btn('right','trigger',400);await S(800);await log('射撃');
await ev(()=>{for(const e of __vr.enemies)if(e.pos.distanceTo(__vr.P.pos)<60)e.hp=.01;});for(let i=0;i<8;i++)await btn('right','trigger',500);await S(1000);await log('撃破');
await ev(()=>{const P=__vr.P.pos,a=__vr.VR.yaw;__vr.explode&&__vr.explode(P.clone().set(P.x-Math.sin(a)*18,1,P.z-Math.cos(a)*18),6,50);});await S(1500);await log('爆発');
await ev(()=>{const v=__vr,b=v.buildings.filter(b=>b.h>9&&!b.state).sort((a,b)=>Math.hypot(a.minX-v.P.pos.x,a.minZ-v.P.pos.z)-Math.hypot(b.minX-v.P.pos.x,b.minZ-v.P.pos.z))[0];v.damageBuilding&&v.damageBuilding(b,1e7);});await S(4000);await log('建物');
await btn('right','b-button',300);await S(1500);await log('持ち替え');await btn('right','trigger',500);await S(2500);await log('2 番目の武器');
for(let i=0;i<4;i++){await ev(y=>dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2)),i*1.6);await S(1200);}await log('見回す');
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
