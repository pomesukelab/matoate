// 高架道路・神社・目印の建物が壊れるところを撮る（壊れる前、途中、後）。使い方：
// LAZY=1 SEED=7 ML=1 DSF=1 V='名前|x,y,z|見る点x,y,z|画角' DO='式' TS=0,.4,.8 node soloph_run.mjs ./koshot.mjs
// V は「;」で区切って並べる。DO を実行してから、TS の秒ごとに撮る（DO が無ければ、そのまま 1 枚ずつ）。絵は SH（はじめは /tmp/sh/ko/）
import fs from 'fs';process.env.SH=process.env.SH||'/tmp/sh/ko/';const {J,init,step}=await import('./alib.mjs');const {p}=X,E=process.env,SH=E.SH,O=E.O||'n';fs.mkdirSync(SH,{recursive:true});
await J(`(()=>{let a=${+(E.TS0||1)};Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};startGame(${+(E.ML||1)});return 1;})()`);await X.S(1500);await init();await p.addStyleTag({content:'.hud,#hud,#touchUI,#vignette,#banner,#toast{display:none!important}'});
await J(`(()=>{for(const n of npcs)n.wait=true,n.pos.x+=300,n.home={x:n.pos.x,z:n.pos.z};const u=updateCamera;window.VC=null;updateCamera=dt=>{u(dt);const v=window.VC;if(!v)return;const c=camera;c.position.set(v[0],v[1],v[2]);c.up.set(0,1,0);c.lookAt(v[3],v[4],v[5]);c.fov=v[6]||60;c.near=.1;c.updateProjectionMatrix();c.updateMatrixWorld(true);};player.visible=false;return 1;})()`);
const VS=(E.V||'').split(';').filter(Boolean).map(s=>{const [n,a,b,f]=s.split('|');return [n,...a.split(',').map(Number),...b.split(',').map(Number),+(f||60)];});
const see=async v=>{await J(`(()=>{window.VC=${JSON.stringify(v.slice(1))};P.pos.set(${v[1]},Math.max(groundY(${v[1]},${v[3]}),0),${v[3]});P.vel.set(0,0,0);player.visible=false;return 1;})()`);};
const snap=async n=>{await J('(()=>{player.visible=false;window.__draw=true;frame(lastT+8);frame(lastT+8);return 1;})()');await p.screenshot({path:SH+O+'_'+n+'.jpg',type:'jpeg',quality:90,timeout:120000});};
if(E.PRE)console.log('PRE',await J(E.PRE));
if(!E.DO){for(const v of VS){await see(v);await step(3);await snap(v[0]);console.log(v[0],await J('JSON.stringify([renderer.info.render.calls,renderer.info.render.triangles])'));}}
else{const T=(E.TS||'0,.4,.8,1.2,2,4').split(',').map(Number);let t=0;await see(VS[0]);await step(5);console.log('DO',await J(E.DO));for(const q of T){const n=Math.round((q-t)*60);if(n>0)await step(n);t=q;for(const v of VS){await see(v);await snap(v[0]+'_'+String(q).replace('.','p'));}}console.log(await J('frame.err?String(frame.err.stack).slice(0,600):"ok"'));}
