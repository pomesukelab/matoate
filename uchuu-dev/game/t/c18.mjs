// 撃った弾が、相方の画面でも同じ所まで飛ぶか（戦車砲、ロケット砲車、隊員のロケット弾）。
// 撃った側と相方の側で、弾の速さ・飛んだ距離・爆発した場所を比べる。「ずれ」が 6m 以内なら OK
// 爆発した場所は explode() に渡された点で比べる（最後に見えた弾の場所だと、1 コマぶん、戦車砲で 20〜30m 手前になることがある）
import {go,calm,wait} from './go.mjs';const {A,B,S}=C;let ng=0;
const near=(p,k)=>p.evaluate(k=>{const v=__vr.VEH.list.find(q=>q.kind===k),s=k==='tank'?2.6:__vr.VKD[k].hw+1.0;__vr.P.pos.set(v.pos.x+Math.cos(v.yaw)*s,v.pos.y,v.pos.z-Math.sin(v.yaw)*s);__vr.P.vel.set(0,0,0);},k);
// 1 発ごとに、出た所と最後にいた所をおぼえる
const watch=p=>p.evaluate(()=>{window.WL=[];window.EX=[];if(!window.EXW){window.EXW=1;__vr.ev_('(()=>{const o=explode;explode=function(p,...a){EX.push([p.x,p.y,p.z]);return o.call(this,p,...a);};return 1;})()');}const M=new Map();window.WT=setInterval(()=>{for(const r of __vr.rockets_()){let q=M.get(r);if(!q){q={vis:!!r.vis,a:r.pos.toArray(),v0:Math.round(r.vel.length())};M.set(r,q);WL.push(q);}q.b=r.pos.toArray();}},8);});
const seen=p=>p.evaluate(()=>{clearInterval(WT);return [WL,EX];});
const run=async(name,own,mate,fire,stop,ms)=>{await watch(own);await watch(mate);await fire();await S(ms);await stop();await S(5000);
  const [ol,oe]=await seen(own),[ml,me]=await seen(mate),o=ol.filter(q=>!q.vis),m=ml.filter(q=>q.vis),n=Math.min(o.length,m.length),f=q=>Math.hypot(q.b[0]-q.a[0],q.b[2]-q.a[2]);
  if(!n){ng++;console.log('NG',name,'弾が無い',o.length,m.length);return;}
  const w=oe.length&&me.length?Math.max(...oe.map(a=>Math.min(...me.map(b=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))))):99;const ok=w<=6&&o.length===m.length&&oe.length===me.length;if(!ok)ng++;
  console.log(ok?'OK':'NG',name,`弾 ${o.length}/${m.length}　速さ ${o[0].v0}/${m[0].v0}　飛んだ距離 ${f(o[0]).toFixed(1)}/${f(m[0]).toFixed(1)}m　爆発 ${oe.length}/${me.length}　爆発した所のずれ 最大${w.toFixed(1)}m`);};
await go(1);await calm();await wait(async()=>(await A.evaluate(()=>__vr.VTanks.size))===4&&(await B.evaluate(()=>__vr.VTanks.size))===4,40000);for(const p of [A,B])await p.evaluate(()=>{__vr.P.invuln=1e9;});
const bf=v=>B.evaluate(v=>{__vr.input.fire=v;},v),af=v=>A.evaluate(v=>dev.controllers.right.updateButtonValue('trigger',v),v);
for(const [k,nm] of [['tank','戦車砲'],['mlrs','ロケット砲車']]){
  await near(B,k);await S(500);await B.tap('#bVeh');await S(900);await B.evaluate(()=>{const v=__vr.VEH.cur;__vr.P.yaw=v.yaw;__vr.P.pitch=-.03;});await S(2500);
  await run(nm+'：スマホが撃つ',B,A,()=>bf(true),()=>bf(false),1500);await B.tap('#bVeh');await S(800);
  await near(A,k);await S(500);await A.evaluate(()=>__vr.vehToggle());await S(700);await A.evaluate(()=>{const v=__vr.VEH.cur,V=__vr.VR,y=Math.PI+v.yaw-V.yaw,q=new V.hq.constructor().setFromEuler(new V.rig.rotation.constructor(-.03,y,0,'YXZ'));dev.quaternion.set(q.x,q.y,q.z,q.w);const c=dev.controllers.right;c.quaternion.set(q.x,q.y,q.z,q.w);c.position.set(dev.position.x+.1,dev.position.y-.2,dev.position.z);});await S(3000);
  await run(nm+'：Quest が撃つ',A,B,()=>af(1),()=>af(0),1500);await A.evaluate(()=>__vr.vehToggle());await S(700);}
// 隊員のロケット弾：動かない敵を 50m 先に置いて、一人に撃たせる（隊員の前に木や車があると、すぐそばで爆発して、1 コマの間に消えた弾を数えられない → いちばん遠くまで見通せる向きに置く）
await run('隊員のロケット弾',A,B,()=>A.evaluate(()=>{const v=__vr,n=v.npcs_().find(n=>n.alive&&!n.proxy);window.EN=0;const far=v.ev_('(n=>{const o=new V3(n.pos.x,n.pos.y+1.3,n.pos.z),d=new V3();let b=0,t=0;for(let i=0;i<48;i++){const a=i*Math.PI/24;d.set(Math.sin(a),.02,Math.cos(a));let q=1e9;for(const w of [-.03,0,.03]){d.set(Math.sin(a+w),.02,Math.cos(a+w));q=Math.min(q,rayWorld(o,d,.3,90).t);}if(q>t){t=q;b=a;}}return [b,t];})')(n),D=Math.min(50,far[1]-6);window.FAR=far;const go=()=>{if(!EN){v.spawnEnemy('beetle',n.pos.x+Math.sin(far[0])*D,n.pos.z+Math.cos(far[0])*D);EN=v.enemies[v.enemies.length-1];EN.hp=EN.maxhp=1e7;EN.spd=0;window.EP=EN.pos.clone();}EN.pos.copy(EP);for(const q of v.npcs_()){q.wpn=q===n?'rl':'ar';if(q!==n)q.fireCd=9;}};go();window.ET=setInterval(go,30);}),()=>A.evaluate(()=>{clearInterval(ET);for(const q of __vr.npcs_())q.fireCd=99;}),9000);
console.log(ng?`NG ${ng} 件`:'全部 OK');
