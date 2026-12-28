// 絵で確かめる：保存の直前と、開き直して再開した直後を、同じ所から撮る。K=ph|pc|q ML=作戦 V=横x縦
import {open} from './svlib.mjs';
const K=process.env.K||'pc',m=+(process.env.ML||1),[w,h]=(process.env.V||'800x450').split('x').map(Number);const T=await open(K,{ctx:{viewport:{width:w,height:h}},lite:true,fonts:true}),{X,S,ev}=T;
const CAM="(()=>{const o=updateCamera;updateCamera=function(dt){o(dt);if(window.CAMP){const c=window.CAMP;camera.position.set(c[0],c[1],c[2]);camera.fov=c[6]||60;camera.lookAt(c[3],c[4],c[5]);camera.updateProjectionMatrix();camera.updateMatrixWorld();}};})()";
await T.boot();await ev(m=>{__vr.startGame(m);},m);await T.until('G.time>1',120000);await X(CAM);
const c=await X(`(()=>{P.invuln=1e9;const L=buildings.filter(b=>b.state===0&&b.hp<1e5&&b.h>8&&b.h<45&&b.w>7&&b.d>7).map(b=>[b,Math.hypot((b.minX+b.maxX)/2-P.pos.x,(b.minZ+b.maxZ)/2-P.pos.z)]).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);const b=L[0],x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2;for(const q of L.slice(0,4))damageBuilding(q,1e6);
 const cars=props.filter(p=>p.kind==='car').sort((a,b)=>Math.hypot(propPos(a).x-P.pos.x,propPos(a).z-P.pos.z)-Math.hypot(propPos(b).x-P.pos.x,propPos(b).z-P.pos.z));for(const k of [0,1])carExplode(cars[k]);G.kills=24;W.ammo[0]-=23;P.hp-=60;
 const dx=P.pos.x-x,dz=P.pos.z-z,d=Math.hypot(dx,dz);return [P.pos.x+dx/d*16,14,P.pos.z+dz/d*16,x,1,z,66];})()`);
await T.until('G.time>9',90000);await X('startWave(1),1');await S(1500);await ev(c=>{window.CAMP=c;},c);await T.pic(`sv_look_${K}_a`);await X('pause(),svManual(),1');const st=await X('[+G.time.toFixed(1),G.kills,enemies.filter(e=>!e.dead).length]');
await T.boot();await X(CAM);await ev(c=>{window.CAMP=c;},c);await X(`svPlay(${m},'m')`);await T.until('G.time>SV.t0+5',90000);await T.pic(`sv_look_${K}_b`);console.log(st,await X('[+G.time.toFixed(1),G.kills,enemies.filter(e=>!e.dead).length]'),'エラー',[...new Set(T.errs)].slice(0,4));await T.close();
