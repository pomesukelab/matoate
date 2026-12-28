// 街を全部こわしてから保存 → 続きから。壊れた物が、1 つも元に戻っていないか。ML=0,1,… SEEDS=1,2 K=ph|pc
import {open} from './svlib.mjs';
const T=await open(process.env.K||'ph'),{X,S,ev}=T,t0=Date.now();let ng=0;await T.boot();
const Q="(()=>{const n=f=>f.length;return {建物:n(buildings.filter(b=>b.state===2)),見えている:n(buildings.filter(b=>b.state&&b.mesh&&b.mesh.visible)),がれき:n(buildings.filter(b=>b.rubble)),橋:n(bridges.filter(b=>!b.alive&&!b.fixed)),小物:Object.values(BK).reduce((a,d)=>a+n(d.items.filter(i=>!i.alive)),0),焼けた車:n(props.filter(p=>p.burnt)),無くなった物:(SV.p0||[]).filter(o=>!props.includes(o.p)).length};})()";
for(const m of (process.env.ML||'0,1,5,7,9,10,12').split(',').map(Number))for(const sd of (process.env.SEEDS||'1,2').split(',').map(Number)){
  await X(`(()=>{if(!window.SB0)window.SB0=svBegin;svBegin=function(){SB0();if(!SV.cur)SV.seed=${sd};};})()`);await X("G.state==='title'||toTitle()");await ev(m=>{__vr.startGame(m);},m);await T.until('G.time>.4',60000);
  await X(`(()=>{P.invuln=1e9;G.pending=[];for(const b of buildings)if(b.state===0&&b.hp!==Infinity)damageBuilding(b,1e7);for(const b of bridges)if(b.alive&&!b.fixed)damageBridge(b,1e9);for(const k in BK)BK[k].items.forEach((it,i)=>{if(it.alive&&i%3)breakBk(it,null);});let i=0;for(const p of props.slice()){if(p.kind==='car'&&!p.burnt&&i++%2)carExplode(p);else if(p.kind==='vend')shatterProp(p);}})()`);
  await T.until("!buildings.some(b=>b.state===1)",30000);await X("pause(),svManual(),1");const A=await X(Q),n0=T.errs.length;const by=await X(`(localStorage.getItem('hf.sv1.m.${m}')||'').length`);
  await X("toTitle()");await X(`(window.RT=performance.now(),svPlay(${m},'m'),window.RT=performance.now()-window.RT,1)`);const B=await X(Q);const d=Object.keys(A).filter(k=>A[k]!==B[k]),bad=d.length||T.errs.length>n0;if(bad)ng++;
  console.log((bad?'× ':'○ ')+`作戦 ${m+1} 種 ${sd}　${Object.entries(A).map(([k,v])=>k+' '+v+(B[k]===v?'':'→'+B[k])).join('　')}　保存 ${(by/1024).toFixed(1)}KB　再開 ${Math.round(await ev(()=>RT))}ms`,T.errs.slice(n0).join(' | ').slice(0,900));}
console.log(ng?`× ${ng}`:'全部 ○','秒',(Date.now()-t0)/1000|0,'エラー',[...new Set(T.errs)].slice(0,3));await T.close();
