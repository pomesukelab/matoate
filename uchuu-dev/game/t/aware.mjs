// 群れが気づいていない作戦で、味方が先に撃ったり、近づいたりして起こしてしまわないか。だれが起こしたかを数える。
// A=場面（0 動かない、1 群れの D m 手前に立つ、2 D m 手前を、向きを変えながら歩きまわる、3 立ってから 12 秒後に 1 匹だけ撃つ）
// ML=5,9 で作戦、SEC=ゲームの秒数、D=距離、W=1,2 で波の番号（0 から）、PAGE=ページ。A=0〜2 で「味方が起こした」が 0、A=3 で「味方が撃ち始めるまで」が出れば通過
import {open} from './svlib.mjs';
const E=process.env,ms=(E.ML||'5,9,12,13,14,19').split(',').map(Number),SEC=+(E.SEC||60),D=+(E.D||60),AS=(E.A||'0,1,2,3').split(',').map(Number),WS=(E.W||'0').split(',').map(Number);
const T=await open('ph'),{X,ev}=T;await T.boot();let ng=0;
await X(`(()=>{window.AW={L:[],who:null};renderer.setAnimationLoop(null);REALX.render=()=>{};
 const a=aggroOn;aggroOn=e=>{if(!e.aggro&&!e.dead){const P_=Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z);let n=null,nd=1e9;for(const q of npcs)if(q.alive){const d=Math.hypot(q.pos.x-e.pos.x,q.pos.z-e.pos.z);if(d<nd){nd=d;n=q;}}
   const by=AW.who||(e.alertT<=0&&e.alC?'つられて':P_<26.2?'自分が近い':nd<26?'味方が近い'+(n.wait?'（待機の分隊）':''):'?');AW.L.push([+G.time.toFixed(1),by,e.type,Math.round(P_),Math.round(nd)]);}
   const b=enemies.filter(o=>!o.dead&&!o.aggro&&o!==e&&o.alertT<=0);a(e);for(const o of b)if(o.alertT>0)o.alC=1;};
 const s=npcShoot;npcShoot=(n,e)=>{AW.who='味方の弾'+(n.wait?'（待機の分隊）':'');const t=tracers.length,r=rockets.length;s(n,e);if((tracers.length>t||rockets.length>r)&&AW.t0&&!AW.t1)AW.t1=G.time;AW.who=null;};
 const x=explode;explode=function(p,R,d,src){const w=AW.who;if(src==='ally')AW.who='味方のロケット';const r=x.apply(this,arguments);AW.who=w;return r;};})()`);
for(const m of ms)for(const W of WS)for(const A of AS){
  if(W>=await X(`STAGES[MISSIONS[${m}].src].waves.length`))continue;
  await X(`(()=>{AW.L=[];AW.t0=AW.t1=0;NET.seed=null;startGame(${m});P.invuln=1e9;if(${W}){for(const q of enemies)if(q.body)PHYS.remove(q.body);enemies=[];startWave(${W});}})()`);
  const r=await ev(([SEC,D,A])=>{const v=__vr,x=v.X_,g=x("G"),P=x("P"),F=x("(t)=>frame(t)"),LT=x("()=>lastT"),en=x("()=>enemies"),cl=x("clampB"),fr=x("siteFree"),gy=x("groundY"),AW=window.AW;let steps=0,stop=null,mv=0,nr=1e9;const t0=performance.now(),g0=g.time;
    const spot=(D,far)=>{const L=en().filter(e=>!e.dead&&!e.aggro);if(!L.length)return null;let best=null,bs=1e9;const near=(x,z)=>{let m=1e9;for(const e of L)m=Math.min(m,Math.hypot(e.pos.x-x,e.pos.z-z));return m;};const cx=L.reduce((a,e)=>a+e.pos.x,0)/L.length,cz=L.reduce((a,e)=>a+e.pos.z,0)/L.length;
      for(let i=0;i<72;i++)for(let r=20;r<D+90;r+=5){const a=i/72*6.283,q={x:cx+Math.cos(a)*r,y:0,z:cz+Math.sin(a)*r};cl(q,4);if(!fr(q.x,q.z))continue;const d=near(q.x,q.z);if(d<D-2)continue;const sc=Math.abs(d-D)*3+Math.abs(Math.hypot(q.x-P.pos.x,q.z-P.pos.z)-(far||0))*(far?.6:.05)+(far?Math.random()*6:0);if(sc<bs){bs=sc;best=[q.x,q.z,d];}}
      if(best){P.pos.set(best[0],gy(best[0],best[1])+.1,best[1]);P.vel.set(0,0,0);P.yaw=far?Math.random()*6.28:Math.atan2(cx-best[0],cz-best[1]);}return best;};
    while(g.time-g0<SEC&&g.state==='playing'&&steps<SEC*40){steps++;const t=g.time-g0;
      if(A&&stop==null&&t>2.5&&en().some(e=>!e.dead)){const b=spot(D);stop=b?Math.round(b[2]):-1;mv=t+3;}
      else if(A===2&&t>mv&&stop>0){mv=t+2.5;spot(D,14);}
      if(A===3&&stop>0&&!AW.t0&&t>15){let e=null,bd=1e9;for(const q of en()){if(q.dead)continue;const d=q.pos.distanceTo(P.pos);if(d<bd){bd=d;e=q;}}if(e){AW.L.length=0;AW.t0=g.time;AW.who='自分の弾';x("(e)=>hurtEnemy(e,1,new V3(0,0,1),3)")(e);AW.who=null;}}
      F(LT()+1000/30);if(A<3&&stop!==null&&t>6)for(const n of x("npcs"))if(n.alive&&!n.wait)for(const e of en())if(!e.dead&&!e.aggro)nr=Math.min(nr,Math.hypot(e.pos.x-n.pos.x,e.pos.z-n.pos.z));}
    const al=en().filter(e=>!e.dead);return {t:+(g.time-g0).toFixed(0),n:al.length,aw:al.filter(e=>e.aggro).length,k:g.kills,stop,ms:Math.round((performance.now()-t0)/steps*10)/10,first:AW.L.slice(0,2),by:AW.L.reduce((o,q)=>(o[q[1]]=(o[q[1]]||0)+1,o),{}),dl:AW.t1?+(AW.t1-AW.t0).toFixed(1):null,nr:nr>1e8?null:Math.round(nr),hp:x("npcs.filter(n=>n.alive).length+'/'+npcs.length")};},[SEC,D,A]);
  const bad=Object.entries(r.by).filter(([k])=>k.startsWith('味方')).reduce((a,[,n])=>a+n,0);if(A<3&&bad||A===3&&r.dl==null)ng++;
  console.log(`${A<3&&bad||A===3&&r.dl==null?'×':'○'} 作戦${m+1}-${W+1} ${['動かない','立つ','歩きまわる','1匹撃つ'][A]} ${r.stop??''}m 敵${r.n}（気づいた${r.aw}） 倒した${r.k} 味方${r.hp} 味方が起こした${bad} いちばん近い味方${r.nr}m ${A===3?'味方が撃ち始めるまで'+r.dl+'秒':''}`,JSON.stringify(r.by),'最初',JSON.stringify(r.first),r.ms+'ms');
}
console.log(ng?`× ${ng} 件`:'全部 ○','エラー',JSON.stringify([...new Set(T.errs)].slice(0,4)));await T.close();
