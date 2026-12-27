// 階段：下から見る、上り口に立つ、屋上から見る
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
const m=+(process.env.M||1);await ev(m=>__vr.VRstart(m),m);await waitPlay();await ev(()=>{for(const e of __vr.enemies)e.hp=.01;dev.controllers.right.position.set(.35,.5,.3);dev.controllers.left.position.set(-.35,.5,.3);});
const look=(yaw,pit)=>ev(([y,p])=>{y-=__vr.VR.yaw;const cy=Math.cos(y/2),sy=Math.sin(y/2),cp=Math.cos(p/2),sp=Math.sin(p/2);dev.quaternion.set(cy*sp,sy*cp,-sy*sp,cy*cp);},[yaw,pit]);
const q=await ev(k=>{const v=__vr,P=v.P.pos,B=v.buildings.filter(b=>b.stairs&&b.stairs.br.length).sort((a,b)=>Math.hypot(a.minX-P.x,a.minZ-P.z)-Math.hypot(b.minX-P.x,b.minZ-P.z))[k],f=B.stairs.br[0],p0=f.plats[0],p1=f.plats[f.plats.length-1],c=p=>[(p.minX+p.maxX)/2,(p.minZ+p.maxZ)/2];window.__B=B;return {h:B.h,a:c(p0),b:c(p1),n:B.stairs.br.length,cx:(B.minX+B.maxX)/2,cz:(B.minZ+B.maxZ)/2,all:B.stairs.br.map(r=>r.plats.length+':'+r.plats[0].top.toFixed(1)).join(' ')};},+(process.env.K||0));
console.log(JSON.stringify(q));const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
const side=[q.a[0]-q.cx,q.a[1]-q.cz];const nx=Math.abs(ux)>.5?0:Math.sign(side[0]),nz=Math.abs(ux)>.5?Math.sign(side[1]):0;
await ev(p=>{__vr.P.pos.set(p[0],0,p[1]);},[q.a[0]+nx*7-ux*3,q.a[1]+nz*7-uz*3]);await S(400);await look(Math.atan2(-(q.cx-(q.a[0]+nx*7-ux*3)),-(q.cz-(q.a[1]+nz*7-uz*3))),.25);await S(3000);await shot('s0');
await ev(p=>{__vr.P.pos.set(p[0],0,p[1]);},[q.a[0]-ux*1.6,q.a[1]-uz*1.6]);await S(400);await look(Math.atan2(-ux,-uz),.12);await S(2500);await shot('s1');
// 歩いて上る：1 つ目の踏み台まで
await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,-.7));for(let i=0;i<8;i++){await S(700);console.log(await ev(()=>[__vr.P.pos.x,__vr.P.pos.y,__vr.P.pos.z].map(v=>+v.toFixed(2)).join()));}await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,0));await shot('s2');
await ev(()=>{const v=__vr,b=window.__B;v.P.pos.set((b.minX+b.maxX)/2,b.top+.3,(b.minZ+b.maxZ)/2);});await S(1500);console.log('屋上',await ev(()=>__vr.P.pos.y.toFixed(2)));await look(Math.atan2(nx||ux,nz||uz)+Math.PI,-.22);await ev(([nx,nz])=>{const v=__vr,b=window.__B;v.P.pos.x+=nx*(b.w/2-1.2);v.P.pos.z+=nz*(b.d/2-1.2);},[nx,nz]);await S(3000);await shot('s3');
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,4).join('\n---\n').slice(0,3000));errs.length=0;
