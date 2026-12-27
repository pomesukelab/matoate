// 作戦室（格納庫）の見え方：4 方向と、板を消したところ
import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;await S(4000);console.log(await ev(()=>JSON.stringify([__vr.HG.ok,__vr.HG.tk.length,__vr.HG.yaw,__vr.VR.cal])));await shot('h0');
await ev(()=>{__vr.VRS.help=false;});let i=1;for(const [y,p] of [[.75,-.03],[-.85,-.05],[0,-.75],[3.1,-.03],[0,.45]]){await ev(([y,p])=>{const a=Math.sin(y/2),b=Math.cos(y/2),c=Math.sin(p/2),f=Math.cos(p/2);dev.quaternion.set(b*c,a*f,-a*c,b*f);},[y,p]);await S(1200);await shot('h'+i++);}
console.log((await st()).calls,(await st()).tris,[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')&&!e.includes('404')).slice(0,3));
