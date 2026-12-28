// スマホが部屋を作る側のとき、別のアプリに切りかえて戻る場面。HOST=ph DRAW=none node coop.mjs ./phbg.mjs（K=待つ,短い,長い,相方 で選ぶ）。「全部 OK」なら通過
// 閉じている間は、ページの動きを全部止める（スマホは、裏に回ったページを眠らせる）。NS=home を付けると（t/vpn/net.sh の回線の中で動かすとき）、その間の通信も止める
//  待つ … 番号を送るために画面を閉じている間に、相手が番号を入れる。戻ったら、つながるか　　短い・長い … 作戦の途中で 6 秒・40 秒だけ閉じる。戻ったら、二人とも続きができるか　　相方 … 参加した側が 50 秒閉じる。戻ったら、自動で作戦に戻るか
import {go,wait,pl,calm} from './go.mjs';import {execSync} from 'child_process';const {A,B,S,st}=C,K=(process.env.K||'待つ,短い,長い,相方').split(',');let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
const vis=(h,p=A)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{get:()=>h,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'));},h);
const net=on=>{if(!process.env.NS)return;for(const c of ['INPUT','OUTPUT'])execSync(`ip netns exec ${process.env.NS} iptables -${on?'D':'I'} ${c} ! -i lo -j DROP`.replace('! -i lo',c==='INPUT'?'! -i lo':'! -o lo'));};
const sleep=async(sec,p=A)=>{await p.evaluate(ms=>{setTimeout(()=>{const t=Date.now()+ms;while(Date.now()<t);},30);},sec*1000);net(0);await S(sec*1000-1500);},msg=p=>p.evaluate(()=>__vr.NET.msg);
const fresh=async()=>{const t=await B.evaluate(()=>__vr.NET.lastSnap);await S(700);return await B.evaluate(()=>__vr.NET.lastSnap)>t;}; // 相方に、新しい知らせが届いているか
if(K.includes('待つ')){await A.evaluate(()=>{const W=window.WebSocket;window.WebSocket=function(...a){if(window.__off){a[0]='ws://127.0.0.1:9001/';}const w=new W(...a);(window.WSS=window.WSS||[]).push(w);return w;};window.WebSocket.OPEN=1;window.WebSocket.prototype=W.prototype;__vr.hostRoom();});
 await wait(()=>A.evaluate(()=>!!__vr.NET.room));const code=await A.evaluate(()=>__vr.NET.code);await vis(true);await A.evaluate(()=>{window.__off=1;for(const w of WSS)w.close();});await S(1500); // スマホが眠って、引き合わせのサーバーとの線が切れる
 await B.evaluate(c=>{__vr.NET.nick='ポメ';__vr.joinRoom(c);},code);let m='';const w1=await wait(async()=>(m=await msg(B)).includes('まだ見つかりません'),20000);ok('閉じている間は、待っていると出る',w1!=='時間切れ',w1+' '+m);
 await S(3000);await A.evaluate(()=>{window.__off=0;});await vis(false);ok('戻ったら、つながる',(await wait(async()=>(await st(B)).mate&&(await st(A)).mate,40000))!=='時間切れ',await msg(A)+' ／ '+await msg(B));
 // 待っている間にやめる
 await B.tap('#coBtn');await B.tap('#coopLeave');await S(500);await B.evaluate(()=>{__vr.joinRoom('0000');});await wait(async()=>(await msg(B)).includes('まだ見つかりません'),20000);await B.tap('#coopLeave');await S(9000);const e=await st(B);ok('待っている間に「部屋を出る」でやめる',!e.role&&!e.mate,await msg(B)||'（文なし）');
 await B.evaluate(c=>{__vr.joinRoom(c);},code);ok('もう一度つなぐ',(await wait(async()=>(await st(B)).mate&&(await st(A)).mate,30000))!=='時間切れ');await A.evaluate(()=>__vr.VRstart(1));}
else{await go(1);}
await wait(pl,60000);await calm();await S(1500);
for(const [k,sec] of [['短い',6],['長い',40]])if(K.includes(k)){const t0=(await st(A)).t,ep=await B.evaluate(()=>__vr.NET.ep);await vis(true);await S(300);await sleep(sec);
 const b=await st(B),t=await B.evaluate(()=>[...document.querySelectorAll('body *:not(script):not(style)')].filter(e=>!e.children.length&&/閉じています|途切れています/.test(e.textContent)).map(e=>e.textContent.slice(0,60)).join('／'));ok(`${k}（${sec}秒）閉じている間、相方は作戦の中で待つ`,b.s==='playing',b.s+' '+t);
 net(1);await S(1600);await vis(false);const w=await wait(async()=>await pl()&&await fresh(),60000);ok('  戻ったら、二人とも続き',w!=='時間切れ',w);await S(1500);const x=await A.evaluate(()=>{const P=__vr.P;P.pos.x+=6;return P.pos.x;});ok('  位置が伝わる',(await wait(()=>B.evaluate(x=>{const r=__vr.RP_();return !!r&&Math.abs(r.pos.x-x)<1.5;},x),12000))!=='時間切れ');
 const a2=await st(A),b2=await st(B);ok('  同じ作戦のまま',b2.s==='playing'&&a2.s==='playing'&&a2.seed===b2.seed,[t0,a2.t,a2.al,b2.al,await A.evaluate(()=>!document.querySelector('#pause').hidden)]);await A.evaluate(()=>{if(!document.querySelector('#pause').hidden)document.querySelector('#resumeBtn').click();});
 const y=await B.evaluate(()=>{const P=__vr.P;P.pos.x+=5;return P.pos.x;});ok('  相方の位置も伝わる',(await wait(()=>A.evaluate(x=>{const r=__vr.RP_();return !!r&&Math.abs(r.pos.x-x)<1.5;},y),12000))!=='時間切れ');}
if(K.includes('相方')){await vis(true,B);await S(300);await sleep(50,B);const a=await st(A);ok('相方が閉じている間、作った側は一人で続く',a.s==='playing'&&!a.on,JSON.stringify([a.s,a.on,a.t]));net(1);await S(1600);await vis(false,B);
 const w=await wait(async()=>await pl()&&await fresh(),60000);ok('  戻ったら、自動で作戦に戻る',w!=='時間切れ',w);const y=await B.evaluate(()=>{const P=__vr.P;P.pos.x+=5;return P.pos.x;});ok('  相方の位置も伝わる',(await wait(()=>A.evaluate(x=>{const r=__vr.RP_();return !!r&&Math.abs(r.pos.x-x)<1.5;},y),12000))!=='時間切れ');const a2=await st(A),b2=await st(B);ok('  同じ街',a2.seed===b2.seed&&a2.al===b2.al,[a2.al,b2.al,await B.evaluate(()=>!document.querySelector('#pause').hidden)]);}
console.log(ng?`NG ${ng}`:'全部 OK');
