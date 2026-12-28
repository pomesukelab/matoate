// VR で、車両が走っているところを撮る：席から後ろ、ななめ後ろ、前。走った跡と砂ぼこり（スマホは drive.mjs）
//   K=tank,scout,apc,mlrs（車両）　ML=地図　POS=x,z　YAW＝車体の向き　N＝走る長さ（半秒ずつ）　O=名前の頭　SH=絵の置き場所
import {J,vready,vinit,vstep,vdraw,vshot,clearFoes} from './vlib.mjs';const {ev,S,errs,p}=X,E=process.env,O=E.O||'dv';
await ev(m=>{__vr.VRstart(m);},+(E.ML||9));await vready();await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs){n.hp=1e9;n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);}return 1;})()`);await clearFoes();await vinit();
for(let i=0;i<60&&await J('VTanks.size')<4;i++)await vstep(10);
for(const k of (E.K||'tank').split(',')){
  await J(`(()=>{if(VEH.cur)vehToggle();const v=window.LV=VEH.list.find(q=>q.kind==='${k}'),w=VKD['${k}'].hw+1,Q=${E.POS?`[${E.POS}]`:'GRIDMAP[MAPTYPE]?[RW/2-2,BS+4]:[v.pos.x,v.pos.z]'};VEH.list.forEach((o,i)=>{if(o!==v&&Math.hypot(o.pos.x-Q[0],o.pos.z-Q[1])<60)o.pos.z=Q[1]-90-i*9;});v.pos.set(Q[0],floorAt(Q[0],Q[1]),Q[1]);v.yaw=v.turYaw=${+(E.YAW||0)};v.spd=0;P.pos.set(v.pos.x+Math.cos(v.yaw)*w,v.pos.y,v.pos.z-Math.sin(v.yaw)*w);P.vel.set(0,0,0);return 1;})()`);await vstep(6);await J('(()=>{vehToggle();return 1;})()');await vstep(8);
  await J(`(()=>{window.STK=[0,1];coStick=()=>STK;return 1;})()`);await vdraw(1);
  const look=(pit,yaw)=>p.evaluate(([a,b])=>{const v=__vr,Qc=v.VR.hq.constructor,Eu=v.VR.rig.rotation.constructor,q=new Qc().setFromEuler(new Eu(a,b,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);},[pit,yaw]);
  for(let i=0;i<+(E.N||5);i++)await vstep(30);const y=await J('Math.PI+LV.yaw-VR.yaw');
  await look(-.28,y+Math.PI);await vstep(3);await vshot(`${O}_${k}_back`);await look(-.30,y+2.3);await vstep(3);await vshot(`${O}_${k}_bs`);await look(-.12,y);await vstep(3);await vshot(`${O}_${k}_fwd`);
  console.log(k,await J(`JSON.stringify({速さ:+LV.spd.toFixed(1),枚数:typeof VTK==='undefined'?0:VTK.used,親:typeof VTK==='undefined'?0:VTK.m&&VTK.m.parent===scene,xf:XF.list.length,描画:renderer.info.render.calls,err:frame.err?String(frame.err.stack).slice(0,300):0})`));}
console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3).join('\n'));
