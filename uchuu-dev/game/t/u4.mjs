import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
await clk('出撃');await waitPlay();await S(1500);
// 被弾：右後ろから
await ev(()=>{const v=__vr;for(const e of v.enemies){const y=v.P.yaw-1.9;e.pos.set(v.P.pos.x+Math.sin(y)*6,0,v.P.pos.z+Math.cos(y)*6);e.spd=0;}v.hurtPlayer(30);});await S(500);await shot('g0');console.log('hurt',await ev(()=>[__vr.P.hp,__vr.VR.hurt&&__vr.VR.hurt.t.toFixed(2)]));
await btn('left','thumbstick',200);await S(500);console.log('sing',await ev(()=>!!__vr.G.song));
// 建物を壊す（まとめた部品が外れて、がれきの計算が動く）
const T=await ev(()=>{const v=__vr,c=v.buildings.filter(b=>b.h>4&&b.mesh.visible&&isFinite(b.hp)).sort((a,b)=>Math.hypot((a.minX+a.maxX)/2-v.P.pos.x,(a.minZ+a.maxZ)/2-v.P.pos.z)-Math.hypot((b.minX+b.maxX)/2-v.P.pos.x,(b.minZ+b.maxZ)/2-v.P.pos.z))[0];window.TB=c;const x=(c.minX+c.maxX)/2-v.P.pos.x,z=(c.minZ+c.maxZ)/2-v.P.pos.z,y=Math.atan2(-x,-z)-v.VR.yaw,d=Math.hypot(x,z),pt=Math.atan2(c.h*.6-1,d);
 dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));const a=Math.sin(y/2),b=Math.cos(y/2),e=Math.sin(pt/2),f=Math.cos(pt/2);dev.controllers.right.quaternion.set(b*e,a*f,-a*e,b*f);return [d,c.h,c.hp]});console.log('house',T);await S(600);
await btn('right','b-button',250);for(let i=0;i<3;i++)await btn('right','trigger',500);let mx=0;for(let i=0;i<10;i++){await S(500);mx=Math.max(mx,await ev(()=>__vr.debrisN()));}console.log('after rockets hp/state',await ev(()=>[TB.hp,TB.state,TB.mesh.visible]),'debris',mx);await shot('g1');
await ev(()=>{dev.quaternion.set(0,0,0,1);dev.controllers.right.quaternion.set(0,0,0,1);});
await ev(()=>{__vr.G.armorGain=3;__vr.G.newW=['HR1'];__vr.endGame(true);});await S(11000);console.log('view',await ev(()=>[__vr.UI.view,__vr.UI.hits.map(h=>h.s).join()]));await shot('g2');
await point('次の作戦へ');await waitPlay();await l('next');console.log('stage',await ev(()=>__vr.stage));
await ev(()=>{__vr.hurtPlayer(99999);});await S(11000);console.log('lose view',await ev(()=>[__vr.G.state,__vr.UI.view,__vr.UI.hits.map(h=>h.s).join()]));await shot('g3');
await clk('作戦室へ');await S(1500);console.log('lobby',await ev(()=>[__vr.VR.lobby,__vr.save.owned.length,__vr.save.armor,JSON.stringify(__vr.save.cleared)]));
// 左利き・なめらか旋回
await clk('tab_s');await clk('lefty1');await clk('turn2');await clk('fps0');await S(700);await shot('g4');await clk('tab_m');await clk('出撃');await waitPlay();await S(700);
const a0=await ev(()=>__vr.W.ammo[0]);await btn('left','trigger',900);console.log('lefty fire',a0,await ev(()=>__vr.W.ammo[0]));const y0=(await st()).yaw;await ev(()=>dev.controllers.left.updateAxes('thumbstick',1,0));await S(1200);await ev(()=>dev.controllers.left.updateAxes('thumbstick',0,0));console.log('smooth turn',y0,(await st()).yaw);
await ev(()=>dev.controllers.right.updateAxes('thumbstick',0,-1));await S(1200);await ev(()=>dev.controllers.right.updateAxes('thumbstick',0,0));await l('lefty move');await shot('g5');
await btn('right','b-button',250);await S(600);console.log('pause',await ev(()=>[__vr.G.state,__vr.UI.view]));await btn('right','b-button',250);await S(500);console.log('resume',await ev(()=>[__vr.G.state,__vr.UI.view]));
await btn('right','b-button',250);await S(600);await clk('VRを終わる');await S(3500);
console.log('left',await ev(()=>[__vr.VR.on,__vr.G.state,__vr.renderer.xr.isPresenting,document.getElementById('goBtn').offsetWidth>0,document.getElementById('title').hidden,__vr.CULL.parts.length]));await shot('g6');
await ev(()=>document.getElementById('goBtn').click());await S(6000);await l('normal');console.log('cam dist',await ev(()=>__vr.camera.position.distanceTo(__vr.P.pos).toFixed(1)));await shot('g7');
