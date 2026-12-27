// 生け垣を近くから
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||0));await waitPlay();await S(1500);await ev(()=>{__vr.VRS.help=false;for(const e of __vr.enemies)e.dead=true;});
const C=await ev(()=>{const o=[];const B=__vr.BK.hedgeW;for(const it of (B?B.items:[]).slice().sort((a,b)=>Math.hypot(a.x-10,a.z-10)-Math.hypot(b.x-10,b.z-10))){if(o.length<3&&!o.some(q=>Math.hypot(q[0]-it.x,q[1]-it.z)<9))o.push([it.x,it.z,it.yaw]);}return o;});console.log(JSON.stringify(C));
let k=0;for(const c of C){for(const D of [1.5,4]){await ev(([c,D])=>{const nx=Math.sin(c[2]),nz=Math.cos(c[2]);let s=1;__vr.P.pos.set(c[0]+nx*D*s+nz*.6,0,c[1]+nz*D*s-nx*.6);const dx=c[0]-__vr.P.pos.x,dz=c[1]-__vr.P.pos.z,y=Math.atan2(-dx,-dz)-__vr.VR.yaw,p=D<2?-.45:-.15,a=Math.sin(y/2),b=Math.cos(y/2),q=Math.sin(p/2),f=Math.cos(p/2);dev.quaternion.set(b*q,a*f,-a*q,b*f);},[c,D]);await S(1500);await shot('h'+k++);}}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
