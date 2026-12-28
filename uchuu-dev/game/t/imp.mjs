// 弾が、壁・道・土・鉄・木に当たった所を、1 コマずつ続けて撮る（part_dust.js を変えたとき）
// 使い方: LAZY=1 DSF=2 SEED=11 K=wall,road FPV=1 node soloph_run.mjs ./imp.mjs　　材質の見本を横に並べる: C=road,wall,soil,iron,wood,wtr FPV=1 node soloph_run.mjs ./imp.mjs（WALL=1 で正面から、S=大きさ、GAP=間）
// K=wall,road,grass,metal,water,car（当てる物）　FD=9（距離）　W=HR0　TS=.05,.12,.25,.5　CAM=前後,高さ,左右（当たった所のまわりから撮る）　FPV=1　O=名前
import {J,init,step,gun,look,st} from './alib.mjs';import fs from 'fs';
const {p}=X,E=process.env,O=E.O||'im',SH=E.SH||'/tmp/sh/',FD=+(E.FD||9),TS=(E.TS||'.05,.12,.25,.5').split(',').map(Number);
fs.mkdirSync(SH,{recursive:true});await init();await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette,#armor,#weapon{display:none!important}'});
await J('(()=>{for(const n of npcs){n.fireCd=1e9;n.pos.set(n.pos.x-90,0,n.pos.z-90);}for(const e of enemies){if(e.body){PHYS.remove(e.body);e.body=null;}}enemies.length=0;dropFrom=()=>{};window.__sp=spawnEnemy;return 1;})()');
if(E.C){ // 見本：DUC の名前を横に並べて、同時に出す
 for(let i=0;i<30&&await J('VTanks.size')<4;i++){await step(1);await X.S(300);}await J('(()=>{for(const v of VEH.list){v.pos.x-=70;v.pos.z-=60;}fpvToggle();return 1;})()');await gun('HR0');await look(+(E.YAW||0),+(E.PT||-.12));await X.S(700);await step(20);
 await J(`(()=>{const F=${FD},W=${+(E.GAP||1.5)},f=[Math.sin(P.yaw),Math.cos(P.yaw)],r=[f[1],-f[0]],C=${JSON.stringify(E.C.split(','))};C.forEach((k,i)=>{const u=(i-(C.length-1)/2)*W,x=P.pos.x+f[0]*F-r[0]*u,z=P.pos.z+f[1]*F-r[1]*u,y=floorAt(x,z)+${+(E.H||0)};${E.WALL?'duAdd(x,y,z,-f[0],0,-f[1],'+(+(E.S||.9))+',DUC[k],1)':'duAdd(x,y,z,f[0]*.15,1,f[1]*.15,'+(+(E.S||.9))+',DUC[k],1)'};});return 1;})()`);
 let t=0;for(let i=0;i<TS.length;i++){let k=Math.max(0,Math.round((TS[i]-t)*60)-1);t=TS[i];while(k>0){await step(Math.min(5,k));k-=5;}await J('(()=>{window.__draw=true;frame(lastT+16.667);return 1;})()');await p.screenshot({path:`${SH}${O}_${i}.jpg`,type:'jpeg',quality:92,timeout:120000});}
 console.log(await J('JSON.stringify([DU.m.geometry.instanceCount,frame.err?String(frame.err.stack).slice(0,300):null])'));E.K='';}
if(E.FPV)await J('(()=>{fpvToggle();return 1;})()');
await gun(E.W||'HR0');await step(3);await X.S(500);await step(6);
for(const K of (E.C?'':E.K||'wall,road').split(',').filter(Boolean)){
 const q=await J(`(()=>{const K=${JSON.stringify(K)},F=${FD},o=new V3(),d=new V3();let best=null,bw=1e9;
  const tryAt=(x,z,yaw,pt)=>{const y=groundY(x,z);o.set(x,y+1.6,z);d.set(Math.sin(yaw)*Math.cos(pt),Math.sin(pt),Math.cos(yaw)*Math.cos(pt));return rayWorld(o,d,.2,60);};
  const ok=(h,x,z)=>{const hp=o.clone().addScaledVector(d,h.t);if(K==='wall')return h.kind==='bld'&&Math.abs(h.t-F)<2;if(K==='road')return h.kind==='ground';if(K==='grass')return h.kind==='ground';if(K==='metal')return h.kind==='bk'&&!BK_WOOD[h.obj.d.name]&&Math.abs(h.t-F)<2.5;if(K==='wood')return h.kind==='bk'&&BK_WOOD[h.obj.d.name]&&Math.abs(h.t-F)<2.5;if(K==='car')return h.kind==='prop'&&Math.abs(h.t-F)<2.5;return h.kind===K&&Math.abs(h.t-F)<3;};
  for(let i=0;i<9000;i++){const x=P.pos.x+(Math.random()-.5)*160,z=P.pos.z+(Math.random()-.5)*160,yaw=Math.random()*6.283,pt=K==='road'||K==='grass'?-.17:-.02;const h=tryAt(x,z,yaw,pt);if(!h.kind||!ok(h,x,z))continue;const c=rayWorld(o,new V3(-Math.sin(yaw),.15,-Math.cos(yaw)),.2,8);if(c.kind)continue;const w=Math.hypot(x-P.pos.x,z-P.pos.z);if(w<bw){bw=w;best=[x,z,yaw,pt,h.kind];}}
  if(!best)return 'なし '+K;P.pos.set(best[0],groundY(best[0],best[1]),best[1]);P.yaw=best[2];return JSON.stringify(best);})()`);
 console.log(K,q);if(q.startsWith('なし'))continue;const b=JSON.parse(q);await look(b[2],b[3]);await step(14);await look(b[2],b[3]);await step(2);
 await J('(()=>{W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;input.fire=true;return 1;})()');let t=0;
 for(let i=0;i<TS.length;i++){let k=Math.max(0,Math.round((TS[i]-t)*60)-1);t=TS[i];if(E.ONE&&i===0)k=Math.max(k,1);while(k>0){await step(Math.min(5,k));k-=5;}if(E.ONE)await J('(()=>{input.fire=false;return 1;})()');await J('(()=>{window.__draw=true;frame(lastT+16.667);return 1;})()');await p.screenshot({path:`${SH}${O}_${K}_${i}.jpg`,type:'jpeg',quality:92,timeout:120000});}
 await J('(()=>{input.fire=false;return 1;})()');console.log(K,await J('frame.err?String(frame.err.stack).slice(0,300):null'));await step(5);}
