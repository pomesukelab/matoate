import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,errs}=X;
const look=(p,y)=>ev(([p,y])=>{const v=__vr,q=new v.VR.hq.constructor().setFromEuler(new v.VR.rig.rotation.constructor(p,y,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);},[p,y]);
await S(2500);await shot('f_hg');
await ev(()=>{__vr.VRS.help=false;__vr.VRstart(1);});await waitPlay();await ev(()=>{const v=__vr,P=v.P,a=v.VR.yaw;v.P.maxhp=500;v.P.hp=430;for(const e of v.enemies)e.pos.x+=500;for(const [t,r,b] of [['ant',11,-.34],['ant',17,.10],['spider',21,-.12],['ant',24,-.42],['acid',28,.22],['ant',34,-.02],['spider',36,.34],['ant',42,-.25],['acid',46,.08]]){const e=v.spawnEnemy(t,P.pos.x-Math.sin(a+b)*r,P.pos.z-Math.cos(a+b)*r);if(e)e.yaw=a+b;}});
await look(-.03,0);await S(3800);await shot('f_st');
// 階段の上から
await ev(()=>{const v=__vr,s=v.VST.list.filter(s=>s.p.h>11).sort((a,b)=>Math.hypot(a.gate.x-10,a.gate.z-10)-Math.hypot(b.gate.x-10,b.gate.z-10))[0]||v.VST.list[0],p=s.path[s.path.length-3]||s.path[s.path.length-1];window.SS=s;v.P.pos.copy(p);v.P.vel.set(0,0,0);v.VR.y=p.y;const y=Math.atan2(-(10-p.x),-(10-p.z))-v.VR.yaw;window.YY=y;});
await look(-.42,await ev(()=>YY));await S(4200);await shot('f_up');console.log(JSON.stringify(await st()));
// 戦車
await ev(()=>{const v=__vr,t=v.VEH.list[0];v.P.pos.set(t.pos.x-4,t.pos.y,t.pos.z);v.VR.y=t.pos.y;});await S(1500);await btn('left','x-button',300);await S(2500);const y=await ev(()=>__vr.VEH.cur?__vr.VEH.cur.yaw-__vr.VR.yaw:0);await look(-.34,Math.PI+y+.25);await S(3800);await shot('f_tk');
console.log(await ev(()=>!!__vr.VEH.cur),[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
