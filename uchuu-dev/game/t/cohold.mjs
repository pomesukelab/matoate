// 許可のあとも、マイクを使っている間しか家の中の住所を見せないブラウザ（iPhone がそうかもしれない）のまね。2 台ともそうでも、自分で呼び直してつながるか。HOST=ph DRAW=none node coop.mjs ./cohold.mjs
import {wait} from './go.mjs';const {A,B,S,st}=C;let ng=0;const ok=(n,c,x='')=>{if(!c)ng++;console.log(c?'○':'×',n,x);};
for(const p of [A,B]){await p.context().grantPermissions(['microphone'],{origin:'https://game.test'});await p.evaluate(()=>{window.CAP=0;window.GN=0;const M=navigator.mediaDevices,g=M.getUserMedia.bind(M);
  M.getUserMedia=async c=>{const m=await g(c);GN++;CAP++;let on=true;for(const t of m.getTracks()){const s=t.stop.bind(t);t.stop=()=>{if(on){on=false;CAP--;}s();};}return m;};
  const Q=RTCPeerConnection.prototype,hide=c=>window.CAP>0||!c||!/ typ host/.test(c.candidate||'')?c:new RTCIceCandidate({candidate:c.candidate.replace(/^(candidate:\S+ \d+ \S+ \d+ )\S+/,'$1'+'0a1b2c3d-0000-4000-8000-'+Math.random().toString(16).slice(2,14).padEnd(12,'0')+'.local'),sdpMid:c.sdpMid,sdpMLineIndex:c.sdpMLineIndex});
  const d=Object.getOwnPropertyDescriptor(Q,'onicecandidate');Object.defineProperty(Q,'onicecandidate',{configurable:true,get(){return d.get.call(this);},set(f){d.set.call(this,f&&(e=>f.call(this,{candidate:hide(e.candidate),target:this})));}});
  const ael=Q.addEventListener;Q.addEventListener=function(t,f,...a){return ael.call(this,t,t==='icecandidate'?e=>f({candidate:hide(e.candidate)}):f,...a);};});}
const cap=p=>p.evaluate(()=>[window.CAP,window.GN,JSON.stringify(__vr.ev_('P2P.a'))]);
for(const p of [A,B]){await p.tap('#coBtn');if(!process.env.OFF)await p.tap('#coopVpn');}await S(600);await A.tap('#coopHost');await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);console.log('  許可のあと、マイクは閉じている',await cap(A),await cap(B));
await B.evaluate(c=>{document.querySelector('#coopCode').value=c;},code);const t=Date.now();await B.tap('#coopJoin');const both=async()=>(await st(B)).mate&&(await st(A)).mate;await wait(both,32000).catch(()=>{});const j=await both();
if(process.env.OFF)ok('OFF のままなら、つながらない（まねが効いている）',!j,await B.evaluate(()=>document.querySelector('#coopSt').textContent));else ok('つながる',j,((Date.now()-t)/1000).toFixed(1)+'秒 '+await B.evaluate(()=>document.querySelector('#coopSt').textContent));
await S(2600);const a=await cap(A),b=await cap(B);ok('つながったあと、マイクは閉じる',a[0]===0&&b[0]===0,JSON.stringify([a,b]));console.log(ng?'NG':'全部 ○');
