// 森の木を近くと中くらいの距離から
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||9));await waitPlay();await S(1500);await ev(()=>{__vr.VRS.help=false;for(const e of __vr.enemies)e.dead=true;});
let k=0;for(const n of (process.env.KD||'conifer,pine,broad').split(',')){const c=await ev(n=>{const B=__vr.BK[n],P=__vr.P.pos;const L=(B?B.items:[]).slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));const it=L[2]||L[0];return it?[it.x,it.z,it.s,B.items.length,B.base.index.count/3,B.baseLo.index.count/3,B.baseLo2?B.baseLo2.index.count/3:0]:null;},n);console.log(n,JSON.stringify(c));if(!c)continue;
 for(const D of [9,26]){await ev(([c,D])=>{const a=.6;__vr.P.pos.set(c[0]+Math.sin(a)*D,__vr.groundY(c[0]+Math.sin(a)*D,c[1]+Math.cos(a)*D),c[1]+Math.cos(a)*D);const y=a-__vr.VR.yaw,p=D<12?.42:.16,s=Math.sin(y/2),b=Math.cos(y/2),q=Math.sin(p/2),f=Math.cos(p/2);dev.quaternion.set(b*q,s*f,-s*q,b*f);},[c,D]);await S(1700);await shot('t'+k++);}}
console.log((await st()).tris,[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
