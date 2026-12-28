// 作戦の途中で、画面の中身（WebGL）が消えたとき：保存して、ページを開き直し、続きから始められるか。HOST=ph DRAW=none node coop.mjs ./gllost.mjs。「全部 ○」なら通過（SHOT=1 で絵）
import {wait,pl} from './go.mjs';const {A,B,S,st,shot}=C,PIC=async(p,n)=>{if(process.env.SHOT)await shot(p,n);};let ng=0;const ok=(n,c,x='')=>{if(!c)ng++;console.log(c?'○':'×',n,typeof x==='string'?x:JSON.stringify(x));};
const lose=p=>p.evaluate(()=>{window.OLD=1;__vr.ev_("renderer.getContext().getExtension('WEBGL_lose_context').loseContext()");}),back=async p=>{const w=await wait(()=>p.evaluate(()=>!window.OLD&&!!window.__vr&&document.body.classList.contains('ready')).catch(()=>false),60000);await S(900);return w;},card=p=>p.evaluate(()=>(document.querySelector('#glCard')||{}).textContent||'');
const vis=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{get:()=>h,configurable:true});document.dispatchEvent(new Event('visibilitychange'));},h);
// 1 人のとき
await A.evaluate(()=>__vr.startGame(1));await wait(async()=>(await st(A)).s==='playing',60000);await A.evaluate(()=>{const v=__vr;v.P.invuln=1e9;v.G.kills=7;v.G.wave=1;v.G.time=95;v.P.pos.x+=9;});await S(1500);const p0=await st(A);
await lose(A);await S(300);ok('知らせが出る',/保存した/.test(await card(A)),await card(A));await PIC(A,'gl_消えた');ok('ひとりでに開き直す',(await back(A))!=='時間切れ');ok('続きからの案内',/続きから/.test(await card(A)),await card(A));await PIC(A,'gl_もどった');
await A.evaluate(()=>document.querySelector('#glCard button').click());await A.evaluate(()=>document.querySelector('#contBtn').click());await wait(async()=>(await st(A)).s==='playing',60000);await S(1200);const p1=await st(A);ok('さっきの所から始まる',p1.s==='playing'&&p1.wave===1&&p1.kills>=7&&Math.abs(p1.x-p0.x)<3,[p0.x,p0.z,p0.wave,'→',p1.x,p1.z,p1.wave,p1.kills]);
// すぐにまた消えたら、自動では開き直さない
await A.evaluate(()=>{__vr.P.invuln=1e9;});await lose(A);await S(3500);ok('続けて消えたときは、ボタンを待つ',await A.evaluate(()=>!!window.OLD)&&/開き直す/.test(await card(A)));await A.evaluate(()=>{sessionStorage.removeItem('hf.gl');document.querySelector('#glCard button').click();});await back(A);
// 二人プレイで、参加した側（裏に回っている間に消える）
await A.evaluate(()=>{__vr.hostRoom();});await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);await wait(async()=>(await st(B)).mate&&(await st(A)).mate);await A.evaluate(()=>__vr.startGame(0));ok('二人で出撃',(await wait(pl,60000))!=='時間切れ');for(const p of [A,B])await p.evaluate(()=>{__vr.P.invuln=1e9;});await S(1500);
await vis(B,true);await lose(B);await S(2500);ok('裏にいる間は、開き直さない',await B.evaluate(()=>!!window.OLD));await vis(B,false);await back(B);ok('二人プレイの画面が開き、番号が入っている',await B.evaluate(()=>!document.querySelector('#coop').hidden&&document.querySelector('#coopCode').value)===code,await B.evaluate(()=>document.querySelector('#coopSt').textContent));
await B.tap('#coopJoin');ok('押すと、作戦に戻る',(await wait(pl,60000))!=='時間切れ',await st(B));
// 二人プレイで、部屋を作った側
await A.evaluate(()=>{const v=__vr;v.G.kills=9;v.G.time=120;});await S(800);await lose(A);await back(A);ok('作った側: 二人プレイの画面と案内',await A.evaluate(()=>!document.querySelector('#coop').hidden)&&/同じ番号の部屋/.test(await card(A)),await A.evaluate(()=>document.querySelector('#coopSt').textContent));await PIC(A,'gl_二人');
await A.evaluate(()=>document.querySelector('#glCard button').click());await A.tap('#coopHost');ok('同じ番号の部屋に、相方が自動で戻る',(await wait(async()=>(await st(A)).mate&&await B.evaluate(()=>__vr.NET.room&&__vr.NET.room.connected()),40000))!=='時間切れ',[code,await A.evaluate(()=>__vr.NET.code)]);
console.log(ng?`× ${ng} 件`:'全部 ○');
