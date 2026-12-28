// 敵が飛ばす物を、1 コマずつ続けて撮る（part_acid.js を変えたとき）
// 酸を吐いて落ちるまで: LAZY=1 DSF=2 SEED=11 T=ant N=3 FD=16 TS=.12,.3,.5 node soloph_run.mjs ./acid.mjs（女王は T=queen BIG=1 N=5 FD=26。DIG=1 で、地面から出るときの土けむりも。TX=横へ m、TF=前へ m にねらう）
// 酸・大きい酸・針・光線・砲弾の見本: SAMPLE=1（SAMPLE=2 で手前へ飛ばす）
import {J,init,step,gun,look} from './alib.mjs';import fs from 'fs';
const {p}=X,E=process.env,O=E.O||'ac',SH=E.SH||'/tmp/sh/',TS=(E.TS||'.12,.3,.5,.62,.75,1').split(',').map(Number);
fs.mkdirSync(SH,{recursive:true});await init();await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette,#armor,#weapon{display:none!important}'});
await J('(()=>{for(const n of npcs){n.fireCd=1e9;n.pos.set(n.pos.x-90,0,n.pos.z-90);}for(const e of enemies){if(e.body){PHYS.remove(e.body);e.body=null;}}enemies.length=0;dropFrom=()=>{};knockPlayer=()=>{};hurtPlayer=()=>{};return 1;})()');
for(let i=0;i<30&&await J('VTanks.size')<4;i++){await step(1);await X.S(300);}await J('(()=>{for(const v of VEH.list){v.pos.x-=70;v.pos.z-=60;}return 1;})()');await gun('HR0');await look(+(E.YAW||0),+(E.PT||0));if(E.FPV||E.SAMPLE)await J('(()=>{fpvToggle();return 1;})()');await X.S(700);await step(20);
if(E.SAMPLE){await J(`(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)],r=[-f[1],f[0]],F=${+(E.FD||9)},C=camera.position,at=(d,s,h)=>new V3(C.x+f[0]*d+r[0]*s,C.y+h,C.z+f[1]*d+r[1]*s);
 const go=(d,s,h,vx,vy,vf,o)=>globs.push(Object.assign({pos:at(d,s,h),vel:new V3(r[0]*vx+f[0]*vf,vy,r[1]*vx+f[1]*vf),life:4,big:false,needle:false,dmg:0,vis:true},o));
 if(${E.SAMPLE==='2'?1:0}){go(F*2.2,-3,1.2,0,3,-26,{});go(F*2.2,-1,1.2,0,3,-26,{big:true});go(F*2.6,1,1,0,0,-58,{needle:true});go(F*2.8,2,1,0,0,-70,{needle:true,laser:true});go(F*2.4,3.6,1.2,0,3,-30,{shell:true});}
 else{go(F,-6,1.6,20,3,-4,{});go(F,-5,.2,20,3,-4,{big:true});go(F,-9,-1.2,58,0,-6,{needle:true});go(F,-10,-.6,70,0,-6,{needle:true,laser:true});go(F,-5,2.6,28,2,-4,{shell:true});}return 1;})()`);}
else{await J(`(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)],r=[f[1],-f[0]],F=${+(E.FD||16)},s=${+(E.SX||0)};const e=spawnEnemy(${JSON.stringify(E.T||'ant')},P.pos.x+f[0]*F-r[0]*s,P.pos.z+f[1]*F-r[1]*s);e.pos.y=groundY(e.pos.x,e.pos.z);e.yaw=P.yaw+Math.PI+${+(E.EY||0)};e.hp=e.maxhp=1e9;e.cd=1e9;window.__e=e;return 1;})()`);await step(6);
if(E.DIG)await J(`(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)];acDig(P.pos.x+f[0]*9-f[1]*3,P.pos.z+f[1]*9+f[0]*3);return 1;})()`);
await J(`(()=>{const e=__e,f=[Math.sin(P.yaw),Math.cos(P.yaw)],r=[f[1],-f[0]];e.tgt={pos:new V3(P.pos.x+f[0]*${+(E.TF||3)}-r[0]*${+(E.TX||0)},P.pos.y-1.2,P.pos.z+f[1]*${+(E.TF||3)}-r[1]*${+(E.TX||0)}),vel:new V3()};spit(e,${+(E.N||3)},${+(E.SP||.12)},${+(E.V||30)},${E.BIG?'true':'false'});return globs.length;})()`);}
let t=0;for(let i=0;i<TS.length;i++){let k=Math.max(0,Math.round((TS[i]-t)*60)-1);t=TS[i];while(k>0){await step(Math.min(5,k));k-=5;}await J('(()=>{window.__draw=true;frame(lastT+16.667);return 1;})()');await p.screenshot({path:`${SH}${O}_${i}.jpg`,type:'jpeg',quality:92,timeout:120000});}
console.log(await J('JSON.stringify([globs.length,frame.err?String(frame.err.stack).slice(0,300):null])'));
