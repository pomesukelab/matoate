// 地下ステージ（作戦 13・14・15）の二人プレイ：2 台が同じ洞くつにいるか、途中から加われるか、読んでいる間に戻ったら始まらないか、相方のページが前の版のときは前の洞くつになるか
// HOST=ph DRAW=none node coop.mjs ./chikanet.mjs　　相方が前の版のときは、PAGE=index.html PAGE2=前の版.html を付ける（pub69 までの版は、前の洞くつ。pub70 からの版は、同じ洞くつ。その版の形は t/前の版.cv/ に置く）。「全部 OK」なら通過
import {go,calm,wait,pl} from './go.mjs';const {A,B,S,st}=C;let NG=0;const L=(k,o)=>console.log(k,typeof o==='string'?o:JSON.stringify(o)),ok=(k,v,o='')=>{if(!v)NG++;L((v?'OK ':'NG ')+k,o);},old=p=>p.evaluate(()=>__vr.ev_('typeof cwUse==="undefined"')),OLD=await old(A)||await old(B);
const q=p=>p.evaluate(()=>__vr.ev_(`(()=>{const n=typeof CW!=='undefined'&&CW.D?Object.keys(CW.d).find(k=>CW.d[k]===CW.D):'前の洞くつ',g=[];if(CAVE)for(let i=0;i<CAVE.smp.length;i+=9){const p=CAVE.smp[i];g.push(Math.round(groundY(p.x+2,p.z-1)*50));}let h=0;for(const v of g)h=(h*31+v)|0;return {n,h,s:G.state,m:stageIdx,on:NET.on,L:CAVE&&Math.round(CAVE.L),rp:!!RP,p:[P.pos.x,P.pos.y,P.pos.z].map(v=>+v.toFixed(1)).join(' ')};})()`));
const same=async(k,want)=>{const a=await q(A),b=await q(B);ok(k,a.n===b.n&&a.h===b.h&&a.on&&b.on&&a.n===want,`${a.n} / ${b.n}　床 ${a.h===b.h?'同じ':'違う'}　長さ ${a.L} / ${b.L}`);};
const N=['c13','c14','c15'];
await go(12);await S(800);await same('13 で出撃',OLD?'前の洞くつ':N[0]);
for(const m of [13,14]){await A.evaluate(()=>__vr.lobby_());await wait(async()=>(await st(B)).s==='title',10000);await A.evaluate(i=>__vr.VRstart(i),m);const w=await wait(pl,150000);await S(800);await same(m+1+' で出撃（'+w+'）',OLD?'前の洞くつ':N[m-12]);}
// 相方が抜けて、途中からもう一度加わる
await calm();await B.evaluate(()=>__vr.toTitle());await S(1500);ok('相方が抜ける',!(await st(A)).on);await B.tap('#coopWant');const w=await wait(pl,60000);await S(800);await same('途中から参加（'+w+'）',OLD?'前の洞くつ':'c15');
if(!OLD){// 相方が形を読んでいる間に、部屋を作った側が作戦室へ戻る → 相方だけで始まってしまわない
 await A.evaluate(()=>__vr.lobby_());await wait(async()=>(await st(B)).s==='title',10000);
 await B.evaluate(()=>__vr.ev_(`(()=>{window._f=cwFetch;cwFetch=async u=>{await new Promise(r=>setTimeout(r,5000));return window._f(u);};for(const k in CW.d)delete CW.d[k];for(const k in CW.b)delete CW.b[k];})()`));
 await A.evaluate(()=>__vr.VRstart(12));await S(3000);await A.evaluate(()=>__vr.lobby_());await S(6500);const b=await q(B);ok('読んでいる間に戻る',b.s==='title',b);
 // 遅い回線：同じ合図が何回も来ても、1 回だけ始まる
 await B.evaluate(()=>__vr.ev_(`(()=>{window._n=0;const o=genCave;genCave=()=>{window._n++;return o();};for(const k in CW.d)delete CW.d[k];for(const k in CW.b)delete CW.b[k];})()`));await A.evaluate(()=>__vr.VRstart(13));const t=await wait(pl,90000);await S(1500);await same('遅い回線で 14（'+t+'）','c14');ok('始まるのは 1 回',await B.evaluate(()=>window._n)===1,await B.evaluate(()=>window._n));
 // 相方が形を読めない → 前の洞くつで始まらず、作戦室で待つ
 await A.evaluate(()=>__vr.lobby_());await wait(async()=>(await st(B)).s==='title',10000);await B.evaluate(()=>__vr.ev_(`(()=>{cwFetch=async()=>{throw new Error('試験');};for(const k in CW.d)delete CW.d[k];})()`));await A.evaluate(()=>__vr.VRstart(14));await S(9000);const c=await q(B),a=await q(A);ok('相方が読めないとき',c.s==='title'&&a.s==='playing'&&!a.on,{A:a,B:c});
 await B.evaluate(()=>__vr.ev_(`(()=>{cwFetch=window._f;CW.no={};})()`));await B.tap('#coopWant');const u=await wait(pl,60000);await S(800);await same('読めるようになって、途中から参加（'+u+'）','c15');}
console.log(NG?'NG '+NG:'全部 OK');
