// 誘導ミサイルが、動く敵にどれくらい当たるか：NODRAW=1 LAZY=1 SEED=7 node soloph_run.mjs ./lockhit.mjs（PAGE=前の版.html で前の版。W=HM0,MX0,VM0 T=ant,wasp D=45,90 N=5）
// 敵は、ふつうに動く（こちらへ来る、飛び回る）。照準は、指で追うようになめらかに合わせ、ロックしてから 1 回撃つ（前の版は、合わせてからすぐ撃つ）。当たった数／撃った数
import {J,init,step,gun} from './alib.mjs';const E=process.env,N=+(E.N||5);
await init();await J(`(()=>{updateWaves=()=>{};for(const n of npcs){n.alive=false;n.m.root.visible=n.m.sh.visible=false;}window.NEW=typeof LK!=='undefined';
 window.CTR=(e,q)=>{let y=0;const S=enSph(e);for(const s of S)y+=s[1]/S.length;return q.set(e.pos.x,e.pos.y+y*e.s,e.pos.z);};
 window.TRY=(ty,d,n)=>{const r={shot:0,hit:0,t:[],lk:0};for(let k=0;k<n;k++){for(const e of enemies)e.dead=true;enemies=[];for(const q of rockets)scene.remove(q.mesh);rockets.length=0;W.reloadT=[0,0];W.ammo=W.st.map(w=>w.mag);W.fireCd=0;input.fire=false;P.pos.copy(SPAWN);P.vel.set(0,0,0);if(NEW)lkOff();
   const a=OPENS[k%OPENS.length],e=spawnEnemy(ty,P.pos.x+Math.sin(a)*d,P.pos.z+Math.cos(a)*d);e.aggro=true;e.emT=0;e.maxhp=e.hp=1e6;const q=new THREE.Vector3(),y0=()=>{CTR(e,q).sub(camera.position);return [Math.atan2(q.x,q.z),Math.asin(q.y/q.length())];};[P.yaw,P.pitch]=y0();
   const go=(f,m)=>{for(let i=0;i<m;i++){const [y,p]=y0(),s=1-Math.exp(-.025*9);P.yaw+=wrapPi(y-P.yaw)*s;P.pitch+=(p-P.pitch)*s;frame(lastT+25);if(f&&f(i))return i;}return -1;};window.__draw=false;
   go(null,20);let lk=-1;if(NEW){lk=go(()=>LK.L.length>0,200);if(lk<0){r.no=(r.no||0)+1;continue;}r.lk+=lk*.025;}
   e.hp=1e6;const seen=new Set(),dm=[];input.fire=true;go(()=>rockets.length>0,30);input.fire=false;W.ammo=[0,0];W.reloadT=[99,99];for(const q of rockets){seen.add(q);}r.shot+=seen.size;
   let left=new Set(rockets),t=0,h=0,hp=e.hp;go(()=>{t+=.025;const now=new Set(rockets);for(const q of left)if(!now.has(q)){left.delete(q);if(e.hp<hp-1){h++;r.t.push(t);}hp=e.hp;}return !left.size;},400);r.hit+=h;}
  window.__draw=true;return r;};
 const o=new THREE.Vector3(SPAWN.x,SPAWN.y+3,SPAWN.z),dd=new THREE.Vector3(),L=[];for(let i=0;i<72;i++){const a=i/72*6.2832;dd.set(Math.sin(a),0,Math.cos(a));L.push([rayWorld(o,dd,.3,260).t,a]);}L.sort((x,y)=>y[0]-x[0]);window.OPENS=L.slice(0,4).map(v=>v[1]);return 1;})()`);
for(const w of (E.W||'HM0,MX0,VM0').split(',')){await gun(w);const L=[];for(const ty of (E.T||'ant,spider,wasp,drone').split(','))for(const d of (E.D||'45,90').split(',')){const r=await J(`TRY('${ty}',${d},${N})`);L.push(`${ty}${d}m ${r.hit}/${r.shot}${r.no?`（ロックできず ${r.no}）`:''}${r.lk?` ロック ${(r.lk/N).toFixed(1)}秒`:''} 着弾 ${(r.t.reduce((a,b)=>a+b,0)/(r.t.length||1)).toFixed(1)}秒`);}console.log(w,L.join(' | '));}
console.log(await J('frame.err?String(frame.err.stack).slice(0,300):"こわれた所なし"'));
