// 曳光弾の連続写真（VR）：1 コマずつ進めて撮る。GN=HR0,VC0　N=5　T0=.35　EV=1　ML=地図
import {J,vready,vinit,vloop,vstep,vdraw,vshot,trig,aim,foes,clearFoes} from './vlib.mjs';const {ev,S,errs}=X;
const L=(process.env.GN||'HR0').split(','),O=process.env.O||'v',N=+(process.env.N||5),T0=+(process.env.T0||.35),EV=+(process.env.EV||1),PT=+(process.env.PT||-.02);
const g2=L.length>1?L.slice(0,2):[L[0],'BS0'];
await J(`(()=>{for(const i of ${JSON.stringify(L.concat(g2))})if(!save.owned.includes(i))save.owned.push(i);save.loadout=${JSON.stringify(g2)};return 1;})()`);
const t0=Date.now();await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));await vready();console.log('読み込み',Date.now()-t0);
await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;P.invuln=1e9;G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs){n.hp=1e9;${process.env.NONPC?'n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);':''}}return 1;})()`);await clearFoes();if(process.env.POS)await J(`(()=>{P.pos.set(${process.env.POS});return 1;})()`);if(process.env.YAW)await J(`(()=>{VR.yaw+=${process.env.YAW}-P.yaw;return 1;})()`);await vinit();
for(const id of L){await J(`(()=>{const i='${id}';W.slots[0]=i;W.st[0]=wstat(i);W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;W.cur=0;W.fireCd=0;ARM.ld=0;showWeaponModel(W.st[0]);return 1;})()`);await aim(PT,+(process.env.AY||0));await vstep(10);await vdraw(1);await S(1500);await vstep(40);if(process.env.NF!=='0')await foes(process.env.FO||'ant',+(process.env.NF||5),+(process.env.FD||40));await J('(()=>{for(const e of enemies)e.hp=e.maxhp=1e6;return 1;})()');await vstep(4);
 await trig(1);await vstep(T0*60);for(let i=0;i<N;i++){if(EV>1)await vstep(EV-1);await vshotf(`${O}_${id}_${String(i).padStart(2,'0')}`);}await trig(0);console.log(id,await J('JSON.stringify([+G.time.toFixed(2),W.ammo,SNIPES.length,enemies.length,frame.err?String(frame.err.stack).slice(0,300):0])'));await clearFoes();await J('(()=>{SNIPES.length=0;tracers.length=0;return 1;})()');await vstep(30);}
// 1 コマ（1/60 秒）だけ進めて、そのコマを撮る
async function vshotf(n){await J('(()=>{window.XVF=1;return 1;})()');await vshot(n);}
