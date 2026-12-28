// 新しい武器の試験で使う道具：時間を自分で進める（描くのは撮るときだけ）
import fs from 'fs';const {p,ev}=X,SH=process.env.SH||'/tmp/sh/';fs.mkdirSync(SH,{recursive:true}); // 絵の置き場所
export const J=s=>p.evaluate(s=>{const r=__vr.ev_(s);return r===undefined?null:r;},s);
export async function init(o={}){await J(`(()=>{window.__go=1; // LAZY=1 で遅くした毎コマの呼び出しを、もとの速さに戻す（絵を 1 コマに 1 枚ずつ送るので、遅いままだと模型が出ない）
 renderer.setAnimationLoop(null);window.__r0=REALX.render;window.__draw=true;REALX.render=function(...a){if(window.__draw)return __r0.apply(REALX,a);};
 window.STEP=(n,dt)=>{window.__draw=false;for(let i=0;i<n;i++)frame(lastT+(dt||16.667));window.__draw=true;};
 P.invuln=1e9;for(const n of npcs)n.alive&&(n.hp=1e9);G.pending=[];G.bannerT=0;H.banner.style.opacity=0;return 1;})()`);if(o.clear!==false)await J(`(()=>{for(const e of enemies)e.dead||(e.dead=true,e.deathT=0);enemies=[];return 1;})()`);}
export const step=(n,dt)=>p.evaluate(([n,dt])=>{STEP(n,dt);},[n,dt]);
export async function shot(name,o={}){await J('(()=>{window.__draw=true;frame(lastT+8);return 1;})()');await p.screenshot({path:SH+name+'.jpg',type:'jpeg',quality:86,timeout:120000,...o});}
export const gun=(id,k=0)=>J(`(()=>{save.loadout[${k}]='${id}';if(!save.owned.includes('${id}'))save.owned.push('${id}');W.slots[${k}]='${id}';W.st[${k}]=wstat('${id}');W.ammo[${k}]=W.st[${k}].mag;W.reloadT[${k}]=0;W.cur=${k};W.fireCd=0;ARM.ld=0;showWeaponModel(W.st[${k}]);AIR.on.length=0;return WBYID['${id}'].name;})()`);
export const look=(yaw,pit)=>J(`(()=>{P.yaw=${yaw};P.pitch=${pit};return 1;})()`);
export const foes=(type,n,dist,sp=5)=>J(`(()=>{const f=[Math.sin(P.yaw),Math.cos(P.yaw)];let k=0;for(let i=0;i<${n};i++){const a=(i-(${n}-1)/2)*${sp},d=${dist}+(i%3)*4,x=P.pos.x+f[0]*d+f[1]*a,z=P.pos.z+f[1]*d-f[0]*a;const e=spawnEnemy('${type}',x,z);if(e){e.aggro=true;k++;}}return enemies.length;})()`);
export const st=()=>J(`JSON.stringify({t:+G.time.toFixed(2),am:W.ammo,rl:W.reloadT.map(v=>+v.toFixed(1)),on:AIR.on.map(s=>[s.k,+s.t.toFixed(2)]),pl:AIR.pl.map(q=>[q.k,q.ok,q.p?1:0,q.g.visible,q.g.position.toArray().map(v=>v|0)]),en:enemies.filter(e=>!e.dead).length,kill:G.kills,rk:rockets.length,z:ARM.zones.length,mn:ARM.mines.length,tu:ARM.turs.length,thr:ARM.thr.length,ad:AD.m&&AD.m.visible,hp:P.hp,err:frame.err?String(frame.err.stack).slice(0,300):null})`);
