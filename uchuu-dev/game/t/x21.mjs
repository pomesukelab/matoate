// VR：新しい武器と支援を順に使う。使っている途中で計算式が作られない（止まらない）ことを確かめ、絵も撮る
// WP=BK0+VC0,GS0+RG0（出撃ごとに持つ 2 つ）、SHOT=1 で絵（SH の場所へ）、ML=地図。「計算式の合計」が 0 なら通過
import {J,vready,vinit,vloop,vstep,vdraw,vshot,trig,aim,foes,clearFoes} from './vlib.mjs';const {ev,S,errs}=X,SH=process.env.SHOT;
await ev(()=>{const g=__vr.renderer.getContext(),o=g.linkProgram;window.LP=0;g.linkProgram=function(...a){if(!__vr.VR.loading)LP++;return o.apply(this,a);};
 const q=g.texImage2D;window.TX=0;window.TL=[];g.texImage2D=function(...a){const i=a[a.length-1],W=a.length>6?a[3]:i&&(i.width||0),H=a.length>6?a[4]:i&&(i.height||0);if(i&&!__vr.VR.loading){TX+=W*H*4;if(W*H>=262144)TL.push(W+'x'+H);}return q.apply(this,a);};});
let sum=0;for(const pr of (process.env.WP||'BK0+VC0').split(',')){const L=pr.split('+');await vloop();await J(`(()=>{for(const i of ${JSON.stringify(L)})if(!save.owned.includes(i))save.owned.push(i);save.loadout=${JSON.stringify(L)};return 1;})()`);await ev(m=>{__vr.VRstart(m);},+(process.env.ML||1));
 const t0=Date.now();await vready();await J(`(()=>{VRS.help=false;P.maxhp=P.hp=1e6;G.pending=[{type:'ant',n:1,t:99999}];for(const n of npcs)n.hp=1e9;return 1;})()`);await clearFoes();
 console.log(pr,'読み込み',Date.now()-t0,'ms',await J('JSON.stringify([ARM.ld,ARM.q,!!AIR.bm,VKA.q.length,W.st.map(w=>w.id+":"+!!(FPR.cache.get(w.series)||{}).ok)])'));await vinit();await vdraw(2);await ev(()=>{LP=0;TX=0;TL.length=0;});
 for(let k=0;k<L.length;k++){const id=L[k],[kind,sup,name,dl]=JSON.parse(await J(`JSON.stringify([W.st[${k}].kind,W.st[${k}].sup||'',W.st[${k}].name,W.st[${k}].dl||0])`));if(await J('W.cur')!==k)await J('(()=>{swap();return 1;})()');await aim(kind==='call'?-.10:kind==='throw'?-.12:-.02);await vstep(40);
  await foes('ant',5,sup?42:24);await vstep(3);const lp=await ev(()=>LP);if(SH)await vshot(`x21_${id}_0`);else await vdraw();await trig(1);const T=sup?[.15,1.2,dl+1.6,dl+2,dl+3.2,dl+5]:[.12,.5,.95,1.5,2.8];let t=0;
  for(const [i,q] of T.entries()){await vstep((q-t)*60);t=q;if(i===(sup||kind==='throw'?0:2))await trig(0);if(SH&&i<5)await vshot(`x21_${id}_${i+1}`);else await vdraw();}
  const r=await ev(()=>[LP,TX,[...new Set(TL)].join()]);sum+=r[0]-lp;const tm=await J('JSON.stringify(XVT)');console.log('  ',tm,id,name,'計算式',r[0]-lp,'絵',(r[1]>>10)+'KB',r[2],await J('JSON.stringify([+G.time.toFixed(1),W.ammo,AIR.on.length+AIR.gun.length,AIR.pl.map(p=>p.k+p.ok),ARM.mines.length,ARM.turs.length,ARM.zones.length,enemies.filter(e=>!e.dead).length,frame.err?String(frame.err.stack).slice(0,300):0])'));await ev(()=>{TX=0;TL.length=0;});await trig(0);await clearFoes();}
 await vloop();await J('(()=>{VRlobby&&0;return 1;})()').catch(()=>{});}
console.log('計算式の合計',sum,errs.filter(e=>!e.includes('ERR_FAILED')).slice(0,3));
