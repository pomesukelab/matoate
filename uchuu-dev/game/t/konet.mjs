// 二人プレイ：高架道路・神社・塔などを、部屋を作った側と相方のどちらが壊しても、2 台で同じ形に崩れるか。落ちている途中や、壊れたあとに相方が入り直しても、そろうか。最後が「全部 OK」なら通過
//   HOST=ph DRAW=none ML=1 node coop.mjs ./konet.mjs（スマホ同士）、DRAW=none ML=1 node coop.mjs ./konet.mjs（Quest が部屋を作る）　ML は 0・1・5・7
//   前の版の相手：PAGE=index.html PAGE2=前の版.html（参加する側が前の版）、PAGE=前の版.html PAGE2=index.html（部屋を作る側が前の版）
import {go,wait,pl,calm} from './go.mjs';const {A,B,S,st}=C,HP=process.env.HOST==='ph',ml=+(process.env.ML||1);let ng=0;const ok=(k,v,d='')=>{if(!v)ng++;console.log(v?'OK':'× NG',k,typeof d==='string'?d:JSON.stringify(d));};
const X=(p,s)=>p.evaluate(s=>{const r=__vr.ev_(s);return typeof r==='object'&&r!==null?JSON.parse(JSON.stringify(r)):r===undefined?null:r;},s),h=s=>X(A,s),g=s=>X(B,s);
const FP=`(()=>{const H=A=>{let h=0;for(let i=0;i<A.length;i++)h=(h*31+Math.round(A[i]*100))|0;return A.length+':'+h;};return KO().L.map(K=>({n:K.ty+' '+Math.round(K.x)+','+Math.round(K.z),階段:K.zs!==undefined,st:K.st,par:(K.par||[]).join(),形:K.st===2?(ZM.get(K.x+','+K.z)||[]).filter(m=>m.parent).map(m=>H(m.geometry.attributes.position.array)).sort().join(' '):'',山:K.rm?[K.rm.h,K.rm.w,K.rm.lo||[],K.rm.g0||[]].map(H).join('/'):'',箱:(K.bx||[]).map(b=>b.state).join('')}));})()`;
const HOLD="(()=>{P.invuln=1e9;P.maxhp=P.hp=1e6;npcShoot=()=>{};clearInterval(window.HOLD);window.HOLD=setInterval(()=>{try{P.hp=1e6;if(NET.guest)return;G.pending=[{type:'ant',n:1,t:99999}];for(const e of enemies)if(!e.dead){e.dead=true;e.deathT=0;}}catch(e){}},200);return 1;})()";
await go(ml);await calm();for(const p of [A,B])await X(p,HOLD);
const NA=await h("typeof KO==='function'"),NB=await g("typeof KO==='function'");console.log('壊れるしくみ：部屋を作った側',NA,'参加した側',NB);const alive=async p=>ok('動作のエラーなし（'+(p===A?'部屋を作った側':'参加した側')+'）',!(await X(p,'frame.err?1:0')),await X(p,'frame.err?String(frame.err.stack).slice(0,300):""'));
const OLD=(process.env.PAGE||'index.html')!==(process.env.PAGE2||process.env.PAGE||'index.html'); // 相方が pub76 までの版：高架道路の階段のある区間だけは、上り口の門と看板の倒れ方がちがう（pub77 で直した）ので、くらべない
const cmp=async k=>{const [a,b]=await Promise.all([h(FP),g(FP)]);ok(k+'：物の並びが同じ',a.length===b.length&&a.every((q,i)=>q.n===b[i].n),a.length+' / '+b.length);for(const f of ['st','par',...(HP?['形']:[]),'山','箱']){const d=a.filter((q,i)=>b[i]&&q[f]!==b[i][f]&&!(OLD&&q.階段&&(f==='形'||f==='山')));ok(k+'：'+f+' が同じ',!d.length,d.slice(0,4).map(q=>q.n+'：'+String(q[f]).slice(0,60)+' → '+String(b.find(r=>r.n===q.n)[f]).slice(0,60)).join(' | ')||(f==='st'?a.filter(q=>q.st===2).length+' 個が壊れている':''));}};
const still=async(ms=60000)=>wait(async()=>{for(const p of [A,B])if(!await X(p,'KO().L.every(K=>K.st!==1)&&!KO().B.length&&!KO().Q.length'))return false;return true;},ms);
if(NA&&NB){
  // まとめて描く直し（koMatoAdd）をすると、物ごとの形が分からなくなるので、この試験の間は、まとめずに取っておく
  for(const p of [A,B])await X(p,"(()=>{window.ZM=new Map();koMatoAdd=(M,b,x,z)=>{if(M.length)ZM.set(x+','+z,M);};return 1;})()");
  // （Quest とスマホでは、ドームの窓などの形が少しちがうので、Quest のときは、がれきの高さの地図だけをくらべる）
  // 種類ごとに、はじめの半分は部屋を作った側が、残りは相方が、爆発で壊す
  const L=await h("(()=>{const by={};for(const K of KO().L)(by[K.ty]||(by[K.ty]=[])).push(K.i);return Object.values(by).map(q=>q.slice(0,2));})()"),ex=i=>`(()=>{const K=KO().L[${i}],b=K.bb[0],x=clamp(K.x+12,b[0]-1,b[1]+1),z=clamp(K.z+7,b[4]-1,b[5]+1);explode(new V3(x,(b[2]+b[3])/2,z),9,6000,NET.guest?undefined:'me');return K.st;})()`;
  for(const [i] of L)await h(ex(i));const r=[];for(const q of L)if(q[1]!==undefined){for(let k=0;k<8&&!(await h(`KO().L[${q[1]}].st`));k++){await g(ex(q[1]));await S(350);}r.push(await h(`KO().L[${q[1]}].ty+KO().L[${q[1]}].st`));}
  ok('相方の爆発でも壊れる',r.every(q=>!/0$/.test(q)),r.join(' '));console.log('落ちきるまで',await still());await cmp('同時に見ていたとき');
  // 落ちている途中に相方が抜けて、入り直す
  const left=await h("KO().L.filter(K=>!K.st).map(K=>K.i)");await B.evaluate(()=>__vr.toTitle());await wait(async()=>!(await st(A)).on,15000);for(const i of left.slice(0,4))await h(`(()=>{koHit(KO().L[${i}],1e6,new V3(KO().L[${i}].x-9,3,KO().L[${i}].z+5));return 1;})()`);
  await S(1200);await wait(()=>B.evaluate(()=>{const b=document.querySelector('#coopWant');if(b&&!b.hidden&&!b.disabled){b.click();return true;}const c=document.querySelector('#coBtn');if(c)c.click();return false;}),15000);const w=await wait(pl,90000);ok('相方が入り直す',!/切れ/.test(w),w);await g(HOLD);await S(1500);
  for(const i of left.slice(4,6))await h(`(()=>{koHit(KO().L[${i}],1e6,new V3(KO().L[${i}].x-9,3,KO().L[${i}].z+5));return 1;})()`);console.log('落ちきるまで',await still(90000));await S(500);await cmp('入り直したあと');
}else{
  // 前の版の相手：新しい側だけが壊れる。歩道橋だけは、前の版でも壊れるので、そろう
  const p=NA?A:B;if(NA){await h("(()=>{const by={};for(const K of KO().L)(by[K.ty]||(by[K.ty]=[])).push(K);for(const t in by)koHit(by[t][0],1e6,new V3(by[t][0].x-9,3,by[t][0].z+5));return 1;})()");await wait(()=>h('KO().L.every(K=>K.st!==1)&&!KO().B.length'),60000);console.log('新しい側で壊れた物',await h('KO().L.filter(K=>K.st===2).length'));}
  else{console.log('参加した側の爆発では壊れない',await g("(()=>{const K=KO().L[0];explode(new V3(K.x,(K.y1||5)/2,K.z),9,6000);return K.st;})()"));}
  const br=await h("(()=>{const i=bridges.findIndex((b,i)=>b.alive&&!b.fixed&&(b.ko?b.ko.st===0:true));if(i>=0)damageBridge(bridges[i],1e9);return i;})()");if(br>=0){const f=`bridges[${br}].alive`;ok('歩道橋は、両方で壊れる',!/切れ/.test(await wait(async()=>!(await h(f))&&!(await g(f)),20000)),[br,await h(f),await g(f)]);}else console.log('この街には歩道橋が無い');
  const n=await Promise.all([h('buildings.length'),g('buildings.length')]);console.log('建物の箱の数（新しい版だけ、後ろに足してある）',n.join(' / '));const i=await h("buildings.findIndex(b=>b.state===0&&b.hp!==Infinity&&!b.ko)");await h(`(()=>{damageBuilding(buildings[${i}],1e9);return 1;})()`);ok('同じ建物が、両方で壊れる',!/切れ/.test(await wait(async()=>(await h(`buildings[${i}].state`))===2&&(await g(`buildings[${i}].state`))===2,30000)),[await h(`Math.round(buildings[${i}].minX)`),await g(`Math.round(buildings[${i}].minX)`)]);
  await S(3000);ok('二人とも作戦中',await pl());
}
await alive(A);await alive(B);console.log(ng?`× NG ${ng} 件`:'全部 OK');
