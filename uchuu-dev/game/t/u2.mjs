import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
const face=(y)=>ev(y=>{dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));for(const h of ['right','left'])dev.controllers[h].quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));},y);
await face(1.9);await S(2500);await shot('d0');await face(0);await S(2500);
// 狙撃銃で出撃 → のぞく
await clk('tab_w');await clk('cat_sr');await clk('LS0');await clk('tab_m');await clk('出撃');await waitPlay();await S(800);
await ev(()=>{const v=__vr;const y=v.VR.yaw;/* 目の前 20cm に銃 */dev.controllers.right.position.set(0,1.2-.088,-.24);});await S(2500);console.log('scope on',await ev(()=>[__vr.VSC.on,__vr.renderer.info.render.calls]));await shot('d1');
const a0=await ev(()=>__vr.W.ammo[0]);await btn('right','trigger',400);console.log('sniper ammo',a0,await ev(()=>__vr.W.ammo[0]));
await ev(()=>dev.controllers.right.position.set(.2,1.0,-.35));
// 被弾の向き：右後ろに敵
await ev(()=>{const v=__vr,y=v.P.yaw-2.2;const e=v.spawnEnemy('ant',v.P.pos.x+Math.sin(y)*7,v.P.pos.z+Math.cos(y)*7);e.aggro=true;window.E1=e;});await S(1500);await shot('d2');
for(let i=0;i<20;i++){await S(500);const h=await ev(()=>__vr.VR.hurt&&__vr.VR.hurt.t>0.5);if(h)break;}await shot('d3');await l('after hit');
// 戦車
await ev(()=>{const v=__vr;for(const e of v.enemies)e.hp=.01;const t=v.VEH.list[0];v.P.pos.set(t.pos.x-4.5,t.pos.y,t.pos.z);});await S(2500);console.log('near',await ev(()=>!!__vr.VEH.near));await shot('d4');
await btn('left','x-button',300);await S(2500);console.log('in tank',await ev(()=>[!!__vr.VEH.cur,__vr.VR.mode,+__vr.camera.position.y.toFixed(2)]));await shot('d5');
await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,-1));await S(4000);await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,0));await l('tank drive');
const am=await ev(()=>__vr.VEH.cur&&__vr.VEH.cur.ammo);await btn('right','trigger',600);await S(800);console.log('cannon',am,await ev(()=>__vr.VEH.cur&&__vr.VEH.cur.ammo));await shot('d6');
await btn('left','x-button',300);await S(1500);console.log('out',await ev(()=>[!!__vr.VEH.cur,__vr.VR.mode,+__vr.camera.position.y.toFixed(2),__vr.VR.seat.toFixed(2)]));await l('walk again');
