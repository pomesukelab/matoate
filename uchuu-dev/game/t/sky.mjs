// 天気・時刻ごとの見え方。1 作戦 2 方向
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;await ev(()=>{__vr.VRS.help=false;});
for(const m of (process.env.ML||'21,23,24,2').split(',').map(Number)){await ev(m=>{__vr.VRstart(m);},m);await waitPlay();await ev(()=>{const v=__vr;for(const e of v.enemies)e.pos.x+=300;v.P.maxhp=v.P.hp=999999;dev.controllers.right.position.set(.35,.5,.3);dev.controllers.left.position.set(-.35,.5,.3);});await S(1200);
 console.log(m,await ev(()=>{const U=__vr.VLU,f=v=>[v.x,v.y,v.z].map(x=>+x.toFixed(2)).join();return [__vr.MAPTYPE,'sun',f(U.vrSunC),'sky',f(U.vrSkyC),'gnd',f(U.vrGndC),'ex',f(U.vrEx),'fogA',f(U.vrFogA),'night',__vr.REALU.night.x].join(' ');}));
 let i=0;for(const [y,pt] of JSON.parse(process.env.V||'[[0.785,-0.05],[-0.2,0.12]]')){await ev(([y,pt])=>{const a=Math.sin(y/2),b=Math.cos(y/2),c=Math.sin(pt/2),f=Math.cos(pt/2);dev.quaternion.set(b*c,a*f,-a*c,b*f);},[y,pt]);await S(1800);await shot(`sk${m}_${i++}`);}
 const E=[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED'));if(E.length)console.log('エラー',E.slice(0,3).join('\n').slice(0,900));errs.length=0;}
