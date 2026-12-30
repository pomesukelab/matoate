// 作戦を選ぶ画面の、地下の作戦 13・14・15 の絵を撮る（このあと ../../asset/cave/art.py で縮めて、uchuu/art/ に入れる）
// UA=pc BW=1280 BH=720 LAZY=1 ML=12,13,14 node soloph_run.mjs ./chikaart.mjs   → /tmp/sh/m13.jpg など（V= で VIEW の代わりの場所。作戦:s,左右,高さ,見る先の s,左右,高さ,画角:隊員の s,左右/…:敵の種類,s,左右）
import {J,init,step,shot} from './alib.mjs';const {ev,S,p}=X;
const VIEW={12:'0.12,-4,5.5,1.25,3,6,70:.24,-4.5/.27,-1/.33,-3/.36,1.5',13:'2.75,0,3.2,4.2,1,9,72:2.86,-1.8/2.9,1.6/2.98,-.2/3.05,2.6',14:'13.75,1,3.4,14.5,3,8,72:13.92,-3/13.98,2.5/14.05,-.6/14.1,5:queen,14.62,2'};
for(const q of (process.env.V||(process.env.ML||'12,13,14').split(',').map(m=>m+':'+VIEW[m]).join(' ')).split(' ')){const [m,cam,men='',foe='']=q.split(':');
 await ev(m=>{__vr.startGame(+m);},m);for(let i=0;i<80;i++){await S(300);if(await ev(m=>__vr.ev_(`!!(stageIdx===${m}&&CAVE&&G.state==='playing')`),m))break;}
 await init();await p.addStyleTag({content:'body>*:not(canvas):not(#game):not(#stage){visibility:hidden!important}canvas{visibility:visible!important}'});await step(3);await S(1500);await step(30);
 const at=`const at=(s,o)=>{const C=CAVE,c=C.cs,i=Math.floor(s),q=c[i]+(c[Math.min(c.length-1,i+1)]-c[i])*(s-i),p=C.smp[clamp(Math.round(q/2),0,C.smp.length-1)];return {x:p.x-p.tz*o,z:p.z+p.tx*o,a:Math.atan2(p.tx,p.tz)};};`;
 const [s,o,h,ts,to,th,fov]=cam.split(',').map(Number); // 敵がいない絵では、自分（写らない）を先に立たせて、隊員が奥へ向かうようにする
 await J(`(()=>{${at}updateWaves=()=>{};const c=at(${foe?s:s+.72*(ts-s)},${o*.3});P.pos.set(c.x,CAVE.y(c.x,c.z),c.z);P.yaw=c.a;const M=${JSON.stringify(men.split('/').filter(v=>v).map(v=>v.split(',').map(Number)))};let k=0;for(const n of npcs)if(k<M.length){const q=at(M[k][0],M[k][1]);n.pos.set(q.x,CAVE.y(q.x,q.z),q.z);n.hp=1e9;k++;}else{n.pos.y-=60;}return k;})()`);
 if(foe){const [ty,fs,fo]=foe.split(',');await J(`(()=>{${at}const q=at(${fs},${fo}),e=spawnEnemy('${ty}',q.x,q.z);if(e){e.yaw=q.a+Math.PI;e.aggro=true;}return 1;})()`);}
 await step(+(process.env.N||24));for(let i=0;i<4;i++){await S(700);await step(2);}
 const u=await ev(s=>__vr.ev_(s),`(()=>{${at}const c=at(${s},${o}),t=at(${ts},${to}),x=camera;const vis=[];for(const n of npcs)for(const b of [n.m.hpBg,n.m.hpFill])if(b){vis.push([b,b.visible]);b.visible=false;}for(const e of enemies)if(e.bar)e.bar.visible=false;
  x.fov=${fov||72};x.near=.1;x.updateProjectionMatrix();x.position.set(c.x,CAVE.y(c.x,c.z)+${h},c.z);x.lookAt(new THREE.Vector3(t.x,CAVE.y(t.x,t.z)+${th},t.z));x.updateMatrixWorld(true);const a=player.visible,b=gunPivot.visible;player.visible=gunPivot.visible=false;scene.updateMatrixWorld();window.__draw=true;REALX.render();REALX.render();const u=renderer.domElement.toDataURL('image/jpeg',.95);player.visible=a;gunPivot.visible=b;for(const [o,v] of vis)o.visible=v;return u;})()`);
 const f=(process.env.SH||'/tmp/sh/')+'m'+(+m+1)+(process.env.O||'')+'.jpg';(await import('fs')).writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));console.log(f);}
