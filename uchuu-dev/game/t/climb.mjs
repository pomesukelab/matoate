// 階段を最後まで歩けるか、全部の階段で確かめる（描画なしで計算だけ進める）
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
for(const m of (process.env.ML||'1').split(',').map(Number)){await ev(m=>__vr.VRstart(m),m);await waitPlay();await S(500);
const r=await ev(()=>{const v=__vr,P=v.P,out=[];for(const e of v.enemies)e.hp=.01;let ok=0;for(const st of v.VST.list){const p=st.path;P.pos.copy(p[0]);P.vel.set(0,0,0);P.onGround=true;P.downT=0;P.rollT=0;let k=1,t=0,stuck=0,last=1e9,mx=0,fell=false;
   while(k<p.length&&t<72*90){const w=p[k],dx=w.x-P.pos.x,dz=w.z-P.pos.z,d=Math.hypot(dx,dz);if(d<.30){k++;continue;}P.yaw=Math.atan2(dx,dz);v.joy.vx=0;v.joy.vy=-Math.min(1,.35+d);v.updatePlayer(1/72);t++;mx=Math.max(mx,P.pos.y);if(P.pos.y<mx-1.2){fell=true;break;}}
   v.joy.vy=0;const top=Math.abs(P.pos.y-st.p.h)<.1&&k===p.length;if(top)ok++;else if(out.length<6)out.push({h:+st.p.h.toFixed(1),n:st.p.n,flip:st.p.flip,ax:st.p.ax,sg:st.p.sg,k,of:p.length,y:+P.pos.y.toFixed(2),t:(t/72).toFixed(1),fell,want:p[Math.min(k,p.length-1)].toArray().map(v=>+v.toFixed(2)),at:P.pos.toArray().map(v=>+v.toFixed(2))});}
   P.pos.set(10,0,10);const D=v.VST.list.map(s=>Math.round(Math.hypot(s.gate.x-10,s.gate.z-10))).sort((a,b)=>a-b).slice(0,8);return {map:v.MAPTYPE,all:v.VST.list.length,ok,D,out};});console.log(m,JSON.stringify(r).slice(0,2600));}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,4).join('\n---\n').slice(0,3000));errs.length=0;
