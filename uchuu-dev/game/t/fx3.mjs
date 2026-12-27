import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,shot,p,errs}=X;
process.env.TT='.25';await import('./fx2.mjs');
console.log(await ev(()=>{const v=__vr,x=v.XF;return JSON.stringify([v.P.pos,v.camera.position,v.VR.yaw,x.list.map(f=>[f.k,f.age,f.life,f.x,f.y,f.z,f.d,f.s0,f.al]),x.g.instanceCount,x.m.visible,Array.from(x.A.array.slice(0,8)),Array.from(x.B.array.slice(0,8)),v.renderer.info.render.calls]);}));
