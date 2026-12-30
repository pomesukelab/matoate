// 地下で、火炎系の武器、爆発、しぶき、着弾の粉じんを使ったところを撮る（まわりの明るさと合っているか。地下の光、炎、煙を変えたとき）
// ML=12 AT=0,60/2,90 K=fl,np,boom,mg LAZY=1 node soloph_run.mjs ./chikahi.mjs   AT は「道の番号,始まりからの m」。絵は /tmp/sh/hi_作戦_場所_名前_コマ.jpg。明るさ（画面のまん中の、いちばん明るい 5% と、まん中の値）も出す
import {J,init,step,shot,look,gun,foes} from './alib.mjs';const E=process.env,K=(E.K||'fl,np,boom').split(','),{p}=X;
const D={12:'0,60/1,110/2,90/3,110',13:'0,60/1,150/2,110/3,130',14:'0,60/1,60/2,150/3,120'};
const T={fl:['FL0',-.06,[.5,1.2,2.6],1.9],np:['NP0',-.02,[.75,1.2,2.6,5],.1],db:['DB0',-.04,[.1,.4,1],.1],boom:[null,0,[.12,.4,1,2]],mg:['LS0',-.06,[.3,.9],1.5],rk:['RL0',-.02,[.5,.8,1.6],.1]};
for(const m of (E.ML||'12').split(',').map(Number)){
 await X.ev(m=>__vr.startGame(m),m);for(let i=0;i<80;i++){if(await J(`!!(CAVE&&CAVE.cw&&G.state==='playing'&&stageIdx===${m})`))break;await X.S(250);}await X.S(2500);
 if(!globalThis.__in){globalThis.__in=1;await init();}else await J(`(()=>{renderer.setAnimationLoop(null);enemies=[];G.pending=[];G.bannerT=0;return 1;})()`);
 await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette,#armor,#weapon{display:none!important}'});
 await J(`(()=>{for(const n of npcs){n.m.root.visible=false;if(n.m.sh)n.m.sh.visible=false;}npcs.length=0;dropFrom=()=>{};return 1;})()`);
 for(const [j,a] of (E.AT||D[m]).split('/').entries()){const [l,u]=a.split(',').map(Number);
  for(const k of K){const c=T[k];await J(`(()=>{enemies=[];G.pending=[];armClear();clearFX();const p=cwlAt(${l},${u},0,{}),q=cwlAt(${l},${u+14},0,{});P.pos.set(p.x,groundY(p.x,p.z),p.z);P.vel.set(0,0,0);P.yaw=Math.atan2(q.x-p.x,q.z-p.z);P.pitch=${c[1]};G.zoom=false;input.fire=false;return 1;})()`);
   if(c[0])await gun(c[0]);await step(30);await X.S(500);if(k!=='boom'){await foes(E.FO||'ant',4,16,3);await J(`(()=>{for(const e of enemies){e.hp=e.maxhp=1e6;e.stag=9;}return 1;})()`);}
   if(k==='boom')await J(`(()=>{const p=cwlAt(${l},${u+16},1,{});explode(new V3(p.x,groundY(p.x,p.z)+.5,p.z),8,10,'me');return 1;})()`);else await J('(()=>{input.fire=true;return 1;})()');
   let t=0,on=k!=='boom';for(const [i,q] of c[2].entries()){while(t<q-.03){await step(2);t+=2/60;if(on&&t>=c[3]){on=false;await J('(()=>{input.fire=false;return 1;})()');}await J('(()=>{for(const e of enemies)e.stag=9;return 1;})()');}await J('(()=>{window.__draw=true;frame(lastT+16.667);return 1;})()');t+=1/60;const n=`hi_${m}_${j}_${k}_${i}`;await shot(n);t+=.5/60;}
   await J('(()=>{input.fire=false;return 1;})()');}}
 console.log(m+1,await J('JSON.stringify([FL.list.length,typeof FG!=="undefined"&&FG.n,XF.list.length,frame.err?String(frame.err.stack).slice(0,300):null])'));}
