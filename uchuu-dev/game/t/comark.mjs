// 後ろや横にいる相方の印（画面の端の矢印と名前）が、操作ボタンやレーダーに重ならないか。向きを 1 周ぐるりと変えて、画面の大きさ 4 通りで調べる。HOST=ph DRAW=none node coop.mjs ./comark.mjs
import {wait,pl} from './go.mjs';const {A,B,S,st}=C;let ng=0;
await A.evaluate(()=>{__vr.hostRoom();});await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);await wait(async()=>(await st(B)).mate&&(await st(A)).mate);
await A.evaluate(m=>__vr.startGame(m),0);await wait(async()=>(await st(A)).s==='playing',60000);await wait(pl,60000);await A.evaluate(()=>{__vr.P.invuln=1e9;});await B.evaluate(()=>{__vr.P.invuln=1e9;const p=__vr.P.pos;p.x+=14;p.z+=9;});await S(2500);
for(const [w,h] of [[844,390],[667,375],[932,430],[390,844]]){await A.setViewportSize({width:w,height:h});await S(1800);let edge=0,far=1,bad=[];
 for(let k=0;k<24;k++){await A.evaluate(k=>{__vr.P.yaw=k/24*6.2832;__vr.P.pitch=0;},k);await S(420);
  const q=await A.evaluate(()=>{const m=document.querySelector('#mateMark');if(m.hidden||!m.classList.contains('edge'))return null;const a=m.getBoundingClientRect(),o=[];for(const e of document.querySelectorAll('#touchUI .tbtn,#joyBase,#radarWrap,#weapon,#armor,#hudTL')){const r=e.getBoundingClientRect();if(r.width&&r.left<a.right-1&&r.right>a.left+1&&r.top<a.bottom-1&&r.bottom>a.top+1)o.push(e.id);}return {o,d:Math.hypot((a.left+a.right)/2-innerWidth/2,a.bottom-innerHeight/2)/Math.min(innerWidth,innerHeight)};});
  if(!q)continue;edge++;far=Math.min(far,q.d);if(q.o.length)bad.push((k*15)+'°:'+q.o.join('+'));}
 if(bad.length||far<.12||!edge)ng++;console.log(bad.length?'×':'○',w+'x'+h,'端に出た向き',edge,'重なり',bad.length,bad.join(' '),'真ん中からいちばん近い所',far.toFixed(2));}
console.log(ng?'NG':'全部 ○');
