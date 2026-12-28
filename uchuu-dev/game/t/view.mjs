// スマホと PC の見え方を、場面ごとに 1 枚ずつ撮る（画面の縦横、画角、カメラの寄りを変えたとき）
// ST=walk,zoom,fpv,tank,scout,apc,mlrs,mg　BW・BH で画面の大きさ（390×844 で縦向き、1280×720 で PC の形）　PAGE=前の版.html　HUD=1 でボタンも写す　N=5 で、撃ちながら 1 コマずつ続けて撮る（T0=.3 撃ち始めてから撮るまで）
import {J,init,step,gun,look,foes} from './alib.mjs';import fs from 'fs';const {p}=X,SH=process.env.SH||'/tmp/sh/view/',O=process.env.O||'v',Y=+(process.env.YAW||0),PT=+(process.env.PT||-.03);fs.mkdirSync(SH,{recursive:true});
await init();await p.addStyleTag({content:process.env.HUD?'#banner,#toast{opacity:0!important}':'.hud,#hud,#touchUI,#vignette{display:none!important}'});await look(Y,PT);await gun(process.env.W||'HR0');await step(3);
if((process.env.ST||'').match(/tank|scout|apc|mlrs|mg/))for(let i=0;i<40&&await J('VTanks.size')<4;i++){await step(1);await X.S(700);}await X.S(900);await step(70);await foes('ant',5,38,6);await step(2);
for(const k of (process.env.ST||'walk,zoom').split(',')){
 if(k==='zoom')await J('(()=>{G.zoom=true;return 1;})()');if(k==='fpv')await J('(()=>{fpvToggle();return 1;})()');
 const vk={tank:'tank',mg:'tank',scout:'scout',apc:'apc',mlrs:'mlrs'}[k];if(vk){await J(`(()=>{const t=VEH.list.find(q=>q.kind==='${vk}'),s=VKD['${vk}'].hw+1.2;P.pos.set(t.pos.x+Math.cos(t.yaw)*s,t.pos.y,t.pos.z-Math.sin(t.yaw)*s);P.vel.set(0,0,0);return 1;})()`);await step(3);await J('(()=>{vehToggle();return 1;})()');await step(3);if(k==='mg')await J('(()=>{swap();return 1;})()');}
 await look(Y,PT);await step(60);await look(Y,PT);const N=+(process.env.N||0);if(N){await J('(()=>{input.fire=true;return 1;})()');await step(Math.round(+(process.env.T0||.3)*60));}
 for(let i=0;i<Math.max(1,N);i++){await J('(()=>{window.__draw=true;frame(lastT+16.7);return 1;})()');await p.screenshot({path:`${SH}${O}_${k}${N?'_'+String(i).padStart(2,'0'):''}.jpg`,type:'jpeg',quality:92,timeout:120000});}if(N)await J('(()=>{input.fire=false;return 1;})()');
 console.log(k,await J('[camera.aspect.toFixed(2),camera.fov.toFixed(1),camOff.dist.toFixed(1),(camera.position.y-P.pos.y).toFixed(1),VEH.cur?VEH.cur.kind:"-"].join(" ")'));
 if(k==='zoom')await J('(()=>{G.zoom=false;return 1;})()');if(k==='fpv')await J('(()=>{fpvToggle();return 1;})()');if(vk){await J('(()=>{vehToggle();return 1;})()');await step(5);}}
