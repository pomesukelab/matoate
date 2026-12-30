// 二人プレイのレーダー：相方の点、相方が乗っている車両（黄色の形）、同じ車両に二人、倒れた相方、相方が呼んだ支援が、両方の画面で正しい場所に出るか。「全部 OK」なら通過
// HOST=ph DRAW=none node coop.mjs ./radarnet.mjs（スマホ同士）、DRAW=none node coop.mjs ./radarnet.mjs（Quest が部屋を作る）
import {go,calm,wait} from './go.mjs';const {A,B,S}=C;let ng=0;const J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),ok=(n,b,v)=>{if(!b)ng++;console.log(b?'OK':'NG',n,v===undefined?'':typeof v==='string'?v:JSON.stringify(v));};
await go(+(process.env.ML||1));await calm();for(const p of [A,B])await J(p,'(()=>{P.maxhp=P.hp=1e6;P.invuln=0;return 1;})()');console.log('形',await wait(async()=>await J(A,'VTanks.size')===4&&await J(B,'VTanks.size')===4,40000));
await J(A,"(()=>{window.HOLD=setInterval(()=>{G.pending=[{type:'ant',n:1,t:99999}];for(const e of enemies)if(!e.dead){e.dead=true;e.deathT=0;}},50);return 1;})()");
// 色ごとの点の数と、まん中の場所（m。右、前）。ひとまわり大きい所まで見る
for(const p of [A,B])await J(p,`(()=>{window.RNET=(x0,z0,rr)=>{const vr=VR.on,y=P.yaw;if(vr)P.yaw=0;const Y=P.yaw;drawRadar(vr?VRrad.x:rctx0);P.yaw=y;const d=(vr?VRrad.x:rctx0).getImageData(0,0,256,256).data,K={y:[255,226,74],c:[88,225,255],o:[255,122,90],r:[255,154,58]},R={},k=110/122,a=x0-P.pos.x,b=z0-P.pos.z,u0=(-a*Math.cos(Y)+b*Math.sin(Y)),v0=(a*Math.sin(Y)+b*Math.cos(Y));
  for(const c in K){let n=0,X=0,Z=0;for(let i=0;i<65536;i++){const u=(i%256-127.5)*k-u0,v=-((i>>8)-127.5)*k-v0;if(Math.hypot(u,v)>rr||d[i*4+3]<200)continue;if(Math.abs(d[i*4]-K[c][0])+Math.abs(d[i*4+1]-K[c][1])+Math.abs(d[i*4+2]-K[c][2])<40){n++;X+=u;Z+=v;}}R[c]=n?[n,+Math.hypot(X/n,Z/n).toFixed(1)]:[0,0];}return R;};return 1;})()`);
const off=async p=>{await J(p,'(()=>{if(VEH.cur)vehToggle();return 1;})()');await S(700);},put=(p,x,z)=>J(p,`(()=>{P.pos.set(${x},floorAt(${x},${z}),${z});P.vel.set(0,0,0);return 1;})()`),at=async p=>J(p,'[P.pos.x,P.pos.z]');
const V=await J(A,'(()=>{const v=VEH.list.find(q=>q.kind==="tank");return [VEH.list.indexOf(v),v.pos.x,v.pos.z,v.yaw];})()');
for(const p of [A,B])await J(p,`(()=>{VEH.list.forEach((o,j)=>{if(j!==${V[0]})o.pos.set(-60+j*12,o.pos.y,-120);});return 1;})()`);await S(600); // ほかの車両は遠くへ
for(const [n,W,Q] of [['部屋を作った側から見て',A,B],['参加した側から見て',B,A]]){
 await off(A);await off(B);await put(W,V[1]+6,V[2]-30);await put(Q,V[1]-9,V[2]-4);await S(1500);
 let q=await at(Q),r=await J(W,`RNET(${q[0]},${q[1]},9)`);ok(n+'　歩いている相方は、黄色の点',r.y[0]>30&&r.y[0]<140&&r.y[1]<2,r);
 await put(Q,V[1]+Math.cos(V[3])*3.4,V[2]-Math.sin(V[3])*3.4);await S(700);await J(Q,'(()=>{if(!VEH.cur)vehToggle();return 1;})()');await S(1600);
 const vp=await J(W,`[VEH.list[${V[0]}].pos.x,VEH.list[${V[0]}].pos.z,coMaV()===VEH.list[${V[0]}]]`);r=await J(W,`RNET(${vp[0]},${vp[1]},17)`);ok(n+'　相方が乗った戦車は、黄色の形だけ',vp[2]&&r.y[0]>120&&r.c[0]<r.y[0]*.2&&r.y[1]<4,r);
 // 自分も同じ戦車に
 await put(W,vp[0]+Math.cos(V[3])*3.4,vp[1]-Math.sin(V[3])*3.4);await S(700);await J(W,'(()=>{if(!VEH.cur)vehToggle();return 1;})()');await S(1400);r=await J(W,`(()=>{const v=VEH.cur;return v?Object.assign({in:VEH.list.indexOf(v)},RNET(v.pos.x,v.pos.z,14)):null;})()`);ok(n+'　同じ戦車に二人なら、まん中に水色の形だけ',!!r&&r.in===V[0]&&r.c[0]>120&&r.y[0]<12,r);
 await off(W);await put(W,V[1]+6,V[2]-30);await off(Q);await put(Q,V[1]-9,V[2]-24);await S(900);const vp2=await J(W,`[VEH.list[${V[0]}].pos.x,VEH.list[${V[0]}].pos.z]`);r=await J(W,`RNET(${vp2[0]},${vp2[1]},13)`);ok(n+'　相方が降りると、水色の形にもどる',r.c[0]>120,r);
 // 相方が呼んだ支援：呼んだ所の輪
 const tx=V[1]+20,tz=V[2]+10;await J(Q,`(()=>{airCall(wstat('KB0'),${tx},0,${tz},0,true);return 1;})()`).catch(()=>null);const got=await wait(async()=>await J(W,'AIR.on.length')>0,6000);let best=[0,0];for(let i=0;i<10&&got;i++){r=await J(W,`(()=>{const s=AIR.on[0];return s?RNET(s.x,s.z,12):null;})()`);if(r&&r.r[0]>best[0])best=r.r;await S(90);}ok(n+'　相方が呼んだ支援の場所に、輪が出る',got&&best[0]>20&&best[1]<2,best);await J(A,'(()=>{airClear&&airClear();return 1;})()').catch(()=>null);await J(B,'(()=>{airClear&&airClear();return 1;})()').catch(()=>null);
}
// 倒れた相方：だいだい色の点と、点めつする黄色い輪
await off(A);await off(B);await put(A,V[1]+6,V[2]-30);await put(B,V[1]-9,V[2]-4);await S(900);await J(B,'(()=>{P.invuln=0;P.hp=1;hurtPlayer(1e7);return 1;})()');const dn=await wait(async()=>await J(A,'!!(RP&&RP.down)'),6000);let o=0,y=0;const bq=await at(B);for(let i=0;i<14&&dn;i++){const r=await J(A,`RNET(${bq[0]},${bq[1]},14)`);o=Math.max(o,r.o[0]);y=Math.max(y,r.y[0]);await S(80);}ok('倒れた相方は、だいだい色の点と黄色い輪',dn&&o>30&&y>40,[o,y]);
for(const p of [A,B]){const e=await J(p,'frame.err?String(frame.err.stack).slice(0,300):null');ok('こわれた所がない',!e,e||'');}
console.log(ng?`NG ${ng} 件`:'全部 OK');
