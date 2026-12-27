// 足元の見え方。M=作戦 PITCH=下向き YAWS=向き
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
for(const m of (process.env.ML||'1').split(',').map(Number)){await ev(m=>{__vr.VRstart(m);},m);await waitPlay();await ev(()=>{const v=__vr;for(const e of v.enemies)e.pos.x+=400;v.P.maxhp=v.P.hp=999999;});await S(1500);console.log(m,await ev(()=>JSON.stringify(__vr.VTM)));
 let i=0;for(const [y,pt,dx,dz] of JSON.parse(process.env.V||'[[0.785,-0.6,0,0],[0.785,-0.25,14,0],[0.785,-0.6,28,28]]')){await ev(([y,pt,dx,dz])=>{const a=Math.sin(y/2),b=Math.cos(y/2),c=Math.sin(pt/2),f=Math.cos(pt/2);dev.quaternion.set(b*c,a*f,-a*c,b*f);const v=__vr;v.P.pos.x=10+dx;v.P.pos.z=10+dz;},[y,pt,dx,dz]);await S(1500);await shot(`gd${m}_${i++}`);}}
