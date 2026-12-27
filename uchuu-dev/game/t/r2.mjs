// 作戦を始めて、描く回数・面の数・見た目を調べる。MS=作戦番号の一覧
import {l,clk,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
for(const m of (process.env.MS||'0').split(',').map(Number)){
  const t0=Date.now();await ev(m=>{__vr.VRstart(m);},m);await waitPlay();console.log('開始まで',((Date.now()-t0)/1000).toFixed(1),'秒',await ev(()=>__vr.MAPTYPE));
  await ev(()=>{for(const e of __vr.enemies)e.hp=.01;});await S(2500);
  for(let k=0;k<(+process.env.NV||2);k++){await ev(k=>{const y=k*1.57;dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));},k);await S(2500);await l('作戦'+m+' 向き'+k);await shot(`r_${m}_${k}`);}
  console.log(errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,6));errs.length=0;
  await ev(()=>{__vr.toTitle&&__vr.toTitle();});await S(500);
}
