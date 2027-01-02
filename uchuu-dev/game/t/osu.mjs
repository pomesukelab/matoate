// 倒れた敵（死がい）を、武器で押せるか。武器ごとに、どれだけ動くかを測る（放射器などの武器、死がいの物理計算を変えたとき）
// NODRAW=1 LAZY=1 SEED=7 ML=1 node soloph_run.mjs ./osu.mjs
// W=FL0,FZ0（武器）　T=ant,beetle（敵）　FD=10（距離）　SEC=2（撃ち続ける秒）　LOG=1 で途中の数字　PAGE=前の版.html で前の版
import {J,init,step,gun} from './alib.mjs';import {AT_J,PREP} from './osulib.mjs';
const E=process.env,FD=+(E.FD||10),SEC=+(E.SEC||2),WS=(E.W||'HR0,HN0,BS0,LS0,DB0,XR0,LZ0,LG0,FL0,FZ0').split(','),TS=(E.T||'ant').split(',');
await init();
const AT=JSON.parse(await J(AT_J));console.log('場所',AT&&AT.join(' '));await J(PREP(AT));
for(const w of WS){await gun(w);await step(20);await X.S(200);for(const T of TS){const r=JSON.parse(await J(`(()=>{const f=[Math.sin(${AT[2]}),Math.cos(${AT[2]})];P.pos.set(${AT[0]},groundY(${AT[0]},${AT[1]}),${AT[1]});P.vel.set(0,0,0);PUT('${T}',1,${FD});const e=TE,b=e.body;W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;W.fireCd=0;
  const x0=b.position.x,y0=b.position.y,z0=b.position.z,L=[];let vm=0,hm=0,wm=0,tm=0;const N=Math.round(${SEC}*60);
  for(let i=0;i<N+150;i++){if(i<N){if(i%6===0)AIM(b.position.x,b.position.y,b.position.z);input.fire=true;if(W.ammo[0]<2)W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;}else input.fire=false;STEP(1);if(!e.body)break;const V=b.velocity,Q=b.angularVelocity,v=Math.hypot(V.x,V.z);if(v>vm)vm=v;if(v>.3)tm=(i+1)/60;hm=Math.max(hm,b.position.y-y0);wm=Math.max(wm,Math.hypot(Q.x,Q.y,Q.z));if(i%30===29){const dx=b.position.x-x0,dz=b.position.z-z0;L.push([+((i+1)/60).toFixed(1),+(dx*f[0]+dz*f[1]).toFixed(1),+(b.position.y-y0).toFixed(1),+v.toFixed(1)]);}}
  input.fire=false;const dx=b.position.x-x0,dz=b.position.z-z0;return JSON.stringify({n:W.st[0].name||WBYID['${w}'].name,f:+(dx*f[0]+dz*f[1]).toFixed(2),s:+(dx*f[1]-dz*f[0]).toFixed(2),vm:+vm.toFixed(1),hm:+hm.toFixed(2),wm:+wm.toFixed(1),tm:+tm.toFixed(1),L});})()`));
 console.log(w,r.n,T,'前へ',r.f,'m 横',r.s,'m 速さ',r.vm,'高さ',r.hm,'回転',r.wm,'止まる',r.tm,'秒',E.LOG?JSON.stringify(r.L):'');}}
console.log(await J('frame.err?String(frame.err.stack).slice(0,300):"誤りなし"'));
