import {J,vready,vinit,vstep,vshot,aim,foes,clearFoes} from './vlib.mjs';const {ev}=X;
await ev(m=>{__vr.VRstart(m);},1);await vready();
await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs){n.hp=1e9;n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);}return 1;})()`);await clearFoes();await vinit();await aim(0,0);await vstep(10);
for(const d of [40,70,100,130]){await clearFoes();await foes('beetle',1,d);await J('(()=>{const e=enemies[0];e.hp=e.maxhp=1e9;e.spd=0;e.cd=1e9;return 1;})()');await vstep(6);
 const pt=await J(`(()=>{const e=enemies[0];e.vel.set(0,0,0);enemySpheres(e,sphBuf);const c=sphBuf[0].c;return Math.atan2(c.y-P.pos.y-1.15,Math.hypot(c.x-P.pos.x,c.z-P.pos.z)-.35);})()`);await aim(pt,0);await vstep(4);
 console.log('敵まで',d,await J(`JSON.stringify({w:W.st[W.cur].name,range:W.st[W.cur].range,rd:+VR.rd.toFixed(1),col:VRdot.material.color.getHexString(),vis:VRdot.visible,k:rayWorld(_vo,VR.aim,.2,320).kind})`));}
