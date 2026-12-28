// 二人プレイ：敵の攻撃・ひるみ・倒れ方の動きが、相方（スマホ）の画面でも同じように出るか。node coop.mjs ./mvnet.mjs（8 種類を同時に出して比べる。「違う種類の数」が 0 なら通過）
import {go,calm,wait} from './go.mjs';const {A,B,S}=C;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o));
await go(+(process.env.ML||1));await calm();for(const p of [A,B])await p.evaluate(()=>{__vr.P.invuln=1e9;});await wait(async()=>(await A.evaluate(()=>__vr.EN_().ok))&&(await B.evaluate(()=>__vr.EN_().ok)),40000);
const T=(process.env.T||'ant,acid,spider,wasp,beetle,drone,robot,queen').split(',');
// まわりの空いた所へ、種類ごとに 1 体ずつ置く。味方の兵は遠くへどける（撃って、ひるませるため）
const ids=await A.evaluate(T=>{const v=__vr,P=v.P,D={ant:13,acid:26,spider:22,wasp:15,beetle:30,queen:42,drone:26,robot:46},N={},U=[];window.NOSQ=setInterval(()=>{for(const n of v.npcs_()){n.pos.set(0,-60,0);n.alive=false;}},50);
 for(const t of T){let b=null;for(let k=0;k<72;k++){const a=k*2.4,x=P.pos.x+Math.sin(a)*D[t],z=P.pos.z+Math.cos(a)*D[t];if(Math.abs(x)>135||Math.abs(z)>135)continue;let d=1e9;for(const q of v.buildings)if(q.state!==2)d=Math.min(d,Math.hypot(Math.max(0,q.minX-x,x-q.maxX),Math.max(0,q.minZ-z,z-q.maxZ)));for(const u of U)d=Math.min(d,Math.hypot(u[0]-x,u[1]-z)*.45);if(!b||d>b[0])b=[d,x,z];}
  const e=v.spawnEnemy(t,b[1],b[2]);U.push([b[1],b[2]]);e.pos.y=v.groundY(e.pos.x,e.pos.z)+(e.def.fly?7:0);e.alt=7;e.yaw=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);e.tgt=P;e.retgt=1e9;e.cd=e.cd2=e.webCd=e.jumpT=1e9;e.aggro=true;e.beh='pause';e.bT=1e9;e.spd=.001;N[t]=e.nid;}return N;},T);
await S(1500);
const rec=p=>p.evaluate(ids=>{window.RC={};for(const t in ids)RC[t]={s:[],m:0,h:0,d:0,l:0,u:9};clearInterval(window.RT);window.RT=setInterval(()=>{for(const t in ids){const e=__vr.enemies.find(q=>q.nid===ids[t]),r=RC[t];if(!e||!e.A)continue;const o=e.A.o;if(r.s[r.s.length-1]!==e.A.c)r.s.push(e.A.c);r.m=Math.max(r.m,...[0,4,5,6,8,11,12].map(i=>Math.abs(o[i])));if(e.A.ht>1)r.h=Math.max(r.h,...[0,1,2,3,4,5].map(i=>Math.abs(e.A.H[i])));r.d=e.dead?1:0;r.l=e.sl?1:0;if(e.cq)r.u=1-2*(e.cq.x*e.cq.x+e.cq.z*e.cq.z);}},25);},ids);
const get=async()=>[await A.evaluate(()=>RC),await B.evaluate(()=>RC)];const both=async f=>{for(const p of [A,B])await f(p);};
await both(rec);await A.evaluate(ids=>{for(const t in ids){const e=__vr.enemies.find(q=>q.nid===ids[t]);if(t==='ant')e.bwind=1;else if(t==='acid')e.wind=1.05;else if(t==='queen')e.qwind=1.3;else if(t==='spider')e.wwind=1.05;else if(t==='wasp'){e.burst=5;e.burstT=.62;}else if(t==='beetle')e.cwind=1.25;else if(t==='drone')e.dwind=.9;else if(t==='robot')e.rwind=1.4;}},ids);
await S(4200);const [a,b]=await get();
await both(rec);await A.evaluate(ids=>{for(const t in ids){const e=__vr.enemies.find(q=>q.nid===ids[t]);if(e)__vr.hurtEnemy(e,e.maxhp*.05,new e.pos.constructor(1,0,0),4);}},ids);await S(900);const [ha,hb]=await get();
await both(rec);await A.evaluate(ids=>{for(const t in ids){const e=__vr.enemies.find(q=>q.nid===ids[t]);if(e)__vr.hurtEnemy(e,1e9,new e.pos.constructor(1,0,0),4);}},ids);await S(4500);const [da,db]=await get();
let ng=0;const q=s=>s.join('').replace(/^0+|0+$/g,''),P=v=>v>.7?'腹ばい':v<-.7?'背中':'横';
for(const t of T){const x=da[t],y=db[t],why=[];if(!q(a[t].s)||q(a[t].s)!==q(b[t].s))why.push('攻撃');if(!(ha[t].h>0&&hb[t].h>0))why.push('揺れ');if(!x.d||!y.d)why.push('倒れ方');if(why.length)ng++;
 L(t+(why.length?'　違う '+why.join('・'):'　同じ'),`攻撃の番号 ${q(a[t].s)} / ${q(b[t].s)}　大きさ ${a[t].m.toFixed(2)} / ${b[t].m.toFixed(2)}　撃たれた揺れ ${ha[t].h.toFixed(2)} / ${hb[t].h.toFixed(2)}　倒れたあと ${P(x.u)} / ${P(y.u)}`);}
L('違う種類の数',''+ng);
