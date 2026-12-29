// 武器が、画面に出る「射程」の所まで本当に届き、その先へは届かないか（武器を足したとき、射程・速さ・重さを変えたとき）
//   node range.mjs            1 種類ごとに、いちばん弱い物で測る。PAGE=../前の版.html で前の版（測るだけ）、W=HR,SP で種類を選ぶ、V=1 で全部の数字、LVS=0,20 で強さも選ぶ
// 街を消した平らな地面で、銃は空へ向けて撃ち、敵を置いた距離を変えて当たる限界を探す。ロケットは破裂した所、てき弾と手榴弾は、いちばん遠くへ飛ぶ向きで落ちた所。最後が「全部 OK」なら通過
import {open} from './svlib.mjs';
const E=process.env,T=await open('ph'),{X}=T;await T.boot();
await X('(()=>{renderer.setAnimationLoop(null);REALX.render=()=>{};enLoad();return 1;})()');for(let i=0;i<200&&(await X('EN.ld'))<2;i++)await T.S(100);
const R=JSON.parse(await X(`JSON.stringify((()=>{if(EN.ld===2)enOn();NET.seed=null;startGame(0);const step=n=>{for(let i=0;i<n;i++)frame(lastT+1000/60);};step(4);
 // 平らな地面だけにする
 buildings.length=0;SLABS.length=0;props.length=0;BKGRID.clear();BG.clear();if(typeof bridges!=='undefined'&&bridges.length)bridges.length=0;VEH.list.length=0;npcs.length=0;groundY=()=>0;outB=()=>false;pickups.length=0;G.pending=[];
 for(const e of enemies)e.dead=true;enemies=[];spawnEnemy('ant',0,80);const e=enemies[0];enemies=[];P.pos.set(0,0,0);P.vel.set(0,0,0);P.yaw=0;P.pitch=.5;step(30);const NEW=typeof rgLife==='function',out=[],o=camera.position,d=new V3(),c=new V3(),q=new V3();
 e.s=1;e.hp=e.maxhp=1e9;const fresh=()=>{if(e.A){e.A.sf=-1;e.A.hm=null;}};const put=t=>{aimDir(d);c.copy(o).addScaledVector(d,camOff.dist+t);e.pos.set(0,0,0);fresh();enemySpheres(e,sphBuf);e.pos.copy(c).sub(q.copy(sphBuf[0].c));fresh();e.dead=false;enemies=[e];const h=rayWorld(o,d,0,1e5);return h.kind==='enemy'?h.t-camOff.dist:-1;};
 const give=(id,keep)=>{const w=wstat(id);if(!keep)w.spread=0;W.st[0]=w;W.slots[0]=id;W.cur=0;W.ammo[0]=99;W.reloadT[0]=0;W.fireCd=0;return w;};
 const run=()=>{for(const s of SNIPES)for(const f of s.acts||[])f();SNIPES.length=0;tracers.length=0;};
 const hit=(w,t)=>{const f=put(t);if(f<0)return [f,0];W.ammo[0]=99;W.reloadT[0]=0;e.hp=1e9;e.vel.set(0,0,0);shoot(w);run();return [f,1e9-e.hp];};
 const fly=(w,pitch,tgt)=>{P.pitch=pitch;P.vel.set(0,0,0);for(let i=0;i<(tgt?20:4);i++)frame(lastT+(tgt?16:1));for(const r of rockets)scene.remove(r.mesh);rockets.length=0;enemies=tgt?[e]:[];if(tgt){e.dead=false;e.pos.copy(tgt);fresh();}W.ammo[0]=99;W.reloadT[0]=0;if(tgt&&w.home&&typeof LK==='object'&&LK.D){LK.L.length=0;if(e.pos.distanceTo(camera.position)<=LK.D.R+camOff.dist)LK.L.push({e,s:0,o:0,x:0,h:0,on:true});} // ロックできる距離なら、ロックしたことにする
  shoot(w);run();const L=rockets.slice();let far=0,t=0,boom=0;const ex=explode;explode=p=>{if(!boom)boom=p.clone();};while(rockets.length&&t<20){if(tgt){e.pos.copy(tgt);fresh();}updateRockets(1/60);t+=1/60;if(w.kind==='throw'&&!boom&&L[0].pos.y<.2&&t>.3)boom=L[0].pos.clone();}explode=ex;const p=boom||(L[0]&&L[0].pos)||P.pos;return {d:Math.hypot(p.x-P.pos.x,p.z-P.pos.z),D:p.distanceTo(P.pos),t,p:p.clone()};};
 const best=w=>{let b={d:0};for(let a=-.1;a<=1.1;a+=.1){const r=fly(w,a);if(r.d>b.d)b={...r,a};}for(let a=b.a-.08;a<=b.a+.08;a+=.02){const r=fly(w,a);if(r.d>b.d)b={...r,a};}return b;};
 const sel=${JSON.stringify((E.W||'').split(',').filter(Boolean))},LV=${JSON.stringify((E.LVS||'0').split(',').map(Number))};const ser=[...new Set(ARSENAL.map(w=>w.series))];
 for(const S of ser){if(sel.length&&!sel.includes(S))continue;const all=ARSENAL.filter(w=>w.series===S).sort((a,b)=>a.lv-b.lv);
  for(const lv of LV){const b=all.reduce((p,q)=>Math.abs(q.lv-lv)<Math.abs(p.lv-lv)?q:p);const w=give(b.id),r={S,id:b.id,name:b.name,kind:w.kind+(w.rk?':'+w.rk:''),range:w.range,lv:b.lv};P.pitch=.5;for(let i=0;i<3;i++)frame(lastT+1);
   if(w.kind==='gun'||w.kind==='arc'||w.kind==='beam'){let a=1,z=2400;const h=x=>hit(w,x)[1]>0;if(h(z))r.reach=9999;else{for(let i=0;i<22;i++){const m=(a+z)/2;if(h(m))a=m;else z=m;}r.reach=+hit(w,a)[0].toFixed(1);}
    if(w.kind==='gun'){const f0=hit(w,8)[1];r.fall=[.5,.7,.85,.99].map(k=>{const q=hit(w,w.range*k);return Math.round(q[1]/f0*100);});if(!NEW)r.fall2=[1.5,2,2.15].map(k=>Math.round(hit(w,w.range*k)[1]/f0*100));}}
   else if(w.kind==='rocket'&&w.rk!=='gl'){const f=fly(w,w.up?.3:.5);r.reach=+f.D.toFixed(1);r.sec=+f.t.toFixed(2);if(w.home){P.pitch=.12;for(let i=0;i<3;i++)frame(lastT+1);const L=[];for(const k of [.6,.95,1.08,1.4]){aimDir(d);const tg=new V3(d.x,0,d.z).normalize().multiplyScalar(w.range*k);tg.y=4;const g=fly(w,.0,tg);L.push([k,+g.p.distanceTo(tg).toFixed(1)]);}r.home=L;}}
   else if(w.kind==='rocket'||w.kind==='throw'&&!w.th&&!w.sup){const f=best(w);r.reach=+f.d.toFixed(1);r.sec=+f.t.toFixed(2);r.a=+f.a.toFixed(2);}
   else continue;out.push(r);}}
 return {NEW,out};})())`));
