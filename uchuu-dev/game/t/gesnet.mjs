// 二人プレイ：隊員が声を出すときの身ぶりが、部屋を作った側と参加した側の両方で、同じ隊員に出るか。最後が「全部 OK」なら通過
// はじめの本部の無線で耳に手を当てている隊員がいると、次の身ぶりは始まらない（決まりどおり）ので、1 つごとに、していた身ぶりを終わらせてから測る
// HOST=ph node coop.mjs ./gesnet.mjs（スマホ同士）、node coop.mjs ./gesnet.mjs（Quest が部屋を作る）
import {go,calm} from './go.mjs';const {A,B,S}=C;let ng=0;const J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
await go(+(process.env.ML||1));await calm();for(const p of [A,B])await J(p,'(()=>{P.invuln=1e9;P.maxhp=P.hp=1e6;return 1;})()');
await J(A,"(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)];NPCCMD.hold=true;npcs.forEach((n,i)=>{const s=(i-1.5)*2;n.pos.set(P.pos.x+f[0]*5+f[1]*s,P.pos.y,P.pos.z+f[1]*5-f[0]*s);n.hold=n.pos.clone();});return 1;})()");
for(const p of [A,B])await J(p,"(()=>{clearInterval(window.XGT);window.XG={};window.XGT=setInterval(()=>{for(const n of npcs){const q=n.m.T.sk&&n.m.T.sk.sq;if(!q)continue;const o=XG[n.name]=XG[n.name]||{g:[],t:0,l:0,h:0};if(q.ge&&!o.g.includes(q.ge.k))o.g.push(q.ge.k);if(q.gT>0)o.t=1;if(q.gLw>.5)o.l=1;if(q.g1||q.g2)o.h=1;}},60);return 1;})()");
await S(2500);const L=[['佐伯','S','clear',2,'circ'],['マルコ','M','clear',1,'pump'],['リン','R','hold',0,'low'],['東','A','clear',2,'see'],['佐伯','S','multi',0,'ok']];
for(const [nm,s,k,i,g] of L){for(const p of [A,B])await J(p,`(()=>{radioQ.length=0;subT=0;for(const n of npcs){const q=n.m.T.sk&&n.m.T.sk.sq;if(q){q.gI=99;q.ge=null;}}XG={};return 1;})()`);
  await J(A,`(()=>{const t=LINES['${k}']['${s}'][${i}],key='q_${k}_${s}_${i}';radioQ.push({sp:'${nm}',t,key});hostEv('ch','${nm}',t.slice(0,60),key);return 1;})()`);let a=null,b=null;const t0=Date.now();while(Date.now()-t0<20000){await S(300);a=await J(A,`XG['${nm}']||null`);b=await J(B,`XG['${nm}']||null`);if(a&&b&&a.g.includes(g)&&b.g.includes(g)&&a.h&&b.h&&a.l&&b.l)break;}
  const ok=!!(a&&b&&a.g.includes(g)&&b.g.includes(g)&&a.t&&b.t&&a.h&&b.h);if(!ok)ng++;console.log(ok?'OK':'NG',nm,k,i,g,'部屋を作った側',JSON.stringify(a),'参加した側',JSON.stringify(b));await S(1500);}
console.log(ng?`NG ${ng} 件`:'全部 OK');
