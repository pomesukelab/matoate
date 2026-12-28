// VR で、敵に当たったときのしぶきとしみを撮る（弾は使わず、敵のまん中に HT コマおきに当てる）。スマホと PC は spl.mjs
//   FO=ant,drone（敵）　FD=8（距離）　HN=14（量）　TS=.3,.36,.42（撮る時刻）　KILL=1 でたおす　RIC=1 ではね返り　ML=地図　SH=絵の置き場所　O=名前の頭
import {J,vready,vinit,vstep,vshot,aim,foes,clearFoes} from './vlib.mjs';const {ev}=X,E=process.env,O=E.O||'sv',FD=+(E.FD||8),TS=(E.TS||'.3,.36,.42').split(',').map(Number),HT=+(E.HT||6),HN=+(E.HN||14);
await ev(m=>{__vr.VRstart(m);},+(E.ML||1));await vready();
await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs){n.hp=1e9;n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);}return 1;})()`);await clearFoes();await vinit();
await aim(-.9,.9);await vstep(20);
for(const F of (E.FO||'ant').split(',')){
  await clearFoes();await foes(F,1,FD);await J('(()=>{sbClear();for(const e of enemies)e.hp=e.maxhp=1e6;return 1;})()');await vstep(3);let t=0,k=0;
  for(let i=0;i<TS.length;i++){for(;t<Math.round(TS[i]*60);t++){
      if(E.KILL?t===0:t%HT===0)await J(`(()=>{const e=enemies[0];if(!e)return 0;const q=enemySpheres(e,sphBuf),g=sphBuf[Math.floor(sbR()*q)].c,o=new V3(P.pos.x,P.pos.y+1.6,P.pos.z),d=new V3(g.x+(sbR()-.5)*.6*e.s,g.y+(sbR()-.5)*.5*e.s,g.z+(sbR()-.5)*.6*e.s).sub(o).normalize(),h=rayWorld(o,d,.3,200),p=o.clone().addScaledVector(d,h.t);if(h.kind!=='enemy')return 0;${E.KILL?'hurtEnemy(e,1e7,d,6)':E.RIC?`sbRic(e,p,d,${+E.RIC})`:`bleed(e,p,d,${HN},false)`};return 1;})()`);
      await vstep(1);}
    await J('window.XVF=1');await vshot(`${O}_${F}_${i}`);}
  console.log(F,await J('JSON.stringify([SB.m.geometry.instanceCount,SB.sm.geometry.instanceCount,frame.err?String(frame.err.stack).slice(0,300):0])'));}
