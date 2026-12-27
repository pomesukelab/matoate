import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await S(800);
await ev(()=>{const v=__vr;for(const e of v.enemies)e.pos.x+=400;v.P.maxhp=v.P.hp=999999;const c=v.buildings.filter(b=>b.h>10&&!b.state&&isFinite(b.hp)).map(b=>[b,Math.hypot((b.minX+b.maxX)/2-v.P.pos.x,(b.minZ+b.maxZ)/2-v.P.pos.z)]).filter(b=>b[1]>22).sort((a,b)=>a[1]-b[1])[0][0];window.TB=c;v.damageBuilding(c,1e7);});
let t0=(await st()).t;for(let k=0;k<200;k++){await S(200);if((await st()).t-t0>5)break;}
await ev(()=>{const v=__vr,c=TB,x=(c.minX+c.maxX)/2,z=(c.minZ+c.maxZ)/2,d=Math.hypot(v.P.pos.x-x,v.P.pos.z-z),r=Math.max(c.maxX-c.minX,c.maxZ-c.minZ)/2+4.5;v.P.pos.x=x+(v.P.pos.x-x)/d*r;v.P.pos.z=z+(v.P.pos.z-z)/d*r;const y=Math.atan2(-(x-v.P.pos.x),-(z-v.P.pos.z))-v.VR.yaw;const q=new v.VR.hq.constructor().setFromEuler(new (Object.getPrototypeOf(v.VR.rig.rotation).constructor)(-.22,y,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);});
await S(2500);await shot('rb0');console.log(JSON.stringify(await st()));console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