let ng=0;const P2=(s,n)=>{s=String(s);let w=0;for(const c of s)w+=c.charCodeAt(0)>255?2:1;return s+' '.repeat(Math.max(0,n-w));};console.log(E.PAGE||'index.html',R.NEW?'（新しい射程）':'（前の射程）');
for(const r of R.out){let ok=true,why='';const near=(a,b,m)=>Math.abs(a-b)<=m;
 if(R.NEW){if(/^(gun|arc|beam)/.test(r.kind))ok=near(r.reach,r.range,r.kind==='arc'?3:1);else if(r.kind==='rocket:gl'||r.kind==='throw')ok=near(r.reach,r.range,Math.max(2,r.range*.06));else ok=near(r.reach,r.range,r.range*.06)||r.kind.endsWith('ml')&&r.home;
  if(r.home&&(r.home[1][1]>6||r.home[0][1]>6)){ok=false;why='射程の中の敵に当たらない';}if(r.fall&&r.fall.some(x=>x<98||x>102))ok=false;}
 if(!ok)ng++;console.log(ok?'OK':'NG',P2(r.S,3),P2(r.name,24),P2(r.kind,10),'画面の射程',P2(r.range,5),'届いた',P2(r.reach,7),r.sec?`${r.sec}秒`:'',r.fall?'威力% 50/70/85/99%の所 '+r.fall.join('/')+(r.fall2?'  1.5/2/2.15倍 '+r.fall2.join('/'):''):'',r.home?'追いかけ [射程の何倍,外れた距離] '+JSON.stringify(r.home):'',why);}
console.log(ng?`NG ${ng} 件`:'全部 OK','エラー',JSON.stringify([...new Set(T.errs)].slice(0,4)));await T.close();
