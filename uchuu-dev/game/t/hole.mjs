// 壁と窓を撃って、弾の跡を近くから見る
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,btn,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await S(1200);await ev(()=>{const v=__vr;v.VRS.help=false;for(const e of v.enemies)e.pos.x+=700;v.P.maxhp=v.P.hp=1e6;});
const b=await ev(ANY=>{const v=__vr,o=[];for(const b of v.buildings){if(b.state||(ANY?b.vt||b.h<4.5:!b.vt||b.h<9))continue;for(const [x,z,dx,dz] of [[b.maxX+4.2,(b.minZ+b.maxZ)/2,-1,0],[b.minX-4.2,(b.minZ+b.maxZ)/2,1,0]]){let ok=true;for(const c of v.buildings)if(c!==b&&x>c.minX-1&&x<c.maxX+1&&z>c.minZ-1&&z<c.maxZ+1)ok=false;if(ok)o.push([x,z,dx,dz,b.vt,Math.hypot(x-10,z-10)]);}}o.sort((a,b)=>a[5]-b[5]);return o[0];},!!process.env.ANY);console.log(JSON.stringify(b));
await ev(b=>{const v=__vr;v.P.pos.set(b[0],0,b[1]);},b);await S(500);const y=await ev(b=>Math.atan2(-b[2],-b[3])-__vr.VR.yaw,b);await ev(y=>{dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));},y);
for(let i=0;i<9;i++){await ev(([y,i])=>{const p=.02+(i%3)*.10,a=y+(Math.floor(i/3)-1)*.16,s=Math.sin(a/2),c=Math.cos(a/2),q=Math.sin(p/2),f=Math.cos(p/2);dev.controllers.right.quaternion.set(c*q,s*f,-s*q,c*f);},[y,i]);await S(260);await btn('right','trigger',300);}
await S(1500);await ev(()=>{dev.controllers.right.position.set(.5,.6,.3);dev.controllers.left.position.set(-.5,.6,.3);});await S(1200);await shot('o0');await ev(b=>{const v=__vr;v.P.pos.set(b[0]+b[2]*2.2,0,b[1]+b[3]*2.2);},b);await S(1500);await shot('o1');
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
