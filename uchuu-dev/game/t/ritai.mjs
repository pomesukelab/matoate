// 履帯と足まわりを、近くから撮る（part_tank.js を変えたとき）。時間は自分で進める。スマホ：LAZY=1 DSF=2 SEED=7 ML=1 node soloph_run.mjs ./ritai.mjs
//   N＝走るコマ数　C="前後,左右,高さ,見る前後,見る高さ,画角;…"（車体から見たカメラの場所。m）　M=3 で、少しずつ走りながら 3 枚　ST=x,y 操作　O=名前の頭　SH=絵の置き場所
import {J,init,step,look} from './alib.mjs';import fs from 'fs';const {p}=X,E=process.env,SH=E.SH||'/tmp/sh/',O=E.O||'ri';fs.mkdirSync(SH,{recursive:true});
await init();await p.addStyleTag({content:'.hud,#touchUI,#vignette,#toast,#banner{display:none!important}'});await look(0,0);await step(3);for(let i=0;i<40&&await J('VTanks.size')<4;i++){await step(1);await X.S(400);}await step(20);
for(const k of (E.K||'tank').split(',')){
 await J(`(()=>{for(const n of npcs)n.pos.set(0,-60,0);if(VEH.cur)vehToggle();enemies=[];const v=window.LV=VEH.list.find(q=>q.kind==='${k}'),Q=${E.POS?`[${E.POS}]`:'GRIDMAP[MAPTYPE]?[RW/2-2,BS+4]:[v.pos.x,v.pos.z]'};VEH.list.forEach((o,i)=>{if(o!==v&&Math.hypot(o.pos.x-Q[0],o.pos.z-Q[1])<60)o.pos.z=Q[1]-90-i*9;});v.pos.set(Q[0],floorAt(Q[0],Q[1]),Q[1]);v.yaw=v.turYaw=${+(E.YAW||0)};v.spd=0;v.maxhp=v.hp=1e6;P.pos.set(v.pos.x+VKD['${k}'].hw+1.2,v.pos.y,v.pos.z);P.vel.set(0,0,0);return 1;})()`);await step(3);await J('(()=>{vehToggle();return 1;})()');await step(3);
 await J(`(()=>{window.STK=[${E.ST||'0,1'}];coStick=()=>STK;return 1;})()`);const n=+(E.N||90);for(let i=0;i<n;i+=30)await step(30);
 const L=(E.C||'4.2,3.6,1.3,1.6,.7,40;0,4.4,1.0,0,.7,46;-4.6,3.2,1.5,-1.8,.7,40').split(';').map(s=>s.split(',').map(Number));
 for(let c=0;c<L.length;c++)for(let m=0;m<+(E.M||1);m++){if(m)await step(+(E.EV||2));const [f,s,h,lf,lh,fv]=L[c];
  await J(`(()=>{if(!window.__uc)window.__uc=updateCamera;updateCamera=function(dt){__uc(dt);const v=LV,S=Math.sin(v.yaw),C=Math.cos(v.yaw),g=v.pos.y;camera.position.set(v.pos.x+S*${f}+C*${s},g+${h},v.pos.z+C*${f}-S*${s});camera.lookAt(v.pos.x+S*${lf}+C*${Math.sign(s)*1.4},g+${lh},v.pos.z+C*${lf}-S*${Math.sign(s)*1.4});camera.fov=${fv};camera.updateProjectionMatrix();};return 1;})()`);
  await J('(()=>{window.__draw=true;frame(lastT+.01);frame(lastT+.01);return 1;})()');await p.screenshot({path:`${SH}${O}_${k}_${c}${+(E.M||1)>1?'_'+m:''}.jpg`,type:'jpeg',quality:92,timeout:120000});}
 console.log(k,await J('JSON.stringify({速さ:+LV.spd.toFixed(1),err:frame.err?String(frame.err.stack).slice(0,300):0})'));await J('(()=>{updateCamera=__uc;return 1;})()');}
