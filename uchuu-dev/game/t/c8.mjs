// 絵：同じ戦車に二人（DRAW=ph でスマホ側、vr で Quest 側）
import {go,calm,wait,pl} from './go.mjs';const {A,B,S,st,shot}=C;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));const D=process.env.DRAW,ph=D==='ph';
await go(+(process.env.ML||1));await calm();await S(1500);await wait(async()=>await A.evaluate(()=>__vr.VTanks.size>0)&&await B.evaluate(()=>__vr.VTanks.size>0),30000);
const near=p=>p.evaluate(()=>{const v=__vr.VEH.list[0];__vr.P.pos.set(v.pos.x+3.4,v.pos.y,v.pos.z);__vr.P.vel.set(0,0,0);});
await near(A);await S(600);await A.evaluate(()=>__vr.vehToggle());await wait(()=>A.evaluate(()=>__vr.coMe()===1),8000);
if(ph){await B.evaluate(()=>{const v=__vr.VEH.list[0];__vr.P.pos.set(v.pos.x+7,v.pos.y,v.pos.z+6);__vr.P.yaw=Math.atan2(-7,-6);__vr.P.pitch=-.05;});await S(3500);await shot(B,'cw1');}
await near(B);await S(800);await B.evaluate(()=>__vr.vehToggle());await wait(()=>B.evaluate(()=>__vr.coMe()===2),8000);await S(1500);
if(ph){await B.evaluate(()=>{__vr.P.yaw=.35;__vr.P.pitch=-.06;});await S(3500);await shot(B,'cw2');
 await B.evaluate(()=>{__vr.P.yaw=1.9;__vr.P.pitch=.12;__vr.input.fire=true;});await S(2500);await shot(B,'cw3');await B.evaluate(()=>{__vr.input.fire=false;__vr.P.yaw=-.4;__vr.P.pitch=-.02;__vr.G.zoom=true;});await S(4000);await shot(B,'cw4');await B.evaluate(()=>{__vr.G.zoom=false;});
 await B.evaluate(()=>__vr.coSwap());await wait(()=>B.evaluate(()=>__vr.coMe()===1),8000);await B.evaluate(()=>{__vr.P.yaw=.9;__vr.P.pitch=-.08;});await S(5000);await shot(B,'cw5');}
else{ // Quest：右後ろを見る
 await B.evaluate(()=>{__vr.P.yaw=-1.6;__vr.P.pitch=.02;});
 const look=async(y,p)=>{await A.evaluate(([y,p])=>{const h=dev;const cy=Math.cos(y/2),sy=Math.sin(y/2),cp=Math.cos(p/2),sp=Math.sin(p/2);h.quaternion.set(cy*sp,sy*cp,-sy*sp,cy*cp);},[y,p]);};
 await look(-1.9,-.45);await S(9000);await shot(A,'cv1');await look(-2.4,-.3);await S(6000);await shot(A,'cv2');await B.evaluate(()=>{__vr.P.yaw=.25;__vr.input.fire=true;});await look(-1.5,-.35);await S(8000);await shot(A,'cv3');}
L('Q',await A.evaluate(()=>JSON.stringify([__vr.CO.h,__vr.CO.g,__vr.VR.fps|0])));
