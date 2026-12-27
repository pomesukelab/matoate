import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await S(1500);
const T=await ev(()=>{const v=__vr;for(const e of v.enemies)e.pos.x+=400;v.P.maxhp=v.P.hp=999999;const c=v.buildings.filter(b=>b.h>10&&!b.state&&isFinite(b.hp)).map(b=>[b,Math.hypot((b.minX+b.maxX)/2-v.P.pos.x,(b.minZ+b.maxZ)/2-v.P.pos.z)]).filter(b=>b[1]>22).sort((a,b)=>a[1]-b[1])[0][0];window.TB=c;
 const x=(c.minX+c.maxX)/2-v.P.pos.x,z=(c.minZ+c.maxZ)/2-v.P.pos.z,y=Math.atan2(-x,-z)-v.VR.yaw;dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));return [Math.hypot(x,z),c.h,c.hp,c.kind||''];});console.log('建物',T);await S(1500);await shot('bb0');
await ev(()=>{const v=__vr,c=TB;v.damageBuilding(c,1e7);});
for(let i=0;i<5;i++){const t0=(await st()).t;for(let k=0;k<60;k++){await S(150);if((await st()).t-t0>.55)break;}await shot('bb'+(i+1));console.log(i,await ev(()=>[TB.hp|0,TB.state]),(await st()).t);}
const t0=(await st()).t;for(let k=0;k<200;k++){await S(300);if((await st()).t-t0>9)break;}await shot('bb6');console.log('後',JSON.stringify(await st()));console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
