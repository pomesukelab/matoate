// 店先と窓の近接：最初の店の看板を探して、その正面へ立つ
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await S(1200);
await ev(()=>{__vr.VRS.help=false;const v=__vr;v.G.god=1;for(const e of v.enemies)e.dead=true;});
const N=+(process.env.N||3),D=+(process.env.D||6);
const L=await ev(()=>{const v=__vr,o=[];for(const b of v.buildings){if(b.state)continue;o.push([b.minX,b.maxX,b.minZ,b.maxZ,b.h,b.vt,Math.hypot((b.minX+b.maxX)/2-v.P.pos.x,(b.minZ+b.maxZ)/2-v.P.pos.z)]);}return o.sort((a,b)=>a[6]-b[6]).slice(0,14);});
let k=0;for(const b of L){if(process.env.VT&&b[5]!==process.env.VT)continue;if(k>=N)break;
  // 道に面した側を選ぶ
  const c=await ev(([b,D])=>{const v=__vr,x=(b[0]+b[1])/2,z=(b[2]+b[3])/2,C=[[b[1]+D,z,-1,0],[b[0]-D,z,1,0],[x,b[3]+D,0,-1],[x,b[2]-D,0,1]];let q=null,m=-1;for(const c of C){let d=1e9;for(const o of v.buildings){if(o.state)continue;const dx=Math.max(o.minX-c[0],0,c[0]-o.maxX),dz=Math.max(o.minZ-c[1],0,c[1]-o.maxZ);d=Math.min(d,Math.hypot(dx,dz));}if(d>m){m=d;q=c;}}
    v.P.pos.set(q[0],v.groundY?v.groundY(q[0],q[1]):0,q[1]);v.P.vel&&v.P.vel.set(0,0,0);return q.concat(m);},[b,D]);
  const y=await ev(([c,a])=>{const y=Math.atan2(-c[2],-c[3])-__vr.VR.yaw+a;dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));return y;},[c,+(process.env.A||0)]);
  await S(2500);const s=await st();console.log(k,b[5],b[4].toFixed(1),c.map(v=>v.toFixed(1)).join(),s.x,s.z,s.calls,s.tris);await shot('s'+k);k++;}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
