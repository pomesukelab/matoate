// 腕の見え方：銃を片手・両手で持つ、左手を休める、機銃
import {l,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,errs}=X;
await ev(m=>{__vr.VRstart(m);},1);await waitPlay();await ev(()=>{const v=__vr;v.VRS.help=false;for(const e of v.enemies)e.pos.x+=600;v.P.maxhp=v.P.hp=1e6;});
const pose=(r,lft,p)=>ev(([r,l,p])=>{const v=__vr,Q=v.VR.hq.constructor,E=v.VR.rig.rotation.constructor,q=new Q().setFromEuler(new E(p,0,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);const D=dev.position,a=dev.controllers.right,b=dev.controllers.left,qr=new Q().setFromEuler(new E(r[3],r[4],0,'YXZ')),ql=new Q().setFromEuler(new E(l[3],l[4],0,'YXZ'));a.position.set(D.x+r[0],D.y+r[1],D.z+r[2]);a.quaternion.set(qr.x,qr.y,qr.z,qr.w);b.position.set(D.x+l[0],D.y+l[1],D.z+l[2]);b.quaternion.set(ql.x,ql.y,ql.z,ql.w);},[r,lft,p]);
await pose([.17,-.30,-.30,0,0],[-.18,-.34,-.32,.1,-.1],-.42);await S(2500);await shot('ar0');
await pose([.13,-.20,-.24,0,.05],[.04,-.22,-.47,0,0],-.25);await ev(()=>dev.controllers.left.updateButtonValue('squeeze',1));await S(3000);await shot('ar1');await ev(()=>dev.controllers.left.updateButtonValue('squeeze',0));
await pose([.13,-.20,-.24,0,.05],[.04,-.22,-.47,0,0],-.02);await ev(()=>dev.controllers.left.updateButtonValue('squeeze',1));await S(2500);await shot('ar2');await ev(()=>dev.controllers.left.updateButtonValue('squeeze',0));
await ev(()=>{const v=__vr,t=v.VEH.list[0];v.P.pos.set(t.pos.x-4,t.pos.y,t.pos.z);});await S(1000);await btn('left','x-button',300);await S(1500);await btn('right','b-button',300);await pose([.16,-.40,-.30,-.05,0],[-.16,-.40,-.30,0,0],-.45);await S(3500);await shot('ar3');
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
