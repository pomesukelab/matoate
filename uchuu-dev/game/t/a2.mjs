// 支援要請を 1 つずつ撮る：W=KS0,GS0（呼んでからの秒は TT。視点の上下は PV。HUD=1 で画面の表示も入れる。人に見せる絵は DSF=2）
import {J,init,step,shot,gun,look,foes,st} from './alib.mjs';
const L=(process.env.W||'BK0').split(','),out=process.env.O||'a2',FO=process.env.FO||'ant',NF=+(process.env.NF??7),FD=+(process.env.FD||52),Y=+(process.env.YAW||0);
const TT={KB:[1.2,2.9,3.3,4,5,6],BK:[1.6,4.4,5.25,5.6,6,6.6],KS:[1.5,2.75,2.95,3.2,3.45,3.9],GS:[1.6,3.3,3.75,3.95,5.2,7.5],MS:[3,5.2,5.7,6.1,6.6,8],EL:[.9,1.9,2.3,3.5,5,7.4]},PV={KB:.06,BK:.2,KS:.2,GS:.3,MS:.16,EL:.12};
await init();if(!process.env.HUD)await X.p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette,#armor,#weapon{display:none!important}'});if(process.env.POS)await J(`(()=>{P.pos.set(${process.env.POS});return 1;})()`);
for(const id of L){const k=id.replace(/\d+/,''),call='GSMSEL'.includes(k);await look(Y,.02);console.log(await gun(id));await step(4);await X.S(700);await step(2);await foes(FO,NF,FD,7);await step(2);await look(Y,+(process.env.PT||(call?-.09:-.04)));await step(3);await J('(()=>{input.fire=true;return 1;})()');await step(2);await J('(()=>{input.fire=false;return 1;})()');
 for(let i=0;i<200&&!(await J('AIR.on.length+AIR.gun.length'));i++)await step(1);console.log('呼んだ所',await J('JSON.stringify([...AIR.on,...AIR.gun].map(S=>[S.k||"gs",S.x,S.y,S.z].map(v=>v.toFixed?+v.toFixed(1):v)))'));
 let t=0,n=0;const T=process.env.T?process.env.T.split(',').map(Number):TT[k];await look(Y+(+(process.env.DY||0)),+(process.env.PI??PV[k]));for(const q of T){await step(Math.max(1,Math.round((q-t)*60)));t=q;await shot(`${out}_${id}_${n++}`);if(n===1)await X.S(500);}
 console.log(await st());await J('(()=>{for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];airClear();W.reloadT[0]=0;return 1;})()');await step(3);}
