// 二人プレイで、作戦ごとの記録（part_sk.js の kiOf）が、二人とも同じ数で残るか（部屋を作った側の数にそろえる）。相方の画面の数が少しずれていても、結果の画面と記録は同じになる
//   ML=32 DRAW=none node coop.mjs ./kironet.mjs（HOST=ph も。ML は 29 から先の作戦の番号より 1 小さい数。「全部 OK」なら通過。約 40 秒）
import {go,wait} from './go.mjs';const {A,B,S}=C,E=process.env;let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
const X=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),cut=w=>/切れ/.test(w);
await go(+(E.ML||32));const n=await X(A,'MISSIONS[stageIdx].sk'),old=!await X(B,'typeof kiNum==="function"').catch(()=>false),oldA=!await X(A,'typeof kiNum==="function"').catch(()=>false);console.log('作戦',n,'部屋が前の版',oldA,'相方が前の版',old);
await S(2500);if(!oldA)await X(A,`(()=>{save.hito={};kiOf(${n})[2]=()=>777;return 1;})()`);if(!old)await X(B,`(()=>{save.hito={'${n}':9};kiOf(${n})[2]=()=>700;return 1;})()`);
await X(A,'(()=>{endGame(true);return 1;})()');ok('二人とも作戦成功',!cut(await wait(async()=>await X(A,'G.state')==='win'&&await X(B,'G.state')==='win',20000)),[await X(A,'G.state'),await X(B,'G.state')]);await S(3200);
const r=p=>X(p,`JSON.stringify([(save.hito||{})[${n}]||0,$('resSub').textContent])`).then(JSON.parse),a=await r(A),b=await r(B);
if(!oldA)ok('部屋を作った側に残る',a[0]===777&&a[1].includes(' 777 '),a);if(!old)ok(oldA?'前の版の部屋では、自分の画面の数が残る':'相方にも、同じ数が残る',b[0]===(oldA?700:777)&&b[1].includes(oldA?' 700 ':' 777 '),b);
console.log(ng?`× ${ng} 件`:'全部 OK');
