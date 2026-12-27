// 建物の崩れ方：近い建物を壊して、前・途中・後の絵と、がれき・影の様子を見る
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,shot,p,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.M||1));await waitPlay();await S(1500);
const T=await ev(()=>{const v=__vr;for(const e of v.enemies)e.pos.x+=400;v.P.maxhp=v.P.hp=999999;const c=v.buildings.filter(b=>b.h>9&&b.mesh.visible&&isFinite(b.hp)).sort((a,b)=>Math.hypot((a.minX+a.maxX)/2-v.P.pos.x,(a.minZ+a.maxZ)/2-v.P.pos.z)-Math.hypot((b.minX+b.maxX)/2-v.P.pos.x,(b.minZ+b.maxZ)/2-v.P.pos.z))[0];window.TB=c;
 const x=(c.minX+c.maxX)/2-v.P.pos.x,z=(c.minZ+c.maxZ)/2-v.P.pos.z,y=Math.atan2(-x,-z)-v.VR.yaw;dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));return [Math.hypot(x,z),c.h,c.hp,c.kind||''];});console.log('建物',T);await S(1500);await shot('b0');console.log(JSON.stringify(await st()));
await ev(()=>{const v=__vr,c=TB;for(let i=0;i<9;i++)setTimeout(()=>v.explodeAt(Math.max(c.minX,Math.min(c.maxX,v.P.pos.x)),3+i,Math.max(c.minZ,Math.min(c.maxZ,v.P.pos.z))),i*60);});
let mx=0;for(let i=0;i<4;i++){await S(900);mx=Math.max(mx,await ev(()=>__vr.debrisN()));await shot('b'+(i+1));console.log(i,await ev(()=>[TB.hp|0,TB.state,TB.mesh.visible]),mx,(await st()).t);}
await S(9000);await shot('b5');console.log('後',JSON.stringify(await st()));
