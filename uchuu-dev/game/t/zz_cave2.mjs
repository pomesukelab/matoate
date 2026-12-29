import {open} from './svlib.mjs';
const T=await open('ph'),{X}=T;await T.boot();
await X('(()=>{renderer.setAnimationLoop(null);REALX.render=()=>{};enLoad();return 1;})()');for(let i=0;i<200&&(await X('EN.ld'))<2;i++)await T.S(100);
for(const m of (process.env.ML||'12,13,14').split(',').map(Number))console.log(process.env.PAGE||'index.html','作戦',m+1,await X(`JSON.stringify((()=>{if(EN.ld===2)enOn();NET.seed=777;startGame(${m});const step=n=>{for(let i=0;i<n;i++)frame(lastT+1000/60);};P.invuln=1e9;step(30);const R=[];
 const w=wstat('ST10_'.slice(0,2)+'0');W.st[0]=w;W.slots[0]='ST0';W.cur=0;
 // 道にそって場所を変え、道の先へ水平にロケット弾を撃つ
 for(let k=0;k<CAVE.smp.length-1;k+=Math.max(1,CAVE.smp.length/14|0)){const A=CAVE.smp[k],B=CAVE.smp[k+1];P.pos.set(A.x,groundY(A.x,A.z),A.z);P.vel.set(0,0,0);P.yaw=Math.atan2(B.x-A.x,B.z-A.z);P.pitch=.02;for(const e of enemies)e.dead=true;enemies=[];for(const n of npcs)n.pos.set(A.x-(B.x-A.x)*9,A.y||0,A.z-(B.z-A.z)*9);W.ammo[0]=9;W.reloadT[0]=0;W.fireCd=1e9;step(6);P.hp=200;rockets.length=0;let boom=null;const ex=explode;explode=(p)=>{if(!boom)boom=p.clone();};W.fireCd=0;W.ammo[0]=9;shoot(w);const n0=rockets.length;let t=0;while(rockets.length&&t<6&&!boom){updateRockets(1/60);t+=1/60;}explode=ex;R.push([k,n0,boom?+boom.distanceTo(P.pos).toFixed(1):null,+t.toFixed(2)]);}
 return R;})())`));
await T.close();
