import {l,clk,point,waitPlay} from './lib.mjs';const {ev,S,st,btn,shot,p,errs}=X;
// 7 種類のマップを、難易度の高い作戦も含めて順に開く
const maps=await ev(()=>{const o={};__vr.MISSIONS.forEach((m,i)=>{if(o[m.map]==null)o[m.map]=i;});return o;});console.log(JSON.stringify(maps));
const weps=['HR0','BS0','LS0','ST0','HM0','GL0','TH0','FL0'];let k=0;
for(const [m,i] of Object.entries(maps)){
 await clk('tab_m');await ev(i=>{__vr.UI.ms=Math.min(17,Math.max(0,i-3));__vr.UI.dirty=true;},i);await S(700);await clk('mis'+i);
 // 武器を変えながら
 const w0=weps[k++%8],w1=weps[k++%8];await ev(([a,b])=>{__vr.save.loadout=[a,b];},[w0,w1]);
 const t0=Date.now();await clk('出撃');await waitPlay();await S(2500);const s=await l(m+' mis'+(i+1)+' load '+((Date.now()-t0)/1000).toFixed(1)+'s');await shot('e_'+m);
 for(const n of [0,1]){const b=await ev(()=>[__vr.W.cur,__vr.W.slots[__vr.W.cur],__vr.W.ammo[__vr.W.cur]]);await btn('right','trigger',900);const a=await ev(()=>__vr.W.ammo[__vr.W.cur]);console.log('  fire',b[1],b[2],'->',a);await btn('right','b-button',250);}
 console.log('  parts',await ev(()=>[__vr.CULL.parts.length,__vr.CULL.mg.length,__vr.CULL.src.length,__vr.VR.fps|0].join()),errs.length>1?errs.slice(1):'');
 await btn('left','y-button',250);await S(900);if(m==='suburb'){await shot('f_pause');await clk('設定');await S(500);await shot('f_pset');await clk('← 戻る');}
 await clk('作戦を中止して作戦室へ');await S(1500);
}
