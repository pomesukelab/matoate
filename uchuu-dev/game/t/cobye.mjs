// 二人プレイ：相手がページを閉じた・読み直した・部屋を出たとき、すぐ分かるか。作り直した部屋が同じ番号で、相方が自動で戻るか（part_net.js の bye・coMem を変えたとき）
//   HOST=ph EXB=1 DRAW=none node coop.mjs ./cobye.mjs     K=greload,gleave,hreload,hleave で選ぶ（Quest が部屋を作る側のときは、始めの 2 つだけ）。最後が「全部 OK」なら通過
import {go,wait,pl} from './go.mjs';const {A,B,S,st}=C;let ng=0;const ok=(n,v,x='')=>{if(!v)ng++;console.log(v?'OK':'NG',n,x);};
const K=(process.env.K||'greload,gleave,hreload,hleave').split(',');
// 残った側の変化を、その画面の時計で記録する（相手のページを閉じている間は、外からたずねても返事が遅い）
const watch=p=>p.evaluate(()=>{clearInterval(window.WT);window.WL=[];let last='';const v=__vr,N=v.NET;window.WT=setInterval(()=>{const q=[v.G.state,N.on?1:0,N.matePeer?1:0,N.away?1:0,N.role||'-',v.RP_()?1:0].join(' ');if(q!==last){last=q;WL.push([Date.now(),q,N.msg||'']);}},40);});
const seen=(p,re,t0)=>p.evaluate(([s,t0])=>{const q=WL.find(q=>q[0]>=t0-50&&new RegExp(s).test(q[1]));return q?{ms:q[0]-t0,msg:q[2]}:null;},[re.source,t0]);
const until=async(p,re,t0,ms=20000)=>{const t=Date.now();for(;;){const q=await seen(p,re,t0);if(q||Date.now()-t>ms)return q;await S(200);}};
const ready=async p=>{for(let i=0;i<90;i++){await S(700);if(await p.evaluate(()=>!!window.__vr&&document.body.classList.contains('ready')).catch(()=>false))break;}await S(800);};
const reload=async p=>{const t=Date.now();await p.evaluate(()=>{localStorage.setItem('T0','');addEventListener('pagehide',()=>localStorage.setItem('T0',Date.now()),true);});await p.reload({timeout:60000});const h=await p.evaluate(()=>+localStorage.getItem('T0'));return h||t;};
const clk=(p,q)=>p.evaluate(q=>{const e=document.querySelector(q),r=e&&!e.hidden&&e.getBoundingClientRect().width>0;if(r)e.click();return !!r;},q),msg=p=>p.evaluate(()=>__vr.NET.msg);
await go(1);const code=await A.evaluate(()=>__vr.NET.code);console.log('部屋',code);await S(1500);
if(K.includes('greload')){ // 参加した側が、作戦の途中でページを読み直す → 部屋を作った側はすぐ一人になり、番号が入ったままの画面から戻れる
  await watch(A);const t=await reload(B);const q=await until(A,/^playing 0 0 0 host 0$/,t);ok('読み直し：部屋を作った側がすぐ気づく',q&&q.ms<1500,q&&q.ms+'ms '+q.msg);await ready(B);
  ok('読み直し：番号が入ったまま',(await B.evaluate(()=>document.querySelector('#coopCode').value))===code,await msg(B));
  await clk(B,'#coBtn');await S(400);ok('読み直し：「番号で参加」を押せる',await clk(B,'#coopJoin'));await wait(async()=>(await st(B)).mate,20000);if(await clk(B,'#coopWant'))0;await S(300);await clk(B,'#coopWant');
  ok('読み直し：作戦に戻る',!/切れ/.test(await wait(pl,60000)),JSON.stringify([(await st(A)).s,(await st(B)).s]));await S(1500);}
if(K.includes('gleave')){ // 参加した側が、作戦室へ戻って「部屋を出る」
  await watch(A);await B.evaluate(()=>__vr.toTitle());await S(800);const t=await A.evaluate(()=>Date.now());await clk(B,'#coBtn');await S(200);ok('部屋を出る（参加した側）を押せる',await clk(B,'#coopLeave'));
  const q=await until(A,/^playing 0 0 0 host 0$/,t);ok('部屋を出る：作った側がすぐ気づく',q&&q.ms<2500,q&&q.ms+'ms '+q.msg);
  await S(500);await B.evaluate(c=>{document.querySelector('#coopCode').value=c;},code);await clk(B,'#coopJoin');await wait(async()=>(await st(B)).mate,20000);await S(400);await clk(B,'#coopWant');ok('もう一度入る',!/切れ/.test(await wait(pl,60000)));await S(1500);}
if(K.includes('hreload')){ // 部屋を作った側が、作戦の途中でページを読み直す → 参加した側は作戦室へ戻って待ち、同じ番号で作り直すと自動でつながる
  await watch(B);const t=await reload(A);const q=await until(B,/ 0 0 0 guest/,t);ok('作った側の読み直し：参加した側がすぐ気づく',q&&q.ms<1500,q&&q.ms+'ms');const q2=await until(B,/^title 0 0 0 guest/,t);ok('作った側の読み直し：作戦室へ戻る',q2&&q2.ms<6000,q2&&q2.ms+'ms '+await msg(B));await ready(A);
  console.log('   作った側の案内',await msg(A));await clk(A,'#coBtn');await S(400);ok('「部屋を作る」を押せる',await clk(A,'#coopHost'));await wait(()=>A.evaluate(()=>!!__vr.NET.room),20000);
  ok('同じ番号',(await A.evaluate(()=>__vr.NET.code))===code,await msg(A));const w=await wait(async()=>(await st(B)).mate&&(await st(A)).mate,40000);ok('相方が自動でつながる',!/切れ/.test(w),w+' '+await msg(B));
  await A.evaluate(()=>__vr.startGame(1));ok('もう一度二人で出撃',!/切れ/.test(await wait(pl,120000)));await S(1500);}
if(K.includes('hleave')){ // 部屋を作った側が「部屋を出る」
  await A.evaluate(()=>__vr.toTitle());await wait(async()=>(await st(B)).s==='title',10000);await S(600);await watch(B);const t=await B.evaluate(()=>Date.now());await clk(A,'#coBtn');await S(200);ok('部屋を出る（作った側）を押せる',await clk(A,'#coopLeave'));
  const q=await until(B,/^title 0 0 0 - /,t);await S(200);ok('部屋を出る：参加した側がすぐ気づく',q&&q.ms<2500,q&&q.ms+'ms '+await msg(B));
  await clk(A,'#coopHost');await wait(()=>A.evaluate(()=>!!__vr.NET.room),20000);ok('作り直しても同じ番号',(await A.evaluate(()=>__vr.NET.code))===code);}
console.log(ng?`NG ${ng} 件`:'全部 OK');
