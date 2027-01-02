// 二人プレイ：作戦から題字（作戦を選ぶ画面）へもどったあとに、戦場の音が残らないか。部屋を作った側がもどる（相方もいっしょにもどる）、参加した側だけがもどる（作った側の音は続く）、作った側のページが閉じる（相方だけが残ってもどる）。見る物は nokorioto.mjs と同じ
//   HOST=ph DRAW=none node coop.mjs ./nokoriotonet.mjs（約 1 分。HOST=ph なしも。PAGE=index.html PAGE2=前の版.html と、その逆で、前の版の相手：新しい版の側だけを見る。「全部 OK」なら通過）
import {go,wait,pl} from './go.mjs';const {A,B,S,st}=C,E=process.env,OA=!!E.PAGE&&E.PAGE!=='index.html',OB=!!E.PAGE2&&E.PAGE2!=='index.html'; // 前の版の側は見ない
let ng=0;const J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),ok=(n,b,m='')=>{if(!b)ng++;console.log(b?'OK':'NG',n,m);};
const tap=p=>J(p,`(()=>{if(!AC)initAudio();loadSfx();bgmStart();BGM.g.disconnect();window.PL=[];const a=playS;playS=function(n,q){const r=a(n,q);if(r)PL.push(n);return r;};const v=vaPlay;vaPlay=function(n,q,o){const r=v(n,q,o);if(r)PL.push(n);return r;};const b=nz;nz=function(q){PL.push('(ザー)');return b(q);};const c=tn;tn=function(q){PL.push('(ピー)');return c(q);};
 const an=AC.createAnalyser();an.fftSize=16384;master.connect(an);const B=new Float32Array(an.fftSize);window.LV=()=>{an.getFloatTimeDomainData(B);let m=0;for(const v of B)m=Math.max(m,Math.abs(v));return +m.toFixed(5);};return 1;})()`);
const calm=p=>J(p,'(()=>{P.maxhp=P.hp=1e6;P.invuln=1e9;return 1;})()'),foe=()=>J(A,`(()=>{G.pending=[{type:'ant',n:1,t:1e9}];for(let i=0;i<8;i++){const a=i*.8,e=spawnEnemy(i%4?'ant':'spider',P.pos.x+Math.sin(a)*16,P.pos.z+Math.cos(a)*16);if(e){e.aggro=true;e.hp=1e5;}}return 1;})()`);
const names=async p=>{const r={};for(const n of JSON.parse(await J(p,'JSON.stringify(PL)'))){const k=n.replace(/\d+$/,'');r[k]=(r[k]||0)+1;}return Object.entries(r).sort((a,b)=>b[1]-a[1]);};
const loud=async(p,n)=>{await J(p,'(()=>{PL.length=0;return 1;})()');let m=0;const t=await wait(async()=>{m=Math.max(m,await J(p,'LV()'));return await J(p,'PL.length')>6&&m>.003;},15000);ok(n+'：作戦の中では鳴る',t!=='時間切れ',`${await J(p,'PL.length')} 個、大きさ ${m}`);};
const quiet=async(p,n)=>{const t=await wait(async()=>await J(p,'G.state')==='title',12000);await S(700);await J(p,'(()=>{PL.length=0;return 1;})()');await S(2600);let m=0;for(let i=0;i<5;i++){m=Math.max(m,await J(p,'LV()'));await S(250);}const L=await names(p);
 ok(n+'：もどったあと、鳴らした音',t!=='時間切れ'&&!L.length,`${L.map(q=>q.join(' ')).slice(0,8).join('、')}（もどるまで ${t}）`);ok(n+'：もどって 3 秒たったときの大きさ',m<.0001,String(m));const f=await J(p,"[...[...ALO.keys()],...Object.keys(AMB.L),rainSrc?'雨':'',TK.snd?'車両':'',G.song?'歌':'',AUD.cur?'無線':''].filter(Boolean).join(' ')");ok(n+'：残っている物',!f,f);};
await go(+(E.ML||1));for(const p of [A,B])await tap(p);for(const p of [A,B])await calm(p);await wait(()=>J(A,'EV.raw&&!!EV.v.ant_die&&AS.raw&&!AS.n'),25000);
const two=[[A,'作った側'],[B,'参加した側']].filter(q=>q[0]===A?!OA:!OB);
await foe();for(const [p,n] of two)await loud(p,'1 回目 '+n);
await J(A,E.HOST==='ph'?"(()=>{$('quitBtn').click();return 1;})()":"(()=>{vrLobby();return 1;})()");await Promise.all(two.map(([p,n])=>quiet(p,'作った側がもどる '+n)));
await A.evaluate(m=>__vr.VRstart(m),+(E.ML||1));console.log('もう一度出撃',await wait(pl,120000));for(const p of [A,B])await calm(p);await foe();for(const [p,n] of two)await loud(p,'2 回目 '+n);
await J(B,"(()=>{$('quitBtn').click();return 1;})()");if(!OB)await quiet(B,'参加した側だけがもどる 参加した側');await foe();await loud(A,'参加した側だけがもどる 作った側（続いている）');
if(!OB){await B.evaluate(()=>{const e=document.querySelector('#coopWant');if(e)e.click();});const t=await wait(pl,60000);console.log('途中から加わる',t);await calm(B);await foe();await loud(B,'3 回目 参加した側');await A.goto('about:blank').catch(()=>{});await quiet(B,'作った側のページが閉じる 参加した側');}
for(const p of OB?[A]:[B]){const e=await J(p,'frame.err?String(frame.err.stack).slice(0,300):""');ok('動作のエラーなし',!e,e);}console.log(ng?`NG ${ng} 件`:'全部 OK');
