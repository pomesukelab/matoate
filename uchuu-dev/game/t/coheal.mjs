// 速い線（位置の合図）がこわれたときの備え：敵の情報だけが落ちる、まるごと落ちる、参加した側だけで敵が倒れたことになる。どれも数秒でそろうか。HOST=ph DRAW=none node coop.mjs ./coheal.mjs（PAGE=前の版.html PAGE2=前の版.html で前の版）。「全部 ○」なら通過
import {wait,pl} from './go.mjs';const {A,B,S,st}=C;let ng=0;const ok=(n,c,x='')=>{if(!c)ng++;console.log(c?'○':'×',n,typeof x==='string'?x:JSON.stringify(x));},J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
// 速い線の send を止める（つなぐ前に仕かける）。how：'snap'＝敵の情報だけ、'all'＝全部、''＝元にもどす
for(const p of [A,B])await p.evaluate(()=>{window.CUTN=0;const s=RTCDataChannel.prototype.send;RTCDataChannel.prototype.send=function(d){if(this.label==='f'&&window.CUTF&&(window.CUTF==='all'||/"t":"snap"/.test(String(d)))){window.CUTN++;return;}return s.call(this,d);};});
const cutF=(p,how)=>p.evaluate(how=>{window.CUTF=how;},how);
await A.evaluate(()=>{__vr.hostRoom();});await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);await wait(async()=>(await st(B)).mate&&(await st(A)).mate);
await A.evaluate(m=>__vr.startGame(m),1);await wait(pl,60000);await S(2500);
await J(A,"P.invuln=1e9;for(let i=0;i<14;i++){const a=i*.45,e=spawnEnemy(['ant','spider','wasp','beetle'][i%4],P.pos.x+Math.sin(a)*40,P.pos.z+Math.cos(a)*40);e.aggro=false;}");await J(B,'P.invuln=1e9');await S(1500);
// 部屋を作った側で生きている敵のうち、参加した側で見えている数と、位置のずれのいちばん大きい所
const see=async()=>{const n=await J(A,"enemies.filter(e=>!e.dead&&!e.hidden&&e.nid).map(e=>[e.nid,e.pos.x,e.pos.z])"),v=await J(B,`(()=>{const L=new Set(enemies),M=NET.emap;let k=0,d=0;for(const [i,x,z] of ${JSON.stringify(n)}){const e=M.get(i);if(e&&!e.dead&&!e.hidden&&L.has(e)){k++;d=Math.max(d,Math.hypot(e.pos.x-x,e.pos.z-z));}}return [k,+d.toFixed(1)];})()`);return {n:n.length,k:v[0],d:v[1]};};
const good=async(ms,far=8)=>{const t=Date.now();let q;while(Date.now()-t<ms){q=await see();if(q.n>8&&q.k>=q.n-1&&q.d<far)return [((Date.now()-t)/1000).toFixed(1)+'秒',q];await S(200);}return [null,q];};
let g=await good(8000);ok('ふつうのとき、敵が全部見える',!!g[0],g);
await J(B,"[...NET.emap.values()].filter(e=>!e.dead).slice(0,6).forEach(e=>{const h=NET.role;killEnemy(e,new V3(0,0,1),3);})");let q=await see();ok('（まね）参加した側だけで、6 体が倒れた',q.k<=q.n-5,q);g=await good(8000);ok('倒れたはずの敵が、また出る',!!g[0],g);
await cutF(A,'snap');await S(3500);await J(A,"for(const e of enemies)if(!e.dead)e.pos.x+=3;");await S(1500);g=await good(4000);{const n=await A.evaluate(()=>window.CUTN);ok('敵の情報が速い線で届かなくても、見えている',!!g[0]&&n>10,[...g,'落とした数',n]);}
await cutF(A,'all');await cutF(B,'all');await S(9000);const p0=await J(B,'[RP.tp.x,RP.tp.z]');await J(A,'P.pos.x+=6;P.vel.set(0,0,0)');await S(1200);const p1=await J(B,'[RP.tp.x,RP.tp.z]');ok('速い線がまるごと落ちても、相方の位置が届く（作った側 → 参加した側）',Math.abs(p1[0]-p0[0])>3,[p0,p1]);
const q0=await J(A,'[RP.tp.x,RP.tp.z]');await J(B,'P.pos.x+=6;P.vel.set(0,0,0)');await S(1200);const q1=await J(A,'[RP.tp.x,RP.tp.z]');ok('同じ（参加した側 → 作った側）',Math.abs(q1[0]-q0[0])>3,[q0,q1]);g=await good(4000);ok('敵も見えている',!!g[0],g);
const n0=await A.evaluate(()=>window.CUTN);await S(3000);const n1=await A.evaluate(()=>window.CUTN);ok('届かない線は、もう使わない',n1===n0&&n0>50,[n0,n1]);
console.log(ng?`× ${ng} 件`:'全部 ○');
