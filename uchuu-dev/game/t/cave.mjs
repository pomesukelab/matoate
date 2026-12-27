// 洞窟の見え方。敵を前に置いて 3 方向
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||12));await waitPlay();await S(1500);await ev(()=>{const v=__vr;v.VRS.help=false;v.P.maxhp=v.P.hp=1e6;});
console.log(await ev(()=>{const U=__vr.VLU,f=v=>[v.x,v.y,v.z,v.w].map(x=>+(x||0).toFixed(3)).join();return ['sun',f(U.vrSunC),'sky',f(U.vrSkyC),'gnd',f(U.vrGndC),'ex',f(U.vrEx),'sp',f(U.vrSpP),f(U.vrSpD),f(U.vrSpC),'fogA',f(U.vrFogA),'fogB',f(U.vrFogB),'fogN',f(U.vrFogN),'PN',U.vrPN].join(' ');}));
let k=0;for(const y of [.0,1.2,-1.2]){await ev(y=>{const v=__vr,P=v.P.pos,a=v.VR.yaw+y;dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));for(const [t,r,b] of [['ant',9,-.35],['spider',14,.3],['ant',22,.0]]){const e=v.spawnEnemy(t,P.x-Math.sin(a+b)*r,P.z-Math.cos(a+b)*r);}},y);await S(1900);await shot('v'+k++);}
console.log((await st()).tris,[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
