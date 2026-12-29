// 偵察車の運転席に座って、両手でハンドルを握った姿を書き出す（機銃の席から走らせている間に座らせておく、動かない隊員 fp/veh/man_driver.bin の元。形にするのは asset/hito/unten.py）
// NODRAW=1 node soloph_run.mjs ./unten.mjs　→ asset/hito/unten.json（骨ごとの行列。車体の座標）
import fs from 'fs';import {J,init,step} from './alib.mjs';
await init();for(let i=0;i<60&&await J('VTanks.size')<4;i++){await step(1);await X.S(500);}
await J(`(()=>{const t=VEH.list.find(q=>q.kind==='scout'),s=VKD.scout.hw+1.2;if(FP.on)fpvToggle();P.pos.set(t.pos.x+Math.cos(t.yaw)*s,t.pos.y,t.pos.z-Math.sin(t.yaw)*s);P.vel.set(0,0,0);return 1;})()`);await step(3);await J('(()=>{vehToggle();return 1;})()');await step(3);await J('(()=>{if(VEH.cur.mg)tkSeat();return 1;})()');await step(90);
const r=JSON.parse(await J(`(()=>{const v=VEH.cur,T=VTanks.get(v),sk=TP.sk,S=sk.body.skeleton;T.root.updateMatrixWorld(true);sk.root.updateMatrixWorld(true);const I=T.body.matrixWorld.clone().invert(),r=q=>+q.toFixed(6);
return JSON.stringify({kind:v.kind,mg:!!v.mg,on:player.visible,ax:T.D.a.x,seat:[S.bones.length],n:S.bones.map(b=>b.name),m:S.bones.map((b,i)=>I.clone().multiply(b.matrixWorld).multiply(S.boneInverses[i]).toArray().map(r)),bind:sk.body.bindMatrix.toArray().map(r),wheel:I.clone().multiply(T.whl.matrixWorld).toArray().map(r)});})()`));
fs.writeFileSync('/home/user/matoate/uchuu-dev/asset/hito/unten.json',JSON.stringify(r));console.log(r.kind,r.mg,r.on,'席の横',r.ax,'骨',r.n.length,r.n[65],'ハンドル',r.wheel.slice(12,15).join(' '));
