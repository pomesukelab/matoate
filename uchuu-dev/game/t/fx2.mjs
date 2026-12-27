// 爆発の見え方を、時刻を指定して止めて撮る。D=距離 R=大きさ TT=時刻の一覧 KIND=boom|fall
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,shot,p,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.M||1));await waitPlay();await S(800);
await ev(([D,R,H])=>{const v=__vr;for(const e of v.enemies)e.pos.x+=400;v.P.maxhp=v.P.hp=999999;v.XF.ts=0;const V=v.P.pos.constructor;const yv=v.VR.yaw+.785;dev.quaternion.set(0,Math.sin(.3927),0,Math.cos(.3927));window.MK=()=>{v.XF.list.length=0;v.SMOKE.list.length=v.FIRE.list.length=v.GLOW.list.length=0;v.boomFX(new V(v.P.pos.x-Math.sin(yv)*D,1+H,v.P.pos.z-Math.cos(yv)*D),R);v.GLOW.list.length=0;window.L0=v.XF.list.map(o=>Object.assign({},o));};
 window.SETT=T=>{v.XF.list.length=0;for(const o of L0){const q=Object.assign({},o);let t=T+q.age;if(t>=q.life)continue;q.age=Math.min(0,q.age+T);if(t>0){const n=40,h=t/n;q.age=0;for(let i=0;i<n;i++){const dr=Math.exp(-q.drag*h);q.vx*=dr;q.vz*=dr;q.vy=q.vy*dr+q.rise*h;q.x+=q.vx*h;q.y+=q.vy*h;q.z+=q.vz*h;}q.age=t;}v.XF.list.push(q);}};MK();},[+(process.env.D||24),+(process.env.R||9),+(process.env.HH||0)]);
let i=0;for(const T of (process.env.TT||'.05,.12,.25,.4,.6,.9,1.4,2.2,3.2,4.5').split(',').map(Number)){await ev(T=>SETT(T),T);await S(700);await shot('y_'+i++);}
console.log('数',await ev(()=>__vr.XF.list.length),(await st()).calls);
