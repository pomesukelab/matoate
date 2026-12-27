// 全部の地形を順に始めて絵を撮る。ML=作戦番号の一覧（省略時は地形ごとに最初の 1 つ）
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
const all=await ev(()=>{const s={},o=[];__vr.MISSIONS.forEach((m,i)=>{if(!(m.map in s)){s[m.map]=1;o.push(i);}});return o;});
const L=process.env.ML?process.env.ML.split(',').map(Number):all;console.log('作戦',L.join());
for(const m of L){const t0=Date.now();await ev(m=>{__vr.VRstart(m);},m);await waitPlay();const inf=await ev(()=>[__vr.MAPTYPE,JSON.stringify(__vr.VTM)]);await S(1500);
  for(let k=0;k<(+process.env.NV||1);k++){await ev(y=>dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2)),k*2.1);await S(2500);const s=await st();console.log(m,inf[0],((Date.now()-t0)/1000).toFixed(0)+'秒',k===0?inf[1]:'','描画',s.calls,'面',s.tris,'敵',s.al);await shot(`m${m}_${k}`);}
  const E=[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED'));if(E.length)console.log('エラー',E.slice(0,3).join('\n---\n').slice(0,2500));errs.length=0;}
