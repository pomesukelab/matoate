// 作戦を始めて、両目の絵と描く量・エラーを見る。M=作戦 NV=向きの数 POS=x,z HD=頭の高さ
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
const m=+(process.env.M||1),nv=+(process.env.NV||2);const t0=Date.now();
await ev(m=>{__vr.VRstart(m);},m);await waitPlay();console.log('開始まで',((Date.now()-t0)/1000).toFixed(1),await ev(()=>__vr.MAPTYPE),JSON.stringify(await ev(()=>__vr.VTM)));await ev(()=>{for(const e of __vr.enemies)e.hp=.01;});
if(process.env.POS){const q=process.env.POS.split(',').map(Number);await ev(q=>{const P=__vr.P;P.pos.x=q[0];P.pos.z=q[1];if(q[2]!==undefined)P.pos.y=q[2];},q);}
await S(+(process.env.WT||4000));const pi=+(process.env.PI||0);
for(let k=0;k<nv;k++){const y=k*6.283/nv+(+(process.env.Y0||0));await ev(([y,p])=>{const cy=Math.cos(y/2),sy=Math.sin(y/2),cp=Math.cos(p/2),sp=Math.sin(p/2);dev.quaternion.set(cy*sp,sy*cp,-sy*sp,cy*cp);if(window.__noGun)return;},[y,pi]);await S(2200);await l('向き'+k);await shot((process.env.N||'z')+k);}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,8).join('\n---\n').slice(0,6000));errs.length=0;
