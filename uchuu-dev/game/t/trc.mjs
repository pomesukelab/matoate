// 曳光弾の連続写真：1 コマ（1/60 秒）ずつ進めて撮り、横に並べる
// SEED=7 SAME=1 で、どの版でも同じ街・同じ敵の場所になる（PAGE=前の版.html と見くらべるとき）
// W=HR0,VC0（武器）　N=6（コマ数）　T0=.1（撃ち始めてから撮り始めるまで）　EV=1（何コマごとに撮るか）　FPV=1 で一人称　CROP=x,y,w,h（画面の中の割合）　VAR='A:TRG.h=1;B:TRG.h=.3' で、同じ街のまま数字を変えて撮り比べる（; で区切る。1 つの中で 2 つ変えるときは , でつなぐ）
import {J,init,step,gun,look,foes,st} from './alib.mjs';import fs from 'fs';
const {p,ev}=X,L=(process.env.W||'HR0').split(','),O=process.env.O||'t',SH=process.env.SH||'/tmp/sh/',N=+(process.env.N||6),T0=+(process.env.T0||.1),EV=+(process.env.EV||1),FD=+(process.env.FD||45),Y=+(process.env.YAW||0),PT=+(process.env.PT||-.03);
const vw=+(process.env.BW||844),vh=+(process.env.BH||390),C=(process.env.CROP||'0,0,1,1').split(',').map(Number),clip={x:Math.round(C[0]*vw),y:Math.round(C[1]*vh),width:Math.round(C[2]*vw),height:Math.round(C[3]*vh)};
fs.mkdirSync(SH,{recursive:true});await init();await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette,#armor,#weapon{display:none!important}'});
if(process.env.POS)await J(`(()=>{P.pos.set(${process.env.POS});return 1;})()`);if(process.env.FPV)await J('(()=>{fpvToggle();return 1;})()');if(process.env.PRE)console.log(await J(process.env.PRE));
if(process.env.NONPC)await J('(()=>{for(const n of npcs){n.fireCd=1e9;n.pos.set(n.pos.x-60,0,n.pos.z-60);}return 1;})()');
const VR_=(process.env.VAR||'').split(';').filter(Boolean).map(v=>v.split(':')).map(([n,...q])=>[n,q.join(':')]);
for(const [vn,vx] of VR_.length?VR_:[['','']])for(const id of L){if(vx)await J(`(()=>{${vx};return 1;})()`);if(process.env.SAME)await J('(()=>{window.RSEED&&RSEED(77);return 1;})()');await look(Y,PT);await gun(id);await step(4);await X.S(700);await step(20);if(process.env.NF!=='0')await foes(process.env.FO||'ant',+(process.env.NF||5),FD,6);await step(2);await look(Y,PT);if(process.env.SAME)await J('(()=>{window.RSEED&&RSEED(78);return 1;})()');
 await J('(()=>{for(const e of enemies)e.hp=e.maxhp=1e6;G.zoom='+(process.env.ZOOM?'true':'false')+';input.fire=true;return 1;})()');let k=Math.round(T0*60);while(k>0){await step(Math.min(3,k));k-=3;}
 for(let i=0;i<N;i++){if(process.env.REL&&i>=+process.env.REL)await J('(()=>{input.fire=false;return 1;})()');if(EV>1)await step(EV-1);await J('(()=>{window.__draw=true;frame(lastT+16.667);return 1;})()');await p.screenshot({path:`${SH}${O}${vn}_${id}_${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:92,clip,timeout:120000});}
 await J('(()=>{input.fire=false;return 1;})()');console.log(id,await st());await J('(()=>{for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];armClear();SNIPES.length=0;tracers.length=0;W.reloadT[0]=0;return 1;})()');await step(3);}
