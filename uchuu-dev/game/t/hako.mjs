// 敵が落とす箱（回復、アーマー、武器）の見え方を、決まった距離に並べて撮る（箱の絵、材質、まわりの明るさを変えたとき）
// スマホ：LAZY=1 SEED=7 SAME=1 DSF=2 ML=1 YW=.785 FW=45 node soloph_run.mjs ./hako.mjs  （約 30 秒。ML は作戦の番号より 1 小さい数。UA=pc BW=1280 BH=720 で PC、PAGE=前の版.html O=前 で前の版）
// Quest：SEED=7 W=1200 H=700 ML=1 YW=.785 FW=45 node test2.mjs ./hako.mjs  （約 1 分。左半分が左目）
//   DI=7,14,26 並べる距離（m）、YW=.3 向きを足す、FW=45 その向きへ先に進んでから並べる（車両と隊員を画面から外す）、NEAR=1 で目の前に大きく 3 つ、HUD=1 で操作ボタンも写す
//   V=now,green,akabako や VF=案.json で、絵の案（下の VAR）を同じ所でくらべる。絵は /tmp/sh/
import fs from 'fs';const {ev,S,p}=X,E=process.env,SH=E.SH||'/tmp/sh/',O=E.O||'hako',ML=+(E.ML||1);fs.mkdirSync(SH,{recursive:true});
const J=s=>ev(s=>{const f=__vr.ev_||__vr.evalIn_,r=f(s);return r===undefined?null:r;},s),VRM=await J('QUEST'),L=VRM?await import('./vlib.mjs'):null;
const near=!!E.NEAR,DI=(E.DI||(near?'5':'7,14,26')).split(',').map(Number),F=+(E.FW||0),PT=+(E.PT||-.06),quiet='P.invuln=1e9;updateWaves=()=>{};G.pending=[];for(const e of enemies){e.dead=true;e.deathT=0;e.pos.y=-400;}enemies=[];';
let step;
if(VRM){step=n=>L.vstep(n);await ev(m=>__vr.VRstart(m),ML);await L.vready();await J(`(()=>{VRS.help=false;${quiet}return 1;})()`);await L.vinit();await ev(()=>{dev.controllers.right.position.set(.5,.4,.5);dev.controllers.left.position.set(-.5,.4,.5);});await step(20);}
else{step=n=>J(`STEP_(${n})`);
 await J(`(()=>{window.__go=1;renderer.setAnimationLoop(null);window.R0_=REALX.render;window.DR_=false;REALX.render=function(...a){if(window.DR_)return R0_.apply(REALX,a);};${quiet}window.STEP_=n=>{for(let i=0;i<n;i++)frame(lastT+16.667);};STEP_(20);return 1;})()`);
 for(let i=0;i<60;i++){if(await J("(()=>{STEP_(2);return CAVE||VTanks.size>=VEH.list.length;})()"))break;await S(400);}
 await ev(()=>{const s=document.createElement('style');s.textContent='body.hakoH>*:not(canvas):not(#c){visibility:hidden!important}body.hakoH canvas{visibility:visible!important}';document.head.appendChild(s);});}
E.PRE&&await J(E.PRE);
await J(`(()=>{for(const q of pickups)scene.remove(q.m);pickups=[];P.yaw+=${+(E.YW||0)};P.pos.x+=Math.sin(P.yaw)*${F};P.pos.z+=Math.cos(P.yaw)*${F};return 1;})()`);await step(20);
const n=await J(`(()=>{const Y=P.yaw,at=(d,s)=>[P.pos.x+Math.sin(Y)*d-Math.cos(Y)*s,P.pos.z+Math.cos(Y)*d+Math.sin(Y)*s];window.HY_=Y;window.HP_=P.pos.clone();
 for(const d of ${JSON.stringify(DI)})['heal','armor','weapon'].forEach((k,i)=>{const [x,z]=at(d,(1-i)*(${near}?2.1:2.4+d*.05));dropPickup(x,z,k,false);pickups[pickups.length-1].m.rotation.y=Y+.5+i*.2;});return pickups.length;})()`);await step(90);
const VAR={ // 案：[回復の箱の絵, アーマーの箱の絵]（null は、いまのまま）。green は白い箱に緑の十字（pub81〜90）、akabako は赤い箱に白い十字
 now:[null,null],
 green:["boxTex('#f6f3ec',x=>{x.fillStyle='#0b8a4b';x.fillRect(25,10,14,44);x.fillRect(10,25,44,14);})",null],
 akabako:["boxTex('#c9151e',x=>{x.fillStyle='#f6f3ec';x.fillRect(25,10,14,44);x.fillRect(10,25,44,14);})",null],
 ...(E.VF?JSON.parse(fs.readFileSync(E.VF,'utf8')):{})};
for(const v of (E.V||'now').split(',')){const q=VAR[v],f=`${O}_m${ML+1}${near?'n':''}_${v}`;if(!q){console.log('無い案',v);continue;}
 await J(`(()=>{for(const q of pickups)q.rest=true;for(const [k,s] of [['heal',${q[0]}],['armor',${q[1]}]])if(s){s.encoding=THREE.sRGBEncoding;pickMats[k].map=pickMats[k].emissiveMap=s;pickMats[k].needsUpdate=true;}P.yaw=HY_;P.pos.copy(HP_);P.pitch=${PT};G.bannerT=G.toastT=0;H.banner.style.opacity=0;if(!VR.on)document.body.classList.toggle('hakoH',${!E.HUD});return 1;})()`);
 if(VRM){await L.vstep(4);await L.vshot(f);}
 else{await J('(()=>{REALX.scan();DR_=true;frame(lastT+16);frame(lastT+16);DR_=false;return 1;})()');await p.screenshot({path:SH+f+'.png',timeout:180000});} // REALX.scan：貼ったばかりの絵の色を直す（直す前は、箱が白っぽく写る）
 console.log('撮った',f);}
const er=await J('frame.err?String(frame.err.stack).slice(0,300):null');console.log(er?'NG '+er:'箱 '+n+' 個');
