// 弾の見え方の見本帳：いろいろな銃の弾を、道に並べて一度に撮る（弾を止めて描くので、1 枚で通り道の全部が見える）
// KS=HR,HN,…（見え方の名前。part_trc.js の TRL）　V=back,side（後ろから、横から）　O=名前　FIX=1 で画面の縦横を正しく　NIGHT=1 で夜の明るさ　ONE=8（1 発だけ、撃ってから何コマ目か）　CROP=x,y,w,h
import {J,init,step,gun,look} from './alib.mjs';import fs from 'fs';
const {p}=X,K=(process.env.KS||'HR,HN,TD,BW,VC').split(','),V=(process.env.V||'back').split(','),SH=process.env.SH||'/tmp/sh/',O=process.env.O||'l',vw=+(process.env.BW||844),vh=+(process.env.BH||390);
const C=(process.env.CROP||'0,0,1,1').split(',').map(Number),clip={x:Math.round(C[0]*vw),y:Math.round(C[1]*vh),width:Math.round(C[2]*vw),height:Math.round(C[3]*vh)};
fs.mkdirSync(SH,{recursive:true});await init();await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette{display:none!important}'});if(process.env.FIX!=='0')await J('(()=>{onResize();return 1;})()');
await J('(()=>{for(const n of npcs){n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);}return 1;})()');if(process.env.FPV)await J('(()=>{fpvToggle();return 1;})()');if(process.env.PRE)console.log(await J(process.env.PRE));
await look(0,-.02);await gun('HR0');await step(3);await X.S(900);await step(60);
const VS=process.env.VARS?(await import(process.env.VARS)).default:[['','1']]; // VARS：見え方を変える式の一覧 [[名前, 式], …]。1 回の起動で、何通りも撮り比べる
for(const [vn,vx] of VS){await J(vx);for(const v of V){await look(0,v==='side'?-.06:-.02);await step(2);
 console.log(v,await J(`(()=>{const K=${JSON.stringify(K)},side=${v==='side'},one=${+(process.env.ONE||0)};tracers.length=0;trClear();window.TRKEEP=[];const f=fwdFlat(new V3()),r=new V3(f.z,0,-f.x),P0=P.pos;let q=0;
 K.forEach((k,i)=>{const l=TRL[k];if(!l){q++;return;}const v=l.v||{HR:330,FC:650,HN:190,TD:430,PL:400,BW:300,VC:340,XR:380,BS:170,WH:140,SL:420,AS:160,DB:120,LS:520,QS:460,SP:400,APC:430,MG:640}[k]||380;const o=(i-(K.length-1)/2);
  const a=side?new V3().copy(P0).addScaledVector(f,9+i*1.5).addScaledVector(r,13).setY(P0.y+5.2-i*1.05):new V3().copy(P0).addScaledVector(r,o*${+(process.env.GAP||2.6)}).addScaledVector(f,1).setY(P0.y+1.4),d=side?r.clone().negate():f.clone();
  const n=one?1:14;let S=0;for(let j=0;j<n;j++){const s=(one||j+1)*v/60;if(s>(side?30:90))break;S=s;const T={a:a.clone(),dir:d.clone(),L:200,t:(s-1.2)/v,s,l,z:1,n:j*(l.ev&&1||1)+i};TRKEEP.push([T,T.t]);}trTrail(l,a,d,0,S,v,1,i);});
 for(const [T,t] of TRKEEP)tracers.push(T);for(const x of TRC.fx)if(x.t<x.T)x.t=Math.max(0,x.t);return q;})()`));
 await J('(()=>{window.__draw=true;P.invuln=1e9;frame(lastT+.001);return 1;})()');await p.screenshot({path:`${SH}${O}${vn}_${v}.jpg`,type:'jpeg',quality:93,clip,timeout:120000});await J('(()=>{tracers.length=0;trClear();return 1;})()');}}
