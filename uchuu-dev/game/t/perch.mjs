// 気づいた敵が、建物の上や壁で止まったままにならないか。射程の短い銃では、屋上の敵に弾が届かないので、止まると作戦が進まなくなる
//   ML=1,5,7 node perch.mjs          作戦（0 から）。N=10 で調べる建物の数、T=ant,acid,spider で敵、K=屋上,壁 で選ぶ、家の屋根は ML=0 H=6 HM=9 K=屋上（3m より下まで下りて来るか）、PAGE=../前の版.html で前の版（1 つの作戦に 20〜40 秒）
//   屋上：高い建物の屋上に 1 匹置き、自分は壁のすぐそばに立つ（真上）。40 秒の間に、地面の近く（15m より下）まで下りて来るか
//   壁　：建物をはさんで、向こうの地面に 1 匹置く。12 秒の間に 3m も動かない（壁の途中でゆれ続ける、など）ことがないか
// 銀のアリ（acid）は、自分より 24m 高い所までなら、そこで止まって酸を飛ばして来る。これは止まっていると数えない
import {open} from './svlib.mjs';
const E=process.env,ms=(E.ML||'1,5,7').split(',').map(Number),K=(E.K||'屋上,壁').split(','),T=await open('ph'),{X}=T;await T.boot();let ng=0;
await X('(()=>{renderer.setAnimationLoop(null);REALX.render=()=>{};enLoad();return 1;})()');for(let i=0;i<200&&(await X('EN.ld'))<2;i++)await T.S(100);
await X(`(()=>{if(EN.ld===2)enOn();const mul=n=>{let a=n>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
 const Q=window.PC={};Q.start=m=>{G.state='title';NET.seed=null;save.diff=diffIdx=1;ensureOwned();Math.random=mul(m+77);startGame(m);npcs.length=0;enemies.length=0;P.maxhp=1e9;playS=()=>null;playAt=()=>null;
  Q.B=buildings.filter(b=>b.state===0&&!(b.y0>0)&&b.top>=${+E.H||20}&&b.top<=${+E.HM||999}&&b.maxX-b.minX>${+E.H<10?5:8}&&b.maxZ-b.minZ>${+E.H<10?5:8}).sort((a,b)=>b.top-a.top);return Q.B.length;};
 const D=[[1,0],[-1,0],[0,1],[0,-1]];
 // 建物 b の、向き k の壁から離れた、立てる所。近い所から探す
 Q.foot=(b,k,L)=>{const s=D[k],hw=(b.maxX-b.minX)/2,hd=(b.maxZ-b.minZ)/2,bx=(b.minX+b.maxX)/2,bz=(b.minZ+b.maxZ)/2;for(const o of L){const c=new V3(bx+s[0]*(hw+o),0,bz+s[1]*(hd+o)),x=c.x,z=c.z;clampB(c,1);if(Math.hypot(c.x-x,c.z-z)>.3)return null;const v=c.clone();v.y=groundY(x,z);const w=collide(v,.8,.3);if(Math.hypot(v.x-c.x,v.z-c.z)<.3&&w.floor<3){v.y=w.floor;return v;}}return null;};
 Q.put=(t,v,x,y,z)=>{P.pos.copy(v);P.vel.set(0,0,0);P.downT=0;P.downed=false;enemies.length=0;WEBS.length=0;const e=spawnEnemy(t,x,z);e.pos.set(x,y+.1,z);e.vel.set(0,0,0);e.floor=y;e.onGround=true;e.aggro=true;e.tgt=P;e.hidden=false;return e;};
 Q.go=(e,i)=>{P.hp=1e9;P.downT=0;P.vel.set(0,0,0);updateEnemies(1/30,1000+i/30);updatePhysics(1/30);}; // 車も動かす（押せないと、引っかかったままになる）
 Q.at=(e,b)=>'高さ'+b.top.toFixed(0)+'m の建物：横'+Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z).toFixed(1)+' 高さ'+e.pos.y.toFixed(1)+(e.climb?' 登る':'')+(e.onGround?' 立つ':' 空中')+' ('+e.pos.x.toFixed(0)+','+e.pos.z.toFixed(0)+')';
 Q.roof=(t,N)=>{const o={n:0,ok:0,s:[],l:[]};for(const b of Q.B.slice(0,N))for(let k=0;k<4;k++){const v=Q.foot(b,k,[.6,1,1.5,2,3,4,6,8,10,12,15,18]);if(!v)continue;const e=Q.put(t,v,(b.minX+b.maxX)/2,b.top,(b.minZ+b.maxZ)/2);let i=0,u=0;for(;i<1200;i++){Q.go(e,i);if(e.pos.y<P.pos.y+${+E.H<20?3:15}){u=1;break;}}
   if(!u&&t==='acid'&&e.onGround&&e.pos.y-P.pos.y<24)u=1;o.n++;if(u){o.ok++;o.s.push(i/30);}else o.l.push(Q.at(e,b));}o.s.sort((a,b)=>a-b);return o;};
 Q.wall=(t,N)=>{const o={n:0,ok:0,s:[],l:[]};for(const b of Q.B.slice(0,N))for(let k=0;k<4;k++){const v=Q.foot(b,k,[12,15,18]),w=Q.foot(b,k^1,[8,10,14]);if(!v||!w)continue;const e=Q.put(t,v,w.x,w.y,w.z);let i=0,q=e.pos.clone(),qi=0,L=0;for(;i<900;i++){Q.go(e,i);if(Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)<30&&(Math.abs(e.pos.y-P.pos.y)<15||t==='acid'&&e.onGround&&e.pos.y-P.pos.y<24))break;if(q.distanceTo(e.pos)>3){q.copy(e.pos);qi=i;}L=Math.max(L,i-qi);if(L>360)break;}
   o.n++;if(L<=360){o.ok++;o.s.push(L/30);}else o.l.push(Q.at(e,b));}o.s.sort((a,b)=>a-b);return o;};return 1;})()`);
for(const m of ms){const n=await X(`PC.start(${m})`);console.log(`作戦${m+1}（高さ 20m からの建物 ${n}）`);
  for(const k of K)for(const t of (E.T||'spider,ant,acid').split(',')){const o=await X(`PC.${k==='屋上'?'roof':'wall'}('${t}',${+E.N||10})`);ng+=o.n-o.ok;console.log(`  ${o.ok===o.n?'○':'×'} ${k} ${t}：${o.ok}/${o.n} ${k==='屋上'?'下りて来た。かかった秒数':'止まらない。いちばん長くその場にいた秒数'} まん中 ${(o.s[o.s.length>>1]||0).toFixed(1)}、長い方 ${(o.s[o.s.length-1]||0).toFixed(1)}`);for(const l of o.l.slice(0,+E.V||4))console.log('     止まった：'+l);}}
console.log(ng?'NG '+ng:'全部 OK','エラー',JSON.stringify([...new Set(T.errs)].slice(0,3)));await T.close();
