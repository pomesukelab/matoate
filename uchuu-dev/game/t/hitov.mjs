// VR で、隊員の姿を近くから撮る（人の形や絵、VR の光を変えたとき）
//   W=960 H=700 SEED=7 node test2.mjs ./hitov.mjs   FD=.9,2.4（隊員までの距離）　I=0,1,2,3（佐伯・マルコ・東・リン）　ML=地図（23 で夜）　A=.35（顔の向き）　SH=絵の置き場所
import {J,vready,vinit,vstep,vshot,aim,clearFoes} from './vlib.mjs';const {ev}=X,E=process.env;
await ev(m=>{__vr.VRstart(m);},+(E.ML||7));await vready();
await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;G.pending=[{type:'ant',n:1,t:99999}];return 1;})()`);await clearFoes();await vinit();await aim(-.9,.9);await vstep(20);
for(const i of (E.I||'0,1,2,3').split(',').map(Number)){
  for(const d of (E.FD||'.9,2.4').split(',').map(Number)){
    await J(`(()=>{NPCCMD.hold=true;npcs.forEach((n,j)=>{const a=P.yaw,f=[Math.sin(a),Math.cos(a)],k=j===${i};const x=P.pos.x+f[0]*(k?${d}:-9-j)+(k?0:f[1]*3*j),z=P.pos.z+f[1]*(k?${d}:-9-j)-(k?0:f[0]*3*j);n.pos.set(x,groundY(x,z),z);n.hold=n.pos.clone();n.vel.set(0,0,0);n.yaw=a+Math.PI+${+(E.A||.35)};n.fireCd=1e9;n.wait=false;});return 1;})()`);
    await vstep(6);await vshot(`${E.O||'hitov'}_${i}_${d}`);}
  console.log(i,await J(`JSON.stringify([npcs[${i}].m.T.sk.body.geometry.index.count/3,npcs[${i}].m.T.sk.gear.geometry.index.count/3,frame.err?String(frame.err.stack).slice(0,300):0])`));}
