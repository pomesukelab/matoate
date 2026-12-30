// VR で、戦車の履帯と足まわりを、そばに立って近くから見る（スマホは ritai.mjs）。車両だけを動かし、自分は立ったまま
//   SEED=7 W=1600 H=900 ML=1 node test2.mjs ./ritaiv.mjs　M=2 で、少しずつ動かして 2 枚　O=名前の頭
import {J,vready,vinit,vstep,vshot,clearFoes} from './vlib.mjs';const {ev,errs,p}=X,E=process.env,O=E.O||'rv';
await ev(m=>{__vr.VRstart(m);},+(E.ML||1));await vready();await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs){n.hp=1e9;n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);}return 1;})()`);await clearFoes();await vinit();for(let i=0;i<60&&await J('VTanks.size')<4;i++)await vstep(10);
const Q=E.POS?`[${E.POS}]`:'[RW/2-2,BS+4]';
for(const [n,f,s,yaw,pit] of [['a',4.6,3.4,2.45,-.42],['b',.6,3.3,1.571,-.34],['c',-5.2,2.6,.62,-.42]])for(let m=0;m<+(E.M||1);m++){
 await J(`(()=>{const v=window.LV=VEH.list.find(q=>q.kind==='${E.K||'tank'}'),Q=${Q};VEH.list.forEach((o,i)=>{if(o!==v)o.pos.set(-60+i*12,0,-120);});v.pos.set(Q[0],floorAt(Q[0],Q[1]),Q[1]);v.yaw=v.turYaw=0;v.spd=0;const T=VTanks.get(v);if(T&&T.tr!==undefined&&${m}){}P.pos.set(v.pos.x+${s},v.pos.y,v.pos.z+${f});P.vel.set(0,0,0);return 1;})()`);
 const y=await J('VR.yaw');await p.evaluate(([a,b])=>{const v=__vr,Qc=v.VR.hq.constructor,Eu=v.VR.rig.rotation.constructor,q=new Qc().setFromEuler(new Eu(a,b,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);dev.controllers.right.position.set(.3,.3,.4);dev.controllers.left.position.set(-.3,.3,.4);},[pit,yaw-y]);await vstep(12);await vshot(`${O}_${n}${m||''}`);}
console.log(await J('frame.err?String(frame.err.stack).slice(0,300):"ok"'),[...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3).join('\n'));
