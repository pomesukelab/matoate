// 絵（Quest 側）：外から見た相方の戦車、席を替わって機銃、作戦室の説明
import {go,calm,wait,pl} from './go.mjs';const {A,B,S,st,shot}=C;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));
await go(+(process.env.ML||1));await calm();await wait(async()=>await A.evaluate(()=>__vr.VTanks.size>0)&&await B.evaluate(()=>__vr.VTanks.size>0),30000);
const near=p=>p.evaluate(()=>{const v=__vr.VEH.list[0];__vr.P.pos.set(v.pos.x+3.4,v.pos.y,v.pos.z);__vr.P.vel.set(0,0,0);});
const look=async(y,p)=>{await A.evaluate(([y,p])=>{const cy=Math.cos(y/2),sy=Math.sin(y/2),cp=Math.cos(p/2),sp=Math.sin(p/2);dev.quaternion.set(cy*sp,sy*cp,-sy*sp,cy*cp);},[y,p]);};
await near(B);await S(600);await B.evaluate(()=>__vr.vehToggle());await wait(()=>B.evaluate(()=>__vr.coMe()===1),8000);await B.evaluate(()=>{__vr.tkSeat();__vr.P.yaw=-.9;__vr.P.pitch=.05;});
await A.evaluate(()=>{const v=__vr.VEH.list[0];__vr.P.pos.set(v.pos.x-4.6,v.pos.y,v.pos.z+5.2);__vr.VR.yaw+=(Math.atan2(4.6,-5.2)-__vr.P.yaw);});await S(12000);await shot(A,'cx1');
await near(A);await S(600);await A.evaluate(()=>__vr.vehToggle());await wait(()=>A.evaluate(()=>__vr.coMe()>0),8000);L('席',await A.evaluate(()=>[__vr.CO.h,__vr.CO.g]));if(await A.evaluate(()=>__vr.coMe()===1)){await A.evaluate(()=>__vr.tkSeat());await wait(()=>A.evaluate(()=>__vr.coMe()===2),8000);}
await B.evaluate(()=>{__vr.P.yaw=.6;});await look(.2,-.25);await S(12000);await shot(A,'cx2');
