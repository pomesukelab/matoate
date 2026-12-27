// Quest 側で、二人プレイの処理にかかる時間
import {go,wait,pl} from './go.mjs';const {A,B,S,st}=C;
await go(1);await wait(async()=>await A.evaluate(()=>__vr.VTanks.size>0)&&await B.evaluate(()=>__vr.VTanks.size>0),30000);
for(const p of [A,B])await p.evaluate(()=>{const v=__vr.VEH.list[0];__vr.P.pos.set(v.pos.x+3.4,v.pos.y,v.pos.z);__vr.P.invuln=1e9;});await S(500);await A.evaluate(()=>__vr.vehToggle());await S(500);await B.evaluate(()=>__vr.vehToggle());await S(500);
await A.evaluate(()=>{const v=__vr,t=v.VEH.list[0].pos;for(let i=0;i<90;i++)v.spawnEnemy(['ant','acid','spider'][i%3],t.x+Math.cos(i)*(40+i%20),t.z+Math.sin(i)*(40+i%20));v.VEH.list[0].hp=1e9;window.TM={};});
await S(12000);console.log(await A.evaluate(()=>{const o={};for(const k in TM)o[k]=(TM[k][0]/TM[k][1]).toFixed(3)+'ms×'+TM[k][1]+' 最大'+TM[k][2].toFixed(1);return JSON.stringify(o)+' 敵 '+__vr.enemies.filter(e=>!e.dead).length+' js '+__vr.VR.js.toFixed(1);}));
