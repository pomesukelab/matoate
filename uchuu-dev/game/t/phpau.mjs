// 部屋を作った側が一人で先に出撃し、一時停止している間に、相方が入ってくる。再開したら、二人とも動いているか。HOST=ph でスマホ同士
import {wait,pl} from './go.mjs';const {A,B,S,st}=C;let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'○':'×',k,d);};
const btn=k=>A.evaluate(k=>{const h=__vr.UI.hits.find(h=>h.s===k);if(h)h.fn();return !!h;},k),note=()=>A.evaluate(()=>(document.querySelector('#saveNote').textContent||'')+' ／ '+(__vr.UI.svN||''));
await A.evaluate(()=>{__vr.hostRoom();});await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await A.evaluate(()=>__vr.VRstart(1));await wait(async()=>(await st(A)).s==='playing'&&!(await st(A)).load,150000);await S(1500);await A.evaluate(()=>{__vr.P.invuln=1e9;});
await A.evaluate(()=>{if(__vr.VR.on)__vr.ev_('vrPause()');else __vr.pause_();});await S(800);ok('一人で一時停止',(await st(A)).s==='paused');
await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);await wait(async()=>(await st(A)).mate&&(await st(B)).mate,20000);await S(2500);const a=await st(A),b=await st(B);ok('止まっている間は、待つ',a.s==='paused'&&!a.on&&b.s==='title',`${a.s} ${b.s}`);console.log('  部屋を作った側',await note());console.log('  参加した側',b.msg);
if(process.env.SHOT)await C.shot(A,'co_pause');
await A.evaluate(()=>{if(__vr.VR.on)__vr.ev_('vrResume()');else document.querySelector('#resumeBtn').click();});ok('再開したら二人とも作戦中',(await wait(pl,60000))!=='時間切れ',JSON.stringify([(await st(A)).s,(await st(B)).s]));
const t=(await st(A)).t;await S(2500);ok('時間が進む',(await st(A)).t>t+.3);
// 相方がいる間の一時停止は、止まらない（前からの決まり）。そのあと抜けて、また入る
await A.evaluate(()=>{if(__vr.VR.on)__vr.ev_('vrPause()');else __vr.pause_();});await S(600);const t2=(await st(A)).t;await S(2000);ok('二人のときは、一時停止の画面でも進む',(await st(A)).t>t2+.3);await A.evaluate(()=>{if(__vr.VR.on)__vr.ev_('vrResume()');else document.querySelector('#resumeBtn').click();});
console.log(ng?`× ${ng} 件`:'全部 ○');
