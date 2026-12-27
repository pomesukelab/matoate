// 機銃：左利き・戦車が壊れたとき・乗り直し・計算の時間
import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},+(process.env.ML||2));await waitPlay();
await ev(()=>{const v=__vr,t=v.VEH.list[0];for(const e of v.enemies)e.pos.x+=600;v.P.maxhp=v.P.hp=1e6;v.P.pos.set(t.pos.x-4,t.pos.y,t.pos.z);});await S(1200);await btn('left','x-button',300);await S(1200);await shot('n0');await btn('right','b-button',300);await S(3000);await shot('n1');
const sv=()=>ev(()=>{const v=__vr.VEH.cur;return v?JSON.stringify({mg:!!v.mg,am:v.mgA,rl:+(v.mgR||0).toFixed(2),hp:v.hp|0,js:+__vr.VR.js.toFixed(1),arm:[__vr.FPR.R.g.visible,__vr.FPR.L.g.visible]}):'降りている '+JSON.stringify([__vr.FPR.R.g.visible,__vr.FPR.L.g.visible,__vr.FPR.gun.visible]);});
console.log('機銃',await sv());await btn('left','y-button',300);await S(1500);await shot('n2');console.log('一時停止',await ev(()=>__vr.G.state),await sv());await btn('left','y-button',300);await S(1500);console.log('再開',await ev(()=>__vr.G.state),await sv());
await btn('right','squeeze',300);console.log('満タンでは替えない',await sv());await btn('right','trigger',2500);await btn('right','squeeze',300);await S(300);console.log('途中で替える',await sv());
await ev(()=>{const v=__vr;v.VEH.cur.hp=1;v.explode(v.P.pos.clone().setX(v.P.pos.x+2),9,5000,'test');});await S(2500);await ev(()=>{const v=__vr,t=v.VEH.list[0],a=Math.atan2(t.pos.x-v.P.pos.x,t.pos.z-v.P.pos.z);v.P.pos.set(t.pos.x-Math.sin(a+.5)*9,t.pos.y,t.pos.z-Math.cos(a+.5)*9);const y=Math.PI+Math.atan2(t.pos.x-v.P.pos.x,t.pos.z-v.P.pos.z)-v.VR.yaw;dev.quaternion.set(0,Math.sin(y/2),0,Math.cos(y/2));});await S(5000);console.log('壊れた',await sv(),JSON.stringify(await st()));await shot('n3');
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3).join('\n---\n').slice(0,2000));
