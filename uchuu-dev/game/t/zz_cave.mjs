import {open} from './svlib.mjs';
const T=await open('ph'),{X}=T;await T.boot();
await X('(()=>{renderer.setAnimationLoop(null);REALX.render=()=>{};enLoad();return 1;})()');for(let i=0;i<200&&(await X('EN.ld'))<2;i++)await T.S(100);
for(const m of (process.env.ML||'12').split(',').map(Number))console.log(process.env.PAGE||'index.html','作戦',m+1,await X(`JSON.stringify((()=>{if(EN.ld===2)enOn();NET.seed=777;startGame(${m});const step=n=>{for(let i=0;i<n;i++)frame(lastT+1000/30);};P.invuln=1e9;step(30);
 const out={pos:P.pos.toArray().map(v=>+v.toFixed(1)),cam:camera.position.toArray().map(v=>+v.toFixed(1)),yaw:+P.yaw.toFixed(2),st:G.state,en:enemies.length};
 const o=new V3(P.pos.x,P.pos.y+1.5,P.pos.z),R=[];
 // まわり 12 方向と、道の先へ向かって、敵を置いて撃てるか
 for(const d of [8,15,25,40]){let ok=0,see=0,cam=0,kinds={},ck={};const N=16;for(let i=0;i<N;i++){const a=i/N*6.283,x=P.pos.x+Math.sin(a)*d,z=P.pos.z+Math.cos(a)*d,r=CAVE?CAVE.near(x,z):null;if(r&&r.d>r.w-2)continue;see++;const e=spawnEnemy('ant',x,z);if(!e)continue;for(const q of enemies)if(q!==e)q.dead=true;enemies=[e];e.pos.y=groundY(x,z);if(e.A)e.A.sf=-1;enemySpheres(e,sphBuf);const c=sphBuf[0].c.clone();{const v=c.clone().sub(o),l=v.length(),h=rayWorld(o,v.divideScalar(l),.2,l+4);if(h.kind==='enemy')ok++;kinds[h.kind+(h.kind==='enemy'?'':'@'+h.t.toFixed(0))]=(kinds[h.kind+(h.kind==='enemy'?'':'@'+h.t.toFixed(0))]||0)+1;}
   {P.yaw=Math.atan2(c.x-P.pos.x,c.z-P.pos.z);P.pitch=0;const k=enemies;enemies=[];step(3);enemies=k;const v=c.clone().sub(camera.position),l=v.length(),h=rayWorld(camera.position,v.divideScalar(l),camOff.dist*.9,l+4);if(h.kind==='enemy')cam++;const n=h.kind+(h.kind==='enemy'?'':'@'+h.t.toFixed(0));ck[n]=(ck[n]||0)+1;}}
  R.push({d,置けた:see,銃から:ok,カメラから:cam,kinds,ck});}
 out.R=R;return out;})())`));
await T.close();
