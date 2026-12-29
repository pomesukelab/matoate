// 二人プレイの炎：撃った側が燃やした地面で、敵が（ホストの計算で）焼けるか、相方の画面にも炎が出るか、インフェルノの火の海の広さがそろうか（part_fire.js を変えたとき）
//   HOST=ph DRAW=none node coop.mjs ./yakenet.mjs（HOST=ph なしも）。PAGE2=前の版.html で前の版の相手。最後が「全部 OK」なら通過
import {go,calm} from './go.mjs';process.env.SEED??='1';const {A,B,S}=C,J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);let ng=0;const ok=(b,n,v)=>{if(!b)ng++;console.log(b?'OK':'NG',n,v===undefined?'':v);},ph=process.env.HOST==='ph';
await go(1);await calm();for(const p of [A,B])await J(p,'(()=>{P.invuln=1e9;P.maxhp=P.hp=1e6;for(const n of npcs)n.fireCd=1e9;return 1;})()');
await J(A,'(()=>{if(VR.on)VR.yaw+=Math.PI-P.yaw;P.yaw=Math.PI;P.pos.set(-4,0,-4);P.vel.set(0,0,0);return 1;})()');await J(B,'(()=>{P.yaw=Math.PI;P.pos.set(4,0,-4);P.vel.set(0,0,0);return 1;})()');await S(800);
for(const p of [A,B])await J(p,'(()=>{for(const q of props){const c=propPos(q);if(q.body&&Math.abs(c.x)<18&&c.z<8&&c.z>-56){q.body.position.y=-300;q.body.sleep();}}return 1;})()');
const N=[A,B],nm=[ph?'部屋を作った側（スマホ）':'Quest','スマホ'],FGN=p=>J(p,'typeof FG==="undefined"?-1:FG.list.filter(f=>!f.k&&!f.e).length'),until=async(p,t)=>{const a=await J(p,'G.time'),q=Date.now();while(await J(p,'G.time')-a<t&&Date.now()-q<60000)await S(100);};
const fire=(i,v)=>i||ph?J(N[i],`(()=>{input.fire=${!!v};return 1;})()`):A.evaluate(v=>dev.controllers.right.updateButtonValue('trigger',v),v?1:0);
const aim=(i,a)=>i||ph?J(N[i],`(()=>{P.yaw=Math.PI;P.pitch=${a};return 1;})()`):A.evaluate(a=>{const c=dev.controllers.right,v=__vr.VR,q=new v.hq.constructor().setFromEuler(new v.rig.rotation.constructor(a,0,0,'YXZ'));dev.quaternion.set(0,0,0,1);c.position.set(.2,1.15,-.35);c.quaternion.set(q.x,q.y,q.z,q.w);},a);
const hold=(p,k)=>J(p,`(()=>{if(!save.owned.includes('${k}'))save.owned.push('${k}');W.slots[0]='${k}';W.st[0]=wstat('${k}');W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;W.fireCd=0;W.cur=0;showWeaponModel(W.st[0]);return 1;})()`);
const ant=(x,z)=>J(A,`(()=>{for(const e of enemies)if(!e.dead)e.dead=true;const e=spawnEnemy('ant',${x},${z});e.hp=e.maxhp=1e6;clearInterval(window.YT);window.YE=e;window.YT=setInterval(()=>{e.pos.x=${x};e.pos.z=${z};e.vel.set(0,Math.min(0,e.vel.y),0);e.stag=1;},8);return 1;})()`);
const antOff=()=>J(A,'(()=>{clearInterval(YT);YE.dead=true;return 1;})()');
for(const p of N)await J(p,'(()=>{if(typeof fgLoad==="function")fgLoad();return 1;})()');await S(2500);
for(const i of [1,0]){const p=N[i],q=N[1-i];if(await FGN(p)<0){console.log('前の版なので、撃つ側にしない',nm[i]);continue;}
 await hold(p,'FL0');await aim(i,-.22);await S(700);await fire(i,1);await until(p,1);await fire(i,0);await S(250);const m=await FGN(q);
 const b=JSON.parse(await J(p,'(()=>{let b=null;for(const f of FG.list)if(f.hd>0&&(!b||f.t>b.t))b=f;return JSON.stringify(b&&[b.x,b.z,b.t]);})()'));ok(!!b,nm[i]+'が地面を燃やした',JSON.stringify(b&&b.map(v=>+v.toFixed(1))));if(m>=0)ok(m>0,'相方の画面にも、燃える地面が出る',m);if(!b)continue;
 await ant(b[0],b[1]);const h=await J(A,'YE.hp');await until(A,.9);const d=Math.round(h-await J(A,'YE.hp')),bu=await J(i?B:A,'enemies.some(e=>!e.dead&&e.burnT>0)');ok(d>8&&d<120,'燃えた地面のアリが焼ける（ホストの敵の傷）',d);ok(bu,'撃った側の画面で、アリが燃えている');await antOff();await until(A,4.5);}
for(const i of [1,0]){const p=N[i],q=N[1-i];if(await FGN(p)<0)continue;for(const r of N)await J(r,'(()=>{armClear();return 1;})()');await hold(p,'NP0');await aim(i,-.12);await S(700);await fire(i,1);await S(300);await fire(i,0);await until(p,1.6);const a=await J(p,'ARM.zones.length?ARM.zones[0].R:0'),b=await J(q,'ARM.zones.length?ARM.zones[0].R:0');ok(a===10&&b===10,nm[i]+'のインフェルノ：火の海の半径が、二人の画面でそろう',a+' / '+b);await until(p,1);}
const er=[await J(A,'frame.err?String(frame.err.stack).slice(0,300):""'),await J(B,'frame.err?String(frame.err.stack).slice(0,300):""')];ok(!er[0]&&!er[1],'エラーなし',er.join(' '));
console.log(ng?`NG ${ng} 件`:'全部 OK','エラー',A.errs.slice(0,3),B.errs.slice(0,3));
