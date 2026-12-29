// 二人プレイ：相方が撃った弾が、こちらの画面でも、その銃の見え方で、撃った向きへ飛ぶか（part_trc.js を変えたとき）
//   node coop.mjs ./trcnet.mjs     K=HR0,LS0,DB0 で銃を選ぶ（LG0 は雷撃、MX0 はミサイル）。最後が「全部 OK」なら通過
import {go,calm} from './go.mjs';const {A,B,S}=C,J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);let ng=0;
const ks=(process.env.K||'HR0,LS0,DB0,BS0,HV0,LG0,MX0').split(',');
await go(1);await calm();for(const p of [A,B])await J(p,'(()=>{P.invuln=1e9;for(const n of npcs)n.fireCd=1e9;return 1;})()');await S(1500);
const hold=(p,k)=>J(p,`(()=>{if(!save.owned.includes('${k}'))save.owned.push('${k}');W.slots[0]='${k}';W.st[0]=wstat('${k}');W.ammo[0]=W.st[0].mag;W.reloadT[0]=0;W.fireCd=0;W.cur=0;showWeaponModel(W.st[0]);return 1;})()`);
// 弾の一覧に足された瞬間に書きとめる（4 ミリ秒ごとに見に行くと、すぐ壁に当たる弾を見のがす）。撃った側：弾の向き。見る側：相方の場所の近くから出た、見た目だけの弾の種類と向き
const watch=(p,own)=>J(p,`(()=>{window.TWL=[];const M=new Set(),rec=r=>{const o=${own}?P.pos:RP.pos;if(M.has(r))return;M.add(r);const d=r.dir||r.b.clone().sub(r.a).normalize(),l=r.l||r.lk;if(!l||Math.hypot(r.a.x-o.x,r.a.z-o.z)>5)return;TWL.push([l.id,+d.x.toFixed(3),+d.y.toFixed(3),+d.z.toFixed(3)]);};
  const L=${own}?[SNIPES,tracers]:[tracers];for(const a of L)a.push=function(...q){q.forEach(rec);return Array.prototype.push.apply(this,q);};window.TWX=()=>{for(const a of L)delete a.push;};return 1;})()`);
const seen=p=>J(p,'(()=>{TWX();return TWL;})()');
const fire={A:v=>A.evaluate(v=>dev.controllers.right.updateButtonValue('trigger',v),v),B:v=>J(B,`(()=>{input.fire=${!!v};return 1;})()`)};
const mean=L=>{const m=[0,0,0];for(const q of L)for(let i=0;i<3;i++)m[i]+=q[i+1];const n=Math.hypot(...m)||1;return m.map(v=>v/n);};
for(const k of ks)for(const [nm,p,q,f] of [['Quest が撃つ',A,B,'A'],['スマホが撃つ',B,A,'B']]){await hold(p,k);await S(1500);await watch(p,true);await watch(q,false);await fire[f](1);await S(700);await fire[f](0);await S(900);const o=await seen(p),m=await seen(q),id=k.replace(/\d+$/,''),kd=await J(p,'W.st[0].kind');
 if(kd!=='gun'){const n=m.filter(x=>x[0]===id).length,ok=kd==='arc'?n>0&&n===m.length:!m.length;if(!ok)ng++;console.log(ok?'OK':'NG',k,nm,kd==='arc'?'雷撃は、速い青白い弾で見せる':'弾の形は出さない',m.length);continue;}
 const a=mean(o),b=mean(m),an=Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2]))*57.3,ids=[...new Set(m.map(x=>x[0]))].join(),ok=m.length>0&&o.length>0&&ids.split(',')[0]===id&&an<4;if(!ok)ng++;console.log(ok?'OK':'NG',k,nm,`数 ${o.length}/${m.length}　見え方 ${ids}　向きのずれ ${an.toFixed(1)} 度`);}
console.log(ng?`NG ${ng} 件`:'全部 OK','エラー',A.errs.slice(0,3),B.errs.slice(0,3));
