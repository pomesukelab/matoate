// 隊員の強さが前の版と同じか：自分は撃たずに立っているだけの 60 秒の戦いで、隊員が当てた傷、撃った数、倒した数を、同じ種どうしで比べる
// ML=0,7 SEEDS=1,2,3 SEC=60 node fight.mjs   （PAGE=前の版.html で前の版。戦いは少しのちがいで流れが変わるので、合計で見る）
import {open} from './svlib.mjs';
const E=process.env,ms=(E.ML||'0,7').split(',').map(Number),SEC=+(E.SEC||60),SS=(E.SEEDS||'1,2,3').split(',').map(Number);
const T=await open('ph'),{X,ev}=T;await T.boot();const A=[0,0,0,0,0];
await X(`(()=>{renderer.setAnimationLoop(null);REALX.render=()=>{};window.FT={by:null,d:0,s:0,o:0};const a=npcShoot;npcShoot=(n,e)=>{FT.by=1;const t=tracers.length,r=rockets.length;a(n,e);if(tracers.length>t||rockets.length>r)FT.s++;FT.by=null;};const h=hurtEnemy;hurtEnemy=function(e,d){const b=e.hp;const r=h.apply(this,arguments);if(FT.by)FT.d+=Math.max(0,Math.min(b,d));else FT.o+=Math.max(0,Math.min(b,d));return r;};})()`);
for(const m of ms)for(const s of SS){
  await X(`(()=>{let a=${s};Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};NET.seed=null;startGame(${m});P.invuln=1e9;FT.d=FT.s=FT.o=0;})()`);
  const r=await ev(SEC=>{const x=__vr.X_,g=x('G'),P=x('P'),F=x('(t)=>frame(t)'),LT=x('()=>lastT'),g0=g.time,t0=performance.now();let c=0;while(g.time-g0<SEC&&g.state==='playing'&&c<SEC*40){c++;P.hp=P.maxhp;F(LT()+1000/30);}return [Math.round(FT.d),FT.s,g.kills,x('npcs.filter(n=>n.alive).length'),Math.round(FT.o),x('npcs.length'),+((performance.now()-t0)/c).toFixed(1)];},SEC);
  for(let i=0;i<5;i++)A[i]+=r[i];console.log(`作戦${m+1} 種${s} 当てた傷 ${r[0]} 撃った ${r[1]} 倒した ${r[2]} 残った隊員 ${r[3]}/${r[5]} ロケットなどの傷 ${r[4]} 1 コマ ${r[6]}ms`);}
console.log('合計 当てた傷',A[0],'撃った',A[1],'倒した',A[2],'残った隊員',A[3],'ロケットなど',A[4],'エラー',JSON.stringify([...new Set(T.errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3)));await T.close();
