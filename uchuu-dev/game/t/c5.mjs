import {go,calm,wait} from './go.mjs';const {A,B,S,st,shot}=C;
await go(+(process.env.ML||1));await calm();await S(4000);
await B.evaluate(()=>{const v=__vr,r=v.RP_();v.P.pos.set(r.pos.x+4,r.pos.y,r.pos.z+7);v.P.yaw=Math.atan2(r.pos.x-v.P.pos.x,r.pos.z-v.P.pos.z)+.5;v.P.pitch=-.05;});
await S(2500);await shot(process.env.DRAW==='vr'?A:B,'co_'+(process.env.DRAW||'')+'1');
await B.evaluate(()=>{__vr.P.invuln=0;__vr.hurtPlayer(99999);});await S(2500);await shot(process.env.DRAW==='vr'?A:B,'co_'+(process.env.DRAW||'')+'2');
await A.evaluate(()=>{const v=__vr,r=v.RP_();v.P.pos.set(r.pos.x+1,r.pos.y,r.pos.z);});await S(6000);await A.evaluate(()=>{__vr.P.invuln=0;__vr.hurtPlayer(99999);});await S(2500);await shot(process.env.DRAW==='vr'?A:B,'co_'+(process.env.DRAW||'')+'3');
console.log(JSON.stringify(await st(A)),JSON.stringify(await st(B)));
