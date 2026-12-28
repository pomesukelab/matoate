// 二人プレイの作戦26で、相方が途中から加わったとき（読み直し、入り直し、「続きから」）、相方の画面も同じ場面になるか。DRAW=none node coop.mjs ./nu26join.mjs（「全部 OK」なら通過。HOST=ph も）
//   K=2,3,4,5,sv で選ぶ（2 起き上がる、3 撤退、4 ヘリが来る、5 ヘリの中、sv 部屋を作った側が「続きから」）
import {go,wait,pl} from './go.mjs';const {A,B,S,st}=C,K=(process.env.K||'2,3,4,5,sv').split(','),HP=process.env.HOST==='ph';let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
const X=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),h=s=>X(A,s),g=s=>X(B,s);
const Q=`({ph:M26.ph,t:+M26.t.toFixed(1),N:M26.o?[+M26.o.pos.x.toFixed(1),+M26.o.pos.z.toFixed(1),+M26.o.yaw.toFixed(2),M26.o.st,+M26.o.wk.toFixed(2)]:null,H:M26.heli?[+M26.heli.x.toFixed(1),+M26.heli.y.toFixed(1),+M26.heli.z.toFixed(1),M26.heli.st]:null,goal:M26.goal&&M26.goal.k||0,ride:M26.ride|0,tr:M26.tr.length/3,wire:NW.n,rock:buildings.filter(b=>b.mesh&&!b.mesh.scale.y).length,Py:+(P.pos.y-groundY(P.pos.x,P.pos.z)).toFixed(1),s:G.state,on:NET.on?1:0})`;
const chk=async k=>{const [a,b]=await Promise.all([h(Q),g(Q)]);console.log(k,'部屋',JSON.stringify(a),'\n   相方',JSON.stringify(b));
  ok(k+'：同じ段階と時間',a.ph===b.ph&&Math.abs(a.t-b.t)<2.5,[a.ph,b.ph,a.t,b.t]);ok(k+'：目あてが同じ',a.goal===b.goal,b.goal);ok(k+'：山の姿と場所',a.N[3]===b.N[3]&&Math.hypot(a.N[0]-b.N[0],a.N[1]-b.N[1])<10&&Math.abs(a.N[4]-b.N[4])<.15,[a.N,b.N]);
  if(a.ph>2){ok(k+'：電線は切れている',b.wire===14,b.wire);ok(k+'：足あとと、割れた岩',b.tr>=a.tr-3&&Math.abs(a.rock-b.rock)<2,[a.tr,b.tr,a.rock,b.rock]);}if(a.H||b.H)ok(k+'：ヘリの場所',a.H&&b.H&&Math.hypot(a.H[0]-b.H[0],a.H[1]-b.H[1],a.H[2]-b.H[2])<16,[a.H,b.H]);if(a.ride||b.ride)ok(k+'：相方も乗っている',a.ride===1&&b.ride===1&&b.Py>8,b.Py);};
const SK='if(M26.ph<3){m26Go(3);m26Late();}1'; // 起き上がる所をとばすときは、立った姿にしておく
const put=(p,x,z)=>X(p,`(()=>{P.pos.set(${x},groundY(${x},${z})+.1,${z});P.vel.set(0,0,0);return 1;})()`);
const again=async k=>{await B.evaluate(()=>__vr.toTitle());ok(k+'：部屋を作った側は一人で続ける',!/切れ/.test(await wait(async()=>!(await st(A)).on,15000)));await S(1200);await wait(()=>B.evaluate(()=>{const b=document.querySelector('#coopWant');if(b&&!b.hidden&&!b.disabled){b.click();return true;}const c=document.querySelector('#coBtn');if(c)c.click();return false;}),15000);
  const w=await wait(pl,90000);ok(k+'：相方が入り直す',!/切れ/.test(w),w);await g('P.invuln=1e9;1');await wait(async()=>(await g('M26.ph'))===(await h('M26.ph')),8000);await S(2500);};
await go(25);await h('P.invuln=1e9;1');await g('P.invuln=1e9;1');ok('山の模型を読む',!/切れ/.test(await wait(async()=>(await h('!!M26.o'))&&(await g('!!M26.o')),60000)));await h("window.KEEP=setInterval(()=>__vr.ev_('for(const e of enemies)if(!e.dead)e.pos.z=Math.max(e.pos.z,270);P.hp=P.maxhp;P.invuln=9'),500);1");
await put(A,-12,-90);
if(K.includes('2')){await h('m26Go(1);M26.say=1;m26Go(2);1');await wait(()=>h('M26.t>3'),20000);await again('起き上がる');await chk('起き上がる');}
if(K.includes('3')||K.includes('sv')){await h(SK);await put(A,40,-20);await wait(()=>h('M26.t>9&&M26.tr.length>9'),60000);await put(A,120,110);await S(9000);}
if(K.includes('3')){await again('撤退');await chk('撤退');}
if(K.includes('sv')){await h(HP?'svManual();1':"(vrPause(),svManual());1");await S(600);await h(HP?'toTitle();1':'vrLobby();1');ok('相方もタイトルへ',!/切れ/.test(await wait(async()=>(await st(B)).s==='title',15000)));await S(1500);await h("svPlay(25,'m');1");const w=await wait(pl,150000);ok('続きから：二人とも作戦中',!/切れ/.test(w),w);await g('P.invuln=1e9;1');await wait(async()=>(await g('M26.ph'))===3,8000);await S(2500);await chk('続きから');}
if(K.includes('4')||K.includes('5')){await h(SK);await put(A,190,190);await wait(()=>h('M26.ph>=4'),20000);await h('M26.t=15.5;1');await wait(()=>h('!!M26.heli&&M26.heli.t>3'),30000);}
if(K.includes('4')){await again('ヘリが来る');await chk('ヘリが来る');}
if(K.includes('5')){await wait(()=>h('M26.heli.st===2'),40000);await put(A,202.5,204.5);await wait(()=>h('M26.ph===5'),40000);await S(3000);await again('ヘリの中');await chk('ヘリの中');await S(12000);await chk('離れる');
  await h('M26.t=50;radioQ=[];subT=0;1');const w=await wait(async()=>(await h('G.state'))==='win'&&(await g('G.state'))==='win',60000);ok('二人とも作戦成功',!/切れ/.test(w),w);}
console.log(ng?`× ${ng} 件`:'全部 OK');
