// 二人プレイ：片方がこわした建物の崩れる音と、かけらが地面に当たる音が、両方の画面で鳴るか（Quest が部屋を作るときは、Quest の音の出し方 vaPlay も通る）。最後が「全部 OK」なら通過
//   HOST=ph DRAW=none node coop.mjs ./garenet.mjs（スマホ同士）、DRAW=none node coop.mjs ./garenet.mjs（Quest が部屋を作る）　PAGE=index.html PAGE2=前の版.html（参加する側だけ前の版。部屋を作った側だけを見る）
import {go,calm,wait} from './go.mjs';const {A,B,S}=C,E=process.env,OLD=!!E.PAGE2&&E.PAGE2!=='index.html';let ng=0;const J=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s),ok=(n,b,m='')=>{if(!b)ng++;console.log(b?'OK':'NG',n,m);};
await go(+(E.ML||1));await calm();for(const p of [A,B])await J(p,'(()=>{P.maxhp=P.hp=1e6;P.invuln=1e9;return 1;})()');
await J(A,"(()=>{npcShoot=()=>{};window.HOLD=setInterval(()=>{for(const n of npcs){n.pos.set(0,-60,0);n.alive=false;}G.pending=[{type:'ant',n:1,t:99999}];for(const e of enemies)if(!e.dead){e.dead=true;e.deathT=0;}},30);return 1;})()");
const N=OLD?[A]:[A,B];for(const p of N)await J(p,"(()=>{window.PL=[];const o=playAt;playAt=function(n,q,z){const r=o(n,q,z);PL.push([n,+(G.time||0).toFixed(2),+((z&&z.gain)||1).toFixed(3),r?1:0]);return r;};return 1;})()");
console.log('音',await wait(async()=>{for(const p of N)if(!await J(p,'GR.ok&&!AS.n&&!!AS.v.kz&&!!AS.v.kc'))return false;return true;},40000));
const pick=`(()=>{const L=buildings.map((b,i)=>[i,b]).filter(([i,b])=>b.state===0&&b.hp!==Infinity&&ruKind(b)==='rc'&&b.h<45&&!(window.US||[]).includes(i));L.sort((a,b)=>Math.hypot(a[1].minX-P.pos.x,a[1].minZ-P.pos.z)-Math.hypot(b[1].minX-P.pos.x,b[1].minZ-P.pos.z));(window.US=window.US||[]).push(L[0][0]);return L[0][0];})()`;
for(const [who,p] of [['部屋を作った側',A],['参加した側',B]]){if(OLD&&p===B)continue;
  const i=await J(A,pick);for(const [q,dx] of [[A,-3],[B,3]])await J(q,`(()=>{const b=buildings[${i}],x=(b.minX+b.maxX)/2+${dx},z=b.maxZ+18;P.pos.set(x,floorAt(x,z),z);P.vel.set(0,0,0);return 1;})()`);await S(700);for(const q of N)await J(q,'(()=>{PL.length=0;return 1;})()');
  if(p===A)await J(A,`(()=>{damageBuilding(buildings[${i}],1e9);return 1;})()`);
  else for(let k=0;k<14&&await J(A,`buildings[${i}].state`)===0;k++){await J(B,`(()=>{const b=buildings[${i}];explode(new V3((b.minX+b.maxX)/2,2,b.maxZ+.4),6,4000);return 1;})()`);await S(400);}
  const t=await wait(async()=>{for(const q of N)if(await J(q,`buildings[${i}].state`)!==2)return false;return true;},30000);await S(1500);
  const cn=[];for(const q of N){const r=JSON.parse(await J(q,"JSON.stringify([PL.filter(q=>/^s_k[zis]/.test(q[0])),PL.filter(q=>/^s_k[cdwtp]/.test(q[0])).length,PL.filter(q=>/^s_ka/.test(q[0])).length])"));ok(`${who}がこわした建物の音（${q===A?'部屋を作った側':'参加した側'}の画面）`,r[0].length>=1&&r[0].every(q=>/^s_kz/.test(q[0])&&q[3]===1)&&r[1]>=3,`${r[0].map(q=>q[0]+' '+q[2]).join(' ')}、かけら ${r[1]} 回、土 ${r[2]} 回　${t}`);cn.push(r[0].length);}if(cn.length>1)ok('崩れた数が、両方の画面で同じ',cn[0]===cn[1],cn.join(' と '));}
for(const p of N)ok('動作のエラーなし',!(await J(p,'frame.err?1:0')),await J(p,'frame.err?String(frame.err.stack).slice(0,300):""'));console.log(ng?`NG ${ng} 件`:'全部 OK');
