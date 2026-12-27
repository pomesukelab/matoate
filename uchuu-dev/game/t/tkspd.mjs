// 戦車の加速（描画を止めて、実時間に近い速さで測る）
import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,errs}=X;await ev(m=>{__vr.VRstart(m);},+(process.env.M||1));await waitPlay();
await ev(()=>{const g=__vr.renderer.getContext();for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])g[k]=()=>{};const v=__vr,t=v.VEH.list[0];for(const e of v.enemies)e.pos.x+=600;v.P.pos.set(t.pos.x-4,t.pos.y,t.pos.z);});await S(1200);await btn('left','x-button',300);await S(2500);
const y=await ev(()=>__vr.VEH.cur.yaw-__vr.VR.yaw);await ev(y=>dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2)),Math.PI+y);await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,-1));const t0=await ev(()=>__vr.G.time);
for(let i=0;i<9;i++){await S(1000);console.log(await ev(t0=>{const v=__vr.VEH.cur;return JSON.stringify({t:+(__vr.G.time-t0).toFixed(1),x:+v.pos.x.toFixed(1),y:+v.pos.y.toFixed(2),z:+v.pos.z.toFixed(1),spd:+v.spd.toFixed(2),fps:__vr.VR.fps|0});},t0));}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
