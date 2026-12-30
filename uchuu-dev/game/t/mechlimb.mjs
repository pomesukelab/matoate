// 歩行兵器の、ちぎれた手足が、柱のように立ったままや、宙に浮いたままで固まらないか（手足の動き、物理計算、街に置く物を変えたとき）
//   NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./mechlimb.mjs（約 40 秒。ML=22 で港、N=20 で倒す数）。固まった物が 4% 以下なら通過（壁や車に寄りかかって立つ物は、少し残る）
import {J,init,step} from './alib.mjs';const N=+(process.env.N||20);await init();
await J(`(()=>{for(const n of npcs){n.fireCd=1e9;n.alive=false;n.pos.set(0,-60,0);}dropFrom=()=>{};updateWaves=()=>{};G.pending=[];for(const e of enemies)if(e.body)PHYS.remove(e.body);enemies.length=0;P.invuln=1e9;return 1;})()`);await step(5);
let all=0,bad=0;for(let r=0;r<N;r++){const L=JSON.parse(await J(`(()=>{const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),D=${18+r%5*8},s=${((r*7)%11-5)*2.2},x=P.pos.x+fx*D-fz*s,z=P.pos.z+fz*D+fx*s,e=spawnEnemy('robot',x,z);e.pos.set(x,groundY(x,z),z);e.yaw=P.yaw+${3.14+r%4*1.57};e.cd=e.cd2=1e9;for(let i=0;i<20;i++)STEP(1);hurtEnemy(e,1e9,new V3(fx,0,fz),4);
  for(let i=0;i<76;i++)STEP(1);const L=MCH.lb.slice();for(let i=0;i<480;i++)STEP(1);const a=L.map(o=>o.p.clone());for(let i=0;i<20;i++)STEP(1);
  const o=L.map((o,i)=>{const h=MCH.lg[o.k].userData.h,l=h[1]>h[2]?1:2,u=Math.abs(new V3(0,l===1?1:0,l===2?1:0).applyQuaternion(o.q).y),v=o.vel.length();return [['左腕','右腕','左脚','右脚'][o.k]||o.k,+u.toFixed(2),+v.toFixed(2),+o.p.distanceTo(a[i]).toFixed(2),o.up||0,o.b?o.b.sleepState:-1,Math.round(o.p.x),Math.round(o.p.z),+(o.p.y-floorAt(o.p.x,o.p.z)).toFixed(1)];});
  if(e.body)PHYS.remove(e.body);enemies.length=0;mchClear();for(let i=0;i<3;i++)STEP(1);return JSON.stringify(o);})()`));
 for(const q of L){all++;const s=q[1]>.72,f=q[2]>1.5&&q[3]<.05;if(s||f){bad++;console.log('  ',r+1+' 体目',q[0],s?'立ったまま（'+q[1]+'）':'','速さ '+q[2],f?'なのに動いていない':'','押した回数 '+q[4],'場所 '+q[6]+','+q[7],'高さ '+q[8]);}}}
console.log('手足',all,'本　固まった物',bad,'本',all>=N*3&&bad<=Math.ceil(all*.04)?'OK':'NG');
