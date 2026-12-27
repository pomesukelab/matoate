import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;const m=+(process.env.M||1);await ev(m=>__vr.VRstart(m),m);await waitPlay();await ev(()=>{for(const e of __vr.enemies)e.hp=.01;dev.controllers.right.position.set(.35,.5,.3);dev.controllers.left.position.set(-.35,.5,.3);});
const look=(yaw,pit)=>ev(([y,p])=>{y-=__vr.VR.yaw;const cy=Math.cos(y/2),sy=Math.sin(y/2),cp=Math.cos(p/2),sp=Math.sin(p/2);dev.quaternion.set(cy*sp,sy*cp,-sy*sp,cy*cp);},[yaw,pit]);
const go=(p)=>ev(p=>{__vr.P.pos.set(p[0],p[1],p[2]);__vr.P.vel.set(0,0,0);},p);
const q=await ev(k=>{const s=__vr.VST.list[k],p=s.p,a=s.path;return {ax:p.ax,sg:p.sg,h:p.h,g:a[0].toArray(),e:a[1].toArray(),top:a[a.length-1].toArray(),mid:a[Math.floor(a.length*.5)].toArray(),r:s.r};},+(process.env.K||0));console.log(JSON.stringify(q));
const ox=q.ax==='x'?q.sg:0,oz=q.ax==='x'?0:q.sg,sx=Math.sign(q.g[0]-q.e[0])*(q.ax==='x'?0:1),sz=Math.sign(q.g[2]-q.e[2])*(q.ax==='x'?1:0);
await go([q.g[0]+ox*6+sx*5,0,q.g[2]+oz*6+sz*5]);await S(300);const c=[(q.r[0]+q.r[1])/2,(q.r[2]+q.r[3])/2];const at=await ev(()=>__vr.P.pos.toArray());await look(Math.atan2(-(c[0]-at[0]),-(c[1]-at[2])),.30);await S(3000);await shot('s0');
await go([q.g[0]+sx*.6,0,q.g[2]+sz*.6]);await S(300);await look(Math.atan2(sx,sz),.10);await S(2500);await shot('s1');
await go(q.mid);await S(300);await look(Math.atan2(-ox,-oz)+.5,-.35);await S(2500);await shot('s2');
await go([q.top[0]-ox*2,q.top[1]+.1,q.top[2]-oz*2]);await S(300);await look(Math.atan2(-ox,-oz),-.12);await S(2500);await shot('s3');console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,4).join('\n---\n').slice(0,3000));errs.length=0;
