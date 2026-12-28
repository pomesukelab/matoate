// 二人プレイ：群れが気づいていない作戦で、隊員は撃たずに待ち、相方（スマホ）が 1 匹撃つと、隊員も撃ち始めるか。相方が近づいたときも群れが気づくか
// DRAW=none node coop.mjs ./awnet.mjs（ML=9 で作戦 10。「全部 OK」なら通過）
import {go,wait} from './go.mjs';const {A,B,S}=C;let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
const h=s=>A.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),g=s=>B.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
await go(+(process.env.ML||9));for(const f of [h,g])await f('P.invuln=1e9;1');await wait(()=>h('G.time>5&&enemies.filter(e=>!e.dead).length>8'),40000);
await h(`(()=>{window.SH=0;const s=npcShoot;npcShoot=function(n,e){const t=tracers.length,r=rockets.length;s(n,e);if(tracers.length>t||rockets.length>r)window.SH++;};
 window.SP=(D,side)=>{const L=enemies.filter(e=>!e.dead&&!e.aggro),cx=L.reduce((a,e)=>a+e.pos.x,0)/L.length,cz=L.reduce((a,e)=>a+e.pos.z,0)/L.length;let b=null,bs=1e9;for(let i=0;i<72;i++)for(let r=20;r<D+90;r+=5){const a=i/72*6.283,q={x:cx+Math.cos(a)*r,y:0,z:cz+Math.sin(a)*r};clampB(q,4);if(!siteFree(q.x,q.z))continue;let d=1e9;for(const e of L)d=Math.min(d,Math.hypot(e.pos.x-q.x,e.pos.z-q.z));const s=Math.abs(d-D)*3+Math.abs(Math.hypot(q.x-P.pos.x,q.z-P.pos.z)-side)*(side?.3:.03);if(d>D-2&&s<bs){bs=s;b=[q.x,q.z,d];}}return b;};return 1;})()`);
const st=()=>h('JSON.stringify([enemies.filter(e=>!e.dead).length,enemies.filter(e=>!e.dead&&e.aggro).length,window.SH,npcs.filter(n=>n.alive&&!n.wait).map(n=>Math.round(Math.min(...enemies.filter(e=>!e.dead).map(e=>Math.hypot(e.pos.x-n.pos.x,e.pos.z-n.pos.z))))),[P,RP].map(q=>Math.round(Math.min(...enemies.filter(e=>!e.dead).map(e=>Math.hypot(e.pos.x-q.pos.x,e.pos.z-q.pos.z)))))])').then(JSON.parse);
const a=await h('SP(42,0)');if(!a){console.log('× 出撃してすぐに、群れが全部気づいている',JSON.stringify(await st()));throw 0;}await h(`(()=>{P.pos.set(${a[0]},groundY(${a[0]},${a[1]})+.1,${a[1]});P.vel.set(0,0,0);return 1;})()`);
const b=await h('SP(42,12)')||a;await g(`(()=>{P.pos.set(${b[0]},groundY(${b[0]},${b[1]})+.1,${b[1]});P.vel.set(0,0,0);return 1;})()`);
console.log('立つ所：群れから',Math.round(a[2]),'m と',Math.round(b[2]),'m。いま',JSON.stringify((await st())[4]));const t0=await h('G.time');await wait(()=>h(`G.time>${t0}+20`),90000);
let s=await st();ok('20 秒、二人とも撃たずに待つ：群れは気づかない、隊員は撃たない',s[1]===0&&s[2]===0,`敵${s[0]} 気づいた${s[1]} 隊員が撃った${s[2]} 敵までの距離：隊員 ${s[3].join()}m、自分と相方 ${s[4].join()}m`);
// 相方が 1 匹撃つ（弾の当たりは、相方の画面で決めてホストへ送る）
const id=await g(`(()=>{let b=null,d=1e9;for(const e of enemies){if(e.dead)continue;const q=e.pos.distanceTo(P.pos);if(q<d){d=q;b=e;}}hurtEnemy(b,2,new V3(0,0,1),1);return b.nid;})()`);
const w=await wait(async()=>(await st())[1]>0,8000),w2=await wait(async()=>(await st())[2]>0,8000);s=await st();ok('相方が撃つと、群れが気づき、隊員も撃ち始める',s[1]>0&&s[2]>0,`気づくまで${w} 隊員が撃つまで、さらに${w2} 気づいた${s[1]}/${s[0]} id${id}`);
console.log(ng?`× ${ng} 件`:'全部 OK');
