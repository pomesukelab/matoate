// スマホと PC のレーダー：印の大きさ・場所・向き（radlib.mjs）、1 回描く計算の重さ
// NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./radarph.mjs  （約 30 秒。UA=pc で PC、ML=作戦。「全部 OK」なら通過）
// 絵を撮る：SHOT=1 LAZY=1 SEED=7 SAME=1 DSF=3 node soloph_run.mjs ./radarph.mjs （K=near,mid,far,tank,air で場面、FULL=1 で画面全体も、O=名前の頭、PAGE=前の版.html で前の版。絵は /tmp/sh/）
import fs from 'fs';import {radMarks} from './radlib.mjs';const {ev,S,errs,p}=X,E=process.env,SH=E.SH||'/tmp/sh/';fs.mkdirSync(SH,{recursive:true});let ng=0;const ok=(n,b,v)=>{if(!b)ng++;console.log(b?'OK':'NG',n,v===undefined?'':v);},J=s=>ev(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
await J(`(()=>{window.__go=1;renderer.setAnimationLoop(null);window.R0_=REALX.render;window.DR_=false;REALX.render=function(...a){if(window.DR_)return R0_.apply(REALX,a);};P.invuln=1e9;updateWaves=()=>{};G.pending=[];G.bannerT=0;H.banner.style.opacity=0;G.toastT=0;for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];window.STEP_=n=>{for(let i=0;i<n;i++)frame(lastT+16.667);};STEP_(30);return 1;})()`);
for(let i=0;i<60;i++){if(await J("(()=>{STEP_(2);return VTanks.size>=VEH.list.length;})()"))break;await S(500);}
if(E.SHOT)await shots();else{
 await radMarks(J,ok);
 // 計算の重さ：敵 50 体、物資 44 個、車両 4 台
 const t=await J(`(()=>{const en=enemies,pk=pickups;enemies=[];pickups=[];for(let i=0;i<50;i++){const a=i*2.4,d=8+i*3;enemies.push({type:i%9?'ant':'beetle',dead:false,pos:{x:P.pos.x+Math.sin(a)*d,z:P.pos.z+Math.cos(a)*d}});}for(let i=0;i<44;i++){const a=i*1.7,d=12+i*3;pickups.push({m:{position:{x:P.pos.x+Math.sin(a)*d,z:P.pos.z+Math.cos(a)*d}},kind:['heal','armor','weapon'][i%3],big:i%4===0});}let b=1e9;for(let k=0;k<12;k++){const t=performance.now();for(let i=0;i<60;i++)drawRadar();b=Math.min(b,(performance.now()-t)/60);}const n=VEH.list.length;enemies=en;pickups=pk;return [+b.toFixed(3),n];})()`);
 ok('⑫ 1 回描く計算（毎コマ）',t[0]<.12,`敵 50 体、物資 44 個、車両 ${t[1]} 台で ${t[0]}ms`);
 await J('(()=>{STEP_(20);return 1;})()');}
const er=await J('frame.err?String(frame.err.stack).slice(0,300):null');ok('こわれた所がない',!er,er||'');console.log([...new Set(errs)].filter(e=>!e.includes('ERR_FAILED')).slice(0,3).join('\n'));if(!E.SHOT)console.log(ng?'NG '+ng:'全部 OK');

async function shots(){const O=E.O||'rad',K=(E.K||'near,mid,far').split(',');
 // 戦いのあと：敵と、たおした所に落ちた物資（数と場所は、いつも同じ）
 await J(`(()=>{let q=7;const R=()=>{q=(q*16807)%2147483647;return q/2147483647;},Y=P.yaw,at=(a,d)=>[P.pos.x+Math.sin(Y-a)*d,P.pos.z+Math.cos(Y-a)*d],k=()=>{const r=R();return r<.09?'weapon':r<.45?'armor':'heal';};window.HP_=P.pos.clone();window.HY_=Y;
  for(const [a,d,n] of [[-.35,42,8],[.5,64,7],[2.3,36,5]])for(let i=0;i<n;i++){const [x,z]=at(a,d),c=k();dropPickup(x+(R()-.5)*24,z+(R()-.5)*24,c,c!=='weapon'&&R()<.3);}for(let i=0;i<10;i++){const [x,z]=at(R()*6.283,18+R()*120),c=k();dropPickup(x,z,c,c!=='weapon'&&R()<.3);}
  const T=['ant','ant','spider','ant','ant','wasp','ant','ant'];for(let i=0;i<${+(E.NF||26)};i++){const f=i<13,a=f?(R()-.5)*1.1:R()*6.283,d=f?26+R()*52:16+R()*120,[x,z]=at(a,d),e=spawnEnemy(i===5?'beetle':T[i%8],x,z);if(e){e.aggro=true;e.yaw=Math.atan2(P.pos.x-x,P.pos.z-z);e.hp=e.maxhp=1e6;e.def=Object.assign(Object.create(Object.getPrototypeOf(e.def)),e.def,{spd:0});}}STEP_(20);return [enemies.length,pickups.length];})()`);
 const snap=async n=>{await J('(()=>{STEP_(3);return 1;})()');if(E.FULL){await J('(()=>{DR_=true;frame(lastT+16);frame(lastT+16);DR_=false;return 1;})()');await p.screenshot({path:SH+O+'_'+n+'.png',timeout:180000});}else await J('(()=>{drawRadar();return 1;})()');const b=await J('(()=>{const r=radar.getBoundingClientRect();return [r.x-4,r.y-4,r.width+8,r.height+8];})()');await p.screenshot({path:SH+O+'_'+n+'_r.png',timeout:180000,clip:{x:b[0],y:b[1],width:b[2],height:b[3]}});console.log('撮った',O+'_'+n);};
 if(K.includes('near'))await snap('near');
 for(const [n,a,b,y] of [['mid',0,-48,-.785],['far',0,-125,-.785]])if(K.includes(n)){await J(`(()=>{P.pos.set(HP_.x+(${a}),HP_.y,HP_.z+(${b}));P.yaw=HY_+(${y});return 1;})()`);await snap(n);}
 await J('(()=>{P.pos.copy(HP_);P.yaw=HY_;return 1;})()');
 for(const k of ['tank','scout','apc','mlrs'])if(K.includes(k)){await J(`(()=>{const v=VEH.list.find(q=>q.kind==='${k}'),w=VKD['${k}'].hw+1;P.pos.set(v.pos.x+Math.cos(v.yaw)*w,v.pos.y,v.pos.z-Math.sin(v.yaw)*w);P.vel.set(0,0,0);STEP_(4);vehToggle();STEP_(30);return VEH.cur&&VEH.cur.kind;})()`);await snap(k);await J('(()=>{if(VEH.cur)vehToggle();STEP_(10);P.pos.copy(HP_);P.yaw=HY_;return 1;})()');}
}
