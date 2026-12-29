// 二人プレイ：がれきの上に立った相方と隊員の足もとが、見ている側の画面のがれきに合っているか（がれきの形は、スマホと Quest で少し違う）。最後が「全部 OK」なら通過
// DRAW=none node coop.mjs ./atnet.mjs（Quest が部屋を作る）、HOST=ph DRAW=none node coop.mjs ./atnet.mjs（スマホ同士）
import {go,calm} from './go.mjs';const {A,B,S}=C;let ng=0;const J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),ok=(v,k,d='')=>{if(!v)ng++;console.log(v?'OK':'NG',k,typeof d==='string'?d:JSON.stringify(d));};
await go(+(process.env.ML||1));await calm();for(const p of [A,B])await J(p,'(()=>{P.invuln=1e9;P.maxhp=P.hp=1e6;for(const n of npcs)n.hp=n.maxhp=1e6;return 1;})()');
const L=JSON.parse(await J(A,`(()=>{const f=buildings.filter(b=>b.hp!==Infinity&&b.state===0&&b.w>9&&b.d>9&&b.w*b.d<420).sort((a,b)=>Math.hypot(a.minX+a.w/2-P.pos.x,a.minZ+a.d/2-P.pos.z)-Math.hypot(b.minX+b.w/2-P.pos.x,b.minZ+b.d/2-P.pos.z)).slice(0,4);for(const b of f)damageBuilding(b,1e7);return JSON.stringify(f.map(b=>[(b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,b.w,b.d]));})()`));
for(let i=0;i<60;i++){await S(500);if(await J(A,`AT.R.length>=${L.length}`)&&await J(B,`AT.R.length>=${L.length}`))break;}await S(6000);
// 同じ場所の、見えている面の高さを比べる
const pts=[];for(const [x,z,w,d] of L)for(let i=0;i<9;i++)for(let j=0;j<9;j++)pts.push([x+(i-4)/8*w*.8,z+(j-4)/8*d*.8]);const top=p=>J(p,`JSON.stringify(${JSON.stringify(pts)}.map(([x,z])=>+Math.max(0,atTop(x,z)).toFixed(3)))`).then(JSON.parse),ta=await top(A),tb=await top(B),df=ta.map((v,i)=>Math.abs(v-tb[i])).sort((a,b)=>a-b);
console.log('がれきの高さの、2 台の違い m：まん中の値',df[df.length>>1],' 9 割はこれより小さい',df[df.length*.9|0],' いちばん大きい',df[df.length-1]);
const FL="(o,y)=>{const p=new V3(o.x,o.y+.4,o.z),L=atCell(p.x,p.z)||[],g=groundY(p.x,p.z);const s=AT.sp;AT.sp=0;let f=g;for(const q of L)if(atOn(q)){const v=atFoot(q,p,g);if(v>f)f=v;}AT.sp=s;return f;}";
let w=0,w0=0,n=0;const R=(k,q)=>{for(const [d,d0,y] of q){n++;w=Math.max(w,Math.abs(d));w0=Math.max(w0,Math.abs(d0));if(Math.abs(d)>.12){console.log('  ずれ',k,d.toFixed(2),'直す前',d0.toFixed(2),'高さ',y);}}};
for(const [x,z,W,D] of L.slice(0,3))for(const [u,v] of [[0,0],[.25,-.2]]){const X=x+u*W,Z=z+v*D;
  await J(A,`(()=>{P.pos.set(${X},Math.max(0,atTop(${X},${Z}))+.1,${Z});P.vel.set(0,0,0);NPCCMD.hold=true;npcs.forEach((n,i)=>{const a=i*1.9,x=${X}+Math.sin(a)*2.4,z=${Z}+Math.cos(a)*2.4;n.pos.set(x,Math.max(0,atTop(x,z))+.1,z);n.vel.set(0,0,0);n.hold=n.pos.clone();n.wait=false;});return 1;})()`);
  await J(B,`(()=>{P.pos.set(${X}+1.6,Math.max(0,atTop(${X}+1.6,${Z}))+.1,${Z});P.vel.set(0,0,0);return 1;})()`);await S(3500);
  const see=p=>J(p,`JSON.stringify((()=>{const F=${FL};const o=[[RP.m.root.position.y-F(RP.pos),RP.pos.y-F(RP.pos),+RP.pos.y.toFixed(2)]];if(NET.guest)for(const n of npcs)if(n.alive&&n.m.root.visible)o.push([n.m.root.position.y-F(n.pos),n.pos.y-F(n.pos),+n.pos.y.toFixed(2)]);return o;})())`).then(JSON.parse);R('部屋を作った側から見た相方',await see(A));R('参加した側から見た相方と隊員',await see(B));}
ok(n>=20&&w<=.12,'足もとが、自分の画面のがれきに合っている',`${n} 人ぶん、いちばん大きいずれ ${w.toFixed(2)}m（直さないと ${w0.toFixed(2)}m）`);
console.log(ng?`NG ${ng} 件`:'全部 OK');
