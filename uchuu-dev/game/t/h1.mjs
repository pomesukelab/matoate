// 画面に固定した表示の見た目
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
await shot('h_lobby');
await clk('EASY');await clk('mis1');await clk('出撃');await waitPlay();await S(1200);await shot('h0');
await ev(()=>{const v=__vr;for(let i=0;i<14;i++){const a=v.P.yaw+(i/14-.5)*2.4,r=18+i%5*9,e=v.spawnEnemy(i%4===0?'spider':'ant',v.P.pos.x+Math.sin(a)*r,v.P.pos.z+Math.cos(a)*r);}});
await S(6500);await shot('h1');
await ev(()=>{dev.quaternion.set(-Math.sin(.12)*Math.cos(.45),Math.sin(.45)*Math.cos(.12),0,Math.cos(.45)*Math.cos(.12));dev.controllers.right.position.set(.12,1.12,-.42);dev.controllers.right.quaternion.set(0.05,.38,0,.92);});await S(1500);await shot('h2');
console.log(await ev(()=>JSON.stringify({hud:__vr.VRhd.visible,yaw:+__vr.P.yaw.toFixed(2),rot:+__vr.VRrad.d.rotation.z.toFixed(2),key:__vr.VRst.key,am:__vr.VRam.key})));
