// 高架道路・神社・塔などを壊してからセーブ → ページを開き直して「続きから」：壊れた形、がれきの高さ、傷、下じきになった木と車、当たり判定が同じか。最後が「全部 ○」で、エラーが空なら通過
// ML=0,1,5,7 node kosave.mjs（K=pc で PC、V=1 で物ごとの数字）
import {open,HASH,diff} from './svlib.mjs';
const T=await open(process.env.K||'ph'),{X,S,ev}=T,ms=(process.env.ML||'1').split(',').map(Number);let ng=0;const L=(k,o='')=>console.log(k,typeof o==='string'?o:JSON.stringify(o)),ok=(k,v,d='')=>{if(!v)ng++;L((v?'○ ':'× ')+k,d);};
// 物ごとの指紋：止まった形の頂点、がれきの高さの地図、当たりの箱、向き
// まとめて描く直し（koMatoAdd）をすると、物ごとの形が分からなくなるので、この試験の間は、まとめずに取っておく（まとめる計算は komato.mjs で試す）
export const KEEP="(()=>{if(!window.ZM){window.ZM=new Map();koMatoAdd=(M,b,x,z)=>{if(M.length)ZM.set(x+','+z,M);};}return 1;})()";
export const KOH=`(()=>{const H=A=>{let h=0;for(let i=0;i<A.length;i++)h=(h*31+Math.round(A[i]*100))|0;return A.length+':'+h;};return KO().L.map(K=>({n:K.ty+' '+Math.round(K.x)+','+Math.round(K.z),st:K.st,hp:Math.round(K.hp),par:(K.par||[]).join(),形:K.st===2?(ZM.get(K.x+','+K.z)||[]).filter(m=>m.parent).map(m=>H(m.geometry.attributes.position.array)).join(' '):'',山:K.rm?[K.rm.h,K.rm.w,K.rm.lo||[],K.rm.g0||[]].map(H).join('/'):'',箱:(K.bx||[]).map(b=>b.state).join(''),見える:K.src.map(s=>s.im||s.g?'':s.n?'n':+s.o.visible).join('')}));})()`;
const BKH="Object.values(BK).reduce((a,d)=>a+d.items.filter(i=>!i.alive).length,0)+' 本、車 '+props.filter(p=>p.sq).length";
await T.boot();
for(const m of ms){L('=== 作戦 '+(m+1));await ev(m=>{__vr.startGame(m);},m);await T.until('G.time>1',90000);await X(KEEP);const h0=await X(HASH);
  // 種類ごとに 1 つか 2 つを、いろいろな向きで壊す。1 つは傷だけ。電波塔かクレーンか高架は、落ちている途中でセーブする
  const n=await X(`(()=>{P.invuln=1e9;const L=KO().L,by={};for(const K of L)(by[K.ty]||(by[K.ty]=[])).push(K);window.KA=[];let a=.7;for(const t in by){const B=by[t];B.slice(0,B.length>3?2:1).forEach(K=>{a+=1.9;koHit(K,1e6,new V3(K.x+Math.sin(a)*20,2,K.z+Math.cos(a)*20));KA.push(K.i);});const D=B.length>3?B[B.length-1]:null;if(D)koHit(D,D.hp0*.4,null);}return KA.length+' / '+L.length;})()`);
  ok('全部落ちきった',await T.until('KO().L.every(K=>K.st!==1)&&!KO().B.length&&!KO().Q.length',90000),n);
  const la=await X(`(()=>{const L=KO().L.filter(K=>!K.st&&K.hp===K.hp0),K=L.find(K=>K.ty==='crane')||L.find(K=>K.ty==='hwp')||L.find(K=>K.ty==='foot')||L.find(K=>K.ty==='lan1')||L[0];if(!K)return '';koHit(K,1e6,new V3(K.x+9,2,K.z+14));return K.ty+' '+K.i;})()`);await S(900);
  L('保存',await X(`(()=>{pause();const h=svManual();return JSON.stringify(h).slice(0,40)+' '+(localStorage.getItem('hf.sv1.m.'+stageIdx)||'').length+' 文字、ko '+JSON.stringify(koSave()).length+' 文字、途中の物 '+KO().F.map(K=>K.ty+' '+K.t.toFixed(1)+'秒').join();})()`));
  const hp=await X('KO().L.map(K=>[K.st,Math.round(K.hp)])'),bk=await X(BKH);await X('resume()'); // 傷は、保存した瞬間の数字とくらべる（そのあとも、流れ弾が当たる）
  await T.until('KO().L.every(K=>K.st!==1)&&!KO().B.length',90000);const a=await X(KOH);a.forEach((q,i)=>{if(!hp[i][0])q.hp=hp[i][1];});
  await T.boot();await ev(m=>{},m);await X(KEEP);const t=await X(`(()=>{const a=performance.now();svPlay(${m},'m');return Math.round(performance.now()-a);})()`);await S(1500);const b=await X(KOH),h1=await X(HASH);
  for(const h of [h0,h1]){delete h.隊員;delete h.車両;}ok('同じ街',Object.keys(h0).every(k=>h0[k]===h1[k]),diff(h0,h1));
  ok('壊れる物の並びが同じ',a.length===b.length&&a.every((q,i)=>q.n===b[i].n),a.length+' / '+b.length);
  for(const k of ['st','hp','par','形','山','箱','見える']){const d=a.filter((q,i)=>b[i]&&q[k]!==b[i][k]);ok(k+' が同じ',!d.length,d.slice(0,4).map(q=>q.n+'：'+String(q[k]).slice(0,60)+' → '+String(b.find(r=>r.n===q.n)[k]).slice(0,60)).join(' | ')||(k==='st'?a.filter(q=>q.st===2).length+' 個が壊れている、傷だけ '+a.filter(q=>q.st===0&&q.hp<X_(q)).length:''));}
  const bk2=await X(BKH);L('つぶれた木など',bk+' → '+bk2);L('再開 ms',String(t));
  await X('KO().L.filter(K=>K.st===0).slice(0,3).forEach(K=>koHit(K,1e6,new V3(K.x+9,2,K.z)))');ok('そのあとも壊せる',await T.until('KO().L.every(K=>K.st!==1)&&!KO().B.length&&KO().L.filter(K=>K.st===2).length>='+(a.filter(q=>q.st===2).length+2),60000));
  ok('そのまま遊べる',await X("G.state==='playing'&&G.time>1&&!frame.err"),await X("frame.err?String(frame.err.stack).slice(0,400):''"));}
function X_(q){return ({hwp:380,hws:260,hall:170,torii:120,water:300,tower:900,hotel:900,dome:700,crane:500,rtg:280,light:70,arc:150,foot:420,cho:60,ema:35}[q.n.split(' ')[0]])||50;}
L(ng?`× ${ng} 件`:'全部 ○','エラー '+JSON.stringify([...new Set(T.errs)].slice(0,6)));await T.close();
