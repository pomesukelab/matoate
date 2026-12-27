// 隊員を近くから見る
import {l,waitPlay} from './lib.mjs';const {ev,S,st,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await waitPlay();await S(1500);await ev(()=>{__vr.VRS.help=false;for(const e of __vr.enemies)e.pos.x+=500;});
for(let k=0;k<4;k++){const r=await ev(k=>{const v=__vr,n=v.npcs[k%v.npcs.length],q=n.m&&n.m.root;if(!q)return null;const p=q.position,a=q.rotation.y+(k<2?0:Math.PI*.7),D=k%2?1.3:1.9;window.HOLD&&clearInterval(HOLD);window.HOLD=setInterval(()=>{const p=q.position;v.P.pos.set(p.x+Math.sin(a)*D,p.y,p.z+Math.cos(a)*D);const y=Math.atan2(Math.sin(a),Math.cos(a))-v.VR.yaw;dev.quaternion.set(-.06*Math.cos(y/2),Math.sin(y/2),.06*Math.sin(y/2),Math.cos(y/2));},30);return [n.name,p.x,p.z];},k);await S(1600);await shot('n'+k);console.log(k,JSON.stringify(r));}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
