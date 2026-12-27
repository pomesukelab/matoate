import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
await clk('出撃');await waitPlay();await S(1000);
const T=await ev(()=>{const v=__vr,c=v.buildings.filter(b=>b.h>4&&b.mesh.visible&&isFinite(b.hp)).sort((a,b)=>Math.hypot((a.minX+a.maxX)/2-v.P.pos.x,(a.minZ+a.maxZ)/2-v.P.pos.z)-Math.hypot((b.minX+b.maxX)/2-v.P.pos.x,(b.minZ+b.maxZ)/2-v.P.pos.z))[0];window.TB=c;v.P.pos.set((c.minX+c.maxX)/2,0,c.minZ-13);return [c.h,c.hp]});await S(600);
await ev(()=>{const v=__vr,c=TB,x=(c.minX+c.maxX)/2-v.P.pos.x,z=(c.minZ+c.maxZ)/2-v.P.pos.z,y=Math.atan2(-x,-z)-v.VR.yaw,pt=.2;dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));const a=Math.sin(y/2),b=Math.cos(y/2),e=Math.sin(pt/2),f=Math.cos(pt/2);dev.controllers.right.quaternion.set(b*e,a*f,-a*e,b*f);});await S(500);
await btn('right','b-button',250);await shot('h0');for(let i=0;i<3;i++)await btn('right','trigger',700);let mx=0,awake=0;for(let i=0;i<24;i++){await S(400);const r=await ev(()=>[__vr.debrisN(),__vr.renderer.info.render.calls]);mx=Math.max(mx,r[0]);if(i===3)await shot('h1');}
console.log('house',T,'->',await ev(()=>[TB.hp,TB.state,TB.mesh.visible]),'max debris',mx);await shot('h2');await l('end');
