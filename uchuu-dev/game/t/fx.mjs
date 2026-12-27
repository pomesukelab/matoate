// 煙・火・粉じんの見え方を、1 つずつ時間を止めて撮る
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,shot,p,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.M||1));await waitPlay();await S(800);
console.log(await ev(()=>{const v=__vr;for(const e of v.enemies)e.pos.x+=400;v.P.maxhp=v.P.hp=999999;v.VRS.help=false;return JSON.stringify([v.REALU.fxA,v.REALU.fxS,v.REALU.fxL,v.VLU&&Object.fromEntries(Object.entries(v.VLU).filter(([k])=>/Ex|Gr|SunC|Sky|Gnd/.test(k)))]);}));
await ev(()=>{const v=__vr,V=v.P.pos.constructor;const f=y=>new V(v.P.pos.x-Math.sin(v.VR.yaw)*y,1,v.P.pos.z-Math.cos(v.VR.yaw)*y);window.PT=f;});
const K=(process.env.K||'soot,dust,boom').split(',');
for(const k of K){await ev(k=>{const v=__vr;v.SMOKE.list.length=v.FIRE.list.length=v.GLOW.list.length=0;const p=PT(22);if(k==='boom')v.boomFX(p,9);else for(let i=0;i<24;i++)v.addFX(v.SMOKE,p.x+(Math.random()-.5)*6,1+Math.random()*4,p.z+(Math.random()-.5)*6,0,1,0,4,9,4,k);},k);
 let n=0;for(const w of (process.env.T||'150,500,1200,2500').split(',').map(Number)){await S(w);await shot('x_'+k+(n++));}console.log(k,(await st()).t);}
