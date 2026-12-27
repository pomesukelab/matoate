// 機銃を撃っている瞬間の絵（走りながら）
import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},1);await waitPlay();
await ev(()=>{const v=__vr,t=v.VEH.list[0];v.VRS.help=false;for(const e of v.enemies)e.pos.x+=600;v.P.maxhp=v.P.hp=1e6;v.P.pos.set(t.pos.x-4,t.pos.y,t.pos.z);});await S(1200);await btn('left','x-button',300);await S(1500);await btn('right','b-button',300);
await ev(()=>{const v=__vr,Q=v.VR.hq.constructor,E=v.VR.rig.rotation.constructor,y=Math.PI+v.VEH.cur.yaw-v.VR.yaw,V=v.P.pos.constructor,q=new Q().setFromEuler(new E(-.20,y,0,'YXZ')),q1=new Q().setFromEuler(new E(-.10,y+.12,0,'YXZ')),qy=new Q().setFromEuler(new E(0,y,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);for(const [c,s] of [['right',1],['left',-1]]){const o=new V(.16*s,-.40,-.30).applyQuaternion(qy);dev.controllers[c].position.set(dev.position.x+o.x,dev.position.y+o.y,dev.position.z+o.z);dev.controllers[c].quaternion.set(q1.x,q1.y,q1.z,q1.w);}
 const P=v.P.pos,a=v.VEH.cur.yaw;for(const [t,r,b] of [['ant',24,.10],['ant',30,.28],['spider',34,-.12],['ant',42,.02],['acid',46,.2]]){const e=v.spawnEnemy(t,P.x+Math.sin(a+b)*r,P.z+Math.cos(a+b)*r);if(e){e.yaw=a+Math.PI;e.hp*=8;}}});await S(2500);
await ev(()=>{dev.controllers.left.updateAxes('thumbstick',0,-1);dev.controllers.right.updateButtonValue('trigger',1);});
for(let i=0;i<4;i++){await S(700);await shot('mf'+i);console.log(await ev(()=>JSON.stringify({am:__vr.VEH.cur.mgA,sp:+__vr.VEH.cur.spd.toFixed(1),sh:__vr.VS.L.length})));}
await ev(()=>{dev.controllers.right.updateButtonValue('trigger',0);});console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
