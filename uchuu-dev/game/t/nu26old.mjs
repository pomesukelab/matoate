// 二人プレイで、相方のページが前の版（作戦 26 を知らない）のとき、26 番には出撃せず、ほかの作戦は遊べるか。相方も新しい版なら、26 番が二人で始まるか。どちらも「全部 OK」なら通過（各 30 秒）
//   DRAW=none PAGE=index.html PAGE2=前の版.html node coop.mjs ./nu26old.mjs　／　DRAW=none node coop.mjs ./nu26old.mjs　（HOST=ph で、部屋を作る側もスマホ）
//   MI=27 で、ほかの作戦（番号 -1。27 番なら 26）を、それを知らない前の版の相手と試す
import {wait,pl} from './go.mjs';const {A,B,S}=C;let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
const on=p=>s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),h=on(A),g=on(B),go=m=>h(`(()=>{VR.on?vrStart(${m}):startGame(${m});return 1;})()`);
const MI=+(process.env.MI||25),N=MI+1,GL=await g('MISSIONS.length'),OLD=GL<N;console.log('作戦の数 部屋',await h('MISSIONS.length'),'相方',await g('MISSIONS.length'));
await h('(()=>{hostRoom();return 1;})()');await wait(()=>h('!!NET.room'),20000);const code=await h('NET.code');await g(`(()=>{NET.nick='ポメ';joinRoom('${code}');return 1;})()`);ok('つながる',await wait(()=>h('!!NET.matePeer'),30000));ok('相方の作戦の数',await h('NET.mateMn')===GL,await h('NET.mateMn'));
await h(`(()=>{selMission=${MI};missionInfo(${MI});coGo();return 1;})()`);ok('出撃のボタン',await h("$('goBtn').disabled")===OLD,await h("$('goBtn').textContent"));await go(MI);
if(OLD){await S(1500);ok(N+' 番は始まらない',await h('G.state')==='title'&&await g('G.state')==='title'&&!await h('VR.loading'),await h('NET.msg'));await go(1);ok('2 番は二人で始まる',await wait(pl,90000)!=='時間切れ'&&await h('stageIdx')===1&&await g('stageIdx')===1);}
else ok(N+' 番が二人で始まる',await wait(pl,90000)!=='時間切れ'&&await h('M26.on')&&await g('M26.on')&&await h('stageIdx')===MI&&await g('stageIdx')===MI,[await h('stageIdx'),await g('stageIdx')]);
console.log(ng?`× ${ng} 件`:'全部 OK');
