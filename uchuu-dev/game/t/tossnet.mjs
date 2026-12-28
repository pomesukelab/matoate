// 二人プレイ：Quest が腕を振って投げた手榴弾が、スマホの画面でも同じ所へ飛ぶか（逆も）
//   node coop.mjs ./tossnet.mjs     K=TH0,KB0 で武器を選ぶ。はじめに地面か壁へ付いた所のずれが 3m 以内なら OK
// 相方の画面では、投げた物は、はじめに地面か壁へ付いた所で消える（前からの作り）。爆発は、投げた側から場所が届く
import {go,calm} from './go.mjs';const {A,B,S}=C,HP=process.env.HOST==='ph';let ng=0;const ks=(process.env.K||'TH0').split(',');
for(const p of [A,B])await p.evaluate(k=>{const v=__vr;if(v.ARSENAL)v.save.owned=v.ARSENAL.map(w=>w.id);v.save.loadout=[k,'HR0'];},ks[0]);
await go(1);await calm();for(const p of [A,B])await p.evaluate(()=>{__vr.P.invuln=1e9;});await S(1500);
// 飛んでいる物の、出た所と、はじめに地面か壁へ付いた所をおぼえる（own＝自分が投げた物）
const watch=(p,own)=>p.evaluate(own=>{window.WL=[];const M=new Map();window.WT=setInterval(()=>{for(const r of [...__vr.rockets_(),...(__vr.thr||[])]){if(!!(r.vis||r.w&&!r.own)===own)continue;let q=M.get(r);if(!q){q={a:r.pos.toArray(),v0:+r.vel.length().toFixed(1),y:0};M.set(r,q);WL.push(q);}const v=r.vel;if(q.y<-1&&v.y>-.5||q.x*v.x+q.z*v.z<.8*(q.x*q.x+q.z*q.z))q.end=1;q.x=v.x;q.y=v.y;q.z=v.z;if(!q.end)q.b=r.pos.toArray();}},8);},own);
const seen=p=>p.evaluate(()=>{clearInterval(WT);return WL;});
// 1 回振る：時計は本物の時間。トリガーを引いて 0.4 秒たってから、T0 秒で上から前へ振り、弧が rel 度のところで離す
if(!HP)await A.evaluate(()=>{const v=__vr,V=v.P.pos.constructor,Q=v.VR.hq.constructor,E=v.VR.rig.rotation.constructor,D=Math.PI/180,mj=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(10+u*(-15+6*u));};
  const hand=u=>{const f=(-60+135*u)*D,q=new Q().setFromEuler(new E(1.35-f,.05,0,'YXZ')),c=dev.controllers.right,o=new V(.004,-.016,.05).applyQuaternion(q);c.position.set(.17-.10*u-o.x,1.08+.5*Math.cos(f)-o.y,-(-.12+.20*u+.5*Math.sin(f))-o.z);c.quaternion.set(q.x,q.y,q.z,q.w);return f/D;};
  window.throwRT=(T0,rel)=>new Promise(r=>{const tr=x=>dev.controllers.right.updateButtonValue('trigger',x);tr(0);hand(0);setTimeout(()=>{tr(1);setTimeout(()=>{const t0=performance.now();const f=()=>{const t=(performance.now()-t0)/1000,a=hand(mj(t/T0));if(a>=rel)tr(0);if(t<T0*1.4)v.VR.s.requestAnimationFrame(f);else{tr(0);r(v.TOSS.v.length());}};v.VR.s.requestAnimationFrame(f);},400);},400);});});
const judge=(name,o,m)=>{const n=Math.min(o.length,m.length),d=q=>Math.hypot(q.b[0]-q.a[0],q.b[2]-q.a[2]);if(!n){ng++;console.log('NG',name,'相方に見えない',o.length,m.length);return;}const w=Math.hypot(o[0].b[0]-m[0].b[0],o[0].b[2]-m[0].b[2]),ok=w<=3&&o.length===m.length;if(!ok)ng++;
  console.log(ok?'OK':'NG',name,`数 ${o.length}/${m.length}　速さ ${o[0].v0}/${m[0].v0}　飛んだ距離 ${d(o[0]).toFixed(1)}/${d(m[0]).toFixed(1)}m　付いた所のずれ ${w.toFixed(1)}m`);};
for(const k of ks){for(const p of [A,B])await p.evaluate(k=>{const v=__vr,W=v.W;W.slots[0]=k;W.st[0]=v.wstat(k);W.ammo[0]=6;W.reloadT[0]=0;W.fireCd=0;W.cur=0;},k);await S(3000);
  if(HP){await watch(A,true);await watch(B,false);await A.evaluate(()=>{__vr.input.fire=true;});await S(250);await A.evaluate(()=>{__vr.input.fire=false;});await S(5500);judge(`${k} 部屋を作った側のスマホが投げる`,await seen(A),await seen(B));}
  else for(const [T0,nm] of [[.9,'軽く'],[.5,'ふつうに']]){await watch(A,true);await watch(B,false);await A.evaluate(T=>throwRT(T,30),T0);await S(5500);judge(`${k} Quest が${nm}振る`,await seen(A),await seen(B));}
  await watch(A,false);await watch(B,true);await B.evaluate(()=>{__vr.input.fire=true;});await S(250);await B.evaluate(()=>{__vr.input.fire=false;});await S(5500);judge(`${k} スマホが投げる`,await seen(B),await seen(A));}
console.log(ng?`NG ${ng} 件`:'全部 OK');
